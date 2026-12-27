import React, { useState, useEffect, useRef } from "react";
import { usd } from "./model";
export const accent = "#8bb9ff",
  mutedLine = "#d8dee7",
  pearl = "#c0c9d7",
  actualLine = "#f2f4f8";
type Line = {
  title: string;
  points: number[];
  color: string;
  dashed?: boolean;
};
export default function Plot({
  lines,
  dates,
  selected,
  onSelect,
  compact = false,
  raw = false,
  band,
}: {
  lines: Line[];
  dates: string[];
  selected?: number;
  onSelect?: (i: number) => void;
  compact?: boolean;
  raw?: boolean;
  band?: number[][];
}) {
  const [w, setW] = useState(720);
  const [hover, setHover] = useState(-1);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const obs = new ResizeObserver(([e]) =>
      setW(Math.max(210, e.contentRect.width)),
    );
    obs.observe(ref.current!);
    return () => obs.disconnect();
  }, []);
  const phone = w < 550;
  const values = [...lines.flatMap((s) => s.points), ...(band?.flat() ?? [])];
  const min = Math.min(...values),
    max = Math.max(...values);
  const range = Math.max(raw ? 0.2 : 2, max - min);
  const step =
    [
      0.05, 0.1, 0.2, 0.5, 1, 2, 4, 5, 10, 15, 20, 25, 30, 40, 50, 75, 100, 150,
      200, 300,
    ].find((v) => range / v <= 5) || Math.ceil(range / 4);
  const top = Math.ceil(max / step) * step,
    base = Math.min(top - step, Math.floor(min / step) * step);
  const h = compact ? 235 : phone ? 244 : 296;
  const end = dates.length - 1,
    left = phone ? 46 : 57,
    right = w - (phone ? 17 : 27);
  const x = (i: number) => left + ((right - left) * i) / end;
  const y = (v: number) => 14 + ((top - v) / (top - base)) * (h - 57);
  const xy = (values: number[]) =>
    values.map((v, i) => [x(i), y(v)].join(",")).join(" ");
  const active = hover >= 0 && hover <= end ? hover : (selected ?? end);
  const every = Math.ceil(end / (phone ? 3 : 5));
  return (
    <div ref={ref} className="graph-wrap" onPointerLeave={() => setHover(-1)}>
      <svg
        width="100%"
        height={h}
        viewBox={"0 0 " + w + " " + h}
        role="group"
        aria-label={
          (raw ? "Price in USD. " : "Values from a $100 start. ") +
          lines
            .map((a) => a.title + " ends at " + usd(a.points[end]))
            .join(". ")
        }
      >
        {Array.from(
          { length: Math.round((top - base) / step) + 1 },
          (_, j) => base + j * step,
        ).map((v) => (
          <g key={v}>
            <path
              d={"M" + left + " " + y(v) + "H" + right}
              stroke={!raw && v === 100 ? "#667080" : "#30353e"}
              strokeDasharray={!raw && v === 100 ? "4 4" : ""}
            />
            <text x={left - 10} y={y(v) + 4} textAnchor="end">
              ${Number(v.toFixed(2))}
            </text>
          </g>
        ))}
        {band && (
          <polygon
            points={[
              [left, y(lines[0].points[0])],
              ...band.map((v, i) => [x(i + 1), y(v[1])]),
              ...band.map((v, i) => [x(i + 1), y(v[0])]).reverse(),
            ]
              .map((a) => a.join(","))
              .join(" ")}
            fill="#8bb9ff"
            fillOpacity=".095"
            stroke="#8bb9ff"
            strokeOpacity=".38"
            strokeDasharray="3 3"
          />
        )}
        {dates.map(
          (d, i) =>
            (i === end || (i % every === 0 && i <= end - every * 0.65)) && (
              <text
                key={i}
                x={x(i)}
                y={h - 10}
                textAnchor={
                  i === end ? "end" : i === 0 && phone ? "start" : "middle"
                }
              >
                {d}
              </text>
            ),
        )}
        <path
          d={"M" + x(active) + " 8 V" + y(base)}
          stroke="#727e91"
          strokeDasharray="3 5"
        />
        {lines
          .slice()
          .reverse()
          .map((l) => (
            <g key={l.title}>
              <polyline
                fill="none"
                stroke={l.color}
                strokeDasharray={l.dashed ? "6 5" : ""}
                strokeWidth={l === lines[0] ? 2.8 : 2}
                strokeLinejoin="round"
                strokeLinecap="round"
                points={xy(l.points)}
              />
              {l.points.map((v, i) => (
                <circle
                  key={i}
                  cx={x(i)}
                  cy={y(v)}
                  r={active === i ? 5 : l === lines[0] && end <= 12 ? 2.6 : 0}
                  fill={l.color}
                  strokeWidth={active === i ? 2 : 0}
                  stroke="#16191f"
                />
              ))}
            </g>
          ))}
        {dates.map((d, i) => (
          <rect
            x={x(i) - (i === 0 ? 0 : (right - left) / end / 2)}
            width={((right - left) / end) * (i === 0 || i === end ? 0.5 : 1)}
            y={0}
            height={h - 23}
            key={d}
            fill="transparent"
            role={onSelect && i !== 0 ? "button" : "img"}
            tabIndex={0}
            aria-label={
              d +
              ". " +
              lines.map((l) => l.title + " " + usd(l.points[i])).join(", ")
            }
            onFocus={() => setHover(i)}
            onBlur={() => setHover(-1)}
            onPointerEnter={() => setHover(i)}
            onClick={() => {
              if (i) onSelect?.(i);
            }}
            onKeyDown={(e) => {
              if ([" ", "Enter"].includes(e.key) && i && onSelect) {
                e.preventDefault();
                onSelect(i);
              }
            }}
          />
        ))}
      </svg>
      {hover >= 0 && hover <= end && (
        <div
          className="cross-data"
          style={{
            left: Math.max(
              0,
              Math.min(w - 206, x(active) + (active < end / 2 ? 12 : -216)),
            ),
          }}
        >
          <span>{dates[active]}</span>
          {lines.map((l) => (
            <div key={l.title} style={{ color: l.color }}>
              {l.title}
              <b>{usd(l.points[active])}</b>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
