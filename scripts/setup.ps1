param(
  [switch]$SkipSeed
)

$ErrorActionPreference = "Stop"
$ProjectRoot = Resolve-Path (Join-Path $PSScriptRoot "..")
$OriginalLocation = Get-Location

Set-Location $ProjectRoot

try {

function Assert-Command($Name, $InstallHint) {
  if (-not (Get-Command $Name -ErrorAction SilentlyContinue)) {
    Write-Error "$Name is not installed or is not available on PATH. $InstallHint"
  }
}

function Invoke-CheckedCommand($Command, $Arguments) {
  & $Command @Arguments
  if ($LASTEXITCODE -ne 0) {
    throw "$Command $($Arguments -join ' ') failed with exit code $LASTEXITCODE."
  }
}

function Wait-ForTcpPort($HostName, $Port, $TimeoutSeconds) {
  $deadline = (Get-Date).AddSeconds($TimeoutSeconds)

  while ((Get-Date) -lt $deadline) {
    $client = [System.Net.Sockets.TcpClient]::new()

    try {
      $connect = $client.BeginConnect($HostName, $Port, $null, $null)
      if ($connect.AsyncWaitHandle.WaitOne(1000)) {
        $client.EndConnect($connect)
        return
      }
    }
    catch {
      Start-Sleep -Seconds 1
    }
    finally {
      $client.Close()
    }
  }

  throw "Timed out waiting for $HostName`:$Port. Make sure Docker Desktop is running and the PostgreSQL container started."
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
Invoke-CheckedCommand "npm" @("ci")

Write-Host "Starting PostgreSQL with Docker Compose..."
Invoke-CheckedCommand "docker" @("compose", "up", "-d")

Write-Host "Waiting for PostgreSQL to accept connections..."
Wait-ForTcpPort "127.0.0.1" 5432 60

Write-Host "Generating Prisma Client..."
Invoke-CheckedCommand "npm" @("run", "db:generate")

Write-Host "Syncing database schema..."
Invoke-CheckedCommand "npm" @("run", "db:push")

if (-not $SkipSeed) {
  Write-Host "Seeding demo data..."
  Invoke-CheckedCommand "npm" @("run", "db:seed")
}

Write-Host ""
Write-Host "Setup complete."
Write-Host "Start the app with: npm run dev"
Write-Host "Then open: http://localhost:3000"
}
finally {
  Set-Location $OriginalLocation
}
