# PowerShell deployment script for FIT AAJ Kubernetes deployment
# Usage: .\deploy.ps1

Write-Host "Starting FIT AAJ Kubernetes deployment..." -ForegroundColor Green

if (-not $env:MONGODB_ROOT_PASSWORD -or -not $env:JWT_SECRET -or $env:JWT_SECRET.Length -lt 32) {
    Write-Host "Set MONGODB_ROOT_PASSWORD and a random JWT_SECRET (32+ characters) before deploying." -ForegroundColor Red
    exit 1
}

try {
    $null = Get-Command kubectl -ErrorAction Stop
} catch {
    Write-Host "kubectl is not installed. Install kubectl before deploying." -ForegroundColor Red
    exit 1
}

kubectl apply -f 01-namespace.yaml
if ($LASTEXITCODE -ne 0) { exit 1 }

kubectl create secret generic mongodb-secret --namespace fit-aaj --from-literal=mongodb-root-username=fitaaj_admin --from-literal=mongodb-root-password="$env:MONGODB_ROOT_PASSWORD" --from-literal=mongodb-database=fitaaj --dry-run=client -o yaml | kubectl apply -f -
if ($LASTEXITCODE -ne 0) { exit 1 }
kubectl create secret generic backend-secret --namespace fit-aaj --from-literal=jwt-secret="$env:JWT_SECRET" --dry-run=client -o yaml | kubectl apply -f -
if ($LASTEXITCODE -ne 0) { exit 1 }

kubectl apply -f 03-mongodb-pvc.yaml
if ($LASTEXITCODE -ne 0) { exit 1 }
kubectl apply -f 04-mongodb-service.yaml
if ($LASTEXITCODE -ne 0) { exit 1 }
kubectl apply -f 05-mongodb-statefulset.yaml
if ($LASTEXITCODE -ne 0) { exit 1 }

Write-Host "Waiting for MongoDB to be ready..." -ForegroundColor Yellow
kubectl wait --for=condition=ready pod -l app=mongodb -n fit-aaj --timeout=300s
if ($LASTEXITCODE -ne 0) {
    Write-Host "MongoDB did not become ready; stopping deployment." -ForegroundColor Red
    exit 1
}

kubectl apply -f 06-backend-configmap.yaml
if ($LASTEXITCODE -ne 0) { exit 1 }
kubectl apply -f 07-backend-service.yaml
if ($LASTEXITCODE -ne 0) { exit 1 }
kubectl apply -f 08-backend-deployment.yaml
if ($LASTEXITCODE -ne 0) { exit 1 }
kubectl apply -f 09-frontend-service.yaml
if ($LASTEXITCODE -ne 0) { exit 1 }
kubectl apply -f 10-frontend-deployment.yaml
if ($LASTEXITCODE -ne 0) { exit 1 }
kubectl apply -f 11-ingress.yaml
if ($LASTEXITCODE -ne 0) { exit 1 }

Write-Host "Deployment complete." -ForegroundColor Green
kubectl get all -n fit-aaj
