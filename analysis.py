"""Replicable part of the public study. Input is the aggregate filing and review panel."""

import json
import statistics
from math import log
from pathlib import Path

import numpy as np
from sklearn.linear_model import Ridge
from sklearn.preprocessing import StandardScaler


def features(rows, names, stage):
    """Use only lagged stocks, market and known fundamentals before adding reviews."""
    result = []
    for r in rows:
        values = [r["growth"], r["lag"], r["lagSpy"]] + [
            int(r["t"] == t) for t in names
        ]
        if stage > 0:
            values.extend([log(r["n"]), r["stars"]])
        if stage > 1:
            values.append(r["tone"])
        result.append(values)
    return np.asarray(result, dtype=float)


def predict(history, period):
    # A decision never uses its own subsequent return. Training exits must already be public.
    pairs = [
        (p["start"], r)
        for p in history
        if p["start"] < period["start"]
        for r in p["stocks"]
        if r["usable"]
        and r["known"]
        and r["known"] < period["start"]
        and r["ret"] is not None
    ]
    now = [r for r in period["stocks"] if r["usable"]]
    train = [r for _, r in pairs]
    if len(train) < 60 or len({d for d, _ in pairs}) < 3 or not now:
        return {}, len(train)
    names = sorted({r["t"] for r in train})
    y = np.array([r["ret"] for r in train])
    out = {r["t"]: [] for r in now}
    for stage in range(3):
        scaler = StandardScaler()
        fit = Ridge(alpha=100).fit(
            scaler.fit_transform(features(train, names, stage)), y
        )
        for row, value in zip(
            now, fit.predict(scaler.transform(features(now, names, stage))), strict=True
        ):
            out[row["t"]].append(round(float(value), 7))
    return out, len(train)


def rank(rows, key="tone"):
    return sorted(rows, key=lambda r: (-r[key], r["t"]))


def check(data):
    test = [p for p in data["rows"] if p["test"]]
    assert len(test) == 10
    returns = []
    forecasts = []
    for p in data["rows"]:
        assert len(p["stocks"]) == len({r["t"] for r in p["stocks"]})
        for r in p["stocks"]:
            if r["usable"]:
                assert r["filed"] < p["start"] and r["lagDate"] < p["start"]
            assert r["ret"] is None or r["known"] > p["end"]
        if not p["test"]:
            continue
        fit, k = predict(data["rows"], p)
        assert p["training"] == k and len(p["stocks"]) >= 12
        for r in p["stocks"]:
            saved = r.get("forecast")
            if saved is not None:
                assert np.allclose(saved, fit[r["t"]], atol=0.00001)
                forecasts.append([abs(i - r["ret"]) for i in [0] + saved])
            else:
                assert r["t"] not in fit
        assert all(r["ret"] is not None for r in p["stocks"])
        top = rank(p["stocks"])[: len(p["stocks"]) // 4]
        returns.append((statistics.mean(r["ret"] for r in top), p["spy"]))
    gap = [a - b for a, b in returns]
    print(
        "Portfolio and SPY from $100",
        np.round(np.prod(1 + np.asarray(returns) / 100, axis=0) * 100, 2),
    )
    print(
        "Mean gap in points",
        round(statistics.mean(gap), 3),
        "ahead",
        sum(x > 0 for x in gap),
        "of",
        len(gap),
    )
    print(
        "Replays",
        len(forecasts),
        "mean absolute misses in points for flat, controls, ratings and text",
        np.round(np.mean(forecasts, axis=0), 3),
    )


if __name__ == "__main__":
    check(json.loads((Path(__file__).parent / "study.json").read_text()))
