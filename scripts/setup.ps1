param(
  [switch]$SkipSeed
)

$ErrorActionPreference = "Stop"

function Assert-Command($Name, $InstallHint) {
  if (-not (Get-Command $Name -ErrorAction SilentlyContinue)) {
    Write-Error "$Name is not installed or is not available on PATH. $InstallHint"
  }
}

Assert-Command "node" "Install Node.js LTS from https://nodejs.org/"
Assert-Command "npm" "Install Node.js LTS from https://nodejs.org/"
Assert-Command "docker" "Install Docker Desktop and make sure it is running."

if (-not (Test-Path ".env")) {
  Copy-Item ".env.example" ".env"
  Write-Host "Created .env from .env.example"
}
else {
  Write-Host ".env already exists; leaving it unchanged"
}

Write-Host "Installing npm dependencies..."
npm ci

Write-Host "Starting PostgreSQL with Docker Compose..."
docker compose up -d

Write-Host "Generating Prisma Client..."
npm run db:generate

Write-Host "Syncing database schema..."
npm run db:push

if (-not $SkipSeed) {
  Write-Host "Seeding demo data..."
  npm run db:seed
}

Write-Host ""
Write-Host "Setup complete."
Write-Host "Start the app with: npm run dev"
Write-Host "Then open: http://localhost:3000"
