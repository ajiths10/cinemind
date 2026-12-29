#!/usr/bin/env bash

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck disable=SC1091
source "$SCRIPT_DIR/lib.sh"

require_cmd docker
require_env_file "$FASTAPI_ENV_FILE" ".env.example"

log "Shared infrastructure"
compose_common ps

log ""
log "FastAPI"
compose_fastapi ps

if [[ -f "$NESTJS_ENV_FILE" ]]; then
    log ""
    log "NestJS"
    compose_nestjs ps
fi
