from sqlalchemy import Column, Integer, String, Float, Boolean, ForeignKey, UniqueConstraint
from sqlalchemy.orm import relationship
from app.database import Base


class Country(Base):
    __tablename__ = "countries"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, nullable=False, index=True)
    iso_code = Column(String, nullable=True)
    is_aggregate = Column(Boolean, default=False)

    records = relationship("EnergyRecord", back_populates="country", cascade="all, delete-orphan")


class EnergyRecord(Base):
    __tablename__ = "energy_records"
    __table_args__ = (UniqueConstraint("country_id", "year", name="uq_country_year"),)

    id = Column(Integer, primary_key=True, index=True)
    country_id = Column(Integer, ForeignKey("countries.id"), nullable=False, index=True)
    year = Column(Integer, nullable=False, index=True)

    population = Column(Float, nullable=True)
    gdp = Column(Float, nullable=True)
    electricity_generation = Column(Float, nullable=True)
    electricity_demand = Column(Float, nullable=True)
    fossil_share_elec = Column(Float, nullable=True)
    renewables_share_elec = Column(Float, nullable=True)
    low_carbon_share_elec = Column(Float, nullable=True)
    coal_share_elec = Column(Float, nullable=True)
    gas_share_elec = Column(Float, nullable=True)
    nuclear_share_elec = Column(Float, nullable=True)
    hydro_share_elec = Column(Float, nullable=True)
    wind_share_elec = Column(Float, nullable=True)
    solar_share_elec = Column(Float, nullable=True)
    carbon_intensity_elec = Column(Float, nullable=True)

    country = relationship("Country", back_populates="records")
