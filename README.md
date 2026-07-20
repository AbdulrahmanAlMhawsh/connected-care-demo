# Connected Care Deployment Demo

A small healthcare IT demo project that shows how a simple web application can be containerized and prepared for local Docker and Kubernetes deployment.
![Connected Care Operations Dashboard](assets/screenshots/dashboard.png)
The goal of this project is to demonstrate practical fundamentals in web applications, databases, REST APIs, Docker, Kubernetes manifests, monitoring basics, and technical documentation.

> Note: This project uses fictional demo data only. No real patient data is processed.

## Technologies Used

- Node.js
- Express.js
- MongoDB
- Docker
- Docker Compose
- Kubernetes
- Git
- HTML, CSS, and JavaScript

## Features

- Graphical Operations Dashboard available at `http://localhost:3000/`
- System health check endpoint: `/health`
- Example patient data endpoint: `/patients`
- Example appointment data endpoint: `/appointments`
- API overview endpoint: `/api`
- MongoDB connection with automatic demo data seeding
- Mock-data fallback when no database connection is configured
- Docker-based local runtime with Docker Compose
- Kubernetes Deployment and Service configuration
- Basic troubleshooting commands for Docker and Kubernetes

## Dashboard Overview

The dashboard presents the application in a more user-friendly and operations-focused way. It includes:

- Service status from the `/health` endpoint
- Database connection status
- Patient overview table
- Appointment overview list
- Deployment building blocks: Express, MongoDB, Docker Compose, and Kubernetes
- A clear note that only fictional demo data is used

This makes the project easier to explain in an interview because it connects the technical API with a simple healthcare operations view.

## Project Structure

```text
connected-care-demo/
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
|-- .dockerignore
|-- .gitignore
|-- Dockerfile
|-- docker-compose.yml
`-- README.md
```

## Local Run with Docker Compose

Prerequisite: Docker Desktop must be installed and running.

From the project root, run:

```bash
docker compose up --build
```

Then open the dashboard in a browser:

```text
http://localhost:3000/
```

You can also test the API endpoints directly:

```bash
curl http://localhost:3000/health
curl http://localhost:3000/patients
curl http://localhost:3000/appointments
curl http://localhost:3000/api
```

## Local Run without Docker

If you want to run only the Node.js application locally, go into the `app` folder:

```bash
cd app
npm install
npm start
```

Then open:

```text
http://localhost:3000/
```

Without `DATABASE_URL`, the application uses fictional mock data.

## Kubernetes Deployment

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
