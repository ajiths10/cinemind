#!/usr/bin/env bash

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck disable=SC1091
source "$SCRIPT_DIR/lib.sh"

require_cmd docker
require_env_file "$NESTJS_ENV_FILE" "backend-nestjs/.env.example"
log "Stopping NestJS..."
compose_nestjs down --remove-orphans
log "NestJS stopped. Shared infrastructure is still running."
