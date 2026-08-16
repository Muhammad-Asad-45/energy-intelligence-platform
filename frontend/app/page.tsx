import Link from "next/link";
import { api } from "@/lib/api";
import { Kpi, Card } from "@/components/Card";
import { RankingBarChart } from "@/components/RankingBarChart";

export default async function OverviewPage() {
  const [eu27, rankings] = await Promise.all([
    api.getEnergyData("European Union (27)", 2000, 2024),
    api.getRankings(2024, "renewables_share_elec", 20),
  ]);

  const start = eu27.records[0];
  const end = eu27.records[eu27.records.length - 1];

  return (
    <div className="space-y-10">
      <section>
        <p className="font-mono text-xs uppercase tracking-wide text-accent-ink mb-3">
          20 European economies + EU-27 &middot; 2000&ndash;2024
        </p>
        <h1 className="text-4xl font-semibold tracking-tight text-balance max-w-2xl">
          Where is Europe&rsquo;s electricity actually coming from?
        </h1>
        <p className="mt-4 max-w-xl text-muted">
          Live queries over a Postgres-backed dataset of European electricity generation mix,
          carbon intensity, and renewables adoption &mdash; with trend-based forecasting per country.
        </p>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Kpi
          label="EU-27 renewables share, 2024"
          value={`${end.renewables_share_elec?.toFixed(1)}%`}
          sub={`${(end.renewables_share_elec! - start.renewables_share_elec!).toFixed(1)} pts since 2000`}
        />
        <Kpi
          label="EU-27 carbon intensity, 2024"
          value={`${end.carbon_intensity_elec?.toFixed(0)} gCO2/kWh`}
          sub={`${(end.carbon_intensity_elec! - start.carbon_intensity_elec!).toFixed(0)} vs. 2000`}
        />
        <Kpi label="Countries tracked" value="20" sub="+ EU-27 and World aggregates" />
      </section>

      <section>
        <div className="flex items-baseline justify-between mb-4">
          <h2 className="text-lg font-semibold">Renewables share by country, 2024</h2>
          <Link href="/countries" className="text-sm text-accent-ink hover:underline">
            Explore all countries &rarr;
          </Link>
        </div>
        <Card>
          <RankingBarChart data={rankings} xLabel="Renewables share of electricity (%)" />
        </Card>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link href="/countries" className="block">
          <Card className="hover:border-accent transition-colors h-full">
            <h3 className="font-semibold">Country explorer</h3>
            <p className="mt-1 text-sm text-muted">Full electricity-mix history for any of the 20 tracked countries.</p>
          </Card>
        </Link>
        <Link href="/compare" className="block">
          <Card className="hover:border-accent transition-colors h-full">
            <h3 className="font-semibold">Compare countries</h3>
            <p className="mt-1 text-sm text-muted">Overlay any metric across multiple countries at once.</p>
          </Card>
        </Link>
        <Link href="/forecast" className="block">
          <Card className="hover:border-accent transition-colors h-full">
            <h3 className="font-semibold">Trend forecast</h3>
            <p className="mt-1 text-sm text-muted">Linear-trend projection of renewables share, with fit quality shown.</p>
          </Card>
        </Link>
      </section>
    </div>
  );
}
