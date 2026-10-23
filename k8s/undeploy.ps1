# PowerShell undeploy script for FIT AAJ Kubernetes deployment
# Usage: .\undeploy.ps1

Write-Host "🗑️  Removing FIT AAJ Kubernetes Deployment..." -ForegroundColor Yellow

# Delete resources in reverse order
Write-Host "🌐 Removing Ingress..." -ForegroundColor Yellow
kubectl delete -f 11-ingress.yaml --ignore-not-found=true

Write-Host "🚀 Removing Frontend..." -ForegroundColor Yellow
kubectl delete -f 10-frontend-deployment.yaml --ignore-not-found=true
kubectl delete -f 09-frontend-service.yaml --ignore-not-found=true

Write-Host "🚀 Removing Backend..." -ForegroundColor Yellow
kubectl delete -f 08-backend-deployment.yaml --ignore-not-found=true
kubectl delete -f 07-backend-service.yaml --ignore-not-found=true
kubectl delete -f 06-backend-configmap.yaml --ignore-not-found=true

Write-Host "🗄️  Removing MongoDB..." -ForegroundColor Yellow
kubectl delete -f 05-mongodb-statefulset.yaml --ignore-not-found=true
kubectl delete -f 04-mongodb-service.yaml --ignore-not-found=true

Write-Host "💾 Removing PersistentVolumeClaim..." -ForegroundColor Yellow
kubectl delete -f 03-mongodb-pvc.yaml --ignore-not-found=true

Write-Host "🔐 Removing Secrets..." -ForegroundColor Yellow
kubectl delete secret mongodb-secret backend-secret -n fit-aaj --ignore-not-found=true

Write-Host "📦 Removing namespace (this will delete everything)..." -ForegroundColor Yellow
kubectl delete namespace fit-aaj --ignore-not-found=true

Write-Host "✅ Cleanup complete!" -ForegroundColor Green
