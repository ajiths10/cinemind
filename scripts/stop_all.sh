#!/usr/bin/env bash

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck disable=SC1091
source "$SCRIPT_DIR/lib.sh"

require_cmd docker
require_env_file "$COMMON_ENV_FILE" ".env.example"

if [[ -f "$NESTJS_ENV_FILE" ]]; then
    log "Stopping NestJS..."
    compose_nestjs down --remove-orphans
fi

if [[ -f "$FASTAPI_ENV_FILE" ]]; then
    log "Stopping FastAPI..."
    compose_fastapi down --remove-orphans
fi

log "Stopping shared postgres_db and ollama..."
compose_common down --remove-orphans
log "All stacks stopped"
