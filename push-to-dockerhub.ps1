# PowerShell script to push FIT AAJ images to Docker Hub
# Usage: .\push-to-dockerhub.ps1 -DockerHubUsername "your-username"

param(
    [Parameter(Mandatory=$true)]
    [string]$DockerHubUsername
)

Write-Host "🐳 Pushing FIT AAJ images to Docker Hub..." -ForegroundColor Green
Write-Host "Docker Hub Username: $DockerHubUsername" -ForegroundColor Cyan

Write-Host "`n🏗️  Building API and frontend images..." -ForegroundColor Yellow
docker build -t fit-aaj-api:latest .\api
if ($LASTEXITCODE -ne 0) { exit 1 }
docker build -t fit-aaj-frontend:latest .\fit-aaj-frontend
if ($LASTEXITCODE -ne 0) { exit 1 }

# Check if logged into Docker Hub
Write-Host "`n📋 Checking Docker login status..." -ForegroundColor Yellow
$loginCheck = docker info 2>&1 | Select-String "Username"
if (-not $loginCheck) {
    Write-Host "⚠️  Not logged into Docker Hub. Please login first:" -ForegroundColor Yellow
    Write-Host "   docker login" -ForegroundColor Cyan
    Write-Host "`nOr run: docker login -u $DockerHubUsername" -ForegroundColor Cyan
    $login = Read-Host "Do you want to login now? [y/n]"
    if ($login -eq "y" -or $login -eq "Y") {
        docker login -u $DockerHubUsername
        if ($LASTEXITCODE -ne 0) {
            Write-Host "❌ Login failed. Please try again." -ForegroundColor Red
            exit 1
        }
    } else {
        Write-Host "❌ Please login to Docker Hub first." -ForegroundColor Red
        exit 1
    }
}

# Tag and push backend image
Write-Host "`n🏗️  Tagging backend image..." -ForegroundColor Yellow
$backendTag = "${DockerHubUsername}/fit-aaj-api:latest"
docker tag fit-aaj-api:latest $backendTag
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to tag backend image" -ForegroundColor Red
    exit 1
}
Write-Host "✅ Tagged: $backendTag" -ForegroundColor Green

Write-Host "`n📤 Pushing backend image to Docker Hub..." -ForegroundColor Yellow
docker push $backendTag
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to push backend image" -ForegroundColor Red
    exit 1
}
Write-Host "✅ Backend image pushed successfully!" -ForegroundColor Green

# Tag and push frontend image
Write-Host "`n🏗️  Tagging frontend image..." -ForegroundColor Yellow
$frontendTag = "${DockerHubUsername}/fit-aaj-frontend:latest"
docker tag fit-aaj-frontend:latest $frontendTag
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to tag frontend image" -ForegroundColor Red
    exit 1
}
Write-Host "✅ Tagged: $frontendTag" -ForegroundColor Green

Write-Host "`n📤 Pushing frontend image to Docker Hub..." -ForegroundColor Yellow
docker push $frontendTag
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to push frontend image" -ForegroundColor Red
    exit 1
}
Write-Host "✅ Frontend image pushed successfully!" -ForegroundColor Green

Write-Host "`n🎉 All images pushed to Docker Hub!" -ForegroundColor Green
Write-Host "`n📦 Image locations:" -ForegroundColor Cyan
Write-Host "   Backend:  https://hub.docker.com/r/$DockerHubUsername/fit-aaj-api" -ForegroundColor White
Write-Host "   Frontend: https://hub.docker.com/r/$DockerHubUsername/fit-aaj-frontend" -ForegroundColor White

Write-Host "`n⚠️  Next step: Update Kubernetes deployment files with Docker Hub images" -ForegroundColor Yellow
Write-Host "   Run: .\update-k8s-images.ps1 -DockerHubUsername `"$DockerHubUsername`"" -ForegroundColor Cyan
