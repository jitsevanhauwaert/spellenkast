import copy
import unittest
from scripts.translate_catalog import extract, fingerprint, suggestions

class TranslationTest(unittest.TestCase):
    def test_curated_and_changed(self):
        old = "Bouw 3 huizen."
        new = "Bouw 4 huizen."
        manual = {"1":{"en":{"regels":["Build 3 houses."]},"fr":{"regels":["Construis 3 maisons."]}}}
        sources = {"1":{"regels":fingerprint([old])}}
        initial = copy.deepcopy(manual)
        auto = {}
        detect = lambda _: "nl"
        trans = lambda s,a,b: b + ": " + s
        count,_ = suggestions([{"nr":1,"regels":[old]}],manual,sources,auto,detect,trans)
        self.assertEqual(count,0)
        self.assertEqual(auto,{})
        count,_ = suggestions([{"nr":1,"regels":[new]}],manual,sources,auto,detect,trans)
        self.assertEqual(count,2)
        self.assertEqual(auto["1"]["en"]["regels"]["bron"],fingerprint([new]))
        self.assertEqual(manual,initial)
        count,_ = suggestions([{"nr":1,"regels":[new]}],manual,sources,auto,detect,trans)
        self.assertEqual(count,0)
    def test_number_preservation_and_privacy(self):
        auto={}
        g={"nr":25,"naam":"Game","regels":["Neem 4 kaarten"],"email":"private","door":"uid","uitgeleend":"person","foto":"photo"}
        self.assertEqual(set(extract(g)),{"nr","regels"})
        count,_=suggestions([g],{},{},auto,lambda _: "nl",lambda s,a,b:"Take 5 cards")
        self.assertEqual(count,0)
        self.assertFalse(auto)
    def test_unknown_language(self):
        count,uncertain=suggestions([{"nr":1,"thema":"Farm"}],{},{},{},lambda _:None,lambda *a: self.fail())
        self.assertEqual((count,uncertain),(0,1))
if __name__=="__main__":
    unittest.main()
