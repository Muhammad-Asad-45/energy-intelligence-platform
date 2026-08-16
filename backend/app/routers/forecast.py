import numpy as np
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sklearn.linear_model import LinearRegression
from sklearn.metrics import r2_score
from app.database import get_db
from app.models import Country, EnergyRecord
from app.schemas import ForecastResponse, ForecastPoint

router = APIRouter(prefix="/api", tags=["forecast"])


@router.get("/forecast/{country}", response_model=ForecastResponse)
def forecast_renewables(
    country: str,
    years_ahead: int = Query(10, ge=1, le=30),
    trend_window: int = Query(10, ge=3, le=24),
    db: Session = Depends(get_db),
):
    c = db.query(Country).filter(Country.name == country).first()
    if not c:
        raise HTTPException(status_code=404, detail=f"Country '{country}' not found")

    records = (
        db.query(EnergyRecord)
        .filter(EnergyRecord.country_id == c.id, EnergyRecord.renewables_share_elec.isnot(None))
        .order_by(EnergyRecord.year)
        .all()
    )
    if len(records) < trend_window:
        raise HTTPException(status_code=400, detail=f"Not enough history ({len(records)} years) for a {trend_window}-year trend")

    recent = records[-trend_window:]
    years = np.array([r.year for r in recent]).reshape(-1, 1)
    values = np.array([r.renewables_share_elec for r in recent])

    model = LinearRegression().fit(years, values)
    r2 = r2_score(values, model.predict(years))
    slope = float(model.coef_[0])

    last_year = records[-1].year
    future_years = np.array(range(last_year + 1, last_year + 1 + years_ahead)).reshape(-1, 1)
    future_values = np.clip(model.predict(future_years), 0, 100)

    return ForecastResponse(
        country=c.name,
        r_squared=round(float(r2), 4),
        trend_pp_per_year=round(slope, 3),
        history=[ForecastPoint(year=r.year, renewables_share_elec=r.renewables_share_elec, is_forecast=False) for r in records],
        forecast=[
            ForecastPoint(year=int(y[0]), renewables_share_elec=round(float(v), 2), is_forecast=True)
            for y, v in zip(future_years, future_values)
        ],
    )
