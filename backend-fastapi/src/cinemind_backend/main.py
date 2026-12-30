from fastapi import Depends, FastAPI

from cinemind_backend.genres.router import router as genres_router
from cinemind_backend.seeders.service import seed_genres_on_startup

app = FastAPI(
    title="CineMind API",
    description="RAG-powered movie discovery and recommendation platform",
    version="0.1.0",
    dependencies=[Depends(seed_genres_on_startup, scope="lifespan")],
)

app.include_router(genres_router, prefix="/api/v1")


@app.get("/")
async def root():
    return {
        "message": "Welcome to CineMind API",
        "status": "running",
    }


@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "service": "cinemind-api",
    }
