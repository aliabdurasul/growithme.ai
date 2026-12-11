# NEXORA Development Setup Script (PowerShell)
# Run: .\scripts\setup.ps1

Write-Host "=== NEXORA Setup ===" -ForegroundColor Cyan

# Check Node.js
Write-Host "Checking Node.js..." -ForegroundColor Yellow
$nodeVersion = node --version
Write-Host "Node.js: $nodeVersion"

# Check npm
Write-Host "Checking npm..." -ForegroundColor Yellow
$npmVersion = npm --version
Write-Host "npm: $npmVersion"

# Check FFmpeg
Write-Host "Checking FFmpeg..." -ForegroundColor Yellow
$ffmpeg = ffmpeg -version 2>&1 | Select-Object -First 1
if ($ffmpeg) {
    Write-Host "FFmpeg: $ffmpeg" -ForegroundColor Green
} else {
    Write-Host "FFmpeg not found! Install from https://ffmpeg.org/download.html" -ForegroundColor Red
}

# Install dependencies
Write-Host "Installing npm dependencies..." -ForegroundColor Yellow
npm install

# Copy environment example
Write-Host "Copying .env.example to .env.local..." -ForegroundColor Yellow
if (-not (Test-Path ".env.local")) {
    Copy-Item ".env.example" ".env.local"
    Write-Host "Created .env.local - edit it with your values" -ForegroundColor Green
} else {
    Write-Host ".env.local already exists, skipping" -ForegroundColor Yellow
}

Write-Host "=== Setup Complete ===" -ForegroundColor Cyan
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "  1. Edit .env.local with your Supabase and Meta credentials"
Write-Host "  2. Run: npm run build"
Write-Host "  3. Run: npm test"
Write-Host "  4. Run: npm run dev:web"
