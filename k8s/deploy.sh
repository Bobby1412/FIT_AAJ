#!/bin/bash

# Deploy script for FIT AAJ Kubernetes deployment
set -e

echo "🚀 Starting FIT AAJ Kubernetes Deployment..."

# Check if kubectl is available
if ! command -v kubectl &> /dev/null; then
    echo "❌ kubectl is not installed. Please install kubectl first."
    exit 1
fi

# Deploy in order
echo "📦 Creating namespace..."
kubectl apply -f 01-namespace.yaml

echo "🔐 Creating secrets..."
kubectl apply -f 02-secrets.yaml

echo "💾 Creating MySQL PersistentVolumeClaim..."
kubectl apply -f 03-mysql-pvc.yaml

echo "🔌 Creating MySQL Service..."
kubectl apply -f 04-mysql-service.yaml

echo "🗄️  Deploying MySQL StatefulSet..."
kubectl apply -f 05-mysql-statefulset.yaml

echo "⏳ Waiting for MySQL to be ready..."
kubectl wait --for=condition=ready pod -l app=mysql -n fit-aaj --timeout=300s || echo "⚠️  MySQL may still be starting..."

echo "⚙️  Creating Backend ConfigMap..."
kubectl apply -f 06-backend-configmap.yaml

echo "🔌 Creating Backend Service..."
kubectl apply -f 07-backend-service.yaml

echo "🚀 Deploying Backend..."
kubectl apply -f 08-backend-deployment.yaml

echo "🔌 Creating Frontend Service..."
kubectl apply -f 09-frontend-service.yaml

echo "🚀 Deploying Frontend..."
kubectl apply -f 10-frontend-deployment.yaml

echo "🌐 Deploying Ingress..."
kubectl apply -f 11-ingress.yaml

echo "✅ Deployment complete!"
echo ""
echo "📊 Checking deployment status..."
kubectl get all -n fit-aaj

echo ""
echo "🔍 To view logs:"
echo "  Backend:  kubectl logs -f deployment/backend -n fit-aaj"
echo "  Frontend: kubectl logs -f deployment/frontend -n fit-aaj"
echo "  MySQL:    kubectl logs -f statefulset/mysql -n fit-aaj"
echo ""
echo "🔗 To access via port-forward:"
echo "  Frontend: kubectl port-forward svc/frontend 3000:80 -n fit-aaj"
echo "  Backend:  kubectl port-forward svc/backend 8080:8080 -n fit-aaj"

