<#
.SYNOPSIS
  PowerShell setup helper for the PiCET 2027 Conference Registration app.
.DESCRIPTION
  1. Creates backend\.env from backend\.env.example if missing.
  2. Installs backend and frontend npm packages (using npm.cmd to avoid ExecutionPolicy blocks).
  3. Initializes the MySQL schema via backend\src\initDb.js (no mysql.exe PATH required).
#>

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$backendDir = Join-Path $root 'backend'
$frontendDir = Join-Path $root 'frontend'
$envFile = Join-Path $backendDir '.env'
$envExample = Join-Path $backendDir '.env.example'

Write-Host '=== PiCET 2027 PowerShell Setup ===' -ForegroundColor Green

# 1. Ensure backend\.env exists
if (-not (Test-Path $envFile)) {
  Copy-Item $envExample $envFile
  Write-Host "Created $envFile from .env.example. Update DB_USER / DB_PASSWORD before initializing MySQL." -ForegroundColor Yellow
} else {
  Write-Host "Found existing $envFile"
}

# 2. Install backend dependencies if missing
if (-not (Test-Path (Join-Path $backendDir 'node_modules'))) {
  Write-Host 'Installing backend dependencies...' -ForegroundColor Cyan
  & npm.cmd --prefix $backendDir install --no-audit --no-fund
  if ($LASTEXITCODE -ne 0) { throw 'Backend npm install failed.' }
} else {
  Write-Host 'Backend dependencies already installed.'
}

# 3. Install frontend dependencies if missing
if (-not (Test-Path (Join-Path $frontendDir 'node_modules'))) {
  Write-Host 'Installing frontend dependencies...' -ForegroundColor Cyan
  & npm.cmd --prefix $frontendDir install --no-audit --no-fund
  if ($LASTEXITCODE -ne 0) { throw 'Frontend npm install failed.' }
} else {
  Write-Host 'Frontend dependencies already installed.'
}

# 4. Initialize MySQL database & tables
Write-Host 'Initializing MySQL database and tables...' -ForegroundColor Cyan
& npm.cmd --prefix $backendDir run db:init
if ($LASTEXITCODE -ne 0) {
  Write-Host ''
  Write-Host 'MySQL initialization did not complete.' -ForegroundColor Yellow
  Write-Host 'Make sure MySQL Server is installed & running, update backend\.env with your credentials, then re-run:' -ForegroundColor Yellow
  Write-Host '  npm.cmd --prefix backend run db:init' -ForegroundColor White
  exit 1
}

Write-Host ''
Write-Host 'Setup complete! Start the servers in two PowerShell terminals:' -ForegroundColor Green
Write-Host '  Terminal 1 (Backend):  npm.cmd --prefix backend run dev'
Write-Host '  Terminal 2 (Frontend): npm.cmd --prefix frontend run dev'
Write-Host 'Then open http://localhost:5173'
