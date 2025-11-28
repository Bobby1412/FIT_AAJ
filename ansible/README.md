# Ansible Automation for FIT AAJ Kubernetes Deployment

This directory contains Ansible playbooks to automate the complete deployment pipeline for the FIT AAJ fullstack application.

## Prerequisites

1. **Ansible** installed (version 2.9+)
   ```powershell
   # Windows (using pip)
   pip install ansible

   # Or using WSL
   # Linux/Mac
   pip3 install ansible
   ```

2. **Ansible Collections** installed:
   ```bash
   ansible-galaxy collection install -r requirements.yml
   ```

3. **Docker** installed and running
4. **kubectl** installed and configured
5. **Docker Hub account** (for pushing images)

## Directory Structure

```
ansible/
├── inventory.yml              # Ansible inventory
├── ansible.cfg                # Ansible configuration
├── requirements.yml            # Required Ansible collections
├── group_vars/
│   └── all.yml                # Global variables
├── playbooks/
│   ├── build-images.yml       # Build Docker images
│   ├── push-images.yml        # Push images to Docker Hub
│   ├── deploy-k8s.yml         # Deploy to Kubernetes
│   ├── update-k8s-images.yml  # Update K8s deployment images
│   └── undeploy-k8s.yml       # Remove deployment
└── site.yml                   # Main playbook (runs all)
```

## Quick Start

### 1. Install Ansible Collections

```bash
cd ansible
ansible-galaxy collection install -r requirements.yml
```

### 2. Configure Variables

Edit `group_vars/all.yml` to set your Docker Hub username and other settings:

```yaml
docker_hub_username: "your-username"
```

### 3. Verify Prerequisites (Recommended)

Before running the playbook, verify all prerequisites are set up:

**Linux/WSL:**
```bash
chmod +x setup-prerequisites.sh
./setup-prerequisites.sh
```

**Windows PowerShell:**
```powershell
.\setup-prerequisites.ps1
```

This script will:
- Check Docker, kubectl, minikube, and Ansible installation
- Start minikube if not running
- Configure kubectl to use minikube
- Verify all connections

### 4. Run Complete Deployment

```bash
# Build images, push to Docker Hub, and deploy to Kubernetes
ansible-playbook playbook.yaml
```

**Note:** If you get inventory warnings, explicitly specify the inventory:
```bash
ansible-playbook -i inventory.yml playbook.yaml
```

Or use the modular site.yml:
```bash
ansible-playbook site.yml
```

## Individual Playbooks

### Build Docker Images

```bash
ansible-playbook playbooks/build-images.yml
```

### Push Images to Docker Hub

```bash
# Make sure you're logged in: docker login
ansible-playbook playbooks/push-images.yml
```

### Deploy to Kubernetes

```bash
ansible-playbook playbooks/deploy-k8s.yml
```

### Update Kubernetes Images

After pushing new images to Docker Hub:

```bash
ansible-playbook playbooks/update-k8s-images.yml
```

### Undeploy from Kubernetes

```bash
ansible-playbook playbooks/undeploy-k8s.yml
```

## Using Tags

Run specific parts using tags:

```bash
# Build only backend
ansible-playbook playbooks/build-images.yml --tags backend

# Push only frontend
ansible-playbook playbooks/push-images.yml --tags frontend

# Build and push only
ansible-playbook site.yml --tags build,push --skip-tags deploy
```

## Variables

Key variables in `group_vars/all.yml`:

- `docker_hub_username`: Your Docker Hub username
- `image_tag`: Image tag (default: "latest")
- `k8s_namespace`: Kubernetes namespace (default: "fit-aaj")
- `backend_replicas`: Number of backend pods (default: 2)
- `frontend_replicas`: Number of frontend pods (default: 2)
- `mysql_root_password`: MySQL root password
- `mysql_password`: MySQL user password

## Remote Kubernetes Cluster

To deploy to a remote Kubernetes cluster, update `inventory.yml`:

```yaml
kubernetes:
  hosts:
    k8s-cluster:
      ansible_host: your-k8s-master-ip
      ansible_connection: ssh
      ansible_user: your-user
      kubeconfig_path: /path/to/kubeconfig
```

## CI/CD Integration

### GitHub Actions Example

```yaml
name: Deploy to Kubernetes
on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Setup Ansible
        run: |
          pip install ansible
          ansible-galaxy collection install -r ansible/requirements.yml
      - name: Deploy
        run: |
          cd ansible
          ansible-playbook site.yml
        env:
          DOCKER_HUB_USERNAME: ${{ secrets.DOCKER_HUB_USERNAME }}
          DOCKER_HUB_PASSWORD: ${{ secrets.DOCKER_HUB_PASSWORD }}
```

## Troubleshooting

### Quick Setup Check

Before running the playbook, run the setup script to verify all prerequisites:

**Linux/WSL:**
```bash
chmod +x setup-prerequisites.sh
./setup-prerequisites.sh
```

**Windows PowerShell:**
```powershell
.\setup-prerequisites.ps1
```

### Common Issues

#### 1. Inventory File Not Found / Unable to Parse Inventory

**Error:**
```
[WARNING]: Unable to parse /mnt/d/FIT_AAJ/ansible/inventory as an inventory source
```

**Solution:**
- Make sure you're using the correct inventory file name: `inventory.yml` (not `inventory`)
- Run: `ansible-playbook -i inventory.yml playbook.yaml`
- Or rely on `ansible.cfg` which specifies `inventory = inventory.yml` and run: `ansible-playbook playbook.yaml`

#### 2. kubectl Connection Refused

**Error:**
```
The connection to the server localhost:8080 was refused
```

**Solution:**
- Start minikube: `minikube start` (or `minikube start --force` if running as root)
- Verify minikube is running: `minikube status`
- Configure kubectl: `kubectl config use-context minikube`
- Verify connection: `kubectl cluster-info`

**Note:** If running as root, minikube requires `--force` flag. The playbook now handles this automatically.

#### 3. World Writable Directory Warning

**Error:**
```
[WARNING]: Ansible is being run in a world writable directory, ignoring it as an ansible.cfg source
```

**Solution:**
- Fix directory permissions: `chmod 755 .` (Linux/WSL)
- Or run from a directory with proper permissions
- This warning doesn't prevent execution but Ansible will ignore `ansible.cfg`

#### 4. No Hosts Matched

**Error:**
```
[WARNING]: provided hosts list is empty, only localhost is available
skipping: no hosts matched
```

**Solution:**
- Ensure `inventory.yml` exists and is properly formatted
- Check that the inventory file is readable
- Verify `ansible.cfg` points to the correct inventory file
- Try explicitly specifying: `ansible-playbook -i inventory.yml playbook.yaml`

#### 5. Ansible can't find collections

```bash
ansible-galaxy collection install -r requirements.yml --force
```

#### 6. Docker login required

```bash
docker login
# Then run push-images playbook
```

#### 7. kubectl not found

Make sure kubectl is in your PATH or update the playbook to use full path.

#### 8. Permission denied

For remote hosts, ensure SSH keys are set up or use `--ask-pass`:

```bash
ansible-playbook site.yml --ask-pass
```

#### 9. Minikube Not Starting

If minikube fails to start:
- **Running as root?** Use: `minikube start --force` (playbook handles this automatically)
- Check virtualization is enabled in BIOS
- For WSL2: Ensure Docker Desktop is running with WSL2 integration
- Try: `minikube delete` then `minikube start` (or `minikube start --force` as root)
- Check logs: `minikube logs`
- See [ROOT_USER_SETUP.md](ROOT_USER_SETUP.md) for more details

#### 10. Docker Hub Push Authentication Failed

**Error:**
```
push access denied, repository does not exist or may require authorization
```

**Solution:**
- Login to Docker Hub: `docker login`
- Enter your Docker Hub username and password
- Then re-run the playbook or manually push:
  ```bash
  docker push bobby810/fit-aaj-backend:latest
  docker push bobby810/fit-aaj-frontend:latest
  ```
- Or skip push: `ansible-playbook playbook.yaml -e push_images=false`

## Advanced Usage

### Dry Run (Check Mode)

```bash
ansible-playbook site.yml --check
```

### Verbose Output

```bash
ansible-playbook site.yml -v
# or -vv, -vvv for more verbosity
```

### Limit to Specific Host

```bash
ansible-playbook site.yml --limit docker-host
```

## Best Practices

1. **Use version tags** instead of `latest` for production
2. **Store secrets** in Ansible Vault or external secret management
3. **Use separate inventories** for dev/staging/production
4. **Test playbooks** with `--check` before running
5. **Use tags** to run specific parts of the deployment

## Example: Full Deployment Workflow

```bash
# 1. Build images
ansible-playbook playbooks/build-images.yml

# 2. Push to Docker Hub
ansible-playbook playbooks/push-images.yml

# 3. Deploy to Kubernetes
ansible-playbook playbooks/deploy-k8s.yml

# 4. Verify deployment
kubectl get all -n fit-aaj
```

## Example: Update Deployment

```bash
# 1. Rebuild and push new images
ansible-playbook playbooks/build-images.yml
ansible-playbook playbooks/push-images.yml

# 2. Update Kubernetes deployments
ansible-playbook playbooks/update-k8s-images.yml
```

