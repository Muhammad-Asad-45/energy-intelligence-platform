"use client";

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

const COLORS = ["#1b6b6b", "#a15a2a", "#2c5f8a", "#7a5ea8", "#b0402e", "#5a8a3c"];

export type Series = { name: string; data: { year: number; value: number | null }[] };

export function TrendLineChart({ series, yLabel }: { series: Series[]; yLabel: string }) {
  const years = Array.from(new Set(series.flatMap((s) => s.data.map((d) => d.year)))).sort((a, b) => a - b);
  const merged = years.map((year) => {
    const row: Record<string, number | null> = { year };
    for (const s of series) {
      const point = s.data.find((d) => d.year === year);
      row[s.name] = point ? point.value : null;
    }
    return row;
  });

  return (
    <ResponsiveContainer width="100%" height={360}>
      <LineChart data={merged} margin={{ top: 8, right: 16, bottom: 8, left: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--rule)" />
        <XAxis dataKey="year" tick={{ fontSize: 12, fill: "var(--muted)" }} />
        <YAxis tick={{ fontSize: 12, fill: "var(--muted)" }} label={{ value: yLabel, angle: -90, position: "insideLeft", fill: "var(--muted)", fontSize: 12 }} />
        <Tooltip contentStyle={{ background: "var(--surface)", border: "1px solid var(--rule)", fontSize: 13 }} />
        <Legend wrapperStyle={{ fontSize: 13 }} />
        {series.map((s, i) => (
          <Line key={s.name} type="monotone" dataKey={s.name} stroke={COLORS[i % COLORS.length]} strokeWidth={2} dot={false} connectNulls />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}
