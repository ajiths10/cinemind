# CineMind: RAG-Powered Movie Recommendation System

## Docker

Copy the env files first:

```bash
cp .env.example .env
cp backend-nestjs/.env.example backend-nestjs/.env
```

Postgres is shared by both backends and lives in `docker-compose.common.yml`. FastAPI uses database `cinemind` from the root `.env`. NestJS uses database `cinemind_nestjs` from `backend-nestjs/.env`, so both APIs can run at the same time. Redis can be added later in the common Compose file.

There is no single Compose file for the whole stack. Start the files in this order:

1. `docker-compose.common.yml` creates the `cinemind_network` network and Postgres.
2. `docker-compose.yml` runs FastAPI migrations and the FastAPI API.
3. `docker-compose.nestjs.yml` runs NestJS migrations and the NestJS API.

The API Compose files join `cinemind_network` as an external network, so Postgres has to be up first. Do not merge the three files with multiple `-f` flags: the API files mark the network as external and would override the common file.

Published ports come from the env files:

- Postgres: `DB_PORT` in the root `.env` (example: `5433`)
- FastAPI: `SERVER_PORT` in the root `.env` (example: `8000`; the local `.env` currently uses `8008`)
- NestJS: `SERVER_PORT` in `backend-nestjs/.env` (example: `4000`)

### Run everything with Docker Compose

Run these from the repo root.

Start shared Postgres:

```bash
docker compose --env-file .env -f docker-compose.common.yml up -d postgres_db
```

Wait until the container is healthy, then create the NestJS database. Postgres only creates `DB_DATABASE` from the root `.env` on first volume init:

```bash
docker compose --env-file .env -f docker-compose.common.yml exec -T postgres_db \
  psql -U cinemind -d postgres -c "CREATE DATABASE cinemind_nestjs"
docker compose --env-file .env -f docker-compose.common.yml exec -T postgres_db \
  psql -U cinemind -d cinemind_nestjs -c "CREATE EXTENSION IF NOT EXISTS vector"
```

If `cinemind_nestjs` already exists, skip the `CREATE DATABASE` command.

Start FastAPI. This builds the image, runs Alembic, then starts the API:

```bash
docker compose --env-file .env -f docker-compose.yml up --build -d
```

Start NestJS. Use `backend-nestjs/.env` here. If you omit `--env-file`, Compose loads the root `.env` and NestJS gets the FastAPI database name and port:

```bash
docker compose --env-file backend-nestjs/.env -f docker-compose.nestjs.yml up --build -d
```

If your shell already exports `DB_DATABASE`, `SERVER_PORT`, or the other `DB_*` values from the root `.env`, unset them before the NestJS command. Compose prefers the shell environment over `--env-file`.

Check status and logs:

```bash
docker compose --env-file .env -f docker-compose.common.yml ps
docker compose --env-file .env -f docker-compose.yml ps
docker compose --env-file backend-nestjs/.env -f docker-compose.nestjs.yml ps
```

Stop everything, APIs first, then Postgres:

```bash
docker compose --env-file backend-nestjs/.env -f docker-compose.nestjs.yml down
docker compose --env-file .env -f docker-compose.yml down
docker compose --env-file .env -f docker-compose.common.yml down
```

`down` leaves the Postgres volume in place. Add `-v` to the common Compose `down` command only when you want to wipe the database data.

### Start scripts

The scripts wrap the same Compose files. Run these from the repo root. Each start script brings up `postgres_db`, waits until it is healthy, then continues.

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
