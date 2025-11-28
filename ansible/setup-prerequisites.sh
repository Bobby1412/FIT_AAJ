#!/bin/bash
# Setup and verify prerequisites for FIT AAJ Ansible deployment

set -e

echo "=========================================="
echo "FIT AAJ - Prerequisites Check & Setup"
echo "=========================================="
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to check command
check_command() {
    if command -v $1 &> /dev/null; then
        echo -e "${GREEN}✓${NC} $1 is installed"
        return 0
    else
        echo -e "${RED}✗${NC} $1 is NOT installed"
        return 1
    fi
}

# Check Docker
echo "Checking Docker..."
if check_command docker; then
    docker --version
    if docker ps &> /dev/null; then
        echo -e "${GREEN}✓${NC} Docker daemon is running"
    else
        echo -e "${RED}✗${NC} Docker daemon is NOT running. Please start Docker."
        exit 1
    fi
else
    echo "Please install Docker: https://docs.docker.com/get-docker/"
    exit 1
fi
echo ""

# Check kubectl
echo "Checking kubectl..."
if check_command kubectl; then
    kubectl version --client --short
else
    echo "Please install kubectl: https://kubernetes.io/docs/tasks/tools/"
    exit 1
fi
echo ""

# Check minikube
echo "Checking minikube..."
if check_command minikube; then
    minikube version
    echo ""
    echo "Checking minikube status..."
    if minikube status &> /dev/null; then
        echo -e "${GREEN}✓${NC} Minikube is running"
        minikube status
    else
        echo -e "${YELLOW}⚠${NC} Minikube is not running. Starting minikube..."
        # Check if running as root
        if [ "$(id -u)" -eq 0 ]; then
            echo -e "${YELLOW}⚠${NC} Running as root - using --force flag"
            minikube start --force
        else
            minikube start
        fi
    fi
    echo ""
    echo "Configuring kubectl to use minikube..."
    kubectl config use-context minikube || true
    echo ""
    echo "Verifying kubectl connection..."
    if kubectl cluster-info &> /dev/null; then
        echo -e "${GREEN}✓${NC} kubectl can connect to cluster"
        kubectl cluster-info
    else
        echo -e "${RED}✗${NC} kubectl cannot connect to cluster"
        echo "Try: minikube start"
        exit 1
    fi
else
    echo "Please install minikube: https://minikube.sigs.k8s.io/docs/start/"
    exit 1
fi
echo ""

# Check Ansible
echo "Checking Ansible..."
if check_command ansible; then
    ansible --version
else
    echo "Please install Ansible: pip install ansible"
    exit 1
fi
echo ""

# Check Ansible collections
echo "Checking Ansible collections..."
if [ -f "requirements.yml" ]; then
    echo "Installing/updating Ansible collections..."
    ansible-galaxy collection install -r requirements.yml
else
    echo -e "${YELLOW}⚠${NC} requirements.yml not found, skipping collection installation"
fi
echo ""

# Check inventory file
echo "Checking inventory file..."
if [ -f "inventory.yml" ]; then
    echo -e "${GREEN}✓${NC} inventory.yml exists"
else
    echo -e "${RED}✗${NC} inventory.yml not found"
    exit 1
fi
echo ""

# Check directory permissions (for ansible.cfg warning)
echo "Checking directory permissions..."
if [ -w "." ] && [ "$(stat -c %a . 2>/dev/null || stat -f %A . 2>/dev/null || echo 'unknown')" != "unknown" ]; then
    PERMS=$(stat -c %a . 2>/dev/null || stat -f %A . 2>/dev/null || echo "unknown")
    if [ "$PERMS" != "755" ] && [ "$PERMS" != "700" ]; then
        echo -e "${YELLOW}⚠${NC} Directory is world-writable (permissions: $PERMS)"
        echo "   This may cause Ansible to ignore ansible.cfg"
        echo "   To fix: chmod 755 ."
    else
        echo -e "${GREEN}✓${NC} Directory permissions are OK"
    fi
fi
echo ""

echo "=========================================="
echo -e "${GREEN}All prerequisites are ready!${NC}"
echo "=========================================="
echo ""
echo "You can now run:"
echo "  ansible-playbook playbook.yaml"
echo ""
echo "Or if you prefer to specify inventory explicitly:"
echo "  ansible-playbook -i inventory.yml playbook.yaml"
echo ""

