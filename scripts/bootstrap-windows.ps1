param(
  [switch]$InstallMissing,
  [switch]$RunProjectSetup,
  [switch]$SkipSeed
)

$ErrorActionPreference = "Stop"

$tools = @(
  @{
    Name = "Git"
    Command = "git"
    PathCandidates = @(
      "$env:ProgramFiles\Git\cmd\git.exe",
      "${env:ProgramFiles(x86)}\Git\cmd\git.exe"
    )
    VersionArgs = @("--version")
    WingetId = "Git.Git"
    InstallArgs = @("--source", "winget")
  },
  @{
    Name = "Node.js LTS"
    Command = "node"
    PathCandidates = @(
      "$env:ProgramFiles\nodejs\node.exe",
      "${env:ProgramFiles(x86)}\nodejs\node.exe"
    )
    VersionArgs = @("--version")
    WingetId = "OpenJS.NodeJS.LTS"
    InstallArgs = @("--source", "winget")
  },
  @{
    Name = "npm"
    Command = "npm"
    PathCandidates = @(
      "$env:ProgramFiles\nodejs\npm.cmd",
      "${env:ProgramFiles(x86)}\nodejs\npm.cmd"
    )
    VersionArgs = @("--version")
    WingetId = "OpenJS.NodeJS.LTS"
    InstallArgs = @("--source", "winget")
  },
  @{
    Name = "Docker Desktop"
    Command = "docker"
    PathCandidates = @(
      "$env:ProgramFiles\Docker\Docker\resources\bin\docker.exe"
    )
    VersionArgs = @("--version")
    WingetId = "Docker.DockerDesktop"
    InstallArgs = @("--source", "winget")
  }
)

function Resolve-ToolCommand($Tool) {
  $command = Get-Command $Tool.Command -ErrorAction SilentlyContinue
  if ($command) {
    return @{
      Command = $command.Source
      OnPath = $true
    }
  }

  foreach ($path in $Tool.PathCandidates) {
    if ($path -and (Test-Path $path)) {
      return @{
        Command = $path
        OnPath = $false
      }
    }
  }

  return $null
}

function Get-CommandVersion($Command, $ArgsList) {
  try {
    return (& $Command @ArgsList) -join " "
  }
  catch {
    return "installed, but version check failed"
  }
}

function Install-WithWinget($Tool) {
  if (-not (Get-Command "winget" -ErrorAction SilentlyContinue)) {
    Write-Warning "winget is not available. Install $($Tool.Name) manually."
    return
  }

  Write-Host "Installing $($Tool.Name) with winget..."
  winget install --id $Tool.WingetId -e @($Tool.InstallArgs) --accept-package-agreements --accept-source-agreements
}

Write-Host "Checking required tools..."
$missing = @()

foreach ($tool in $tools) {
  $resolved = Resolve-ToolCommand $tool
  if ($resolved) {
    $version = Get-CommandVersion $resolved.Command $tool.VersionArgs
    if ($resolved.OnPath) {
      Write-Host "[OK] $($tool.Name): $version"
    }
    else {
      Write-Host "[OK] $($tool.Name): $version"
      Write-Warning "$($tool.Name) is installed, but is not available on PATH in this terminal. Close and reopen PowerShell, or add it to PATH."
    }
  }
  else {
    Write-Host "[Missing] $($tool.Name)"
    $missing += $tool
  }
}

if ($missing.Count -gt 0 -and -not $InstallMissing) {
  Write-Host ""
  Write-Host "Some tools are missing. To install what can be installed automatically, run:"
  Write-Host ".\scripts\bootstrap-windows.ps1 -InstallMissing"
  exit 1
}

foreach ($tool in $missing) {
  Install-WithWinget $tool
}

if ($missing.Count -gt 0) {
  Write-Host ""
  Write-Host "Install commands finished. Close and reopen PowerShell so PATH changes are loaded."
  Write-Host "If Docker Desktop was installed, open Docker Desktop once and wait until it says it is running."
}

$dockerCommand = Resolve-ToolCommand @{
  Command = "docker"
  PathCandidates = @("$env:ProgramFiles\Docker\Docker\resources\bin\docker.exe")
}

if ($dockerCommand) {
  try {
    & $dockerCommand.Command info *> $null
    Write-Host "[OK] Docker engine is running"
  }
  catch {
    Write-Warning "Docker is installed, but the Docker engine is not running. Start Docker Desktop before project setup."
  }
}

if ($RunProjectSetup) {
  if ($missing.Count -gt 0) {
    Write-Warning "Skipping project setup because new tools may need a terminal restart first."
    exit 0
  }

  $setupArgs = @()
  if ($SkipSeed) {
    $setupArgs += "-SkipSeed"
  }

  & "$PSScriptRoot\setup.ps1" @setupArgs
}
