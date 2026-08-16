"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";

export function RankingBarChart({ data, xLabel }: { data: { country: string; value: number | null }[]; xLabel: string }) {
  const sorted = [...data].filter((d) => d.value !== null).sort((a, b) => (b.value ?? 0) - (a.value ?? 0));

  return (
    <ResponsiveContainer width="100%" height={Math.max(320, sorted.length * 28)}>
      <BarChart data={sorted} layout="vertical" margin={{ top: 8, right: 24, bottom: 8, left: 8 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--rule)" horizontal={false} />
        <XAxis type="number" tick={{ fontSize: 12, fill: "var(--muted)" }} label={{ value: xLabel, position: "insideBottom", offset: -4, fill: "var(--muted)", fontSize: 12 }} />
        <YAxis type="category" dataKey="country" width={110} tick={{ fontSize: 12, fill: "var(--foreground)" }} />
        <Tooltip contentStyle={{ background: "var(--surface)", border: "1px solid var(--rule)", fontSize: 13 }} />
        <Bar dataKey="value" radius={[0, 4, 4, 0]}>
          {sorted.map((_, i) => (
            <Cell key={i} fill={i < 3 ? "#1b6b6b" : "#8aa3a3"} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
