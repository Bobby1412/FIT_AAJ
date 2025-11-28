# Deploying FIT AAJ to Docker Hub and Kubernetes

This guide shows how to push your Docker images to Docker Hub and update Kubernetes to use them.

## Prerequisites

1. **Docker Hub account** - Sign up at https://hub.docker.com
2. **Docker installed** and running
3. **Images built locally** (fit-aaj-backend:latest and fit-aaj-frontend:latest)

## Step 1: Login to Docker Hub

```powershell
docker login
# Enter your Docker Hub username and password
```

Or login directly:
```powershell
docker login -u your-username
```

## Step 2: Push Images to Docker Hub

### Option A: Using the Script (Recommended)

```powershell
# Replace 'your-username' with your Docker Hub username
.\push-to-dockerhub.ps1 -DockerHubUsername "your-username"
```

### Option B: Manual Push

```powershell
# Tag backend image
docker tag fit-aaj-backend:latest your-username/fit-aaj-backend:latest

# Push backend image
docker push your-username/fit-aaj-backend:latest

# Tag frontend image
docker tag fit-aaj-frontend:latest your-username/fit-aaj-frontend:latest

# Push frontend image
docker push your-username/fit-aaj-frontend:latest
```

## Step 3: Update Kubernetes Deployment Files

### Option A: Using the Script (Recommended)

```powershell
.\update-k8s-images.ps1 -DockerHubUsername "your-username"
```

### Option B: Manual Update

Edit the following files:

**k8s/08-backend-deployment.yaml:**
```yaml
image: your-username/fit-aaj-backend:latest
```

**k8s/10-frontend-deployment.yaml:**
```yaml
image: your-username/fit-aaj-frontend:latest
```

## Step 4: Apply Updated Kubernetes Deployments

```powershell
cd k8s
kubectl apply -f 08-backend-deployment.yaml
kubectl apply -f 10-frontend-deployment.yaml
```

## Step 5: Verify Deployment

```powershell
# Check pods are pulling from Docker Hub
kubectl get pods -n fit-aaj

# Check pod events to see image pull status
kubectl describe pod <pod-name> -n fit-aaj
```

## Docker Hub Repositories

After pushing, your images will be available at:
- **Backend**: `https://hub.docker.com/r/your-username/fit-aaj-backend`
- **Frontend**: `https://hub.docker.com/r/your-username/fit-aaj-frontend`

## Making Images Public/Private

By default, images are **private**. To make them public:

1. Go to https://hub.docker.com
2. Navigate to your repository
3. Go to Settings → Visibility
4. Change to Public

## Updating Images

When you make changes to your code:

1. **Rebuild images:**
   ```powershell
   cd fit-aaj-backend
   docker build -t your-username/fit-aaj-backend:latest .
   docker push your-username/fit-aaj-backend:latest
   
   cd ../fit-aaj-frontend
   docker build -t your-username/fit-aaj-frontend:latest .
   docker push your-username/fit-aaj-frontend:latest
   ```

2. **Restart Kubernetes pods** to pull new images:
   ```powershell
   kubectl rollout restart deployment/backend -n fit-aaj
   kubectl rollout restart deployment/frontend -n fit-aaj
   ```

## Using Version Tags (Best Practice)

Instead of always using `:latest`, use version tags:

```powershell
# Build with version tag
docker build -t your-username/fit-aaj-backend:v1.0.0 .
docker push your-username/fit-aaj-backend:v1.0.0

# Update Kubernetes to use specific version
# In 08-backend-deployment.yaml:
image: your-username/fit-aaj-backend:v1.0.0
```

This makes it easier to rollback if needed.

## Troubleshooting

### Image Pull Errors

If pods show `ImagePullBackOff`:

1. **Check image exists on Docker Hub:**
   - Visit https://hub.docker.com/r/your-username/fit-aaj-backend
   - Verify the image is there

2. **Check if image is private:**
   - If private, you need to create a Kubernetes secret:
   ```powershell
   kubectl create secret docker-registry dockerhub-secret `
     --docker-server=https://index.docker.io/v1/ `
     --docker-username=your-username `
     --docker-password=your-password `
     --docker-email=your-email `
     -n fit-aaj
   ```
   
   Then update deployments to use the secret:
   ```yaml
   spec:
     template:
       spec:
         imagePullSecrets:
         - name: dockerhub-secret
   ```

3. **Verify imagePullPolicy:**
   - Should be `Always` for Docker Hub images (or `IfNotPresent`)

### Authentication Issues

If login fails:
```powershell
# Try logging in again
docker logout
docker login
```

