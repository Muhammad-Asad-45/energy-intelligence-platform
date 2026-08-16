"use client";

import { useEffect, useState } from "react";
import { api, METRIC_LABELS, type CountryTimeSeries } from "@/lib/api";
import { Card } from "@/components/Card";
import { TrendLineChart } from "@/components/TrendLineChart";

const METRICS = Object.keys(METRIC_LABELS);

export function CountryDetailClient({ countryName }: { countryName: string }) {
  const [metric, setMetric] = useState("renewables_share_elec");
  const [data, setData] = useState<CountryTimeSeries | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    api
      .getEnergyData(countryName)
      .then((d) => !cancelled && setData(d))
      .catch(() => !cancelled && setError("Could not load this country."));
    return () => {
      cancelled = true;
    };
  }, [countryName]);

  if (error) return <p className="text-muted">{error}</p>;
  if (!data) return <p className="text-muted">Loading&hellip;</p>;

  const latest = data.records[data.records.length - 1];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">{data.country}</h1>
        <p className="mt-2 text-muted">{data.records[0]?.year}&ndash;{latest?.year} electricity-mix history</p>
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

      <Card>
        <TrendLineChart
          series={[{ name: data.country, data: data.records.map((r) => ({ year: r.year, value: r[metric as keyof typeof r] as number | null })) }]}
          yLabel={METRIC_LABELS[metric]}
        />
      </Card>

      <Card>
        <h2 className="font-semibold mb-3">Latest generation mix ({latest?.year})</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
          {["coal_share_elec", "gas_share_elec", "nuclear_share_elec", "hydro_share_elec", "wind_share_elec", "solar_share_elec"].map((k) => (
            <div key={k} className="flex justify-between border-b border-rule pb-1">
              <span className="text-muted">{METRIC_LABELS[k]?.replace(" share (%)", "")}</span>
              <span className="tabular-nums font-medium">{(latest[k as keyof typeof latest] as number | null)?.toFixed(1) ?? "—"}%</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
