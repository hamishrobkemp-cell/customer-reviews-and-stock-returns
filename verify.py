"""Run from an exported copy. Verify the stock and benchmark marks and re-fit each forecast."""

import csv
import json
import math
import statistics as stats
from pathlib import Path

from analysis import check, rank

root = Path(__file__).resolve().parent
data = json.loads((root / "study.json").read_text())
with (root / "marks.csv").open() as f:
    marks = {(row["t"], row["month"]): row for row in csv.DictReader(f)}


def mark(ticker, date):
    record = marks[ticker, date[:7]]
    assert int(record["n"]) >= 3 and 3 * int(record["agree"]) >= 2 * int(record["n"])
    return float(record["mark"])


def verify():
    dates = sorted({m for t, m in marks if t == "SPY"})

    def prior(t, p):
        j = dates.index(p["start"][:7])
        a, b = (marks[t, dates[i]] for i in (j - 2, j - 1))
        assert max(a["filed"], b["filed"]) < p["start"]
        return 100 * (float(b["mark"]) / float(a["mark"]) - 1)

    for p in data["rows"]:

        def change(t, p=p):
            return 100 * (mark(t, p["end"]) / mark(t, p["start"]) - 1)

        assert abs(change("SPY") - p["spy"]) < 0.00001
        for r in p["stocks"]:
            if r["usable"]:
                assert abs(prior(r["t"], p) - r["lag"]) < 0.00001
                assert abs(prior("SPY", p) - r["lagSpy"]) < 0.00001
            assert r["known"] == max(
                marks[r["t"], p[k][:7]]["filed"] for k in ("start", "end")
            )
            assert math.isclose(r["now"] - r["before"], r["tone"], abs_tol=2e-9)
            assert abs(change(r["t"]) - r["ret"]) < 0.00001
            assert abs(mark(r["t"], p["start"]) - r["startPrice"]) < 0.00001
            assert abs(mark(r["t"], p["end"]) - r["endPrice"]) < 0.00001
    check(data)
    tests = [p for p in data["rows"] if p["test"]]
    for key in ["tone", "stars"]:

        def performance(skip="", key=key):
            observed = []
            for p in tests:
                ordered = rank(p["stocks"], key)
                count = len(ordered) // 4

                def mean(rows):
                    return stats.mean(r["ret"] for r in rows if r["t"] != skip)

                top = mean(ordered[:count])
                observed.append(
                    [top - p["spy"], top - mean(ordered), top - mean(ordered[-count:])]
                )
            return [stats.mean(col) for col in zip(*observed, strict=True)]

        print(
            key,
            "vs SPY, peers and bottom in points",
            *[round(i, 3) for i in performance()],
        )
        influence = sorted((performance(t)[1], t) for t in data["firms"])
        print(
            "Removing one stock at a time, peer spread ranges from",
            influence[0],
            "to",
            influence[-1],
        )


if __name__ == "__main__":
    verify()
