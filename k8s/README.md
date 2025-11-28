# Kubernetes Deployment Guide for FIT AAJ

This directory contains Kubernetes manifests for deploying the FIT AAJ fullstack application.

## Prerequisites

1. **Kubernetes cluster** (minikube, kind, or cloud provider)
2. **kubectl** configured to access your cluster
3. **Docker images** built and available (or use a container registry)

## Deployment Steps

### 1. Build and Push Docker Images

First, build your Docker images and push them to a container registry (or load into minikube/kind):

```bash
# Build backend image
cd fit-aaj-backend
docker build -t your-registry/fit-aaj-backend:latest .
docker push your-registry/fit-aaj-backend:latest

# Build frontend image
cd ../fit-aaj-frontend
docker build -t your-registry/fit-aaj-frontend:latest .
docker push your-registry/fit-aaj-frontend:latest
```

**For local testing with minikube:**
```bash
# Enable minikube docker daemon
eval $(minikube docker-env)

# Build images directly in minikube
cd fit-aaj-backend
docker build -t fit-aaj-backend:latest .

cd ../fit-aaj-frontend
docker build -t fit-aaj-frontend:latest .
```

**For local testing with kind:**
```bash
kind load docker-image fit-aaj-backend:latest
kind load docker-image fit-aaj-frontend:latest
```

### 2. Update Image Names (if using a registry)

Edit the following files if you're using a container registry:
- `08-backend-deployment.yaml` - Update `image: fit-aaj-backend:latest` to your registry
- `10-frontend-deployment.yaml` - Update `image: fit-aaj-frontend:latest` to your registry

### 3. Deploy in Order

Deploy the manifests in order:

```bash
# 1. Create namespace
kubectl apply -f 01-namespace.yaml

# 2. Create secrets
kubectl apply -f 02-secrets.yaml

# 3. Create MySQL PersistentVolumeClaim
kubectl apply -f 03-mysql-pvc.yaml

# 4. Create MySQL Service
kubectl apply -f 04-mysql-service.yaml

# 5. Deploy MySQL StatefulSet
kubectl apply -f 05-mysql-statefulset.yaml

# Wait for MySQL to be ready
kubectl wait --for=condition=ready pod -l app=mysql -n fit-aaj --timeout=300s

# 6. Create Backend ConfigMap
kubectl apply -f 06-backend-configmap.yaml

# 7. Create Backend Service
kubectl apply -f 07-backend-service.yaml

# 8. Deploy Backend
kubectl apply -f 08-backend-deployment.yaml

# 9. Create Frontend Service
kubectl apply -f 10-frontend-service.yaml

# 10. Deploy Frontend
kubectl apply -f 10-frontend-deployment.yaml

# 11. Deploy Ingress (optional - requires ingress controller)
kubectl apply -f 11-ingress.yaml
```

### 4. Quick Deploy (All at once)

**Linux/Mac:**
```bash
kubectl apply -f k8s/
```

**Windows (PowerShell):**
```powershell
cd k8s
Get-ChildItem -Filter *.yaml | ForEach-Object { kubectl apply -f $_.FullName }
```

Or use the PowerShell script:
```powershell
cd k8s
.\deploy.ps1
```

### 5. Check Deployment Status

```bash
# Check all resources
kubectl get all -n fit-aaj

# Check pod status
kubectl get pods -n fit-aaj

# Check services
kubectl get svc -n fit-aaj

# View pod logs
kubectl logs -f deployment/backend -n fit-aaj
kubectl logs -f deployment/frontend -n fit-aaj
kubectl logs -f statefulset/mysql -n fit-aaj
```

### 6. Access the Application

#### Using Port Forwarding (Quick Access)

```bash
# Forward frontend
kubectl port-forward svc/frontend 3000:80 -n fit-aaj

# Forward backend
kubectl port-forward svc/backend 8080:8080 -n fit-aaj

# Access at:
# Frontend: http://localhost:3000
# Backend: http://localhost:8080
```

#### Using Ingress (Production)

If you have an ingress controller installed (e.g., NGINX Ingress Controller):

```bash
# Install NGINX Ingress Controller (if not installed)
kubectl apply -f https://raw.githubusercontent.com/kubernetes/ingress-nginx/controller-v1.8.2/deploy/static/provider/cloud/deploy.yaml

# Deploy ingress
kubectl apply -f 11-ingress.yaml

# Get ingress IP/hostname
kubectl get ingress -n fit-aaj

# Add to /etc/hosts (or C:\Windows\System32\drivers\etc\hosts on Windows)
# <INGRESS_IP> fit-aaj.local

# Access at: http://fit-aaj.local
```

## Configuration

### Secrets

Default passwords are set in `02-secrets.yaml`. **Change these for production!**

To update secrets:
```bash
kubectl edit secret mysql-secret -n fit-aaj
kubectl edit secret backend-secret -n fit-aaj
```

### Environment Variables

Backend configuration is in `06-backend-configmap.yaml`. To update:
```bash
kubectl edit configmap backend-config -n fit-aaj
```

After updating ConfigMap or Secrets, restart the deployments:
```bash
kubectl rollout restart deployment/backend -n fit-aaj
kubectl rollout restart deployment/frontend -n fit-aaj
```

## Scaling

Scale the backend or frontend:
```bash
kubectl scale deployment/backend --replicas=3 -n fit-aaj
kubectl scale deployment/frontend --replicas=3 -n fit-aaj
```

## Troubleshooting

### Check pod status
```bash
kubectl describe pod <pod-name> -n fit-aaj
```

### View pod logs
```bash
kubectl logs <pod-name> -n fit-aaj
```

### Check events
```bash
kubectl get events -n fit-aaj --sort-by='.lastTimestamp'
```

### Database connection issues
```bash
# Check MySQL pod logs
kubectl logs statefulset/mysql -n fit-aaj

# Test connection from backend pod
kubectl exec -it deployment/backend -n fit-aaj -- sh
# Then try: telnet mysql 3306
```

### Clean up everything
```bash
kubectl delete namespace fit-aaj
```

## Resource Requirements

- **MySQL**: 10Gi persistent storage
- **Backend**: 512Mi-1Gi memory, 250m-500m CPU
- **Frontend**: 128Mi-256Mi memory, 100m-200m CPU

Adjust in the deployment manifests as needed.

## Production Recommendations

1. **Use a managed database service** (RDS, Cloud SQL, etc.) instead of MySQL StatefulSet
2. **Enable SSL/TLS** for database connections
3. **Use secrets management** (HashiCorp Vault, AWS Secrets Manager, etc.)
4. **Set resource limits** appropriately
5. **Enable horizontal pod autoscaling**:
   ```bash
   kubectl autoscale deployment backend --cpu-percent=70 --min=2 --max=10 -n fit-aaj
   ```
6. **Configure network policies** for security
7. **Use persistent volumes** with proper storage classes
8. **Set up monitoring** (Prometheus, Grafana)
9. **Configure logging** aggregation

