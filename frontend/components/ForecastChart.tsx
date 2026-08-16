"use client";

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import type { ForecastPoint } from "@/lib/api";

export function ForecastChart({ history, forecast }: { history: ForecastPoint[]; forecast: ForecastPoint[] }) {
  const seam = history[history.length - 1];
  const merged = [
    ...history.map((p) => ({ year: p.year, actual: p.renewables_share_elec, projected: null as number | null })),
    { year: seam.year, actual: seam.renewables_share_elec, projected: seam.renewables_share_elec },
    ...forecast.map((p) => ({ year: p.year, actual: null as number | null, projected: p.renewables_share_elec })),
  ];

  return (
    <ResponsiveContainer width="100%" height={360}>
      <LineChart data={merged} margin={{ top: 8, right: 16, bottom: 8, left: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--rule)" />
        <XAxis dataKey="year" tick={{ fontSize: 12, fill: "var(--muted)" }} />
        <YAxis
          tick={{ fontSize: 12, fill: "var(--muted)" }}
          domain={[0, 100]}
          label={{ value: "Renewables share (%)", angle: -90, position: "insideLeft", fill: "var(--muted)", fontSize: 12 }}
        />
        <Tooltip contentStyle={{ background: "var(--surface)", border: "1px solid var(--rule)", fontSize: 13 }} />
        <Legend wrapperStyle={{ fontSize: 13 }} />
        <Line type="monotone" dataKey="actual" name="Actual" stroke="#1b6b6b" strokeWidth={2} dot={false} connectNulls />
        <Line type="monotone" dataKey="projected" name="Trend projection" stroke="#a15a2a" strokeWidth={2} strokeDasharray="6 4" dot={false} connectNulls />
      </LineChart>
    </ResponsiveContainer>
  );
}
