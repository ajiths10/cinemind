#!/usr/bin/env bash

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck disable=SC1091
source "$SCRIPT_DIR/lib.sh"

require_cmd docker
load_root_env

if docker ps --format '{{.Names}}' | grep -Eq "^${PROJECT_NAME}_(api|nestjs_api)$"; then
    fail "APIs are still running. Stop them first, or use ./scripts/stop_all.sh"
fi

log "Stopping shared postgres_db and ollama..."
compose_common down --remove-orphans
log "Shared infrastructure stopped"
