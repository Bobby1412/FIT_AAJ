# Ansible quick start

The supported application setup uses the Express API and MongoDB. See the [Kubernetes deployment guide](../k8s/README.md) for the currently maintained deployment path.

For Ansible deployments, create an Ansible Vault file defining `vault_mongodb_root_password` and `vault_jwt_secret`, configure the Docker registry values in `group_vars/all.yml`, then run the deployment playbook with that Vault file. Never put live secrets in the checked-in variable files.
