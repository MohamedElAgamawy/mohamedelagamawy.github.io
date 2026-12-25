"""Sorts customer inquiries and drafts replies for a person to approve.

It uses keyword rules, not an AI model, and it never sends anything.
Run: python sort_inquiries.py
"""
import csv, re
from pathlib import Path
HERE = Path(__file__).parent
URGENT = r"\b(lawyer|legal|unsafe|injur\w*|fraud|unacceptable)\b"
RULES = {"Refund or damage": r"\b(refund|broken|damaged|faulty)\b", "Delivery": r"\b(arrived?|delivery|tracking|where is)\b",
         "Sales": r"\b(price|cost|quote|how much)\b", "Opening hours": r"\b(opening hours|open|close)\b"}
REPLY = {"Refund or damage": "Sorry about the problem with your order. Please send a photo and your order number so we can review it.",
         "Delivery": "Thanks for asking about your delivery{order}. We are checking its status and will update you.",
         "Sales": "Thanks for your interest. Please confirm the quantity and delivery city so we can prepare a quote.",
         "Opening hours": "Thanks for your message. Our opening hours are [ADD HOURS]."}

def triage(row):
    text = row["message"]; hits = [k for k, p in RULES.items() if re.search(p, text, re.I)]
    order = re.search(r"\bORD-\d+\b", text, re.I); why = ""
    if re.search(URGENT, text, re.I): why = "Urgent or legal wording"
    elif not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", row["email"].strip()): why = "Email address looks wrong"
    elif not hits: why = "Topic not recognised"
    elif len(hits) > 1 and set(hits) != {"Refund or damage", "Delivery"}: why = "More than one topic"
    topic = hits[0] if hits else "Unknown"
    draft = "" if why else f"Hello {row['name']},\n\n" + REPLY[topic].format(order=f" ({order[0].upper()})" if order else "")
    return {"id": row["id"], "name": row["name"], "email": row["email"].strip().lower(), "topic": topic, "order": order[0].upper() if order else "",
            "action": "Person must handle" if why else "Approve draft", "reason": why, "message": text, "draft_reply": draft}

def process(rows):
    seen, out, skipped = set(), [], 0
    for r in rows:
        key = (r["email"].strip().lower(), " ".join(r["message"].lower().split()))
        if key in seen: skipped += 1; continue
        seen.add(key); out.append(triage(r))
    return sorted(out, key=lambda r: (r["reason"] != "Urgent or legal wording", r["action"] != "Person must handle")), skipped

def safe(v): return "'" + v if v[:1] in "=+-@" and v else v  # stops a message running as a spreadsheet formula

if __name__ == "__main__":
    with open(HERE / "inquiries.csv", encoding="utf-8-sig") as f: out, skipped = process(list(csv.DictReader(f)))
    with open(HERE / "review_queue.csv", "w", newline="", encoding="utf-8-sig") as f:
        w = csv.DictWriter(f, fieldnames=out[0]); w.writeheader(); w.writerows({k: safe(v) for k, v in r.items()} for r in out)
    print(f"{len(out)} in the queue, {sum(r['action'].startswith('Person') for r in out)} need a person, {skipped} duplicate skipped. Nothing was sent.")
