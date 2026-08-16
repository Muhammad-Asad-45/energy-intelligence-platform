import { CountryDetailClient } from "@/components/CountryDetailClient";

export default async function CountryDetailPage({ params }: PageProps<"/countries/[name]">) {
  const { name } = await params;
  return <CountryDetailClient countryName={decodeURIComponent(name)} />;
}
