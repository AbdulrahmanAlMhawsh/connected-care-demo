# Connected Care Deployment Demo

A small healthcare IT demo project that shows how a simple web application can be containerized and prepared for local Docker and Kubernetes deployment.
![Connected Care Operations Dashboard](assets/screenshots/dashboard.png)
The goal of this project is to demonstrate practical fundamentals in web applications, REST APIs, Docker, Kubernetes manifests, monitoring basics, and technical documentation.

> Note: This project uses fictional demo data only. No real patient data is processed.

## Technologies Used

- Node.js
- Express.js
- Caddy
- Docker
- Docker Compose
- Kubernetes
- Git
- HTML, CSS, and JavaScript

## Features

- Graphical Operations Dashboard available at `https://localhost:3000/`
- System health check endpoint: `/health`
- Example patient data endpoint: `/patients`
- Example appointment data endpoint: `/appointments`
- API overview endpoint: `/api`
- Fictional in-memory demonstration data with no external database dependency
- Docker-based local runtime with Docker Compose
- HTTPS termination through Caddy using locally generated OpenSSL certificates
- Kubernetes HTTPS through Traefik Ingress and a TLS Secret
- Basic troubleshooting commands for Docker and Kubernetes

## Dashboard Overview

The dashboard presents the application in a more user-friendly and operations-focused way. It includes:

- Service status from the `/health` endpoint
- Demo data source status
- Patient overview table
- Appointment overview list
- Deployment building blocks: Express, OpenSSL/TLS, Docker Compose, and Kubernetes
- A clear note that only fictional demo data is used

## Project Structure

```text
connected-care-demo/
|-- Caddyfile
|-- app/
|   |-- public/
|   |   |-- index.html
|   |   |-- styles.css
|   |   `-- dashboard.js
|   |-- package.json
|   |-- package-lock.json
|   `-- server.js
|-- k8s/
|   |-- ingress.yaml
|   |-- deployment.yaml
|   `-- service.yaml
|-- scripts/
|   `-- generate-local-certs.sh
|-- tls/
|   |-- ca.cnf
|   `-- localhost.cnf
|-- .dockerignore
|-- .gitignore
|-- Dockerfile
|-- docker-compose.yml
`-- README.md
```

## OpenSSL and Local HTTPS

OpenSSL is used to create and inspect the keys and certificates used by this project. TLS is the protocol that encrypts HTTPS traffic. The local CA and the server certificate form a small PKI trust chain: the local CA signs the certificate presented by Caddy for `localhost`.

The certificate generation script demonstrates these steps:

1. Generate a private key for a local CA.
2. Create a self-signed CA certificate.
3. Generate a private key and CSR for `localhost`.
4. Sign the server certificate with the local CA.
5. Verify the certificate chain and the `localhost` hostname.

The OpenSSL-related files are intentionally separated:

- `tls/ca.cnf` defines the local CA certificate settings, including `CA:TRUE`.
- `tls/localhost.cnf` defines the server certificate settings, including the `localhost` SAN values, `serverAuth`, and `CA:FALSE`.
- `scripts/generate-local-certs.sh` generates the CA and server keys, creates the CSR and certificates, and verifies the result.
- `certs/` stores the generated private keys and certificates and is excluded from Git.

## Local Run with Docker Compose

Prerequisites: Docker Desktop, OpenSSL, and Bash.

After cloning the repository, generate your own local certificates:

```bash
bash scripts/generate-local-certs.sh
```

The script keeps the learning workflow simple by creating an unencrypted local CA key. All generated files remain under the Git-ignored `certs/` directory. This approach is for local training only; production CA private keys must receive stronger protection.

From the project root, run:

```bash
docker compose up --build
```

Then open the dashboard in a browser:

```text
https://localhost:3000/
```

The browser may show a warning because the local CA is not installed in the operating system trust store. This is expected for a local training CA.

Verify the certificate independently with OpenSSL:

```bash
openssl verify \
  -CAfile certs/ca/ca.cert.pem \
  -verify_hostname localhost \
  certs/server/localhost.cert.pem
```

Expected result:

```text
certs/server/localhost.cert.pem: OK
```

## Local Run without Docker

If you want to run only the Node.js application locally, go into the `app` folder:

```bash
cd app
npm install
npm start
```

This starts the internal HTTP application without the Caddy TLS proxy. Then open:

```text
http://localhost:3000/
```

## Kubernetes HTTPS with Traefik Ingress

Prerequisites: Docker Desktop Kubernetes, Helm, OpenSSL, and locally generated certificates.

Install the Traefik Ingress Controller:

```bash
helm repo add traefik https://traefik.github.io/charts
helm repo update
helm upgrade --install traefik traefik/traefik \
  --namespace traefik \
  --create-namespace \
  --wait
```

Build the application image:

```bash
docker build -t connected-care-demo:latest .
```

Deploy the application and its internal ClusterIP Service:

```bash
kubectl apply -f k8s/deployment.yaml
kubectl apply -f k8s/service.yaml
```

Create a Kubernetes TLS Secret from the locally generated server certificate and private key:

```bash
kubectl create secret tls connected-care-demo-tls \
  --cert=certs/server/localhost.cert.pem \
  --key=certs/server/localhost.key.pem
```

The Secret is created directly in Kubernetes and is not stored in Git.

Apply the Ingress:

```bash
kubectl apply -f k8s/ingress.yaml
kubectl get ingress connected-care-demo
```

The external connection terminates TLS at Traefik. Traefik then forwards the request through the internal ClusterIP Service to the Node.js application over HTTP.

Open the dashboard at:

```text
https://localhost/
or
https://localhost:443/
```

## Troubleshooting

Check running Docker containers:

```bash
docker ps
```

View application container logs:

```bash
docker logs connected-care-demo-app
```

Check Kubernetes pods:

```bash
kubectl get pods
```

Check Kubernetes services:

```bash
kubectl get services
```

View Kubernetes application logs:

```bash
kubectl logs deployment/connected-care-demo-app
```

Restart the Kubernetes deployment:

```bash
kubectl rollout restart deployment/connected-care-demo-app
```
