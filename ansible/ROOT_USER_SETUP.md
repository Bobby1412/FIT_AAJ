# Running Ansible Playbook as Root User

## Issue

When running as root user, minikube requires the `--force` flag to start with the docker driver.

## Solutions

### Option 1: Use --force Flag (Current Fix)

The playbook has been updated to automatically detect root user and use `--force` flag. This is now handled automatically.

### Option 2: Run as Non-Root User (Recommended)

For better security and to avoid warnings:

```bash
# Create a non-root user (if not exists)
sudo useradd -m -s /bin/bash ansible-user
sudo usermod -aG docker ansible-user

# Switch to non-root user
su - ansible-user

# Run the playbook
cd /mnt/d/FIT_AAJ/ansible
ansible-playbook -i inventory.yml playbook.yaml
```

### Option 3: Use Minikube with None Driver

If you must run as root, you can configure minikube to use the `none` driver:

```bash
minikube start --driver=none
```

**Note:** The `none` driver requires running on a Linux machine (not in a VM) and requires additional setup.

## Docker Hub Login

Before pushing images, make sure you're logged into Docker Hub:

```bash
docker login
# Enter your Docker Hub username and password
```

Or if you want to skip pushing images:

```bash
ansible-playbook -i inventory.yml playbook.yaml -e push_images=false
```

## Quick Commands

### Start Minikube as Root
```bash
minikube start --force
```

### Login to Docker Hub
```bash
docker login
```

### Run Playbook (Skip Push)
```bash
ansible-playbook -i inventory.yml playbook.yaml -e push_images=false
```

### Run Playbook (Skip Deploy if Minikube Not Running)
```bash
ansible-playbook -i inventory.yml playbook.yaml -e deploy_k8s=false
```

