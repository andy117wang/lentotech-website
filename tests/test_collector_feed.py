"""Offline contract tests for the website's public news import."""
import json
import runpy
import tempfile
import unittest
from datetime import date
from pathlib import Path
from unittest.mock import patch

script = Path(__file__).resolve().parents[1]/'scripts/update-industry-news.py'
news = runpy.run_path(str(script))
edition = date(2026,12,21)
row = dict(source='MHRA',title='Clinical trial guidance update',
           date='2026-12-20',url='https://www.gov.uk/guidance/clinical-trial-update')


class TestFeed(unittest.TestCase):
    def test_only_current_allowlisted_public_fields(self):
        feed = dict(edition=edition.isoformat(),stories=[
            row, dict(row,quote='private'), dict(row,date='2026-12-01'),
            dict(row,title='<script>broken headline</script>'),dict(row,date='2026-12-22'),
            dict(row,url='https://www.gov.uk.invalid/guidance/clinical-trial-update'),
            dict(row,url='https://www.gov.uk/guidance/../admin'),dict(row,source='Unknown')])
        self.assertEqual(news['candidates'](feed,edition),[row])
        feed['edition']='2026-12-20'
        self.assertEqual(news['candidates'](feed,edition),[])

    def test_confirm_title_and_status(self):
        with patch('subprocess.check_output') as fetch:
            for text,expected in [(b'<title>Clinical trial guidance update - GOV.UK</title>\n200',True),
                                  (b'<title>Challenge</title>\n200',False),
                                  (b'<h1>Clinical trial guidance update</h1>\n403',False)]:
                fetch.return_value=text
                self.assertEqual(news['confirm'](row),expected)

    def test_daily_limit_and_duplicate_filter(self):
        rows=[dict(row,title=row['title']+str(i),url=row['url']+str(i)) for i in range(5)]
        items=[rows[0],dict(rows[0],url=rows[0]['url']+'/'),dict(rows[0],title='Revised headline')]+rows
        self.assertEqual(news['additions']([],edition,items),rows[:2])
        prior=[dict(date='2026-12-20',stories=rows[:2])]
        self.assertEqual(news['additions'](prior,edition,items),rows[2:4])

    def test_original_cover_validation(self):
        story = dict(row, source='FDA', url='https://www.fda.gov/drugs/example')
        def page(url, alt='Original article figure'):
            return ('<title>FDA article</title><meta property="og:image" content="'+url+'"><meta property="og:image:alt" content="'+alt+'">').encode()
        valid = 'https://www.fda.gov/files/clinical-figure.png'
        self.assertEqual(news['preview_from_page'](story,page(valid))['url'],valid)
        for url in ['https://www.fda.gov/themes/FDA-Social-Graphic.png','https://evil.example/figure.png','https://www.fda.gov@evil.example/figure.png','https://www.fda.gov/files/logo.png','https://www.fda.gov/files/figure.svg']:
            self.assertIsNone(news['preview_from_page'](story,page(url)),url)
        self.assertIsNone(news['preview_from_page'](story,page(valid,'iStock photo')))
        self.assertIsNone(news['preview_from_page'](story,b'<title>Article without cover</title>'))

    def test_late_delivery_and_repeat(self):
        with tempfile.TemporaryDirectory() as tmp:
            folder=Path(tmp)
            path=folder/'industry-news.json'
            original=dict(row,source='FDA',url='https://www.fda.gov/drugs/abc',title='FDA drug update')
            path.write_text(json.dumps([dict(date=edition.isoformat(),stories=[original])]))
            entry=news['main']
            with patch.dict(entry.__globals__,dict(ROOT=folder,read_collector=lambda *_:[row],enrich_covers=lambda *_:0)), \
                    patch('sys.argv',['test','--date',edition.isoformat()]):
                entry()
                before=path.read_bytes()
                entry()
                self.assertEqual(path.read_bytes(),before)
                self.assertEqual(json.loads(before)[0]['stories'],[original,row])
