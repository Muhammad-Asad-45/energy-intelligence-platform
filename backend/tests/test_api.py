def test_health(client):
    resp = client.get("/api/health")
    assert resp.status_code == 200
    assert resp.json() == {"status": "ok"}


def test_list_countries(client):
    resp = client.get("/api/countries")
    assert resp.status_code == 200
    names = [c["name"] for c in resp.json()]
    assert "Germany" in names and "France" in names


def test_energy_data_for_known_country(client):
    resp = client.get("/api/energy-data", params={"country": "Germany", "year_start": 2015, "year_end": 2024})
    assert resp.status_code == 200
    data = resp.json()
    assert data["country"] == "Germany"
    assert len(data["records"]) == 10
    assert data["records"][0]["year"] == 2015


def test_energy_data_unknown_country_returns_404(client):
    resp = client.get("/api/energy-data", params={"country": "Nowhereland"})
    assert resp.status_code == 404


def test_compare_two_countries(client):
    resp = client.get("/api/compare", params={"countries": "Germany,France", "metric": "renewables_share_elec"})
    assert resp.status_code == 200
    data = resp.json()
    assert set(data["series"].keys()) == {"Germany", "France"}
    assert len(data["series"]["Germany"]) == 10


def test_compare_rejects_invalid_metric(client):
    resp = client.get("/api/compare", params={"countries": "Germany", "metric": "not_a_real_column"})
    assert resp.status_code == 400


def test_rankings_sorted_descending(client):
    resp = client.get("/api/rankings/2024", params={"metric": "renewables_share_elec"})
    assert resp.status_code == 200
    values = [r["value"] for r in resp.json()]
    assert values == sorted(values, reverse=True)
    assert resp.json()[0]["country"] == "Germany"


def test_forecast_returns_history_and_future(client):
    resp = client.get("/api/forecast/Germany", params={"years_ahead": 5, "trend_window": 10})
    assert resp.status_code == 200
    data = resp.json()
    assert data["country"] == "Germany"
    assert len(data["forecast"]) == 5
    assert len(data["history"]) == 10
    assert all(f["is_forecast"] for f in data["forecast"])
    assert data["trend_pp_per_year"] > 0


def test_forecast_unknown_country_returns_404(client):
    resp = client.get("/api/forecast/Nowhereland")
    assert resp.status_code == 404


def test_forecast_clips_at_100_percent(client):
    resp = client.get("/api/forecast/Germany", params={"years_ahead": 20, "trend_window": 10})
    assert resp.status_code == 200
    for point in resp.json()["forecast"]:
        assert 0 <= point["renewables_share_elec"] <= 100
