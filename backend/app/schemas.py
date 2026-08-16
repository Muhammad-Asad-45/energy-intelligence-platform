from pydantic import BaseModel, ConfigDict
from typing import Optional


class CountryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    iso_code: Optional[str] = None
    is_aggregate: bool


class EnergyRecordOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    year: int
    population: Optional[float] = None
    gdp: Optional[float] = None
    electricity_generation: Optional[float] = None
    electricity_demand: Optional[float] = None
    fossil_share_elec: Optional[float] = None
    renewables_share_elec: Optional[float] = None
    low_carbon_share_elec: Optional[float] = None
    coal_share_elec: Optional[float] = None
    gas_share_elec: Optional[float] = None
    nuclear_share_elec: Optional[float] = None
    hydro_share_elec: Optional[float] = None
    wind_share_elec: Optional[float] = None
    solar_share_elec: Optional[float] = None
    carbon_intensity_elec: Optional[float] = None


class CountryTimeSeries(BaseModel):
    country: str
    records: list[EnergyRecordOut]


class RankingEntry(BaseModel):
    country: str
    value: Optional[float] = None


class ForecastPoint(BaseModel):
    year: int
    renewables_share_elec: float
    is_forecast: bool


class ForecastResponse(BaseModel):
    country: str
    r_squared: float
    trend_pp_per_year: float
    history: list[ForecastPoint]
    forecast: list[ForecastPoint]
