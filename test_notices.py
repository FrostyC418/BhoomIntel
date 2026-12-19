import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch
import notices
from predict_risk import app

class NoticeTests(unittest.TestCase):
    row = ('<tr><td>Land acquisition &amp; notice</td><td>Details</td>'
           '<td>02/01/2025</td><td>02/01/2026</td>'
           '<td><a href="https://cdn.s3waas.gov.in/doc.pdf">View</a></td></tr>')

    def test_dates_and_filter(self):
        items = notices.parse(self.row*2, 'Kannur')
        self.assertEqual(len(items),1)
        self.assertEqual(items[0]['date'],'2025-01-02')
        self.assertEqual(notices.parse(self.row.replace('Land acquisition','Tender'),'Kannur'),[])
        with self.assertRaises(ValueError):
            notices.parse('Maintenance','Kannur')
        self.assertNotIn('/predict',app.openapi()['paths'])

    def test_outage_marks_cached_records(self):
        pair = ('Kannur',notices.SOURCES['Kannur'])
        with tempfile.TemporaryDirectory() as tmp, patch.object(notices,'CACHE',Path(tmp)), patch.object(notices,'urlopen') as get:
            response = get.return_value.__enter__.return_value
            response.url = pair[1]
            response.read.return_value = self.row.encode()
            fresh = notices.fetch(pair)
            self.assertFalse(fresh['stale'])
            get.side_effect = TimeoutError()
            cached = notices.fetch(pair)
            self.assertTrue(cached['stale'])
            self.assertEqual(cached['items'],fresh['items'])
            self.assertEqual(cached['fetched'],fresh['fetched'])
