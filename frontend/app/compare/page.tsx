"use client";

import { useEffect, useState } from "react";
import { api, METRIC_LABELS, type Country, type CompareResponse } from "@/lib/api";
import { Card } from "@/components/Card";
import { TrendLineChart } from "@/components/TrendLineChart";

const METRICS = Object.keys(METRIC_LABELS);
const DEFAULT_SELECTION = ["Germany", "France", "Denmark", "Poland"];

export default function ComparePage() {
  const [countries, setCountries] = useState<Country[]>([]);
  const [selected, setSelected] = useState<string[]>(DEFAULT_SELECTION);
  const [metric, setMetric] = useState("renewables_share_elec");
  const [data, setData] = useState<CompareResponse | null>(null);

  useEffect(() => {
    api.getCountries().then(setCountries);
  }, []);

  useEffect(() => {
    if (selected.length === 0) {
      setData(null);
      return;
    }
    api.compare(selected, metric).then(setData);
  }, [selected, metric]);

  function toggle(name: string) {
    setSelected((prev) => (prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name]));
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Compare countries</h1>
        <p className="mt-2 text-muted">Pick any countries and metric to overlay their 2000&ndash;2024 trends.</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {METRICS.map((m) => (
          <button
            key={m}
            onClick={() => setMetric(m)}
            className={`px-3 py-1.5 rounded-full text-sm border transition-colors ${
              metric === m ? "bg-accent text-white border-accent" : "border-rule text-muted hover:border-accent"
            }`}
          >
            {METRIC_LABELS[m]}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        {countries.map((c) => (
          <button
            key={c.id}
            onClick={() => toggle(c.name)}
            className={`px-3 py-1 rounded text-sm border transition-colors ${
              selected.includes(c.name) ? "bg-accent-ink/10 border-accent text-accent-ink" : "border-rule text-muted hover:border-accent"
            }`}
          >
            {c.name}
          </button>
        ))}
      </div>

      <Card>
        {data && selected.length > 0 ? (
          <TrendLineChart
            series={selected.map((name) => ({ name, data: data.series[name] ?? [] }))}
            yLabel={METRIC_LABELS[metric]}
          />
        ) : (
          <p className="text-muted text-center py-12">Select at least one country above.</p>
        )}
      </Card>
    </div>
  );
}
