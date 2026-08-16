from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import os
from app.routers import countries, energy, forecast

app = FastAPI(
    title="Energy Intelligence Platform API",
    description="European electricity-mix data, comparisons, and renewables-share trend forecasting.",
    version="1.0.0",
)

origins = os.getenv("CORS_ORIGINS", "http://localhost:3000").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(countries.router)
app.include_router(energy.router)
app.include_router(forecast.router)


@app.get("/api/health")
def health():
    return {"status": "ok"}
