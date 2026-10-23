#!/bin/bash

# Undeploy script for FIT AAJ Kubernetes deployment
set -e

echo "🗑️  Removing FIT AAJ Kubernetes Deployment..."

# Delete resources in reverse order
echo "🌐 Removing Ingress..."
kubectl delete -f 11-ingress.yaml --ignore-not-found=true

echo "🚀 Removing Frontend..."
kubectl delete -f 10-frontend-deployment.yaml --ignore-not-found=true
kubectl delete -f 09-frontend-service.yaml --ignore-not-found=true

echo "🚀 Removing Backend..."
kubectl delete -f 08-backend-deployment.yaml --ignore-not-found=true
kubectl delete -f 07-backend-service.yaml --ignore-not-found=true
kubectl delete -f 06-backend-configmap.yaml --ignore-not-found=true

echo "🗄️  Removing MongoDB..."
kubectl delete -f 05-mongodb-statefulset.yaml --ignore-not-found=true
kubectl delete -f 04-mongodb-service.yaml --ignore-not-found=true

echo "💾 Removing PersistentVolumeClaim..."
kubectl delete -f 03-mongodb-pvc.yaml --ignore-not-found=true

echo "🔐 Removing Secrets..."
kubectl delete secret mongodb-secret backend-secret -n fit-aaj --ignore-not-found=true

echo "📦 Removing namespace (this will delete everything)..."
kubectl delete namespace fit-aaj --ignore-not-found=true

echo "✅ Cleanup complete!"
