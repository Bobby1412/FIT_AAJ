# Quick Start Guide - FIT AAJ Ansible Deployment

## Step-by-Step Setup

### 1. Prerequisites Installation

Install the following tools if not already installed:

- **Docker**: https://docs.docker.com/get-docker/
- **kubectl**: https://kubernetes.io/docs/tasks/tools/
- **minikube**: https://minikube.sigs.k8s.io/docs/start/
- **Ansible**: `pip install ansible` or `pip3 install ansible`

### 2. Verify Prerequisites

Run the setup script to check and configure everything:

**Linux/WSL:**
```bash
cd ansible
chmod +x setup-prerequisites.sh
./setup-prerequisites.sh
```

**Windows PowerShell:**
```powershell
cd ansible
.\setup-prerequisites.ps1
```

This will:
- ✓ Check all required tools are installed
- ✓ Start minikube if not running
- ✓ Configure kubectl to use minikube
- ✓ Verify kubectl can connect
- ✓ Install Ansible collections

### 3. Configure Variables (Optional)

Edit `group_vars/all.yml` if you need to change:
- Docker Hub username
- Image tags
- Kubernetes namespace
- Replica counts
- Database passwords

### 4. Run Deployment

```bash
cd ansible
ansible-playbook playbook.yaml
```

If you get inventory warnings, use:
```bash
ansible-playbook -i inventory.yml playbook.yaml
```

## Common Commands

### Check Deployment Status
```bash
kubectl get all -n fit-aaj
```

### View Logs
```bash
# Backend logs
kubectl logs -f deployment/backend -n fit-aaj

# Frontend logs
kubectl logs -f deployment/frontend -n fit-aaj

# MySQL logs
kubectl logs -f statefulset/mysql -n fit-aaj
```

### Port Forward (Access Application)
```bash
# Frontend
kubectl port-forward svc/frontend 3000:80 -n fit-aaj

# Backend
kubectl port-forward svc/backend 8080:8080 -n fit-aaj
```

### Restart Minikube
```bash
minikube stop
minikube start
```

### Clean Up
```bash
# Remove all resources
kubectl delete namespace fit-aaj

# Or use the undeploy playbook
ansible-playbook playbooks/undeploy-k8s.yml
```

## Troubleshooting Quick Fixes

| Issue | Quick Fix |
|-------|-----------|
| Inventory not found | Use `-i inventory.yml` explicitly |
| kubectl connection refused | Run `minikube start` |
| No hosts matched | Check `inventory.yml` exists and is readable |
| World writable warning | Run `chmod 755 .` (Linux/WSL) |
| Docker not running | Start Docker Desktop or Docker service |

For more details, see [README.md](README.md#troubleshooting)

