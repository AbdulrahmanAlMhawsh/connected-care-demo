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
- Kubernetes Deployment and Service configuration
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

## Kubernetes Deployment

> The current Kubernetes manifests provide a basic HTTP deployment. Local HTTPS is demonstrated with OpenSSL, Caddy, and Docker Compose. Adding TLS to Kubernetes with an Ingress and a Kubernetes TLS Secret is a planned future improvement.

Prerequisite: A local Kubernetes environment must be available, for example Docker Desktop Kubernetes.

Build the local image:

```bash
docker build -t connected-care-demo:latest .
```

Apply the Kubernetes resources:

```bash
kubectl apply -f k8s/deployment.yaml
kubectl apply -f k8s/service.yaml
```

Start port forwarding:

```bash
kubectl port-forward service/connected-care-demo-app 3000:3000
```

Then test the application:

```bash
curl http://localhost:3000/health
```

Or open the dashboard:

```text
http://localhost:3000/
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
