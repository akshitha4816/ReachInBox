# Installation Script for ReachInbox

Write-Host "🚀 ReachInbox - AI Email Onebox Setup" -ForegroundColor Cyan
Write-Host "======================================" -ForegroundColor Cyan
Write-Host ""

# Check if Docker is running
Write-Host "Checking Docker..." -ForegroundColor Yellow
try {
    docker ps | Out-Null
    Write-Host "✓ Docker is running" -ForegroundColor Green
} catch {
    Write-Host "✗ Docker is not running. Please start Docker Desktop." -ForegroundColor Red
    exit 1
}

# Backend setup
Write-Host ""
Write-Host "Setting up backend..." -ForegroundColor Yellow
Set-Location backend

# Install backend dependencies
Write-Host "Installing backend dependencies..." -ForegroundColor Yellow
npm install

# Create .env if it doesn't exist
if (-not (Test-Path .env)) {
    Write-Host "Creating .env file..." -ForegroundColor Yellow
    Copy-Item .env.example .env
    Write-Host "⚠️  Please edit backend/.env with your credentials!" -ForegroundColor Red
}

# Start Docker services
Write-Host ""
Write-Host "Starting Elasticsearch and Qdrant..." -ForegroundColor Yellow
docker-compose up -d

Write-Host "Waiting for services to initialize (30 seconds)..." -ForegroundColor Yellow
Start-Sleep -Seconds 30

# Frontend setup
Set-Location ../frontend
Write-Host ""
Write-Host "Setting up frontend..." -ForegroundColor Yellow
npm install

# Return to root
Set-Location ..

Write-Host ""
Write-Host "======================================" -ForegroundColor Green
Write-Host "✓ Installation complete!" -ForegroundColor Green
Write-Host "======================================" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "1. Edit backend/.env with your credentials" -ForegroundColor White
Write-Host "   - IMAP_USER (your email)" -ForegroundColor White
Write-Host "   - IMAP_PASSWORD (app password)" -ForegroundColor White
Write-Host "   - GEMINI_API_KEY (Google AI API key)" -ForegroundColor White
Write-Host ""
Write-Host "2. Start the backend:" -ForegroundColor White
Write-Host "   cd backend" -ForegroundColor Gray
Write-Host "   npm run dev" -ForegroundColor Gray
Write-Host ""
Write-Host "3. Start the frontend (new terminal):" -ForegroundColor White
Write-Host "   cd frontend" -ForegroundColor Gray
Write-Host "   npm run dev" -ForegroundColor Gray
Write-Host ""
Write-Host "4. Open http://localhost:5173 in your browser" -ForegroundColor White
Write-Host ""
Write-Host "For help, see README.md and SETUP.md" -ForegroundColor Cyan
