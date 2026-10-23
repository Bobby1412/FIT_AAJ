# Historical Ansible Notes

> This file documents an earlier Spring/MySQL setup and is retained for historical context.
> The current application uses the Express API in `../api` with MongoDB. See the repository's
> current Kubernetes guide for deployment instructions.

## Issues You Encountered

1. ✅ **Minikube won't start as root** - Fixed automatically
2. ✅ **Docker Hub push authentication failed** - Better error handling added
3. ✅ **kubectl connection refused** - Will be fixed once minikube starts

## What Was Fixed

### 1. Minikube Root User Support

**Problem:** Minikube refuses to start with docker driver when running as root.

**Fix:** The playbook now automatically detects if you're running as root and uses `minikube start --force`.

**Location:** `playbook.yaml` lines 56-75

### 2. Docker Hub Push Error Handling

**Problem:** Push fails silently when not logged into Docker Hub.

**Fix:** 
- Added better error handling with `ignore_errors: yes`
- Added informative messages about Docker login requirement
- Push failures no longer stop the playbook execution
- Clear instructions on how to fix push issues

**Location:** `playbook.yaml` lines 136-180

## How to Proceed

### Step 1: Login to Docker Hub (Required for Push)

```bash
docker login
# Enter your Docker Hub username: bobby810
# Enter your password
```

### Step 2: Start Minikube Manually (If Needed)

The playbook will try to start minikube automatically, but you can also do it manually:

```bash
# As root user
minikube start --force

# Verify it's running
minikube status
kubectl config use-context minikube
kubectl cluster-info
```

### Step 3: Run the Playbook Again

```bash
cd /mnt/d/FIT_AAJ/ansible
ansible-playbook -i inventory.yml playbook.yaml
```

### Alternative: Skip Push if Not Needed

If you don't need to push to Docker Hub right now:

```bash
ansible-playbook -i inventory.yml playbook.yaml -e push_images=false
```

This will:
- ✅ Build images locally
- ✅ Skip Docker Hub push
- ✅ Deploy to Kubernetes (if minikube is running)

## Expected Behavior Now

1. **Minikube Start:** Will automatically use `--force` if running as root
2. **Docker Push:** Will attempt push, show clear error if not logged in, but won't fail the entire playbook
3. **Deployment:** Will only proceed if kubectl can connect to cluster

## Quick Fix Commands

```bash
# 1. Login to Docker Hub
docker login

# 2. Start minikube (as root)
minikube start --force

# 3. Verify kubectl connection
kubectl cluster-info

# 4. Run playbook
cd /mnt/d/FIT_AAJ/ansible
ansible-playbook -i inventory.yml playbook.yaml
```

## If You Still Have Issues

1. **Minikube won't start even with --force:**
   - Check: `minikube logs`
   - Try: `minikube delete` then `minikube start --force`
   - See: [ROOT_USER_SETUP.md](ROOT_USER_SETUP.md)

2. **Docker push still fails:**
   - Verify login: `docker login`
   - Check credentials: `cat ~/.docker/config.json`
   - Push manually to test: `docker push bobby810/fit-aaj-backend:latest`

3. **kubectl still can't connect:**
   - Ensure minikube is running: `minikube status`
   - Check context: `kubectl config current-context`
   - Should show: `minikube`

## Files Modified

- `ansible/playbook.yaml` - Added root user detection and better error handling
- `ansible/setup-prerequisites.sh` - Added root user support
- `ansible/setup-prerequisites.ps1` - Added root user support
- `ansible/README.md` - Updated troubleshooting section
- `ansible/ROOT_USER_SETUP.md` - New guide for root user setup
