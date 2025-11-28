# Quick Start Guide - Kubernetes Deployment

## Prerequisites

- Kubernetes cluster (minikube, kind, or cloud)
- kubectl installed and configured
- Docker images built

## Step 1: Build Docker Images

### Option A: Using Minikube (Local)

```bash
# Start minikube
minikube start

# Use minikube's Docker daemon
eval $(minikube docker-env)

# Build images
cd fit-aaj-backend
docker build -t fit-aaj-backend:latest .

cd ../fit-aaj-frontend
docker build -t fit-aaj-frontend:latest .
```

### Option B: Using Kind (Local)

```bash
# Create kind cluster
kind create cluster --name fit-aaj

# Build images
cd fit-aaj-backend
docker build -t fit-aaj-backend:latest .

cd ../fit-aaj-frontend
docker build -t fit-aaj-frontend:latest .

# Load images into kind
kind load docker-image fit-aaj-backend:latest --name fit-aaj
kind load docker-image fit-aaj-frontend:latest --name fit-aaj
```

### Option C: Using Container Registry (Production)

```bash
# Build and push to your registry
REGISTRY=your-registry.io

docker build -t $REGISTRY/fit-aaj-backend:latest ./fit-aaj-backend
docker build -t $REGISTRY/fit-aaj-frontend:latest ./fit-aaj-frontend

docker push $REGISTRY/fit-aaj-backend:latest
docker push $REGISTRY/fit-aaj-frontend:latest

# Update image names in:
# - k8s/08-backend-deployment.yaml
# - k8s/10-frontend-deployment.yaml
```

## Step 2: Deploy to Kubernetes

### Quick Deploy (All at once)

```bash
cd k8s
kubectl apply -f .
```

### Or use the deployment script

```bash
cd k8s
chmod +x deploy.sh
./deploy.sh
```

## Step 3: Verify Deployment

```bash
# Check all resources
kubectl get all -n fit-aaj

# Watch pod status
kubectl get pods -n fit-aaj -w

# Check logs
kubectl logs -f deployment/backend -n fit-aaj
kubectl logs -f deployment/frontend -n fit-aaj
```

## Step 4: Access the Application

### Option A: Port Forwarding (Easiest)

```bash
# Terminal 1: Frontend
kubectl port-forward svc/frontend 3000:80 -n fit-aaj

# Terminal 2: Backend (if needed directly)
kubectl port-forward svc/backend 8080:8080 -n fit-aaj
```

Access at: **http://localhost:3000**

### Option B: NodePort (Alternative)

Edit the services to use NodePort:

```bash
kubectl patch svc frontend -n fit-aaj -p '{"spec":{"type":"NodePort"}}'
kubectl get svc frontend -n fit-aaj
```

Then access via the NodePort on your cluster IP.

### Option C: Ingress (Production)

1. Install NGINX Ingress Controller:
```bash
kubectl apply -f https://raw.githubusercontent.com/kubernetes/ingress-nginx/controller-v1.8.2/deploy/static/provider/cloud/deploy.yaml
```

2. Wait for ingress controller to be ready:
```bash
kubectl wait --namespace ingress-nginx \
  --for=condition=ready pod \
  --selector=app.kubernetes.io/component=controller \
  --timeout=90s
```

3. Get ingress IP:
```bash
kubectl get ingress -n fit-aaj
```

4. Access via the ingress IP/hostname.

## Troubleshooting

### Pods not starting?

```bash
# Check pod events
kubectl describe pod <pod-name> -n fit-aaj

# Check logs
kubectl logs <pod-name> -n fit-aaj
```

### Backend can't connect to MySQL?

```bash
# Check MySQL is ready
kubectl get pod -l app=mysql -n fit-aaj

# Test connection from backend pod
kubectl exec -it deployment/backend -n fit-aaj -- sh
# Then: telnet mysql 3306
```

### Image pull errors?

Make sure:
1. Images are built and loaded into your cluster
2. Image names match what's in the deployment files
3. ImagePullPolicy is set to `IfNotPresent` or `Never` for local images

## Clean Up

```bash
cd k8s
kubectl delete -f .
# Or
./undeploy.sh
```

## Next Steps

- Set up CI/CD pipeline
- Configure monitoring and logging
- Set up persistent storage for production
- Configure SSL/TLS certificates
- Set up horizontal pod autoscaling

