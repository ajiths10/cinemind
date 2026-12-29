#!/usr/bin/env bash

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck disable=SC1091
source "$SCRIPT_DIR/lib.sh"

start_db
migrate_fastapi
start_fastapi_api
print_fastapi_urls
log "FastAPI stack is ready"
