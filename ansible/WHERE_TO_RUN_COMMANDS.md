# Where to Run Commands - Quick Guide

## Your Environment

Based on your terminal output, you're running commands in **WSL (Windows Subsystem for Linux)**.

Your current setup:
- **OS:** Windows with WSL (Ubuntu)
- **User:** root
- **Working Directory:** `/mnt/d/FIT_AAJ/ansible`
- **Path Mapping:** `/mnt/d/FIT_AAJ` = `D:\FIT_AAJ` on Windows

## Where to Run Each Command

### Option 1: WSL Terminal (Recommended)

Open **WSL Terminal** (Ubuntu) and run all commands there:

```bash
# 1. Login to Docker Hub
docker login
# Enter username: bobby810
# Enter password when prompted

# 2. Navigate to project directory (if not already there)
cd /mnt/d/FIT_AAJ/ansible

# 3. Start minikube (as root - uses --force automatically)
minikube start --force

# 4. Verify kubectl connection
kubectl config use-context minikube
kubectl cluster-info

# 5. Run the playbook
ansible-playbook -i inventory.yml playbook.yaml
```

### Option 2: Windows PowerShell (Alternative)

You can also run some commands from **Windows PowerShell**, but Docker and minikube commands work better in WSL:

```powershell
# From PowerShell, navigate to project
cd D:\FIT_AAJ\ansible

# Docker login (if Docker Desktop is configured for WSL)
docker login

# But minikube and kubectl should be run in WSL
```

## Step-by-Step Instructions

### Step 1: Open WSL Terminal

1. Press `Windows Key + R`
2. Type `wsl` or `ubuntu`
3. Press Enter
4. Or search for "Ubuntu" in Start Menu

### Step 2: Navigate to Project Directory

```bash
cd /mnt/d/FIT_AAJ/ansible
```

**Note:** `/mnt/d/` is how Windows `D:\` drive appears in WSL.

### Step 3: Run Commands in Sequence

```bash
# Command 1: Docker Login
docker login
# When prompted:
#   Username: bobby810
#   Password: [enter your Docker Hub password]

# Command 2: Start Minikube
minikube start --force

# Command 3: Verify Setup
kubectl config use-context minikube
kubectl cluster-info

# Command 4: Run Playbook
ansible-playbook -i inventory.yml playbook.yaml
```

## Visual Guide

```
┌─────────────────────────────────────────┐
│  WSL Terminal (Ubuntu)                  │
│  root@Latitude-5401:/mnt/d/FIT_AAJ/ansible# │
│                                         │
│  Run ALL commands here:                │
│  ✓ docker login                         │
│  ✓ minikube start --force              │
│  ✓ kubectl commands                    │
│  ✓ ansible-playbook                     │
└─────────────────────────────────────────┘
```

## Quick Reference

| Command | Where to Run | Notes |
|---------|-------------|-------|
| `docker login` | WSL Terminal | Required before pushing images |
| `minikube start --force` | WSL Terminal | Use `--force` when running as root |
| `kubectl` commands | WSL Terminal | Configured for minikube |
| `ansible-playbook` | WSL Terminal | From `/mnt/d/FIT_AAJ/ansible` directory |

## Current Working Directory

Based on your last command, you should be in:
```bash
/mnt/d/FIT_AAJ/ansible
```

If you're not sure, check with:
```bash
pwd
```

## Complete Command Sequence

Copy and paste this entire block into your WSL terminal:

```bash
# Navigate to ansible directory
cd /mnt/d/FIT_AAJ/ansible

# Login to Docker Hub
echo "Please login to Docker Hub:"
docker login

# Start minikube (as root)
echo "Starting minikube..."
minikube start --force

# Configure kubectl
echo "Configuring kubectl..."
kubectl config use-context minikube

# Verify connection
echo "Verifying kubectl connection..."
kubectl cluster-info

# Run the playbook
echo "Running Ansible playbook..."
ansible-playbook -i inventory.yml playbook.yaml
```

## Troubleshooting

### "Command not found" errors

If you get "command not found":
- Make sure you're in WSL, not Windows PowerShell
- Verify tools are installed: `which docker`, `which minikube`, `which kubectl`

### Docker commands not working

- Ensure Docker Desktop is running on Windows
- Check WSL integration is enabled in Docker Desktop settings
- Restart Docker Desktop if needed

### Path issues

- Always use `/mnt/d/FIT_AAJ/ansible` in WSL (not `D:\FIT_AAJ\ansible`)
- Windows paths use backslashes: `D:\FIT_AAJ`
- WSL paths use forward slashes: `/mnt/d/FIT_AAJ`

