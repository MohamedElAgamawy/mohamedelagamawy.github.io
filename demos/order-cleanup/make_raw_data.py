"""Creates a messy, made-up order export for the demo. No real customers."""
import csv, random
from datetime import date, timedelta
from pathlib import Path
R = random.Random(7)
FIRST = "Mona Karim Salma Omar Nour Tarek Hana Youssef Dina Ali".split()
LAST = "Demo Sample Example Test Placeholder".split()
CITY = {"Cairo": ["Cairo", "cairo ", "CAIRO", "Al Qahira"], "Giza": ["Giza", "giza", "El Giza"],
        "Alexandria": ["Alexandria", "Alex", "ALEXANDRIA "], "Mansoura": ["Mansoura", "mansoura", "El Mansoura"]}
PROD = {"Desk Lamp": 450, "Office Chair": 3200, "Standing Desk": 8900, "Monitor Arm": 1450, "Cable Tray": 280}
rows = []
for i in range(300):
    d = date(2026, 1, 1) + timedelta(days=R.randrange(181))
    f, l = R.choice(FIRST), R.choice(LAST)
    p = R.choice(list(PROD)); price = PROD[p]; q = R.choice([1, 1, 1, 2, 2, 3, 4])
    rows.append([f"ORD-{1001+i}", R.choice([d.isoformat(), d.strftime("%d/%m/%Y"), d.strftime("%d %b %Y")]),
        R.choice([f"{f} {l}", f"  {f.upper()} {l.upper()}", f"{f.lower()}  {l.lower()} "]),
        R.choice([f"{f}.{l}@example.com".lower(), f"{f}.{l}@EXAMPLE.com "]),
        R.choice(CITY[R.choice(list(CITY))]), R.choice([p, p.lower(), p.upper() + " "]),
        R.choice([str(q), f"{q} pcs", f" {q}"]), R.choice([str(price), f"EGP {price:,.2f}", f"{price:,}"]),
        R.choice(["Delivered"] * 6 + ["delivered ", "DELIVERED", "Cancelled", "canceled", "Pending"])])
for i, col, val in [(12, 6, ""), (47, 7, ""), (88, 1, "31/02/2026"), (133, 6, "two?"), (201, 7, "TBC"), (260, 1, "")]:
    rows[i][col] = val
for i in (20, 75, 170, 240): rows[i][3] = ""
dupes = [list(rows[i]) for i in R.sample(range(150, 200), 14)]
clash = list(rows[60]); clash[6] = "9"
rows += dupes + [clash]; R.shuffle(rows)
with open(Path(__file__).with_name("orders_raw.csv"), "w", newline="", encoding="utf-8-sig") as fh:
    w = csv.writer(fh); w.writerow(["Order ID", "Order Date", "Customer", "Email", "City", "Product", "Qty", "Unit Price", "Status"]); w.writerows(rows)
print(len(rows), "raw rows written")
