import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from fastapi.testclient import TestClient

from app.database import Base, get_db
from app.main import app
from app.models import Country, EnergyRecord

TEST_DB_URL = "sqlite:///./test_energy_platform.db"


@pytest.fixture()
def db_session():
    engine = create_engine(TEST_DB_URL, connect_args={"check_same_thread": False})
    TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)

    session = TestingSessionLocal()
    germany = Country(name="Germany", iso_code="DEU", is_aggregate=False)
    france = Country(name="France", iso_code="FRA", is_aggregate=False)
    session.add_all([germany, france])
    session.flush()

    for i, year in enumerate(range(2015, 2025)):
        session.add(EnergyRecord(
            country_id=germany.id, year=year,
            renewables_share_elec=30.0 + i * 2.0, fossil_share_elec=60.0 - i * 2.0,
            carbon_intensity_elec=400.0 - i * 15.0,
        ))
        session.add(EnergyRecord(
            country_id=france.id, year=year,
            renewables_share_elec=20.0 + i * 1.0, fossil_share_elec=15.0,
            carbon_intensity_elec=60.0,
        ))
    session.commit()
    yield session
    session.close()
    Base.metadata.drop_all(bind=engine)


@pytest.fixture()
def client(db_session):
    def override_get_db():
        yield db_session

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as c:
        yield c
    app.dependency_overrides.clear()
