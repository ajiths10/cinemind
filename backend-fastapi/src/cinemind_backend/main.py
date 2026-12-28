from fastapi import FastAPI

app = FastAPI(
    title="CineMind API",
    description="RAG-powered movie discovery and recommendation platform",
    version="0.1.0",
)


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
