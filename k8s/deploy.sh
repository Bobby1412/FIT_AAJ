#!/bin/bash

# Deploy FIT AAJ to Kubernetes
set -e

echo "Starting FIT AAJ Kubernetes deployment..."

if [ -z "$MONGODB_ROOT_PASSWORD" ] || [ -z "$JWT_SECRET" ] || [ "${#JWT_SECRET}" -lt 32 ]; then
  echo "Set MONGODB_ROOT_PASSWORD and a random JWT_SECRET (32+ characters) before deploying."
  exit 1
fi

if ! command -v kubectl >/dev/null 2>&1; then
  echo "kubectl is not installed. Install kubectl before deploying."
  exit 1
fi

kubectl apply -f 01-namespace.yaml

kubectl create secret generic mongodb-secret \
  --namespace fit-aaj \
  --from-literal=mongodb-root-username=fitaaj_admin \
  --from-literal=mongodb-root-password="$MONGODB_ROOT_PASSWORD" \
  --from-literal=mongodb-database=fitaaj \
  --dry-run=client -o yaml | kubectl apply -f -

kubectl create secret generic backend-secret \
  --namespace fit-aaj \
  --from-literal=jwt-secret="$JWT_SECRET" \
  --dry-run=client -o yaml | kubectl apply -f -

kubectl apply -f 03-mongodb-pvc.yaml
kubectl apply -f 04-mongodb-service.yaml
kubectl apply -f 05-mongodb-statefulset.yaml
kubectl wait --for=condition=ready pod -l app=mongodb -n fit-aaj --timeout=300s
kubectl apply -f 06-backend-configmap.yaml
kubectl apply -f 07-backend-service.yaml
kubectl apply -f 08-backend-deployment.yaml
kubectl apply -f 09-frontend-service.yaml
kubectl apply -f 10-frontend-deployment.yaml
kubectl apply -f 11-ingress.yaml

echo "Deployment complete."
kubectl get all -n fit-aaj
