# Setup and verify prerequisites for FIT AAJ Ansible deployment (PowerShell)

Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "FIT AAJ - Prerequisites Check & Setup" -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host ""

$allGood = $true

# Function to check command
function Test-Command {
    param($CommandName)
    $cmd = Get-Command $CommandName -ErrorAction SilentlyContinue
    if ($cmd) {
        Write-Host "✓ $CommandName is installed" -ForegroundColor Green
        return $true
    } else {
        Write-Host "✗ $CommandName is NOT installed" -ForegroundColor Red
        return $false
    }
}

# Check Docker
Write-Host "Checking Docker..." -ForegroundColor Yellow
if (Test-Command "docker") {
    docker --version
    try {
        docker ps | Out-Null
        Write-Host "✓ Docker daemon is running" -ForegroundColor Green
    } catch {
        Write-Host "✗ Docker daemon is NOT running. Please start Docker." -ForegroundColor Red
        $allGood = $false
    }
} else {
    Write-Host "Please install Docker: https://docs.docker.com/get-docker/" -ForegroundColor Red
    $allGood = $false
}
Write-Host ""

# Check kubectl
Write-Host "Checking kubectl..." -ForegroundColor Yellow
if (Test-Command "kubectl") {
    kubectl version --client --short
} else {
    Write-Host "Please install kubectl: https://kubernetes.io/docs/tasks/tools/" -ForegroundColor Red
    $allGood = $false
}
Write-Host ""

# Check minikube
Write-Host "Checking minikube..." -ForegroundColor Yellow
if (Test-Command "minikube") {
    minikube version
    Write-Host ""
    Write-Host "Checking minikube status..." -ForegroundColor Yellow
    $status = minikube status 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✓ Minikube is running" -ForegroundColor Green
        minikube status
    } else {
        Write-Host "⚠ Minikube is not running. Starting minikube..." -ForegroundColor Yellow
        $isAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
        if ($isAdmin -or (whoami) -eq "root") {
            Write-Host "⚠ Running as root/admin - using --force flag" -ForegroundColor Yellow
            minikube start --force
        } else {
            minikube start
        }
        if ($LASTEXITCODE -ne 0) {
            Write-Host "✗ Failed to start minikube" -ForegroundColor Red
            $allGood = $false
        }
    }
    Write-Host ""
    Write-Host "Configuring kubectl to use minikube..." -ForegroundColor Yellow
    kubectl config use-context minikube 2>&1 | Out-Null
    Write-Host ""
    Write-Host "Verifying kubectl connection..." -ForegroundColor Yellow
    $clusterInfo = kubectl cluster-info 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✓ kubectl can connect to cluster" -ForegroundColor Green
        kubectl cluster-info
    } else {
        Write-Host "✗ kubectl cannot connect to cluster" -ForegroundColor Red
        Write-Host "Try: minikube start" -ForegroundColor Yellow
        $allGood = $false
    }
} else {
    Write-Host "Please install minikube: https://minikube.sigs.k8s.io/docs/start/" -ForegroundColor Red
    $allGood = $false
}
Write-Host ""

# Check Ansible
Write-Host "Checking Ansible..." -ForegroundColor Yellow
if (Test-Command "ansible") {
    ansible --version
} else {
    Write-Host "Please install Ansible: pip install ansible" -ForegroundColor Red
    $allGood = $false
}
Write-Host ""

# Check Ansible collections
Write-Host "Checking Ansible collections..." -ForegroundColor Yellow
if (Test-Path "requirements.yml") {
    Write-Host "Installing/updating Ansible collections..." -ForegroundColor Yellow
    ansible-galaxy collection install -r requirements.yml
} else {
    Write-Host "⚠ requirements.yml not found, skipping collection installation" -ForegroundColor Yellow
}
Write-Host ""

# Check inventory file
Write-Host "Checking inventory file..." -ForegroundColor Yellow
if (Test-Path "inventory.yml") {
    Write-Host "✓ inventory.yml exists" -ForegroundColor Green
} else {
    Write-Host "✗ inventory.yml not found" -ForegroundColor Red
    $allGood = $false
}
Write-Host ""

if ($allGood) {
    Write-Host "==========================================" -ForegroundColor Cyan
    Write-Host "All prerequisites are ready!" -ForegroundColor Green
    Write-Host "==========================================" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "You can now run:" -ForegroundColor Yellow
    Write-Host "  ansible-playbook playbook.yaml" -ForegroundColor White
    Write-Host ""
    Write-Host "Or if you prefer to specify inventory explicitly:" -ForegroundColor Yellow
    Write-Host "  ansible-playbook -i inventory.yml playbook.yaml" -ForegroundColor White
    Write-Host ""
} else {
    Write-Host "==========================================" -ForegroundColor Cyan
    Write-Host "Some prerequisites are missing. Please fix the issues above." -ForegroundColor Red
    Write-Host "==========================================" -ForegroundColor Cyan
    exit 1
}

