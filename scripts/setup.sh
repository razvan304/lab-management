#!/usr/bin/env bash
set -euo pipefail

SKIP_SEED=0
if [[ "${1:-}" == "--skip-seed" ]]; then
  SKIP_SEED=1
fi

require_command() {
  if ! command -v "$1" >/dev/null 2>&1; then
    echo "$1 is not installed or is not available on PATH. $2" >&2
    exit 1
  fi
}

require_command node "Install Node.js LTS from https://nodejs.org/"
require_command npm "Install Node.js LTS from https://nodejs.org/"
require_command docker "Install Docker Desktop or Docker Engine and make sure it is running."

if [[ ! -f ".env" ]]; then
  cp .env.example .env
  echo "Created .env from .env.example"
else
  echo ".env already exists; leaving it unchanged"
fi

echo "Installing npm dependencies..."
npm ci

echo "Starting PostgreSQL with Docker Compose..."
docker compose up -d

echo "Generating Prisma Client..."
npm run db:generate

echo "Syncing database schema..."
npm run db:push

if [[ "$SKIP_SEED" -eq 0 ]]; then
  echo "Seeding demo data..."
  npm run db:seed
fi

echo ""
echo "Setup complete."
echo "Start the app with: npm run dev"
echo "Then open: http://localhost:3000"
