# Windows Deployment Guide for FIT AAJ Kubernetes

This guide provides Windows-specific instructions for deploying FIT AAJ to Kubernetes.

## Prerequisites

1. **Kubernetes cluster** - Use one of:
   - **Minikube** (recommended for local): `choco install minikube` or download from https://minikube.sigs.k8s.io/docs/start/
   - **Docker Desktop** with Kubernetes enabled
   - **Kind** (Kubernetes in Docker): `choco install kind`
   
2. **kubectl** - `choco install kubernetes-cli`

3. **Docker Desktop** installed and running

## Step 1: Build Docker Images

### Option A: Using Minikube (Recommended for Windows)

```powershell
# Start minikube
minikube start

# Configure PowerShell to use minikube's Docker daemon
minikube docker-env | Invoke-Expression

# Build images
cd D:\FIT_AAJ\fit-aaj-backend
docker build -t fit-aaj-backend:latest .

cd ..\fit-aaj-frontend
docker build -t fit-aaj-frontend:latest .
```

### Option B: Using Docker Desktop (without minikube)

```powershell
# Just build normally - images will be available to Docker Desktop's Kubernetes
cd D:\FIT_AAJ\fit-aaj-backend
docker build -t fit-aaj-backend:latest .

cd ..\fit-aaj-frontend
docker build -t fit-aaj-frontend:latest .
```

**Important**: Make sure `imagePullPolicy: IfNotPresent` is set in the deployment files (it already is).

## Step 2: Navigate to k8s Directory

```powershell
cd D:\FIT_AAJ\k8s
```

## Step 3: Deploy to Kubernetes

### Option A: Use PowerShell Script (Recommended)

```powershell
.\deploy.ps1
```

### Option B: Deploy All YAML Files Manually

```powershell
# Deploy all YAML files (excludes .md, .sh, .ps1 files)
Get-ChildItem -Filter *.yaml | ForEach-Object { kubectl apply -f $_.FullName }
```

### Option C: Deploy One by One

```powershell
kubectl apply -f 01-namespace.yaml
kubectl apply -f 02-secrets.yaml
kubectl apply -f 03-mysql-pvc.yaml
kubectl apply -f 04-mysql-service.yaml
kubectl apply -f 05-mysql-statefulset.yaml

# Wait for MySQL
kubectl wait --for=condition=ready pod -l app=mysql -n fit-aaj --timeout=300s

kubectl apply -f 06-backend-configmap.yaml
kubectl apply -f 07-backend-service.yaml
kubectl apply -f 08-backend-deployment.yaml
kubectl apply -f 09-frontend-service.yaml
kubectl apply -f 10-frontend-deployment.yaml
kubectl apply -f 11-ingress.yaml
```

## Step 4: Verify Deployment

```powershell
# Check all resources
kubectl get all -n fit-aaj

# Watch pod status
kubectl get pods -n fit-aaj -w

# Check logs (in separate PowerShell windows)
kubectl logs -f deployment/backend -n fit-aaj
kubectl logs -f deployment/frontend -n fit-aaj
```

## Step 5: Access the Application

### Port Forwarding

```powershell
# In a PowerShell window
kubectl port-forward svc/frontend 3000:80 -n fit-aaj
```

Then open: **http://localhost:3000**

### Check Service Endpoints

```powershell
# Get all services
kubectl get svc -n fit-aaj

# Get service details
kubectl describe svc frontend -n fit-aaj
```

## Troubleshooting

### Images Not Found Error

If you get "ImagePullBackOff" or "ErrImagePull":

1. **For Minikube**: Make sure you ran `minikube docker-env | Invoke-Expression` before building
2. **For Docker Desktop**: Images should work automatically
3. **Check imagePullPolicy**: Should be `IfNotPresent` in deployment files

### Pods Not Starting

```powershell
# Check pod events
kubectl describe pod <pod-name> -n fit-aaj

# Check pod logs
kubectl logs <pod-name> -n fit-aaj

# Check all events in namespace
kubectl get events -n fit-aaj --sort-by='.lastTimestamp'
```

### MySQL Connection Issues

```powershell
# Check if MySQL is ready
kubectl get pod -l app=mysql -n fit-aaj

# Check MySQL logs
kubectl logs -f statefulset/mysql -n fit-aaj

# Test connection from backend pod
kubectl exec -it deployment/backend -n fit-aaj -- sh
# Inside pod: telnet mysql 3306
```

## Clean Up

### Using PowerShell Script

```powershell
.\undeploy.ps1
```

### Manual Cleanup

```powershell
# Delete everything in namespace
kubectl delete namespace fit-aaj

# Or delete individual resources
Get-ChildItem -Filter *.yaml | ForEach-Object { kubectl delete -f $_.FullName }
```

## Common Windows Issues

### Issue: `eval` command not found
**Solution**: Use PowerShell instead: `minikube docker-env | Invoke-Expression`

### Issue: `&&` operator not working
**Solution**: Use PowerShell's `;` or separate commands:
```powershell
cd fit-aaj-backend; docker build -t fit-aaj-backend:latest .
```

### Issue: `kubectl apply -f .` fails
**Solution**: Apply only YAML files:
```powershell
Get-ChildItem -Filter *.yaml | ForEach-Object { kubectl apply -f $_.FullName }
```

## Next Steps

- Set up port forwarding for persistent access
- Configure ingress controller for external access
- Set up monitoring and logging
- Configure resource limits based on your needs

