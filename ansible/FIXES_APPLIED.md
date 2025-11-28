# Fixes Applied for Ansible Deployment Issues

## Issues Identified

1. **Inventory file parsing error** - Ansible couldn't parse the inventory file
2. **kubectl connection refused** - Minikube not running or kubectl not configured
3. **World writable directory warning** - Directory permissions issue

## Fixes Applied

### 1. Enhanced Playbook with Prerequisites Checks

Updated `playbook.yaml` to automatically:
- Check if minikube is installed
- Check if minikube is running
- Start minikube if not running
- Configure kubectl to use minikube context
- Verify kubectl can connect before attempting deployments

### 2. Created Setup Scripts

Created two setup scripts to verify prerequisites:
- `setup-prerequisites.sh` (Linux/WSL)
- `setup-prerequisites.ps1` (Windows PowerShell)

These scripts check and configure:
- Docker installation and status
- kubectl installation
- minikube installation and status
- Ansible installation
- Ansible collections
- Inventory file existence
- Directory permissions

### 3. Updated Documentation

- Enhanced `README.md` with comprehensive troubleshooting section
- Created `QUICKSTART.md` for step-by-step setup guide

## How to Use

### Step 1: Run Setup Script (Recommended)

**In WSL/Linux:**
```bash
cd /mnt/d/FIT_AAJ/ansible
chmod +x setup-prerequisites.sh
./setup-prerequisites.sh
```

**In Windows PowerShell:**
```powershell
cd D:\FIT_AAJ\ansible
.\setup-prerequisites.ps1
```

### Step 2: Run Playbook

**Option A: Using ansible.cfg (recommended)**
```bash
cd /mnt/d/FIT_AAJ/ansible
ansible-playbook playbook.yaml
```

**Option B: Explicitly specify inventory**
```bash
cd /mnt/d/FIT_AAJ/ansible
ansible-playbook -i inventory.yml playbook.yaml
```

## Quick Fixes for Your Current Issues

### Fix 1: Start Minikube
```bash
minikube start
kubectl config use-context minikube
kubectl cluster-info  # Verify connection
```

### Fix 2: Fix Directory Permissions (Optional)
```bash
cd /mnt/d/FIT_AAJ/ansible
chmod 755 .
```

### Fix 3: Use Correct Inventory File Name
```bash
# Instead of: ansible-playbook -i inventory playbook.yaml
# Use:
ansible-playbook -i inventory.yml playbook.yaml
# Or just:
ansible-playbook playbook.yaml  # (uses ansible.cfg)
```

## What Changed in playbook.yaml

The playbook now includes automatic checks in the "Check prerequisites" section:
- Minikube status check
- Automatic minikube startup if needed
- kubectl context configuration
- Cluster connection verification
- Better error messages

## Next Steps

1. Run the setup script to verify everything is configured
2. Start minikube if not already running: `minikube start`
3. Run the playbook: `ansible-playbook playbook.yaml`

If you still encounter issues, check the troubleshooting section in `README.md`.

