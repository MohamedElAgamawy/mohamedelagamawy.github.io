import csv, unittest
from pathlib import Path
from sort_inquiries import process, safe, triage
def t(msg, email="a@example.com"): return triage({"id": "1", "name": "A", "email": email, "message": msg})
class Tests(unittest.TestCase):
    def test_sample_file(self):
        with open(Path(__file__).with_name("inquiries.csv"), encoding="utf-8") as f: out, skipped = process(list(csv.DictReader(f)))
        got = {r["id"]: (r["topic"], r["reason"]) for r in out}
        self.assertEqual(skipped, 1); self.assertEqual(out[0]["id"], "6")
        self.assertEqual(got, {"1": ("Sales", ""), "2": ("Delivery", ""), "3": ("Refund or damage", ""), "4": ("Opening hours", ""),
            "6": ("Unknown", "Urgent or legal wording"), "7": ("Sales", "Email address looks wrong"), "8": ("Unknown", "Topic not recognised"),
            "9": ("Refund or damage", "More than one topic")})
    def test_urgent_never_gets_a_draft(self): self.assertEqual(t("Refund me or I call my lawyer")["draft_reply"], "")
    def test_order_number_in_draft(self): self.assertIn("ORD-55", t("where is ord-55")["draft_reply"])
    def test_formula_is_made_safe(self): self.assertEqual(safe("=1+1"), "'=1+1"); self.assertEqual(safe(""), "")
if __name__ == "__main__": unittest.main()
