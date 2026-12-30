# CineMind: RAG-Powered Movie Recommendation System

## Docker

Copy the env files first:

```bash
cp .env.example .env
cp backend-fastapi/.env.example backend-fastapi/.env
cp backend-nestjs/.env.example backend-nestjs/.env
```

Postgres and Ollama are shared by both backends and live in `docker-compose.yml`. FastAPI uses database `cinemind` from `backend-fastapi/.env`. NestJS uses database `cinemind_nestjs` from `backend-nestjs/.env`, so both APIs can run at the same time. Redis can be added later in the common Compose file.

Ollama pulls two models on startup:

- Chat: `OLLAMA_CHAT_MODEL` (default `qwen3:4b-instruct`). Ollama publishes Qwen 3.5 4B as `qwen3:4b-instruct`.
- Embeddings: `OLLAMA_EMBED_MODEL` (default `nomic-embed-text`)

Each backend owns its Compose file:

1. `docker-compose.yml` creates the `cinemind_network` network, Postgres, and Ollama.
2. `backend-fastapi/docker-compose.yml` runs FastAPI migrations and the FastAPI API.
3. `backend-nestjs/docker-compose.yml` runs NestJS migrations and the NestJS API.

The API Compose files join `cinemind_network` as an external network, so Postgres and Ollama have to be up first. Start FastAPI and NestJS separately. Do not merge the files with multiple `-f` flags: the API files mark the network as external and would override the common file.

Published ports come from the env files:

- Postgres: `DB_PORT` in the root `.env` (example: `5433`)
- Ollama: `OLLAMA_PORT` in the root `.env` (example: `11434`)
- FastAPI: `SERVER_PORT` in `backend-fastapi/.env` (example: `8000`)
- NestJS: `SERVER_PORT` in `backend-nestjs/.env` (example: `4000`)

### Run everything with Docker Compose

Run these from the repo root.

Start shared Postgres and Ollama:

```bash
docker compose --env-file .env -f docker-compose.yml up -d postgres_db ollama
docker compose --env-file .env -f docker-compose.yml up -d ollama_pull
```

Wait until Postgres and Ollama are healthy and `ollama_pull` has exited successfully. The first model pull downloads about 4 GB. Then create the app databases. Postgres only creates `DB_DATABASE` from the root `.env` on first volume init:

```bash
docker compose --env-file .env -f docker-compose.yml exec -T postgres_db \
  psql -U cinemind -d postgres -c "CREATE DATABASE cinemind_nestjs"
docker compose --env-file .env -f docker-compose.yml exec -T postgres_db \
  psql -U cinemind -d cinemind -c "CREATE EXTENSION IF NOT EXISTS vector"
docker compose --env-file .env -f docker-compose.yml exec -T postgres_db \
  psql -U cinemind -d cinemind_nestjs -c "CREATE EXTENSION IF NOT EXISTS vector"
```

If `cinemind_nestjs` already exists, skip the `CREATE DATABASE` command.

Start FastAPI from its folder. This builds the image, runs Alembic, then starts the API:

```bash
docker compose --env-file backend-fastapi/.env -f backend-fastapi/docker-compose.yml up --build -d
```

Start NestJS from its folder:

```bash
docker compose --env-file backend-nestjs/.env -f backend-nestjs/docker-compose.yml up --build -d
```

You can also run Compose from inside each backend folder:

```bash
cd backend-fastapi && docker compose up --build -d
cd backend-nestjs && docker compose up --build -d
```

If your shell already exports `DB_DATABASE`, `SERVER_PORT`, or the other `DB_*` values, unset them before starting an API. Compose prefers the shell environment over `--env-file`.

Check status and logs:

```bash
docker compose --env-file .env -f docker-compose.yml ps
docker compose --env-file backend-fastapi/.env -f backend-fastapi/docker-compose.yml ps
docker compose --env-file backend-nestjs/.env -f backend-nestjs/docker-compose.yml ps
```

Stop everything, APIs first, then Postgres and Ollama:

```bash
docker compose --env-file backend-nestjs/.env -f backend-nestjs/docker-compose.yml down
docker compose --env-file backend-fastapi/.env -f backend-fastapi/docker-compose.yml down
docker compose --env-file .env -f docker-compose.yml down
```

`down` leaves the Postgres and Ollama volumes in place. Add `-v` to the common Compose `down` command only when you want to wipe the database data and downloaded models.

### Start scripts

The scripts wrap the same Compose files. Run these from the repo root. Each start script brings up `postgres_db` and `ollama`, waits until they are healthy, pulls the Ollama models, then continues.

```bash
./scripts/start_db.sh          # Postgres and Ollama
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

`stop_fastapi.sh` and `stop_nestjs.sh` leave Postgres and Ollama running. `stop_all.sh` stops the APIs, Postgres, and Ollama.

### Health checks

- FastAPI: `GET /health`
- NestJS: `GET /api/v1/health`
- NestJS docs: `/api/docs`
- Ollama: `GET http://localhost:11434/api/tags`
