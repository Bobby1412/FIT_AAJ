# PowerShell script to update Kubernetes YAML files with Docker Hub images
# Usage: .\update-k8s-images.ps1 -DockerHubUsername "your-username"

param(
    [Parameter(Mandatory=$true)]
    [string]$DockerHubUsername
)

Write-Host "📝 Updating Kubernetes deployment files with Docker Hub images..." -ForegroundColor Green

$backendImage = "${DockerHubUsername}/fit-aaj-api:latest"
$frontendImage = "${DockerHubUsername}/fit-aaj-frontend:latest"

# Update backend deployment
Write-Host "`n🔄 Updating backend deployment..." -ForegroundColor Yellow
$backendFile = "k8s\08-backend-deployment.yaml"
$backendContent = Get-Content $backendFile -Raw
$backendContent = $backendContent -replace 'image: \S+/fit-aaj-api:latest|image: fit-aaj-api:latest', "image: $backendImage"
Set-Content -Path $backendFile -Value $backendContent -NoNewline
Write-Host "✅ Updated: $backendFile" -ForegroundColor Green
Write-Host "   Image: $backendImage" -ForegroundColor Cyan

# Update frontend deployment
Write-Host "`n🔄 Updating frontend deployment..." -ForegroundColor Yellow
$frontendFile = "k8s\10-frontend-deployment.yaml"
$frontendContent = Get-Content $frontendFile -Raw
$frontendContent = $frontendContent -replace 'image: fit-aaj-frontend:latest', "image: $frontendImage"
Set-Content -Path $frontendFile -Value $frontendContent -NoNewline
Write-Host "✅ Updated: $frontendFile" -ForegroundColor Green
Write-Host "   Image: $frontendImage" -ForegroundColor Cyan

Write-Host "`n✅ Kubernetes files updated!" -ForegroundColor Green
Write-Host "`n📋 To apply the changes:" -ForegroundColor Cyan
Write-Host "   cd k8s" -ForegroundColor White
Write-Host "   kubectl apply -f 08-backend-deployment.yaml" -ForegroundColor White
Write-Host "   kubectl apply -f 10-frontend-deployment.yaml" -ForegroundColor White
