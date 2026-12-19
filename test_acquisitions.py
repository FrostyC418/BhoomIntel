import tempfile
import unittest
from datetime import date, timedelta
from pathlib import Path
from types import SimpleNamespace

from fastapi import HTTPException
from pydantic import ValidationError
import acquisitions as a

request=SimpleNamespace(headers={"X-BhoomIntel":"local"})

def case(ref="A",start=date(2020,1,1),late=False,closed=False):
    plan=a.Plan(reference=ref,name="Fixture",district="Test",state="Test",
        start=start,deadline=start+timedelta(days=100),area=10,source="Fixture only")
    first=a.Observation(observed=start+timedelta(days=50),possessed=2 if late else 8,
        cases=2 if late else 0,docs=80,paid=70,evidence="Progress")
    finish=start+timedelta(days=110 if late else 95)
    final=first.model_copy(update=dict(observed=finish,completed=finish,possessed=10))
    return a.Entry(plan=plan,observations=[first,final] if closed else [first])


class LedgerTests(unittest.TestCase):
    def setUp(self):
        folder=tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        original=a.DB
        self.addCleanup(setattr,a,"DB",original)
        a.DB=Path(folder.name)/"test.db"

    def test_create_update_close(self):
        item=case(late=True)
        key=a.create(request,[item])[0]
        row=a.ledger()["projects"][0]
        self.assertEqual(row["schedule"]["status"],"Behind pace")
        self.assertEqual(row["schedule"]["needed"],.16)
        self.assertIsNone(row["risk"])
        next_obs=item.observations[0].model_copy(update={"observed":date(2020,4,15),"possessed":8})
        a.update(key,1,next_obs,request)
        self.assertEqual(a.ledger()["projects"][0]["schedule"]["status"],"Overdue")
        final=case(closed=True,late=True).observations[-1]
        with self.assertRaises(HTTPException) as exc:
            a.update(key,1,final,request)
        self.assertEqual(exc.exception.status_code,409)
        a.update(key,2,final,request)
        output=a.ledger()
        self.assertEqual(output["model"]["eligible"],1)
        self.assertEqual(output["projects"][0]["schedule"]["variance"],10)
        self.assertEqual(len(output["projects"][0]["recorded"]),3)
        with self.assertRaises(HTTPException):
            a.update(key,3,final,request)

    def test_rollback_and_validation(self):
        with self.assertRaises(HTTPException):
            a.create(request,[case(),case("a")])
        self.assertFalse(a.ledger()["projects"])
        with self.assertRaises(HTTPException):
            a.create(SimpleNamespace(headers={}),[case()])
        for override in [{"possessed":11},{"possessed":10},{"completed":"2020-02-01"},{"paid":101},{"observed":"2019-12-31"}]:
            item=case().model_dump()
            item["observations"][0].update(override)
            with self.assertRaises(ValidationError):
                a.Entry.model_validate(item)

    def test_temporal_holdout_and_no_future_leakage(self):
        items={i:case(str(i),date(2018,1,1)+timedelta(days=20*i),i%2==0,True) for i in range(60)}
        items[61]=case("open",date(2022,1,1))
        info,scores=a.evaluate(items)
        self.assertEqual(info["eligible"],60)
        self.assertEqual(info["test"],12)
        self.assertLess(info["train"],48)
        self.assertTrue(info["published"])
        self.assertEqual(list(scores),[61])
        self.assertFalse(a.evaluate({k:v for k,v in items.items() if k<49})[0]["published"])

if __name__=="__main__":
    unittest.main()
