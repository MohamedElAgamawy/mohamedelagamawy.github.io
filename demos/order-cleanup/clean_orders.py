"""Cleans orders_raw.csv and builds orders_report.xlsx. Needs: pip install xlsxwriter"""
import csv, re
from collections import defaultdict
from datetime import datetime
from pathlib import Path
import xlsxwriter
HERE = Path(__file__).parent
CITY = {"cairo": "Cairo", "al qahira": "Cairo", "giza": "Giza", "el giza": "Giza", "alexandria": "Alexandria",
        "alex": "Alexandria", "mansoura": "Mansoura", "el mansoura": "Mansoura"}
STATUS = {"delivered": "Delivered", "cancelled": "Cancelled", "canceled": "Cancelled", "pending": "Pending"}
COLS = ["Order ID", "Order Date", "Customer", "Email", "City", "Product", "Qty", "Unit Price", "Status"]

def tidy(s): return " ".join(s.split())
def parse_date(s):
    for f in ("%Y-%m-%d", "%d/%m/%Y", "%d %b %Y"):
        try: return datetime.strptime(tidy(s), f)
        except ValueError: pass
def parse_qty(s):
    m = re.fullmatch(r"(\d+)(?: ?pcs)?", tidy(s).lower()); return int(m[1]) if m and int(m[1]) else None
def parse_price(s):
    m = re.fullmatch(r"(?:EGP )?(\d[\d,]*(?:\.\d+)?)", tidy(s)); return float(m[1].replace(",", "")) if m else None

def clean(raw):
    """Returns clean rows, exact duplicates removed, and rows a person must decide on."""
    ok, dup, review, by_id = [], [], [], defaultdict(list)
    for n, r in enumerate(raw, 2):
        v = [tidy(r["Order ID"]).upper(), parse_date(r["Order Date"]), tidy(r["Customer"]).title(), tidy(r["Email"]).lower(),
             CITY.get(tidy(r["City"]).lower()), tidy(r["Product"]).title(), parse_qty(r["Qty"]), parse_price(r["Unit Price"]),
             STATUS.get(tidy(r["Status"]).lower())]
        by_id[v[0]].append((n, r, v))
    for group in by_id.values():
        if any(g[2] != group[0][2] for g in group):
            review += [(n, r, "Same order ID with different details") for n, r, _ in group]; continue
        n, r, v = group[0]; dup += group[1:]
        bad = [COLS[i] for i in (1, 4, 6, 7, 8) if v[i] is None]
        if bad: review.append((n, r, "Missing or unreadable: " + ", ".join(bad)))
        else: ok.append(v)
    ok.sort(key=lambda v: (v[1], v[0])); review.sort(key=lambda x: x[0])
    return ok, dup, review

def build(raw, path):
    ok, dup, review = clean(raw); last = len(ok) + 1
    wb = xlsxwriter.Workbook(path); wb.formats[0].set_font_name("Arial"); wb.formats[0].set_font_size(10)
    F = lambda **k: wb.add_format({"font_name": "Arial", "font_size": 10, **k})
    title, head, body = F(bold=1, font_size=16), F(bold=1, bg_color="#17434B", font_color="white"), F()
    money, whole, day, wrap = F(num_format="#,##0"), F(num_format="0"), F(num_format="yyyy-mm-dd"), F(text_wrap=1, valign="top")
    S, C, N, T = (wb.add_worksheet(x) for x in ("Summary", "Clean orders", "Needs review", "What changed"))
    for c, h in enumerate(COLS + ["Line Total (EGP)"]): C.write(0, c, h.replace("Unit Price", "Unit Price (EGP)"), head)
    for i, v in enumerate(ok, 1):
        for c, x in enumerate(v):
            C.write_datetime(i, c, x, day) if c == 1 else C.write(i, c, x, money if c == 7 else body)
        C.write_formula(i, 9, f"=G{i+1}*H{i+1}", money, v[6] * v[7])
    C.freeze_panes(1, 1); C.autofilter(0, 0, last - 1, 9)
    for c, w in enumerate([12, 13, 22, 32, 13, 17, 7, 17, 12, 17]): C.set_column(c, c, w)
    rng = lambda c: f"'Clean orders'!${c}$2:${c}${last}"
    live = [v for v in ok if v[8] != "Cancelled"]; tot = lambda vs: sum(v[6] * v[7] for v in vs)
    S.hide_gridlines(2); S.set_column(0, 0, 32); S.set_column(1, 2, 16); S.set_column(3, 3, 3)
    S.write("A1", "Orders report, January to June 2026", title)
    S.write("A2", "Made-up demo data. Sales exclude cancelled orders and rows in Needs review.", body)
    r = 3
    for label, f, val in [("Sales (EGP)", f'=SUMIFS({rng("J")},{rng("I")},"<>Cancelled")', tot(live)),
                          ("Orders counted", f'=COUNTIFS({rng("I")},"<>Cancelled")', len(live)),
                          ("Average order (EGP)", "=IF(B5=0,0,B4/B5)", tot(live) / len(live))]:
        S.write(r, 0, label, body); S.write_formula(r, 1, f, money, val); r += 1
    def table(r, name, items, crit, pick):
        for c, h in enumerate([name, "Sales (EGP)", "Orders"]): S.write(r, c, h, head)
        for k, x in enumerate(items, r + 1):
            vs = [v for v in live if pick(v, x)]
            S.write_datetime(k, 0, x, F(num_format="mmm yyyy", align="left")) if isinstance(x, datetime) else S.write(k, 0, x, body)
            cr = crit(k + 1) + f',{rng("I")},"<>Cancelled"'
            S.write_formula(k, 1, f'=SUMIFS({rng("J")},{cr})', money, tot(vs)); S.write_formula(k, 2, f"=COUNTIFS({cr})", whole, len(vs))
        return r + len(items) + 2
    m0 = r + 1
    r = table(m0, "Month", [datetime(2026, m, 1) for m in range(1, 7)],
              lambda k: f'{rng("B")},">="&A{k},{rng("B")},"<"&EDATE(A{k},1)', lambda v, x: v[1].month == x.month)
    p0 = r; r = table(r, "Product", sorted({v[5] for v in ok}), lambda k: f'{rng("F")},A{k}', lambda v, x: v[5] == x)
    r = table(r, "City", sorted({v[4] for v in ok}), lambda k: f'{rng("E")},A{k}', lambda v, x: v[4] == x)
    for kind, a, n, t, at in [("column", m0, 6, "Sales by month (EGP)", "E4"), ("bar", p0, r and 5, "Sales by product (EGP)", "E20")]:
        ch = wb.add_chart({"type": kind})
        ch.add_series({"categories": ["Summary", a + 1, 0, a + n, 0], "values": ["Summary", a + 1, 1, a + n, 1], "fill": {"color": "#17807E"}, "gap": 60})
        ch.set_title({"name": t, "name_font": {"name": "Arial", "size": 12}}); ch.set_legend({"none": True}); ch.set_size({"width": 560, "height": 300})
        S.insert_chart(at, ch)
    for c, h in enumerate(["Raw file row", "Why it needs a decision"] + COLS): N.write(0, c, h, head)
    for i, (n, raw_row, why) in enumerate(review, 1):
        for c, x in enumerate([n, why] + [raw_row[k] for k in COLS]): N.write(i, c, x, body)
    N.freeze_panes(1, 0); N.set_column(0, 0, 13); N.set_column(1, 1, 38); N.set_column(2, 10, 19)
    T.set_column(0, 0, 44); T.set_column(1, 1, 12); T.set_column(2, 2, 60)
    for c, h in enumerate(["Check", "Rows", "Notes"]): T.write(0, c, h, head)
    facts = [("Rows in the raw file", len(raw), ""), ("Clean orders kept", len(ok), ""), ("Exact duplicates removed", len(dup), "Same order ID and same details after cleaning"),
             ("Rows sent to Needs review", len(review), "Nothing was guessed. These need a decision from the client.")]
    for i, f in enumerate(facts, 1):
        for c, x in enumerate(f): T.write(i, c, x, wrap)
    T.write(5, 0, "Rows not accounted for (should be 0)", wrap); T.write_formula(5, 1, "=B2-B3-B4-B5", whole, 0)
    T.write(6, 0, "Clean orders with no email", wrap); T.write_formula(6, 1, f'=COUNTBLANK({rng("D")})', whole, sum(not v[3] for v in ok))
    for i, x in enumerate(["Dates such as 05/03/2026 were read as day/month/year.", "Prices without a currency were treated as EGP.",
                           "City spellings were merged, for example Alex to Alexandria.", "Names, products and statuses were put in one consistent style."], 8): T.write(i, 0, x, F())
    T.write(7, 0, "Rules used", F(bold=1)); wb.close()
    return ok, dup, review

if __name__ == "__main__":
    raw = list(csv.DictReader(open(HERE / "orders_raw.csv", encoding="utf-8-sig")))
    ok, dup, review = build(raw, HERE / "orders_report.xlsx")
    print(f"{len(raw)} raw = {len(ok)} clean + {len(dup)} duplicates + {len(review)} to review")
