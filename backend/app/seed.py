import math
import pandas as pd
from pathlib import Path
from app.database import Base, engine, SessionLocal
from app.models import Country, EnergyRecord

DATA_PATH = Path(__file__).resolve().parent.parent / "data" / "owid-energy-data.csv"

COUNTRIES = [
    "Germany", "France", "United Kingdom", "Italy", "Spain", "Poland",
    "Netherlands", "Belgium", "Sweden", "Norway", "Denmark", "Finland",
    "Austria", "Switzerland", "Portugal", "Greece", "Ireland",
    "Czechia", "Romania", "Hungary",
]
AGGREGATES = ["European Union (27)", "World"]
YEAR_MIN, YEAR_MAX = 2000, 2024

KEEP_COLUMNS = [
    "country", "year", "iso_code", "population", "gdp",
    "electricity_generation", "electricity_demand",
    "fossil_share_elec", "renewables_share_elec", "low_carbon_share_elec",
    "coal_share_elec", "gas_share_elec", "nuclear_share_elec",
    "hydro_share_elec", "wind_share_elec", "solar_share_elec",
    "carbon_intensity_elec",
]


def clean(value):
    if value is None:
        return None
    if isinstance(value, float) and math.isnan(value):
        return None
    return value


def main():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)

    df = pd.read_csv(DATA_PATH)
    all_entities = COUNTRIES + AGGREGATES
    df = df[df["country"].isin(all_entities)]
    df = df[(df["year"] >= YEAR_MIN) & (df["year"] <= YEAR_MAX)]
    df = df[KEEP_COLUMNS]
    df = df.dropna(subset=["renewables_share_elec", "fossil_share_elec"], how="all")

    session = SessionLocal()
    try:
        country_objs = {}
        for name in all_entities:
            iso = df.loc[df["country"] == name, "iso_code"].dropna()
            c = Country(name=name, iso_code=iso.iloc[0] if len(iso) else None, is_aggregate=name in AGGREGATES)
            session.add(c)
            country_objs[name] = c
        session.flush()

        records = []
        for _, row in df.iterrows():
            records.append(EnergyRecord(
                country_id=country_objs[row["country"]].id,
                year=int(row["year"]),
                population=clean(row["population"]), gdp=clean(row["gdp"]),
                electricity_generation=clean(row["electricity_generation"]), electricity_demand=clean(row["electricity_demand"]),
                fossil_share_elec=clean(row["fossil_share_elec"]), renewables_share_elec=clean(row["renewables_share_elec"]),
                low_carbon_share_elec=clean(row["low_carbon_share_elec"]), coal_share_elec=clean(row["coal_share_elec"]),
                gas_share_elec=clean(row["gas_share_elec"]), nuclear_share_elec=clean(row["nuclear_share_elec"]),
                hydro_share_elec=clean(row["hydro_share_elec"]), wind_share_elec=clean(row["wind_share_elec"]),
                solar_share_elec=clean(row["solar_share_elec"]), carbon_intensity_elec=clean(row["carbon_intensity_elec"]),
            ))
        session.bulk_save_objects(records)
        session.commit()
        print(f"Seeded {len(country_objs)} countries and {len(records)} energy records")
    finally:
        session.close()


if __name__ == "__main__":
    main()
