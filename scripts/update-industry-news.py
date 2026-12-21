"""Publish a dated link digest from public, allowlisted sources."""
import argparse
from concurrent.futures import ThreadPoolExecutor
from datetime import date, datetime, timedelta
from email.utils import parsedate_to_datetime
from html import unescape
import json
from pathlib import Path
import re
import subprocess
import sys
from urllib.parse import urljoin, urlsplit, urlunsplit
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


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--date", type=date.fromisoformat, default=datetime.now(ZoneInfo("Asia/Shanghai")).date())
    parser.add_argument('--collector',type=Path)
    parser.add_argument('--check-collector',action='store_true',help='Require a current verified feed and simulate a fresh edition without writing')
    args = parser.parse_args()
    path = ROOT / "industry-news.json"
    archive = json.loads(path.read_text(encoding="utf-8")) if path.exists() else []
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
