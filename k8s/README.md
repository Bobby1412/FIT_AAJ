# FIT AAJ on Kubernetes

The manifests deploy the Express API, React frontend, and a single-node MongoDB StatefulSet with persistent storage.

## Prerequisites

- Kubernetes and `kubectl`
- Docker, or another way to build/load images
- A Kubernetes storage class that supports a 10 GiB persistent volume

## Build the application images

From the repository root:

```powershell
docker build -t fit-aaj-api:latest .\api
docker build -t fit-aaj-frontend:latest .\fit-aaj-frontend
```

Push the images to a registry and update the image fields in `08-backend-deployment.yaml` and `10-frontend-deployment.yaml`, or load the images into your local cluster.

## Configure secrets

The deployment deliberately does not store passwords or JWT signing keys in Kubernetes manifests. Create the namespace and secrets before applying the Kustomize resources:

```powershell
kubectl apply -f .\k8s\01-namespace.yaml
$env:MONGODB_ROOT_PASSWORD = node -e "console.log(require('crypto').randomBytes(24).toString('hex'))"
$env:JWT_SECRET = node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
kubectl create secret generic mongodb-secret --namespace fit-aaj --from-literal=mongodb-root-username=fitaaj_admin --from-literal=mongodb-root-password=$env:MONGODB_ROOT_PASSWORD --from-literal=mongodb-database=fitaaj
kubectl create secret generic backend-secret --namespace fit-aaj --from-literal=jwt-secret=$env:JWT_SECRET
```

Keep these values in your secrets manager for production and rotate them deliberately. The MongoDB password must be URI-safe (the hex value generated above is safe).

The deployment scripts also create or update these secrets automatically. After setting both environment variables, run `.\deploy.ps1` from the `k8s` directory on Windows or `./deploy.sh` from that directory on Linux/macOS. Never commit the generated values.

## Deploy

```powershell
kubectl apply -k .\k8s
kubectl wait --for=condition=ready pod -l app=mongodb -n fit-aaj --timeout=300s
kubectl get all -n fit-aaj
```

The frontend Nginx forwards `/api` requests to the backend service. To access locally:

```powershell
kubectl port-forward svc/frontend 3000:80 -n fit-aaj
```

Then open `http://localhost:3000`. The API health endpoint is `http://localhost:3000/health`.

## Troubleshooting

```powershell
kubectl logs -f statefulset/mongodb -n fit-aaj
kubectl logs -f deployment/backend -n fit-aaj
kubectl describe pod -l app=backend -n fit-aaj
```

The MongoDB PVC stores application data. Removing the namespace or PVC can permanently delete that data. The manifests do not migrate records from an existing MySQL database; migrate/export those records separately before retiring an existing deployment.

For local development and Docker Compose, see [the local setup guide](../LOCAL_SETUP.md).
