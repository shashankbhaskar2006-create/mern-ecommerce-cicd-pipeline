pipeline {
    agent any

    environment {
        DOCKER_CREDS = credentials('dockerhub-creds')
        DOCKER_USER  = "shashankbhaskar"
        BACKEND_IMG  = "shashankbhaskar/ecommerce-backend"
        FRONTEND_IMG = "shashankbhaskar/ecommerce-frontend"
        APP_DIR      = "/opt/mern-app"
        PUBLIC_URL   = "http://3.24.212.220"
    }

    stages {
        stage('1. Checkout Code') {
            steps {
                checkout scm
            }
        }

        stage('2. Build Docker Images') {
            steps {
                sh '''
                    docker build -t ${BACKEND_IMG}:${BUILD_NUMBER} -t ${BACKEND_IMG}:latest ./backend
                    docker build --build-arg VITE_API_URL=${PUBLIC_URL} -t ${FRONTEND_IMG}:${BUILD_NUMBER} -t ${FRONTEND_IMG}:latest ./frontend
                '''
            }
        }

        stage('3. Push Images to Docker Hub') {
            steps {
                sh '''
                    echo "$DOCKER_CREDS_PSW" | docker login -u "$DOCKER_CREDS_USR" --password-stdin
                    docker push ${BACKEND_IMG}:${BUILD_NUMBER}
                    docker push ${BACKEND_IMG}:latest
                    docker push ${FRONTEND_IMG}:${BUILD_NUMBER}
                    docker push ${FRONTEND_IMG}:latest
                '''
            }
        }

        stage('4. Deploy to AWS EC2') {
            steps {
                sh '''
                    cp docker-compose.yml ${APP_DIR}/docker-compose.yml
                    cd ${APP_DIR}
                    DOCKER_USERNAME=${DOCKER_USER} IMAGE_TAG=${BUILD_NUMBER} docker-compose up -d --remove-orphans
                '''
            }
        }

        stage('5. Cleanup Unused Images') {
            steps {
                sh '''
                    docker image prune -f
                    docker logout
                '''
            }
        }
    }
}
