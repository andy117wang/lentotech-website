"""Publish a dated link digest from public, allowlisted sources."""
import argparse
from concurrent.futures import ThreadPoolExecutor
from datetime import date, datetime, timedelta
from email.utils import parsedate_to_datetime
from html import unescape
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import subprocess
import sys
from urllib.parse import urljoin, urlsplit, urlunsplit, unquote, parse_qs
from xml.etree import ElementTree as ET
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parents[1]
SOURCES = {
    "FDA": "https://www.fda.gov/about-fda/contact-fda/stay-informed/rss-feeds/drugs/rss.xml",
    "EMA": "https://www.ema.europa.eu/en/news.xml",
    "NMPA": "https://english.nmpa.gov.cn/news.html",
    "BioSpace": "https://www.biospace.com/all-news.rss",
}
NMPA_ROW = re.compile(
    r'<h3\s+class="list-tit">\s*<a\s+href="([^"]+)">([^<]+)</a>\s*</h3>'
    r'\s*<p\s+class="list-date">\s*(\d{4}-\d{2}-\d{2})\s*</p>'
)


def article(source, title, link, day):
    base = SOURCES[source]
    target = urlsplit(urljoin(base, link.strip()))
    title = " ".join(unescape(re.sub(r"<[^>]+>", "", title)).split())
    if (
        target.scheme not in ("https", "http")
        or target.netloc.lower() != urlsplit(base).netloc
        or not target.path.strip("/")
        or not title
    ):
        return None
    clean_link = urlunsplit(("https", target.netloc.lower(), target.path.rstrip("/"), "", ""))
    return dict(source=source, title=title, url=clean_link, date=day.isoformat())


def parse(source, payload):
    if source == "NMPA":
        return [
            item for link, title, day in NMPA_ROW.findall(payload.decode("utf-8"))
            if (item := article(source, title, link, date.fromisoformat(day)))
        ]
    # The publisher feeds use RSS 2.0. Reject DTDs and entity declarations.
    if re.search(rb"<!\s*(DOCTYPE|ENTITY)", payload, re.I):
        raise ValueError("unexpected XML declaration")
    items = []
    for row in ET.fromstring(payload).findall("./channel/item"):
        title, link, stamp = [row.findtext(field, "") for field in ("title", "link", "pubDate")]
        if not all((title, link, stamp)):
            continue
        try:
            day = parsedate_to_datetime(stamp).date()
        except ValueError:
            continue
        item = article(source, title, link, day)
        if item:
            items.append(item)
    return items


def collect(source):
    payload = subprocess.check_output([
        "curl", "--fail", "--silent", "--show-error",
        "--proto", "=https", "--max-time", "25", "--max-filesize", "2000000",
        "--user-agent", "LentoTech-News/1.0 (+https://lentotech.com/news)",
        SOURCES[source],
    ])
    items = parse(source, payload)
    if not items:
        raise ValueError("no dated records parsed")
    return items


def select(edition, archive, batches):
    used = {item["url"] for issue in archive for item in issue["stories"]}
    selected = []
    for source, items in batches.items():
        earliest = edition - timedelta(days=7 if source == "BioSpace" else 30)
        count = 0
        for item in sorted(items, key=lambda row: row["date"], reverse=True):
            if item["url"] in used or not earliest <= date.fromisoformat(item["date"]) <= edition:
                continue
            selected.append(item)
            used.add(item["url"])
            count += 1
            if count == 2:
                break
    return selected


# Only these primary publishers can be reached from the private headline queue.
# Match exact host and path before performing network I/O. Do not follow redirects.
COLLECTOR = {
    'EMA': ('www.ema.europa.eu', r'/en/news/'),
    'MHRA': ('www.gov.uk', r'/(?:government/|guidance/|drug-safety-update/)'),
    'FDA': ('www.fda.gov', r'/(?:news-events/press-announcements/|safety/|drugs/)'),
    'PR Newswire': ('www.prnewswire.com', r'/news-releases/'),
    'GlobeNewswire': ('www.globenewswire.com', r'/news-release/[0-9/]+en/'),
}


def candidates(feed, edition):
    if not isinstance(feed, dict) or feed.get('edition') != edition.isoformat():
        return []
    rows = feed.get('stories')
    if not isinstance(rows, list) or len(rows) > 60:
        return []
    accepted = []
    for row in rows:
        if not isinstance(row,dict) or set(row) != {'date','title','source','url'}:
            continue
        if not all(isinstance(v,str) for v in row.values()) or row['source'] not in COLLECTOR:
            continue
        host, path = COLLECTOR[row['source']]
        link, title = row['url'], row['title']
        if not re.fullmatch('https://'+re.escape(host)+path+r'[A-Za-z0-9_./~-]{3,430}',link) or '..' in link:
            continue
        if not (14 <= len(title) <= 190 and len(title.split()) <= 25 and title.isprintable()):
            continue
        if re.search(r'[<>@]|https?://',title,re.I):
            continue
        try:
            day = date.fromisoformat(row['date'])
        except ValueError:
            continue
        if edition-timedelta(days=3) <= day <= edition and day.isoformat() == row['date']:
            accepted.append(row)
    return sorted(accepted, key=lambda s:(s['source'] in ('GlobeNewswire','PR Newswire'),
                                          -date.fromisoformat(s['date']).toordinal()))


def normalized(title):
    return re.sub(r'[\W_]+', '', title.casefold())


def confirm(row):
    try:
        page = subprocess.check_output([
            'curl','-q','-fsS','--proto','=https','--max-time','25','--max-filesize','3000000',
            '--user-agent','LentoTech-News/1.0 (+https://lentotech.com/news)',
            '--write-out','\n%{http_code}',row['url']],stderr=subprocess.DEVNULL).decode('utf-8','replace')
    except (OSError,subprocess.CalledProcessError):
        return False
    if not page.endswith('\n200'):
        return False
    for _, text in re.findall(r'<(title|h1)\b[^>]*>(.*?)</\1>',page,re.I|re.S):
        header = normalized(unescape(re.sub('<[^>]+>', ' ',text)))
        if normalized(row['title']) and normalized(row['title']) in header:
            return True
    return False


def read_collector(path, edition):
    if not path:
        return []
    try:
        if path.is_symlink() or path.stat().st_size > 100000:
            raise ValueError('Invalid input')
        rows = candidates(json.loads(path.read_text(encoding='utf-8')),edition)
    except (ValueError,OSError):
        print('::warning::Collector feed unavailable. Keeping standard sources.')
        return []
    with ThreadPoolExecutor(max_workers=5) as pool:
        checked = [row for row,ok in zip(rows,pool.map(confirm,rows)) if ok]
    print(f'Daily Pharma News Collector: {len(rows)} eligible, {len(checked)} confirmed at source.')
    if not checked:
        print('::warning::No current confirmed collector headlines. Keeping standard sources.')
    return checked


def additions(archive, edition, items):
    used = {s['url'].rstrip('/') for issue in archive for s in issue['stories']}
    titles = {normalized(s['title']) for issue in archive for s in issue['stories']}
    existing = next((i['stories'] for i in archive if i['date']==edition.isoformat()), [])
    result = []
    for row in items:
        if len(existing)+len(result) >= 8:
            break
        if sum(s['source']==row['source'] for s in existing+result) >= 2:
            continue
        key, label = row['url'].rstrip('/'), normalized(row['title'])
        if key in used or not label or label in titles:
            continue
        used.add(key)
        titles.add(label)
        result.append(row)
    return result


# Original article social preview only. Never infer a cover from a headline,
# reuse a different article's image, download third-party stock, or use a default logo.
COVER_HOSTS = {
    'FDA': ('www.fda.gov', {'www.fda.gov'}),
    'EMA': ('www.ema.europa.eu', {'www.ema.europa.eu'}),
    'NMPA': ('english.nmpa.gov.cn', {'english.nmpa.gov.cn'}),
    'MHRA': ('www.gov.uk', {'assets.publishing.service.gov.uk'}),
    'PR Newswire': ('www.prnewswire.com', {'mma.prnewswire.com','mmx.prnewswire.com'}),
    'GlobeNewswire': ('www.globenewswire.com', {'ml.globenewswire.com','www.globenewswire.com'}),
    'BioSpace': ('www.biospace.com', {'static.biospace.com'}),
}
REJECT_COVER = re.compile(r'logo|social[-_]?graphic|default[-_]?image|placeholder|favicon|generic[-_]?social|share[-_]?default|istock|getty|shutterstock|stock photo|adobe[-_ ]?stock|unsplash|untitled[-_ ]?design|EMA_building|StandardGuidanceGraphic|illustration|3d render|concept|watermark',re.I)

class CoverMeta(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.meta = {}
        self.title = []
        self.in_title = False
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == 'title': self.in_title = True
        if tag == 'meta':
            key = a.get('property') or a.get('name')
            value = a.get('content')
            if key and value: self.meta.setdefault(key.lower(), value.strip())
    def handle_endtag(self, tag):
        if tag == 'title': self.in_title = False
    def handle_data(self, data):
        if self.in_title: self.title.append(data)

def safe_https(value, hosts):
    try:
        u = urlsplit(value)
        return u.scheme == 'https' and u.netloc in hosts and not u.fragment and len(value) <= 1800 and not re.search(r'[\s<>"\\]', value)
    except ValueError:
        return False

def preview_from_page(row, payload):
    hosts = COVER_HOSTS.get(row['source'])
    if not hosts or not safe_https(row['url'], {hosts[0]}): return None
    p = CoverMeta(); p.feed(payload.decode('utf-8','replace'))
    m = p.meta
    # OG title may differ from the abbreviated editorial headline. Source URL is still
    # bound to the article, but a challenge or error page must not produce an image.
    if not (m.get('og:title') or ''.join(p.title).strip()) or re.search(r'access denied|just a moment|page not found|captcha', ''.join(p.title), re.I): return None
    raw = m.get('og:image:secure_url') or m.get('og:image') or m.get('twitter:image')
    if not raw: return None
    candidate = urljoin(row['url'], raw)
    alt = (m.get('og:image:alt') or m.get('twitter:image:alt') or '').strip()[:240]
    if not safe_https(candidate, hosts[1]) or REJECT_COVER.search(unquote(candidate)+' '+alt): return None
    if row['source'] == 'BioSpace':
        if not alt: return None
        nested = parse_qs(urlsplit(candidate).query).get('url',[])
        if len(nested) != 1 or not safe_https(nested[0],{'k1-prod-biospace.s3.us-east-2.amazonaws.com'}): return None
    # Only publisher-designated article preview assets, not tracking pixels or SVG.
    if not re.search(r'\.(?:jpe?g|png|webp)(?:$|[?&])', unquote(candidate), re.I): return None
    try:
        if any(int(m[k]) < 240 for k in ('og:image:width','og:image:height') if m.get(k)): return None
    except ValueError: return None
    return dict(url=candidate, alt=alt, article=row['url'])

def fetch_cover(row):
    hosts = COVER_HOSTS.get(row['source'])
    if not hosts or not safe_https(row['url'], {hosts[0]}): return None
    try:
        page = subprocess.check_output(['curl','-q','-fsS','--proto','=https','--max-time','15','--max-filesize','4000000','--user-agent','LentoTech-News/1.0 (+https://lentotech.com/news)','--write-out','\n%{http_code}',row['url']],stderr=subprocess.DEVNULL)
        if not page.endswith(b'\n200'): return None
        cover = preview_from_page(row,page[:-4])
        if not cover: return None
        # Verify a bounded response and real image MIME, not an HTML error. No redirects.
        head = subprocess.check_output(['curl','-q','-fsSI','--proto','=https','--max-time','10','--write-out','\n%{http_code}',cover['url']],stderr=subprocess.DEVNULL).decode('latin1')
        if not head.endswith('\n200') or not re.search(r'^content-type:\s*image/(?:jpeg|png|webp)\b',head,re.I|re.M): return None
        return cover
    except (OSError,ValueError,subprocess.CalledProcessError): return None

def enrich_covers(stories):
    if not stories: return 0
    with ThreadPoolExecutor(max_workers=4) as pool:
        results = list(pool.map(fetch_cover,stories))
    count = 0
    for row,cover in zip(stories,results):
        if cover:
            row['cover'] = cover
            count += 1
    print(f'Original covers: {count}/{len(stories)} verified. No cover means text-only.')
    return count

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--date", type=date.fromisoformat, default=datetime.now(ZoneInfo("Asia/Shanghai")).date())
    parser.add_argument('--collector',type=Path)
    parser.add_argument('--backfill-covers',action='store_true',help='Verify original cover metadata for the most recent 30 editions without changing headlines')
    parser.add_argument('--check-collector',action='store_true',help='Require a current verified feed and simulate a fresh edition without writing')
    args = parser.parse_args()
    path = ROOT / "industry-news.json"
    archive = json.loads(path.read_text(encoding="utf-8")) if path.exists() else []
    if args.backfill_covers:
        rows = [row for issue in archive[:30] for row in issue['stories'] if not row.get('cover')]
        if enrich_covers(rows):
            path.write_text(json.dumps(archive,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
        return
    checked = read_collector(args.collector,args.date)
    current = next((i for i in archive if i['date']==args.date.isoformat()),None)
    if args.check_collector:
        fresh = additions([i for i in archive if i is not current],args.date,checked)
        if not fresh:
            sys.exit("No verified collector stories for a fresh edition.")
        print(f'Dry run: {len(fresh)} verified collector stories for a fresh edition. No files changed.')
        return
    # Preserve the existing edition and its deep links on retries.
    selected = additions(archive,args.date,checked)
    if current and not selected:
        print('No new collector stories for the existing edition.')
        return
    batches = {}
    if not current and len(selected) < 8:
        with ThreadPoolExecutor(max_workers=len(SOURCES)) as pool:
            pending = {source: pool.submit(collect, source) for source in SOURCES}
            for source, future in pending.items():
                try:
                    batches[source] = future.result()
                    print(f"{source}: {len(batches[source])} dated records")
                except (OSError, ValueError, ET.ParseError, subprocess.CalledProcessError) as exc:
                    print(f"Warning: {source}: {exc}", file=sys.stderr)
    if not batches and not selected:
        sys.exit("All news sources failed.")
    stories = additions(archive,args.date,selected+select(args.date,archive,batches))
    print(f'Adding {len(selected)} collector stories and {len(stories)-len(selected)} standard headlines.')
    if not stories:
        print("No eligible unpublished stories.")
        return
    enrich_covers(stories)
    now = datetime.now(ZoneInfo('Asia/Shanghai'))
    stamp = now.isoformat(timespec='seconds') if args.date == now.date() else None
    if current:
        current['stories'].extend(stories)
        if stamp:
            current['modifiedAt'] = stamp
    else:
        issue = dict(date=args.date.isoformat(), stories=stories)
        if stamp:
            issue['publishedAt'] = stamp
        archive.append(issue)
    archive.sort(key=lambda issue: issue["date"], reverse=True)
    temporary = path.with_suffix(".tmp")
    temporary.write_text(json.dumps(archive, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    temporary.replace(path)
    print(f"Prepared {args.date} edition with {len(stories)} stories.")


if __name__ == "__main__":
    main()
