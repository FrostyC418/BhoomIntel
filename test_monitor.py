import tempfile
import unittest
from pathlib import Path
from datetime import date, datetime, timedelta
from pydantic import ValidationError
import acquisitions as a
from test_acquisitions import case, request


class MonitoringTests(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.addCleanup(setattr, a, 'DB', a.DB)
        a.DB = Path(folder.name) / 'monitor.db'

    def test_stage_miss_is_not_handover_miss(self):
        today = datetime.now(a.IST).date()
        item = case(start=today-timedelta(days=50)).model_dump()
        item['plan']['targets'] = {'Survey':today-timedelta(days=10)}
        item['observations'][0]['milestones'] = {'Survey':None}
        a.create(request, [a.Entry.model_validate(item)])
        row = a.ledger()['projects'][0]
        self.assertEqual(row['current_status'], 'On pace')
        self.assertEqual(row['milestones'][0]['status'], 'Overdue')
        self.assertIsNone(row['risk'])
        self.assertIsNone(row['milestones'][0]['prediction'])

    def test_no_assumed_miss_from_stale_updates(self):
        item = case()
        item.observations[0].observed = item.plan.deadline
        a.create(request, [item])
        row = a.ledger()['projects'][0]
        self.assertEqual(row['schedule']['status'], 'Due today')
        self.assertEqual(row['current_status'], 'Verify handover')
        self.assertEqual(a.ledger()['model']['eligible'], 0)

    def test_coordinate_pair(self):
        plan = case().plan.model_dump()
        for change in [dict(latitude=12), dict(latitude=12,longitude=181)]:
            with self.assertRaises(ValidationError):
                a.Plan.model_validate(dict(plan,**change))
        a.Plan.model_validate(dict(plan,latitude=12,longitude=77))

    def test_history_constraints(self):
        item = case().model_dump()
        first = item['observations'][0]
        item['plan']['targets'] = {'Survey':first['observed']}
        with self.assertRaises(ValidationError):
            a.Entry.model_validate(item)
        first['milestones'] = {'Survey':first['observed']}
        second = dict(first, observed=first['observed']+timedelta(days=1))
        item['observations'].append(second)
        a.Entry.model_validate(item)
        for change in [dict(possessed=1), dict(milestones={'Survey':None})]:
            item['observations'][1] = dict(second, **change)
            with self.assertRaises(ValidationError):
                a.Entry.model_validate(item)

    def test_updated_report_does_not_turn_into_a_known_outcome(self):
        pending = case('open', date(2022,1,1), True)
        first = pending.observations[0]
        later = first.model_copy(update=dict(observed=first.observed+timedelta(days=10),
                                             possessed=9, cases=0))
        info = a.model_availability({1: a.Entry(plan=pending.plan, observations=[first,later])})
        self.assertEqual(info['eligible'],0)
        self.assertFalse(info['published'])
