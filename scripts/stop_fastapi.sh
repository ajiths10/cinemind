#!/usr/bin/env bash

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck disable=SC1091
source "$SCRIPT_DIR/lib.sh"

require_cmd docker
require_env_file "$FASTAPI_ENV_FILE" "backend-fastapi/.env.example"
log "Stopping FastAPI..."
compose_fastapi down --remove-orphans
log "FastAPI stopped. Shared infrastructure is still running."
