const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export type Country = {
  id: number;
  name: string;
  iso_code: string | null;
  is_aggregate: boolean;
};

export type EnergyRecord = {
  year: number;
  population: number | null;
  gdp: number | null;
  electricity_generation: number | null;
  electricity_demand: number | null;
  fossil_share_elec: number | null;
  renewables_share_elec: number | null;
  low_carbon_share_elec: number | null;
  coal_share_elec: number | null;
  gas_share_elec: number | null;
  nuclear_share_elec: number | null;
  hydro_share_elec: number | null;
  wind_share_elec: number | null;
  solar_share_elec: number | null;
  carbon_intensity_elec: number | null;
};

export type CountryTimeSeries = {
  country: string;
  records: EnergyRecord[];
};

export type RankingEntry = {
  country: string;
  value: number | null;
};

export type CompareResponse = {
  metric: string;
  series: Record<string, { year: number; value: number | null }[]>;
};

export type ForecastPoint = {
  year: number;
  renewables_share_elec: number;
  is_forecast: boolean;
};

export type ForecastResponse = {
  country: string;
  r_squared: number;
  trend_pp_per_year: number;
  history: ForecastPoint[];
  forecast: ForecastPoint[];
};

async function fetchJson<T>(path: string): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, { cache: "no-store" });
  if (!res.ok) {
    throw new Error(`API error ${res.status} on ${path}`);
  }
  return res.json();
}

export const api = {
  getCountries: () => fetchJson<Country[]>("/api/countries"),
  getEnergyData: (country: string, yearStart = 2000, yearEnd = 2024) =>
    fetchJson<CountryTimeSeries>(
      `/api/energy-data?country=${encodeURIComponent(country)}&year_start=${yearStart}&year_end=${yearEnd}`
    ),
  compare: (countries: string[], metric: string, yearStart = 2000, yearEnd = 2024) =>
    fetchJson<CompareResponse>(
      `/api/compare?countries=${encodeURIComponent(countries.join(","))}&metric=${metric}&year_start=${yearStart}&year_end=${yearEnd}`
    ),
  getRankings: (year: number, metric: string, limit = 25) =>
    fetchJson<RankingEntry[]>(`/api/rankings/${year}?metric=${metric}&limit=${limit}`),
  getForecast: (country: string, yearsAhead = 10) =>
    fetchJson<ForecastResponse>(`/api/forecast/${encodeURIComponent(country)}?years_ahead=${yearsAhead}`),
};

export const METRIC_LABELS: Record<string, string> = {
  renewables_share_elec: "Renewables share (%)",
  fossil_share_elec: "Fossil share (%)",
  low_carbon_share_elec: "Low-carbon share (%)",
  carbon_intensity_elec: "Carbon intensity (gCO2/kWh)",
  coal_share_elec: "Coal share (%)",
  gas_share_elec: "Gas share (%)",
  nuclear_share_elec: "Nuclear share (%)",
  hydro_share_elec: "Hydro share (%)",
  wind_share_elec: "Wind share (%)",
  solar_share_elec: "Solar share (%)",
};
