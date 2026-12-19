import unittest
from types import SimpleNamespace
from fastapi import HTTPException
from desk import index, signal
from extract_orders import hints
from accounts import authorize, digest


class DeskTests(unittest.TestCase):
    def test_candidate_not_confirmed(self):
        docs=[dict(district=d,title='Mitchell Junction '+t,url=str(i))
              for i,(d,t) in enumerate([('A','11(1) notification'),('A','19(1) extension'),('B','award')])]
        index(docs)
        self.assertEqual(docs[0]['related'],[dict(url='1',terms=['mitchell'])])
        self.assertEqual(docs[1]['signal'],'Extension')
        self.assertEqual(docs[2]['related'],[])
        self.assertEqual(signal('Gazette notification'), 'Other notice')

    def test_pdf_hints(self):
        page=hints("DCKNR/7839/2023-C2 05-09-2012 31/02/2024 12-03-2025")
        self.assertEqual(page["dates"],["2025-03-12"])
        self.assertEqual(page["references"],["DCKNR/7839/2023-C2"])
        items=[dict(district="A",title=t,url=t,pdf=dict(pages=[page])) for t in ("Road","Bridge")]
        index(items)
        self.assertEqual(items[0]["related"][0]["terms"],["File DCKNR/7839/2023-C2"])

    def test_roles(self):
        salt='01'*16
        credentials=SimpleNamespace(username='viewer',password='fixture')
        users={'viewer':dict(hash=digest('fixture',salt),salt=salt,role='viewer')}
        self.assertEqual(authorize(users,credentials,'GET'),'viewer')
        with self.assertRaises(HTTPException) as exc:
            authorize(users,credentials,'POST')
        self.assertEqual(exc.exception.status_code,403)
        users['viewer']['role']='editor'
        self.assertEqual(authorize(users,credentials,'POST'),'viewer')
        credentials.password='wrong'
        with self.assertRaises(HTTPException) as exc:
            authorize(users,credentials,'GET')
        self.assertEqual(exc.exception.status_code,401)
