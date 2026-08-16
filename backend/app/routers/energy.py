from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import Country, EnergyRecord
from app.schemas import CountryTimeSeries, RankingEntry

router = APIRouter(prefix="/api", tags=["energy"])

ALLOWED_METRICS = {
    "fossil_share_elec", "renewables_share_elec", "low_carbon_share_elec",
    "coal_share_elec", "gas_share_elec", "nuclear_share_elec", "hydro_share_elec",
    "wind_share_elec", "solar_share_elec", "carbon_intensity_elec",
    "electricity_generation", "electricity_demand", "population", "gdp",
}


def get_country_or_404(db: Session, name: str) -> Country:
    country = db.query(Country).filter(Country.name == name).first()
    if not country:
        raise HTTPException(status_code=404, detail=f"Country '{name}' not found")
    return country


@router.get("/energy-data", response_model=CountryTimeSeries)
def get_energy_data(
    country: str,
    year_start: int = Query(2000, ge=1900, le=2100),
    year_end: int = Query(2024, ge=1900, le=2100),
    db: Session = Depends(get_db),
):
    c = get_country_or_404(db, country)
    records = (
        db.query(EnergyRecord)
        .filter(EnergyRecord.country_id == c.id, EnergyRecord.year.between(year_start, year_end))
        .order_by(EnergyRecord.year)
        .all()
    )
    return CountryTimeSeries(country=c.name, records=records)


@router.get("/compare")
def compare_countries(
    countries: str = Query(..., description="Comma-separated country names"),
    metric: str = Query("renewables_share_elec"),
    year_start: int = Query(2000),
    year_end: int = Query(2024),
    db: Session = Depends(get_db),
):
    if metric not in ALLOWED_METRICS:
        raise HTTPException(status_code=400, detail=f"metric must be one of {sorted(ALLOWED_METRICS)}")
    names = [n.strip() for n in countries.split(",") if n.strip()]
    result = {}
    for name in names:
        c = get_country_or_404(db, name)
        records = (
            db.query(EnergyRecord.year, getattr(EnergyRecord, metric))
            .filter(EnergyRecord.country_id == c.id, EnergyRecord.year.between(year_start, year_end))
            .order_by(EnergyRecord.year)
            .all()
        )
        result[name] = [{"year": y, "value": v} for y, v in records]
    return {"metric": metric, "series": result}


@router.get("/rankings/{year}", response_model=list[RankingEntry])
def rankings(
    year: int,
    metric: str = Query("renewables_share_elec"),
    include_aggregates: bool = Query(False),
    limit: int = Query(50, ge=1, le=200),
    db: Session = Depends(get_db),
):
    if metric not in ALLOWED_METRICS:
        raise HTTPException(status_code=400, detail=f"metric must be one of {sorted(ALLOWED_METRICS)}")
    col = getattr(EnergyRecord, metric)
    q = (
        db.query(Country.name, col)
        .join(EnergyRecord, EnergyRecord.country_id == Country.id)
        .filter(EnergyRecord.year == year, col.isnot(None))
    )
    if not include_aggregates:
        q = q.filter(Country.is_aggregate.is_(False))
    rows = q.order_by(col.desc()).limit(limit).all()
    return [RankingEntry(country=name, value=value) for name, value in rows]
