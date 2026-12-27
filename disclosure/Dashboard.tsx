"use client";
import React, { useState } from "react";
import Shell from "../tape/Shell";
import Plot, { accent, pearl } from "../tape/Plot";
import { JIN_PAPER, n, day, percent, sign, usd } from "../tape/model";
import Profit, { release } from "./Profit";
import study from "../study.json";
import diagnostics from "../tape/review-metrics.json";

type Stock = {
  t: string;
  n: number;
  prev: number;
  before: number;
  now: number;
  tone: number;
  stars: number;
  startPrice: number;
  endPrice: number;
  ret: number;
  known: string;
  registrants: number[];
  agree: number[];
  growth: number | null;
  filed: string | null;
  fiscal: string | null;
  lag: number | null;
  lagSpy: number | null;
  lagDate: string | null;
  forecast?: number[] | null;
};
type Period = {
  q: string;
  start: string;
  end: string;
  spy: number;
  stocks: Stock[];
  training: number;
};
const periods = study.rows.filter((p) => p.test) as Period[];
const firms: Record<string, string> = study.firms;
const names = Object.keys(firms);
const observations = periods.flatMap((p) => p.stocks);
const predictions = observations.filter((x) => x.forecast);
const totals = observations.reduce((s, r) => s + r.n, 0);
const avg = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
const wealth = (returns: number[]) =>
  returns.reduce((a, v) => [...a, a[a.length - 1] * (1 + v / 100)], [100]);
const benchmark = ["SPY", "All peers", "Bottom group"];
const tests = ["Review language", "Star ratings"];
const model = [
  "Unchanged price",
  "Sales & past returns",
  "Add stars & count",
  "Add review language",
];
const metric = (i: number) =>
  avg(
    predictions.map((r) =>
      Math.abs(r.ret - (i === 0 ? 0 : r.forecast![i - 1])),
    ),
  );
const code = (t: string) => (t === "GAP" ? "GPS" : t === "VSXY" ? "VSCO" : t);
const dates = [periods[0].start, ...periods.map((p) => p.end)].map((v) =>
  day(v, true),
);
const track = (key: "tone" | "stars", skip = "") =>
  periods.map((p) => {
    const ordered = [...p.stocks].sort(
        (a, b) => b[key] - a[key] || a.t.localeCompare(b.t),
      ),
      cut = Math.floor(ordered.length / 4);
    const keep = (r: Stock) => r.t !== skip;
    const top = ordered.slice(0, cut).filter(keep),
      bottom = ordered.slice(-cut).filter(keep),
      all = ordered.filter(keep);
    const mean = (rows: Stock[]) => avg(rows.map((x) => x.ret));
    return {
      top,
      all,
      bottom,
      selected: mean(top),
      bench: [p.spy, mean(all), mean(bottom)],
    };
  });
const main = track("tone");
const gap = (rows: ReturnType<typeof track>, j: number) =>
  avg(rows.map((p) => p.selected - p.bench[j]));
const wins = (rows: ReturnType<typeof track>, j: number) =>
  rows.filter((p) => p.selected > p.bench[j]).length;
function Controls({
  values,
  choice,
  change,
}: {
  values: string[];
  choice: number;
  change: (i: number) => void;
}) {
  return (
    <div className="rail">
      {values.map((a, i) => (
        <button key={a} aria-pressed={choice === i} onClick={() => change(i)}>
          {a}
        </button>
      ))}
    </div>
  );
}
function PeriodPicker({
  i,
  select,
  stock,
}: {
  i: number;
  select: (v: number) => void;
  stock?: string;
}) {
  return (
    <select
      aria-label="Start date"
      value={i}
      onChange={(e) => select(+e.target.value)}
    >
      {periods.map((p, j) => (
        <option
          key={j}
          disabled={!!stock && !p.stocks.some((x) => x.t === stock)}
          value={j}
        >
          {day(p.start, true)} – {day(p.end, true)}
        </option>
      ))}
    </select>
  );
}
function Table({ rows }: { rows: [string, string][] }) {
  return (
    <div className="ledger">
      {rows.map(([a, b]) => (
        <div key={a}>
          <span>{a}</span>
          <b>{b}</b>
        </div>
      ))}
    </div>
  );
}
function Market({
  i,
  select,
  open,
  view,
}: {
  i: number;
  select: (i: number) => void;
  open: (v: number) => void;
  view: (t: string) => void;
}) {
  const [signal, setSignal] = useState(0),
    [compare, setCompare] = useState(0),
    [skip, setSkip] = useState(""),
    [all, setAll] = useState(false);
  const key = signal === 0 ? "tone" : "stars",
    rows = track(key, skip),
    base = track(key),
    quarter = rows[i],
    period = periods[i];
  const selected = wealth(rows.map((p) => p.selected)),
    control = wealth(rows.map((p) => p.bench[compare])),
    name = benchmark[compare];
  const diff = gap(rows, compare),
    count = wins(rows, compare),
    filtered = !!skip;
  const spread = gap(main, 1),
    sector = avg(main.map((p) => p.bench[1] - p.bench[0]));
  const leaf = gap(track("tone", "LE"), 1);
  return (
    <>
      <section className="opening">
        <div className="kicker">
          Independent research in progress <span>/</span> 2021–23 <span>/</span>{" "}
          {names.length} companies
        </div>
        <h1>Can better reviews help pick stocks?</h1>
        <p>
          When a runner complains that a shoe wore out early, I wonder if
          they’ll buy another pair. I ranked footwear and apparel companies by
          how much their reviews improved, then tracked their stocks for three
          months.
        </p>
        <p className="headline">
          <strong>
            The top group beat its peers in {wins(main, 1)} of 10 quarters
          </strong>{" "}
          and the S&amp;P 500 tracker in {wins(main, 0)}. Try switching the
          benchmark.
        </p>
      </section>
      <section
        className="plate"
        id="performance"
        aria-label="Portfolio results"
      >
        <div className="headrow">
          <select
            aria-label="Rank companies by"
            value={signal}
            onChange={(e) => setSignal(+e.target.value)}
          >
            {tests.map((v, i) => (
              <option key={v} value={i}>
                {v}
              </option>
            ))}
          </select>
          <Controls values={benchmark} choice={compare} change={setCompare} />
        </div>
        <div className="duo">
          <div className="plot">
            <div className="plot-head">
              <h2>Value of $100</h2>
              <span>Apr 2021 – Oct 2023</span>
            </div>
            <div className="keys">
              <span>
                <i />
                Top 25% <b>{usd(selected.at(-1)!)}</b>
              </span>
              <span className="pale-key">
                <i />
                {name} <b>{usd(control.at(-1)!)}</b>
              </span>
            </div>
            <Plot
              lines={[
                { title: "Top 25%", color: accent, points: selected },
                { title: name, color: pearl, points: control, dashed: true },
              ]}
              dates={dates}
              selected={i + 1}
              onSelect={(v) => select(v - 1)}
            />
          </div>
          <aside className="take" aria-live="polite">
            <span>Average quarterly gap vs {name}</span>
            <div className="jumbo pos">
              {sign(diff)} <small>points</small>
            </div>
            <p>
              The top 25% by change in {signal ? "star rating" : "review tone"}{" "}
              {diff > 0 ? "beat" : "trailed"}{" "}
              {
                [
                  "SPY (an S&P 500 fund)",
                  "the full group of eligible stocks",
                  "the 25% with the weakest changes",
                ][compare]
              }{" "}
              in {diff > 0 ? count : rows.length - count} of {rows.length}{" "}
              quarters.
            </p>
            <Table
              rows={[
                ["Mean top return", percent(avg(rows.map((p) => p.selected)))],
                [name, percent(avg(rows.map((p) => p.bench[compare])))],
                ["Quarters ahead", count + " / " + rows.length],
              ]}
            />
            <button className="arrow" onClick={() => open(3)}>
              How I measured returns →
            </button>
          </aside>
        </div>
        <div className="footline">
          <span>
            SEC fund filings · Estimated price returns only · Equal weights · No
            dividends or costs
          </span>
          <a href="#holdings">See {dates[i]} holdings ↓</a>
        </div>
      </section>
      <section className="compare">
        <div>
          <h2>Why the benchmark matters</h2>
          <p>
            Across all ten periods, the average eligible stock trailed SPY by{" "}
            {Math.abs(sector).toFixed(2)} points a quarter. Better reviews
            picked stocks that lost less on average. The difference was too
            small to overcome the weakness across the group.
          </p>
          <div className="scoretable">
            <div>
              <span>Review language · All companies</span>
              <b>Avg. gap</b>
            </div>
            {[
              ["All peers vs SPY", sector],
              ["Top group vs all peers", spread],
              ["Top group vs SPY", gap(main, 0)],
            ].map(([a, b]) => (
              <div key={a}>
                <span>{a}</span>
                <b>{sign(+b)} pp</b>
              </div>
            ))}
          </div>
          <p className="muted">
            One percentage point (pp) is the gap between 4% and 5%. The chart
            compounds returns. The table averages quarterly gaps.
          </p>
        </div>
        <div>
          <h2>How much did one stock matter?</h2>
          <p>
            Removing Lands’ End cuts the review group’s lead over peers from{" "}
            {spread.toFixed(2)} to {leaf.toFixed(2)} points. Ten quarters give
            us little evidence that the lead will persist.
          </p>
          <div className="actions">
            <button
              className="arrow"
              onClick={() => {
                setCompare(1);
                setSignal(0);
                setSkip("LE");
                document.getElementById("performance")?.scrollIntoView();
              }}
            >
              Try without Lands’ End →
            </button>
            <select
              aria-label="Exclude one company"
              value={skip}
              onChange={(e) => setSkip(e.target.value)}
            >
              <option value="">Include every company</option>
              {names.map((t) => (
                <option key={t} value={t}>
                  Exclude {firms[t]}
                </option>
              ))}
            </select>
          </div>
          <p className="muted">
            Exclusions update the chart and holdings only. I keep the original
            ranks and split the weight across the remaining stocks.
          </p>
        </div>
      </section>
      <section className="rank" id="holdings">
        <div className="heading">
          <h2>Inside the portfolio</h2>
          <PeriodPicker i={i} select={select} />
        </div>
        <p>
          {period.q} reviews · {quarter.top.length} top stocks returned{" "}
          <strong>{percent(quarter.selected)}</strong> against{" "}
          {percent(quarter.bench[compare])} for {name}. Select a company for its
          forecast.
        </p>
        <div className="stocktable">
          <div>
            <span>Company</span>
            <span>Titles</span>
            <span>{signal ? "Stars Δ" : "Tone Δ"}</span>
            <span>Sales YoY</span>
            <span>3M return</span>
          </div>
          {(all ? quarter.all : quarter.top).map((x) => (
            <button key={x.t} onClick={() => view(x.t)}>
              <span>{firms[x.t]} ↗</span>
              <span>{n(x.n)}</span>
              <span>{sign(x[key], 3)}</span>
              <span>{x.growth === null ? "—" : percent(x.growth, 1)}</span>
              <span>{percent(x.ret, 1)}</span>
            </button>
          ))}
        </div>
        <button className="arrow" onClick={() => setAll(!all)}>
          {all
            ? "Show top group only"
            : "See all " + quarter.all.length + " companies"}
        </button>
        <p className="muted">
          Changes compare the review quarter with the prior year of titles.
          Sales compare the latest available fiscal quarter with a year earlier.
          A dash means sales were unavailable.
        </p>
      </section>
      <section className="compare">
        <div>
          <h2>Can the model price one stock?</h2>
          <p>
            Across {predictions.length} historical estimates, holding the price
            flat beat every model I tried here.
          </p>
          <button className="arrow" onClick={() => view("NKE")}>
            Inspect Nike’s forecast →
          </button>
        </div>
        <div>
          <h2>What did customers miss?</h2>
          <p>
            Delta Apparel’s reviews improved while its gross profit fell by more
            than half.
          </p>
          <button className="arrow" onClick={() => open(2)}>
            Change sales and margins →
          </button>
        </div>
      </section>
      {(filtered || signal !== 0 || compare !== 0) && (
        <div className="selection">
          Chart · {tests[signal]} vs {name}
          {filtered ? " · Excludes " + firms[skip] : ""}{" "}
          <button
            className="arrow"
            onClick={() => {
              setSkip("");
              setSignal(0);
              setCompare(0);
            }}
          >
            Reset
          </button>
        </div>
      )}
    </>
  );
}
function Replay({
  i,
  select,
  stock,
  view,
  open,
}: {
  i: number;
  select: (j: number) => void;
  stock: string;
  view: (t: string) => void;
  open: (j: number) => void;
}) {
  const [raw, setRaw] = useState(true),
    p = periods[i],
    r = p.stocks.find((x) => x.t === stock)!;
  const start = raw ? r.startPrice : 100,
    price = (v: number) => start * (1 + v / 100),
    vals = [0, ...(r.forecast || []), r.ret];
  const lo = Math.min(...vals) - 2,
    hi = Math.max(...vals) + 2,
    pct = (v: number) => (100 * (v - lo)) / (hi - lo);
  const estimates = vals.map(price);
  return (
    <>
      <section className="opening">
        <div className="kicker">
          Historical forecast <span>/</span> {day(p.start)} – {day(p.end)}
        </div>
        <h1>{firms[stock]} over three months</h1>
        <p>
          {n(r.n)} review titles averaged {r.now.toFixed(3)} in {p.q}, compared
          with {r.before.toFixed(3)} across {n(r.prev)} titles in the prior
          year. The tone score runs from −1 to +1. A change of {sign(r.tone, 3)}{" "}
          is one input to the model.
        </p>
      </section>
      <section className="plate">
        <div className="headrow">
          <select
            aria-label="Company"
            value={stock}
            onChange={(e) => view(e.target.value)}
          >
            {names.map((t) => (
              <option key={t} value={t}>
                {firms[t]} ({code(t)})
              </option>
            ))}
          </select>
          <PeriodPicker i={i} select={select} stock={stock} />
        </div>
        <div className="duo">
          <div className="plot">
            <div className="plot-head">
              <h2>Starting at {usd(start)}</h2>
              <Controls
                values={["Per share", "From $100"]}
                choice={raw ? 0 : 1}
                change={(v) => setRaw(v === 0)}
              />
            </div>
            <div className="dots">
              {vals.map((v, j) => (
                <div key={j} className={j === vals.length - 1 ? "real" : ""}>
                  <span>
                    {j === vals.length - 1 ? "Observed value" : model[j]}
                  </span>
                  <div>
                    <i style={{ left: pct(0) + "%" }} />
                    <b style={{ left: pct(v) + "%" }} />
                  </div>
                  <strong>{usd(estimates[j])}</strong>
                </div>
              ))}
            </div>
            <p className="muted">
              {r.forecast
                ? "Each row adds a layer of information. The vertical tick marks the starting value. The final row shows what happened."
                : "I couldn’t verify comparable, timely sales for this date. Only the unchanged benchmark and observed result are shown."}
            </p>
          </div>
          <aside className="take">
            <span>Three-month stock return</span>
            <div className="jumbo pos">{percent(r.ret)}</div>
            <p>
              {r.forecast ? (
                <>
                  Adding the words moved the estimate from {usd(estimates[2])}{" "}
                  to {usd(estimates[3])}. It finished{" "}
                  {usd(Math.abs(estimates[3] - estimates[4]))}{" "}
                  {estimates[3] > estimates[4] ? "above" : "below"} the observed
                  value.
                </>
              ) : (
                "This company still contributes to the review portfolio."
              )}
            </p>
            <Table
              rows={[
                ["SPY return", percent(p.spy)],
                [
                  "Latest sales growth",
                  r.growth === null ? "Unavailable" : percent(r.growth),
                ],
                [
                  "Prior stock return",
                  r.lag === null ? "Unavailable" : percent(r.lag),
                ],
                [
                  "Prior SPY return",
                  r.lagSpy === null ? "Unavailable" : percent(r.lagSpy),
                ],
              ]}
            />
            <button className="arrow" onClick={() => open(3)}>
              What was known then? →
            </button>
          </aside>
        </div>
        <div className="footline">
          Per-share figures are historical estimates from fund holdings, before
          later splits. No live quotes. Disabled dates lack review coverage.
        </div>
      </section>
      <section className="compare">
        <div>
          <h2>Which forecast came closest overall?</h2>
          <p>
            Across {predictions.length} matched forecasts, review language
            reduced the average miss by only{" "}
            {(metric(2) - metric(3)).toFixed(2)} percentage points versus stars
            and count. Leaving the price unchanged did best.
          </p>
          <p className="muted">
            An estimate of +5% when the stock lost 3% misses by 8 points. Each
            forecast gets the same weight.
          </p>
        </div>
        <div className="scoretable">
          <div>
            <span>Forecast</span>
            <b>Average miss</b>
          </div>
          {model.map((a, j) => (
            <div className={j === 0 ? "pos" : ""} key={j}>
              <span>{a}</span>
              <b>{metric(j).toFixed(2)} pp</b>
            </div>
          ))}
        </div>
      </section>
      <section className="rank">
        <h2>Check the dates</h2>
        <p>
          {r.filed && r.fiscal
            ? "Sales for the quarter ending " +
              day(r.fiscal) +
              " were available by " +
              day(r.filed) +
              ". "
            : "Comparable quarterly sales were missing. "}
          Earlier returns cover three months ending one quarter before the
          start.{" "}
          {r.lagDate &&
            "The funds had filed those values by " + day(r.lagDate) + ". "}
          The model could train on {p.training} earlier results.
        </p>
        <p>
          At the start, {r.agree[0]} of {r.registrants[0]} fund registrants
          agreed within tolerance on {usd(r.startPrice)} per share. At the end,{" "}
          {r.agree[1]} of {r.registrants[1]} agreed on {usd(r.endPrice)}. The
          last supporting filing arrived {day(r.known)}. I used these later
          reports to score the outcome. Only earlier data went into the return
          estimates.
        </p>
      </section>
    </>
  );
}
function Case({ inspect }: { inspect: () => void }) {
  const r = periods
    .find((p) => p.q === "2023Q1")!
    .stocks.find((x) => x.t === "DLA")!;
  return (
    <>
      <section className="opening">
        <div className="kicker">
          Delta Apparel <span>/</span> Quarter ended April 1, 2023
        </div>
        <h1>Better reviews, thinner margins</h1>
        <p>
          Review tone rose from {r.before.toFixed(3)} to {r.now.toFixed(3)}. A
          customer could like the product and still have no idea what it cost to
          make. Gross margin fell from 25.5% to 14.7% year over year.
        </p>
      </section>
      <section className="plate">
        <div className="duo">
          <div className="plot">
            <h2>Where did the profit go?</h2>
            <Profit />
          </div>
          <aside className="take case">
            <h2>What was knowable on April 28?</h2>
            <p>
              Delta’s{" "}
              <a
                href="https://www.sec.gov/Archives/edgar/data/1101396/000156276223000041/dla-20221231.htm"
                target="_blank"
                rel="noreferrer"
              >
                February filing ↗
              </a>{" "}
              showed sales down 3.1% from a year earlier. The value of inventory
              had risen from{" "}
              <a
                href="https://www.sec.gov/Archives/edgar/data/1101396/000143774922002740/dla20220124_10q.htm"
                target="_blank"
                rel="noreferrer"
              >
                $183.1m ↗
              </a>{" "}
              to $258.9m.
            </p>
            <Table
              rows={[
                ["Inventory growth", percent((258.891 / 183.058 - 1) * 100, 1)],
                ["Sales growth", percent(r.growth!, 1)],
              ]}
            />
            <p>
              Were goods piling up, or did each item cost more to make? I’d
              check unit volumes and markdowns before treating better reviews as
              a reason to buy.
            </p>
            <h2>What happened next?</h2>
            <p>
              In its{" "}
              <a href={release} target="_blank" rel="noreferrer">
                May 4 release ↗
              </a>
              , management cited production cuts and higher input costs. The
              stock fell from {usd(r.startPrice)} to {usd(r.endPrice)} between
              April 28 and July 31.
            </p>
            <div className="jumbo pos">{percent(r.ret)}</div>
            <p>
              I chose this example in hindsight. The review and operating
              periods overlap. The forecast used sales growth. It did not use
              inventory or the later margin report.
            </p>
            <button className="arrow" onClick={inspect}>
              See the April forecast →
            </button>
          </aside>
        </div>
      </section>
    </>
  );
}
function Methods() {
  return (
    <div className="story">
      <section className="opening">
        <div className="kicker">
          Research notes <span>/</span> December 2026
        </div>
        <h1>From a review to a return</h1>
        <p>
          <a href={JIN_PAPER} target="_blank" rel="noreferrer">
            Shunyao Jin’s study ↗
          </a>{" "}
          asked whether changes in product reviews contained information about
          companies. I adapted that idea to a smaller industry sample. The
          paper’s risk-adjusted long–short result and my equal-weight comparison
          answer different questions.
        </p>
      </section>
      <article>
        <h2>What changed in the reviews?</h2>
        <p>
          I matched brands from{" "}
          <a
            href="https://amazon-reviews-2023.github.io/"
            target="_blank"
            rel="noreferrer"
          >
            UC San Diego’s Amazon Reviews 2023 ↗
          </a>{" "}
          to their parent companies. The ten test periods include {n(totals)}{" "}
          current-quarter titles. Each gets +1, 0 or −1. I subtract the average
          for the previous four quarters from the latest quarter’s average,
          weighting each title equally.
        </p>
        <p>
          I trained a Naive Bayes classifier on {n(diagnostics.training)}{" "}
          pre-2017 titles using stars as approximate labels. It found{" "}
          {(100 * diagnostics.score.recall).toFixed(0)}% of low-rated reviews in
          a separate 2017 check, but only{" "}
          {(100 * diagnostics.score.precision).toFixed(0)}% of flagged reviews
          actually had one or two stars. Jin used human labels. My independent
          human check is still pending.
        </p>
        <details>
          <summary>Who qualified?</summary>
          <p>
            From 39 candidates I found {names.length} eligible US
            exchange-listed stocks over this period. I required 30 titles
            covering three months and five products, no product over 40%, and
            120 titles across all four prior quarters. Both HOKA and UGG had to
            pass. After the HEYDUDE acquisition both Crocs brands needed
            sufficient history. Product mix, missing brands, shipping complaints
            and hindsight in selecting companies can distort the result.
          </p>
        </details>
      </article>
      <article>
        <h2>How did I compare stocks?</h2>
        <p>
          I waited a month after the review quarter, ranked eligible stocks and
          equally weighted the best quarter, rounding down. I compared
          three-month price changes with{" "}
          <a
            href="https://www.ssga.com/us/en/individual/etfs/state-street-spdr-sp-500-etf-trust-spy"
            target="_blank"
            rel="noreferrer"
          >
            SPY ↗
          </a>
          , the entire eligible group including the top stocks, and the bottom
          quarter. Both the top and bottom refer to changes, even when every
          score falls.
        </p>
        <p>
          I reconstructed prices from{" "}
          <a
            href="https://www.sec.gov/data-research/sec-markets-data/form-n-port-data-sets"
            target="_blank"
            rel="noreferrer"
          >
            SEC Form N-PORT ↗
          </a>
          . Divide a fund’s reported dollars by the shares held. Take the median
          within each registrant, then the median across registrants. At least
          three must report and two thirds must agree within two cents or 0.1%,
          whichever is larger.
        </p>
        <p>
          These estimates arrive later. Funds may use the same pricing source. I
          use them to measure outcomes, with no dividends, costs or guarantee of
          an executable price. SPY can differ from the S&amp;P 500 index. The
          filing window and coverage rules limit the sample.
        </p>
      </article>
      <article>
        <h2>Did words improve price forecasts?</h2>
        <p>
          I used earlier stock and market returns and the latest year-over-year
          sales growth available from{" "}
          <a
            href="https://www.sec.gov/search-filings/edgar-application-programming-interfaces"
            target="_blank"
            rel="noreferrer"
          >
            SEC company filings ↗
          </a>
          . A regression pools the firms, accounts for company differences and
          shrinks noisy estimates. I then added the star change and log title
          count, followed by language.
        </p>
        <p>
          Each quarter I refit on earlier results already filed. Sales had to be
          filed before the start and cover a quarter that ended within the prior
          185 days. The prior returns end one quarter early to allow time to
          file. Of {observations.length} stock observations,{" "}
          {observations.length - predictions.length} lacked the inputs for a
          full forecast.
        </p>
        <p>
          This is a retrospective second look at dates I had already studied.
          The stocks share ten market periods. A few names, industry exposure
          and the pandemic recovery could drive results. I wouldn’t trade on
          this evidence.
        </p>
      </article>
      <article>
        <h2>Did one quarter decide the answer?</h2>
        <p>
          I removed one quarter at a time. The average lead over peers ranged
          from{" "}
          {Math.min(
            ...main.map((_, i) =>
              gap(
                main.filter((_, j) => i !== j),
                1,
              ),
            ),
          ).toFixed(2)}{" "}
          to{" "}
          {Math.max(
            ...main.map((_, i) =>
              gap(
                main.filter((_, j) => i !== j),
                1,
              ),
            ),
          ).toFixed(2)}{" "}
          points. The group trailed SPY in all ten nine-quarter comparisons.
          These are overlapping subsets of the same study.
        </p>
      </article>
      <article>
        <h2>What I’ll test next</h2>
        <p>
          When I return to Northeastern on January 13, I plan to check Bloomberg
          for historical analyst estimates. If comparable forecasts are
          available, I’ll test whether reviews help explain earnings surprises
          after accounting for sales trends. I haven’t tested analyst
          expectations yet.
        </p>
      </article>
    </div>
  );
}
export default function Dashboard() {
  const [tab, setTab] = useState(0),
    [stock, setStock] = useState("NKE"),
    [i, select] = useState(0);
  function open(v: number) {
    setTab(v);
    window.scrollTo(0, 0);
  }
  function view(t: string, idx = i) {
    setStock(t);
    select(
      periods[idx].stocks.some((x) => x.t === t)
        ? idx
        : periods.findIndex((p) => p.stocks.some((x) => x.t === t)),
    );
    open(1);
  }
  function navigate(v: number) {
    if (v === 1) view(stock);
    else open(v);
  }
  return (
    <Shell
      tab={tab}
      open={navigate}
      nav={["Portfolio", "Forecasts", "Margins", "Method"]}
    >
      {tab === 0 ? (
        <Market i={i} select={select} view={view} open={open} />
      ) : tab === 1 ? (
        <Replay i={i} select={select} view={view} stock={stock} open={open} />
      ) : tab === 2 ? (
        <Case
          inspect={() =>
            view(
              "DLA",
              periods.findIndex((p) => p.q === "2023Q1"),
            )
          }
        />
      ) : (
        <Methods />
      )}
    </Shell>
  );
}
