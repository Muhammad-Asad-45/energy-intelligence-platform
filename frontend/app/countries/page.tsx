import Link from "next/link";
import { api } from "@/lib/api";
import { Card } from "@/components/Card";

export default async function CountriesPage() {
  const countries = await api.getCountries();
  const single = countries.filter((c) => !c.is_aggregate);
  const aggregates = countries.filter((c) => c.is_aggregate);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Countries</h1>
        <p className="mt-2 text-muted">Select a country for its full 2000&ndash;2024 electricity-mix history.</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {aggregates.map((c) => (
          <Link key={c.id} href={`/countries/${encodeURIComponent(c.name)}`}>
            <Card className="hover:border-accent transition-colors text-center py-4">
              <span className="font-mono text-xs text-accent-ink uppercase">Aggregate</span>
              <div className="mt-1 font-medium">{c.name}</div>
            </Card>
          </Link>
        ))}
        {single.map((c) => (
          <Link key={c.id} href={`/countries/${encodeURIComponent(c.name)}`}>
            <Card className="hover:border-accent transition-colors text-center py-4">
              <span className="font-mono text-xs text-muted">{c.iso_code}</span>
              <div className="mt-1 font-medium">{c.name}</div>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
