MERN E-Commerce Platform — Automated CI/CD Pipeline

This project automates the build, containerization, and deployment of a full-stack MERN e-commerce web application on AWS EC2 using Jenkins, Docker, Docker Compose, GitHub Webhooks, and Nginx.

Key Features & Implementation

• Automated CI/CD Pipeline (Jenkinsfile): Set up a 5-stage Jenkins declarative pipeline triggered automatically via GitHub Webhooks on every push to the main branch.
• Docker Containerization: Created lightweight Alpine-based Dockerfiles (including a multi-stage build for the React/Vite frontend) to keep production image sizes small.
• Versioned Registry Pushes: Configured Jenkins to tag each build with ${BUILD_NUMBER} alongside latest and push images to Docker Hub (shashankbhaskar/ecommerce-backend and shashankbhaskar/ecommerce-frontend).
• Multi-Container Setup (docker-compose.yml): Orchestrated the frontend, backend, and MongoDB containers with named volumes (mongo_data and backend_uploads) so database data and uploaded files persist across redeployments.
• Nginx Reverse Proxy & Security: Configured Nginx on port 80 to serve the frontend and route /api/ and /uploads/ traffic to the backend container, while keeping .env secrets stored directly on the EC2 host outside version control.

Tech Stack

• Cloud & Web Server: AWS EC2 (Amazon Linux 2023), Nginx
• CI/CD & DevOps: Jenkins, Docker, Docker Compose, GitHub Webhooks, Docker Hub
• Application: MongoDB, Express.js, React (Vite), Node.js, Razorpay
