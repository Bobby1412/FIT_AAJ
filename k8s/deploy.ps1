# PowerShell deployment script for FIT AAJ Kubernetes deployment
# Usage: .\deploy.ps1

Write-Host "🚀 Starting FIT AAJ Kubernetes Deployment..." -ForegroundColor Green

# Check if kubectl is available
try {
    $null = Get-Command kubectl -ErrorAction Stop
} catch {
    Write-Host "❌ kubectl is not installed. Please install kubectl first." -ForegroundColor Red
    exit 1
}

# Deploy in order
Write-Host "📦 Creating namespace..." -ForegroundColor Yellow
kubectl apply -f 01-namespace.yaml

Write-Host "🔐 Creating secrets..." -ForegroundColor Yellow
kubectl apply -f 02-secrets.yaml

Write-Host "💾 Creating MySQL PersistentVolumeClaim..." -ForegroundColor Yellow
kubectl apply -f 03-mysql-pvc.yaml

Write-Host "🔌 Creating MySQL Service..." -ForegroundColor Yellow
kubectl apply -f 04-mysql-service.yaml

Write-Host "🗄️  Deploying MySQL StatefulSet..." -ForegroundColor Yellow
kubectl apply -f 05-mysql-statefulset.yaml

Write-Host "⏳ Waiting for MySQL to be ready..." -ForegroundColor Yellow
Start-Sleep -Seconds 10
kubectl wait --for=condition=ready pod -l app=mysql -n fit-aaj --timeout=300s
if ($LASTEXITCODE -ne 0) {
    Write-Host "⚠️  MySQL may still be starting..." -ForegroundColor Yellow
}

Write-Host "⚙️  Creating Backend ConfigMap..." -ForegroundColor Yellow
kubectl apply -f 06-backend-configmap.yaml

Write-Host "🔌 Creating Backend Service..." -ForegroundColor Yellow
kubectl apply -f 07-backend-service.yaml

Write-Host "🚀 Deploying Backend..." -ForegroundColor Yellow
kubectl apply -f 08-backend-deployment.yaml

Write-Host "🔌 Creating Frontend Service..." -ForegroundColor Yellow
kubectl apply -f 09-frontend-service.yaml

Write-Host "🚀 Deploying Frontend..." -ForegroundColor Yellow
kubectl apply -f 10-frontend-deployment.yaml

Write-Host "🌐 Deploying Ingress..." -ForegroundColor Yellow
kubectl apply -f 11-ingress.yaml

Write-Host "✅ Deployment complete!" -ForegroundColor Green
Write-Host ""

Write-Host "📊 Checking deployment status..." -ForegroundColor Cyan
kubectl get all -n fit-aaj

Write-Host ""
Write-Host "🔍 To view logs:" -ForegroundColor Cyan
Write-Host "  Backend:  kubectl logs -f deployment/backend -n fit-aaj"
Write-Host "  Frontend: kubectl logs -f deployment/frontend -n fit-aaj"
Write-Host "  MySQL:    kubectl logs -f statefulset/mysql -n fit-aaj"
Write-Host ""
Write-Host "🔗 To access via port-forward:" -ForegroundColor Cyan
Write-Host "  Frontend: kubectl port-forward svc/frontend 3000:80 -n fit-aaj"
Write-Host "  Backend:  kubectl port-forward svc/backend 8080:8080 -n fit-aaj"

