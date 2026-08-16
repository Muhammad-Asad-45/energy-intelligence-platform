"use client";

import { useEffect, useState } from "react";
import { api, type Country, type ForecastResponse } from "@/lib/api";
import { Card, Kpi } from "@/components/Card";
import { ForecastChart } from "@/components/ForecastChart";

export default function ForecastPage() {
  const [countries, setCountries] = useState<Country[]>([]);
  const [country, setCountry] = useState("Denmark");
  const [yearsAhead, setYearsAhead] = useState(10);
  const [data, setData] = useState<ForecastResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.getCountries().then(setCountries);
  }, []);

  useEffect(() => {
    setError(null);
    api
      .getForecast(country, yearsAhead)
      .then(setData)
      .catch(() => setError("Not enough history to forecast this country."));
  }, [country, yearsAhead]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Trend forecast</h1>
        <p className="mt-2 text-muted max-w-2xl">
          Linear regression on the last 10 years of renewables share, extrapolated forward. A trend
          projection, not a validated predictive model &mdash; the R&sup2; tells you how much to trust it.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <select
          value={country}
          onChange={(e) => setCountry(e.target.value)}
          className="border border-rule rounded px-3 py-2 bg-surface text-sm"
        >
          {countries.map((c) => (
            <option key={c.id} value={c.name}>{c.name}</option>
          ))}
        </select>
        <label className="text-sm text-muted flex items-center gap-2">
          Forecast horizon: {yearsAhead} years
          <input
            type="range"
            min={1}
            max={25}
            value={yearsAhead}
            onChange={(e) => setYearsAhead(Number(e.target.value))}
            className="accent-accent"
          />
        </label>
      </div>

      {error && <p className="text-muted">{error}</p>}

      {data && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Kpi label="Fit quality (R²)" value={data.r_squared.toFixed(3)} sub={data.r_squared >= 0.7 ? "Reliable trend" : "Use with caution"} />
            <Kpi label="Trend" value={`${data.trend_pp_per_year > 0 ? "+" : ""}${data.trend_pp_per_year} pts/yr`} sub="based on last 10 years" />
            <Kpi
              label={`Projected, ${data.forecast[data.forecast.length - 1]?.year}`}
              value={`${data.forecast[data.forecast.length - 1]?.renewables_share_elec.toFixed(1)}%`}
              sub="renewables share"
            />
          </div>
          <Card>
            <ForecastChart history={data.history} forecast={data.forecast} />
          </Card>
        </>
      )}
    </div>
  );
}
