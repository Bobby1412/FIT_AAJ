# Build and publish FIT AAJ images

The Express API now builds from `api/` and is published as `fit-aaj-api`; the React frontend remains `fit-aaj-frontend`.

From the repository root, build:

```powershell
docker build -t fit-aaj-api:latest .\api
docker build -t fit-aaj-frontend:latest .\fit-aaj-frontend
```

Log in to Docker Hub, then tag and push:

```powershell
$username = "your-dockerhub-username"
docker tag fit-aaj-api:latest "$username/fit-aaj-api:latest"
docker push "$username/fit-aaj-api:latest"
docker tag fit-aaj-frontend:latest "$username/fit-aaj-frontend:latest"
docker push "$username/fit-aaj-frontend:latest"
```

Update the corresponding image fields in `k8s/08-backend-deployment.yaml` and `k8s/10-frontend-deployment.yaml`, then deploy using [the Kubernetes guide](./k8s/README.md).

Do not publish `.env` files, MongoDB credentials, or JWT secrets with container images.
