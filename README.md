# CineMind: RAG-Powered Movie Recommendation System

## Docker

Copy the env files first:

```bash
cp .env.example .env
cp backend-nestjs/.env.example backend-nestjs/.env
```

Postgres is shared by both backends and lives in `docker-compose.common.yml`. FastAPI uses database `cinemind`. NestJS uses database `cinemind_nestjs`, so both APIs can run at the same time. Redis can be added later in the common Compose file.

Published ports from the example env:

- Postgres: `5433`
- FastAPI: `8000`
- NestJS: `4000`

The local root `.env` currently uses FastAPI port `8008`.

### Start scripts

Run these from the repo root. Each start script brings up `postgres_db`, waits until it is healthy, then continues.

```bash
./scripts/start_db.sh          # Postgres only
./scripts/migrate.sh           # Postgres + both migrations
./scripts/migrate_fastapi.sh   # Postgres + FastAPI migrations
./scripts/migrate_nestjs.sh    # Postgres + NestJS migrations
./scripts/start_fastapi.sh     # Postgres + FastAPI migrate + API
./scripts/start_nestjs.sh      # Postgres + NestJS migrate + API
./scripts/start_all.sh         # both APIs at once
```

### Stop and status

```bash
./scripts/status.sh
./scripts/stop_fastapi.sh
./scripts/stop_nestjs.sh
./scripts/stop_db.sh
./scripts/stop_all.sh
```

`stop_fastapi.sh` and `stop_nestjs.sh` leave the shared database running. `stop_all.sh` stops the APIs and Postgres.

### Health checks

- FastAPI: `GET /health`
- NestJS: `GET /api/v1/health`
- NestJS docs: `/api/docs`
