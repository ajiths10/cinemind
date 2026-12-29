#!/usr/bin/env bash

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck disable=SC1091
source "$SCRIPT_DIR/lib.sh"

start_db
migrate_fastapi
migrate_nestjs
start_fastapi_api
start_nestjs_api
print_fastapi_urls
print_nestjs_urls
log "FastAPI and NestJS are ready"
