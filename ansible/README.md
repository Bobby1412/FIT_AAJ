# FIT AAJ Ansible deployment

The application backend is Express/Node.js with MongoDB. The supported Kubernetes manifests and deployment instructions are in [the Kubernetes guide](../k8s/README.md).

Ansible playbooks remain available for image building and Kubernetes resource management:

1. Define `vault_mongodb_root_password` (URI-safe hex recommended) and `vault_jwt_secret` in an encrypted Ansible Vault file.
2. Set the Docker Hub username in `group_vars/all.yml`.
3. Install the collections from `requirements.yml`.
4. Run `ansible-playbook -i inventory.yml playbook.yml --ask-vault-pass`.

Do not place production credentials in checked-in playbooks or variable files.
