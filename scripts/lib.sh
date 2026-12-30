#!/usr/bin/env bash

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

COMMON_ENV_FILE="$ROOT_DIR/.env"
FASTAPI_ENV_FILE="$ROOT_DIR/backend-fastapi/.env"
NESTJS_ENV_FILE="$ROOT_DIR/backend-nestjs/.env"
COMMON_COMPOSE_FILE="$ROOT_DIR/docker-compose.yml"
FASTAPI_COMPOSE_FILE="$ROOT_DIR/backend-fastapi/docker-compose.yml"
NESTJS_COMPOSE_FILE="$ROOT_DIR/backend-nestjs/docker-compose.yml"

log() {
    printf '%s\n' "$*"
}

fail() {
    printf 'Error: %s\n' "$*" >&2
    exit 1
}

require_cmd() {
    command -v "$1" >/dev/null 2>&1 || fail "Missing required command: $1"
}

get_env_var() {
    local file="$1"
    local key="$2"
    local line value

    line="$(grep -E "^${key}=" "$file" | tail -n 1 || true)"
    [[ -n "$line" ]] || fail "Missing ${key} in ${file}"

    value="${line#*=}"
    value="${value%$'\r'}"
    if [[ "$value" == \"*\" && "$value" == *\" ]]; then
        value="${value:1:-1}"
    elif [[ "$value" == \'*\' && "$value" == *\' ]]; then
        value="${value:1:-1}"
    fi

    printf '%s' "$value"
}

require_env_file() {
    local file="$1"
    local example="$2"

    [[ -f "$file" ]] || fail "Missing ${file}. Copy ${example} first."
}

load_root_env() {
    require_env_file "$COMMON_ENV_FILE" ".env.example"
    PROJECT_NAME="$(get_env_var "$COMMON_ENV_FILE" PROJECT_NAME)"
    DB_PORT="$(get_env_var "$COMMON_ENV_FILE" DB_PORT)"
    DB_USERNAME="$(get_env_var "$COMMON_ENV_FILE" DB_USERNAME)"
    DB_DATABASE="$(get_env_var "$COMMON_ENV_FILE" DB_DATABASE)"
    OLLAMA_PORT="$(get_env_var "$COMMON_ENV_FILE" OLLAMA_PORT)"
    OLLAMA_CHAT_MODEL="$(get_env_var "$COMMON_ENV_FILE" OLLAMA_CHAT_MODEL)"
    OLLAMA_EMBED_MODEL="$(get_env_var "$COMMON_ENV_FILE" OLLAMA_EMBED_MODEL)"
}

compose_common() {
    docker compose --env-file "$COMMON_ENV_FILE" -f "$COMMON_COMPOSE_FILE" "$@"
}

compose_fastapi() {
    # Shared .env values must not override FastAPI interpolation.
    env -u DB_HOST -u DB_PORT -u DB_USERNAME -u DB_PASSWORD -u DB_DATABASE -u SERVER_PORT -u PROJECT_NAME \
        docker compose --env-file "$FASTAPI_ENV_FILE" -f "$FASTAPI_COMPOSE_FILE" "$@"
}

compose_nestjs() {
    # Shared .env values must not override NestJS interpolation.
    env -u DB_HOST -u DB_PORT -u DB_USERNAME -u DB_PASSWORD -u DB_DATABASE -u SERVER_PORT -u PROJECT_NAME \
        docker compose --env-file "$NESTJS_ENV_FILE" -f "$NESTJS_COMPOSE_FILE" "$@"
}

wait_for_postgres() {
    local container_name="${PROJECT_NAME}_db"
    local retries=40
    local status

    log "Waiting for postgres_db..."
    for ((i = 1; i <= retries; i++)); do
        status="$(docker inspect --format '{{if .State.Health}}{{.State.Health.Status}}{{else}}{{.State.Status}}{{end}}' "$container_name" 2>/dev/null || true)"
        if [[ "$status" == "healthy" ]]; then
            log "postgres_db is ready on localhost:${DB_PORT}"
            return 0
        fi
        sleep 2
    done

    fail "Timed out waiting for postgres_db"
}

wait_for_ollama() {
    local container_name="${PROJECT_NAME}_ollama"
    local retries=40
    local status

    log "Waiting for ollama..."
    for ((i = 1; i <= retries; i++)); do
        status="$(docker inspect --format '{{if .State.Health}}{{.State.Health.Status}}{{else}}{{.State.Status}}{{end}}' "$container_name" 2>/dev/null || true)"
        if [[ "$status" == "healthy" ]]; then
            log "ollama is ready on localhost:${OLLAMA_PORT}"
            return 0
        fi
        sleep 2
    done

    fail "Timed out waiting for ollama"
}

wait_for_ollama_models() {
    local container_name="${PROJECT_NAME}_ollama_pull"
    local retries=900
    local status exit_code

    log "Waiting for Ollama models ${OLLAMA_CHAT_MODEL} and ${OLLAMA_EMBED_MODEL}..."
    for ((i = 1; i <= retries; i++)); do
        status="$(docker inspect --format '{{.State.Status}}' "$container_name" 2>/dev/null || true)"
        exit_code="$(docker inspect --format '{{.State.ExitCode}}' "$container_name" 2>/dev/null || true)"
        if [[ "$status" == "exited" && "$exit_code" == "0" ]]; then
            log "Ollama models are ready"
            return 0
        fi
        if [[ "$status" == "exited" && "$exit_code" != "0" ]]; then
            fail "Ollama model pull failed with exit code ${exit_code}"
        fi
        sleep 2
    done

    fail "Timed out waiting for Ollama models"
}

ensure_database() {
    local db_name="$1"
    local exists

    exists="$(
        compose_common exec -T postgres_db \
            psql -U "$DB_USERNAME" -d postgres -tAc "SELECT 1 FROM pg_database WHERE datname='${db_name}'"
    )"
    exists="${exists//$'\r'/}"
    exists="${exists//[[:space:]]/}"

    if [[ "$exists" != "1" ]]; then
        log "Creating database ${db_name}..."
        compose_common exec -T postgres_db \
            psql -U "$DB_USERNAME" -d postgres -c "CREATE DATABASE \"${db_name}\""
    fi

    compose_common exec -T postgres_db \
        psql -U "$DB_USERNAME" -d "$db_name" -c "CREATE EXTENSION IF NOT EXISTS vector" >/dev/null
}

ensure_app_databases() {
    local fastapi_db nestjs_db

    ensure_database "$DB_DATABASE"

    if [[ -f "$FASTAPI_ENV_FILE" ]]; then
        fastapi_db="$(get_env_var "$FASTAPI_ENV_FILE" DB_DATABASE)"
        ensure_database "$fastapi_db"
    fi

    if [[ -f "$NESTJS_ENV_FILE" ]]; then
        nestjs_db="$(get_env_var "$NESTJS_ENV_FILE" DB_DATABASE)"
        if [[ -n "${fastapi_db:-}" && "$nestjs_db" == "$fastapi_db" ]]; then
            fail "FastAPI and NestJS DB_DATABASE values must differ so both stacks can run together"
        fi
        ensure_database "$nestjs_db"
    fi
}

start_db() {
    require_cmd docker
    load_root_env

    log "Starting shared postgres_db and ollama..."
    compose_common up -d postgres_db ollama
    wait_for_postgres
    wait_for_ollama
    ensure_app_databases

    log "Pulling Ollama models..."
    compose_common rm -sf ollama_pull >/dev/null 2>&1 || true
    compose_common up -d ollama_pull
    wait_for_ollama_models
}

wait_for_http() {
    local url="$1"
    local name="$2"
    local retries="${3:-60}"

    require_cmd curl
    log "Waiting for ${name}..."
    for ((i = 1; i <= retries; i++)); do
        if curl -fsS "$url" >/dev/null 2>&1; then
            log "${name} is ready: ${url}"
            return 0
        fi
        sleep 2
    done

    fail "Timed out waiting for ${name} at ${url}"
}

run_oneshot() {
    local compose_fn="$1"
    local service="$2"

    "$compose_fn" rm -sf "$service" >/dev/null 2>&1 || true
    "$compose_fn" up --build --no-deps --exit-code-from "$service" --abort-on-container-exit "$service"
}

migrate_fastapi() {
    require_env_file "$FASTAPI_ENV_FILE" "backend-fastapi/.env.example"
    log "Running FastAPI migrations..."
    run_oneshot compose_fastapi migrate
    log "FastAPI migrations complete"
}

migrate_nestjs() {
    require_env_file "$NESTJS_ENV_FILE" "backend-nestjs/.env.example"
    log "Running NestJS migrations..."
    run_oneshot compose_nestjs migrate
    log "NestJS migrations complete"
}

start_fastapi_api() {
    local server_port

    require_env_file "$FASTAPI_ENV_FILE" "backend-fastapi/.env.example"
    server_port="$(get_env_var "$FASTAPI_ENV_FILE" SERVER_PORT)"
    log "Starting FastAPI..."
    compose_fastapi up --build -d --no-deps api
    wait_for_http "http://localhost:${server_port}/health" "FastAPI"
}

start_nestjs_api() {
    local server_port

    require_env_file "$NESTJS_ENV_FILE" "backend-nestjs/.env.example"
    server_port="$(get_env_var "$NESTJS_ENV_FILE" SERVER_PORT)"
    log "Starting NestJS..."
    compose_nestjs up --build -d --no-deps api
    wait_for_http "http://localhost:${server_port}/api/v1/health" "NestJS"
}

print_fastapi_urls() {
    local server_port
    server_port="$(get_env_var "$FASTAPI_ENV_FILE" SERVER_PORT)"
    log "FastAPI: http://localhost:${server_port}"
    log "FastAPI health: http://localhost:${server_port}/health"
}

print_nestjs_urls() {
    local server_port
    server_port="$(get_env_var "$NESTJS_ENV_FILE" SERVER_PORT)"
    log "NestJS: http://localhost:${server_port}"
    log "NestJS health: http://localhost:${server_port}/api/v1/health"
    log "NestJS docs: http://localhost:${server_port}/api/docs"
}
