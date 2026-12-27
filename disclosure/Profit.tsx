"use client";
import React, { useState } from "react";
import { usd } from "../tape/model";
export const quarter =
  "https://www.sec.gov/Archives/edgar/data/1101396/000110139623000005/dla-20230401.htm";
export const release =
  "https://www.sec.gov/Archives/edgar/data/1101396/000143774923012563/ex_510887.htm";
// USD millions, as filed. Keep the statements at their reported precision.
const oldSales = 131.698,
  sales = 110.335,
  oldGross = 33.522,
  gross = 16.209,
  oldMargin = (100 * oldGross) / oldSales,
  margin = (100 * gross) / sales,
  costs = gross + 5.354,
  scale = ((sales - oldSales) * oldMargin) / 100,
  squeeze = gross - oldGross - scale;
const exact = (v: number) =>
  (v < 0 ? "−" : "") + "$" + Math.abs(v).toFixed(3) + "m";
const mm = (v: number) => usd(v) + "m";
export default function Profit() {
  const [growth, setGrowth] = useState(0),
    [delta, setDelta] = useState(0);
  const revenue = sales * (1 + growth / 100),
    rate = margin + delta,
    operating = (revenue * rate) / 100 - costs;
  return (
    <div className="business">
      <div className="ledger">
        <div>
          <span>Gross profit a year earlier</span>
          <b>{exact(oldGross)}</b>
        </div>
        <div>
          <span>Lower sales at the earlier margin</span>
          <b>{exact(scale)}</b>
        </div>
        <div>
          <span>Lower margin at the new sales level</span>
          <b>{exact(squeeze)}</b>
        </div>
        <div className="pos">
          <span>Gross profit this quarter</span>
          <b>{exact(gross)}</b>
        </div>
      </div>
      <p>
        Of the {exact(oldGross - gross)} drop,{" "}
        {((100 * squeeze) / (gross - oldGross)).toFixed(0)}% came from the
        narrower margin in this calculation. Changing sales first assigns the
        combined effect to margin. The calculation alone cannot establish what
        caused the decline.
      </p>
      <h3>What would it take to break even?</h3>
      <p>
        Start with Delta’s reported quarter. Move sales or gross margin and hold
        the remaining net operating costs at {mm(costs)}.
      </p>
      <label>
        Sales change{" "}
        <strong>
          {growth > 0 ? "+" : ""}
          {growth}%
        </strong>
        <input
          aria-label="Sales change"
          type="range"
          min={-25}
          max={40}
          value={growth}
          onChange={(e) => setGrowth(+e.target.value)}
        />
      </label>
      <label>
        Gross margin <strong>{rate.toFixed(2)}%</strong>
        <input
          aria-label="Gross margin change in percentage points"
          aria-valuetext={rate.toFixed(2) + " percent"}
          type="range"
          min={-6}
          max={14}
          step={0.1}
          value={delta}
          onChange={(e) => setDelta(+e.target.value)}
        />
      </label>
      <div className="ledger" aria-live="polite">
        <div>
          <span>Sales × margin</span>
          <b>
            {mm(revenue)} × {rate.toFixed(2)}%
          </b>
        </div>
        <div>
          <span>Gross profit</span>
          <b>{mm(operating + costs)}</b>
        </div>
        <div className="pos">
          <span>
            {growth === 0 && delta === 0 ? "Reported" : "Scenario"} operating{" "}
            {operating < 0 ? "loss" : "profit"}
          </span>
          <b>{mm(operating)}</b>
        </div>
        <div>
          <span>Break-even gross margin</span>
          <b>{((100 * costs) / revenue).toFixed(2)}%</b>
        </div>
      </div>
      <button
        className="arrow"
        onClick={() => {
          setGrowth(0);
          setDelta(0);
        }}
      >
        Reset to reported quarter
      </button>
      <p className="muted">
        Illustrative sensitivity in USD millions. Figures use unrounded inputs.{" "}
        <a href={quarter} target="_blank" rel="noreferrer">
          Delta Apparel 10-Q ↗
        </a>
      </p>
    </div>
  );
}
