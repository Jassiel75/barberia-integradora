pipeline {
    agent any

    options {
        disableConcurrentBuilds()
        timestamps()
    }

    environment {
        DOMAIN_URL = 'https://jassiel.duckdns.org'
    }

    stages {
        stage('Detectar Entorno') {
            steps {
                script {
                    def rawBranch = (env.BRANCH_NAME ?: env.GIT_BRANCH ?: '').replaceAll('^origin/', '')
                    echo "Rama detectada: ${rawBranch}"

                    if (rawBranch == 'prod') {
                        env.DEPLOY_ENV = 'prod'
                        env.ENV_DB_NAME = 'barberia_prod_db'
                        env.VITE_BASE_PATH = '/barberia/'
                        env.VITE_API_URL = "${env.DOMAIN_URL}/barberia-api"
                    } else if (rawBranch == 'test') {
                        env.DEPLOY_ENV = 'test'
                        env.ENV_DB_NAME = 'barberia_test_db'
                        env.VITE_BASE_PATH = '/barberia-test/'
                        env.VITE_API_URL = "${env.DOMAIN_URL}/barberia-test-api"
                    } else {
                        error "Despliegue bloqueado: solo se permite desplegar desde las ramas 'test' o 'prod' (rama actual: '${rawBranch}')."
                    }

                    echo "Desplegando entorno=${env.DEPLOY_ENV} | DB=${env.ENV_DB_NAME} | Front=${env.VITE_BASE_PATH} | API=${env.VITE_API_URL}"
                }
            }
        }

        stage('Pruebas Unitarias Backend') {
            steps {
                sh '''
                    docker run --rm \
                        -v "$WORKSPACE/backend:/app" \
                        -w /app \
                        maven:3.9.9-eclipse-temurin-21-alpine \
                        mvn -B test -Dtest=JwtServiceTest,AppointmentServiceTest
                '''
            }
        }

        stage('Generar .env y Desplegar con Docker Compose') {
            steps {
                withCredentials([
                    string(credentialsId: 'BARBERIA_DB_HOST', variable: 'ENV_DB_HOST'),
                    string(credentialsId: 'BARBERIA_DB_PORT', variable: 'ENV_DB_PORT'),
                    usernamePassword(
                        credentialsId: 'BARBERIA_DB_CREDENTIALS',
                        usernameVariable: 'ENV_DB_USER',
                        passwordVariable: 'ENV_DB_PASS'
                    ),
                    string(credentialsId: 'BARBERIA_JWT_SECRET', variable: 'JWT_SECRET'),
                    string(credentialsId: 'BARBERIA_DOCKER_NETWORK', variable: 'DOCKER_NETWORK')
                ]) {
                    sh '''
                        cat <<EOF > .env
ENV_NAME=${DEPLOY_ENV}
DOCKER_NETWORK=${DOCKER_NETWORK}
ENV_DB_HOST=${ENV_DB_HOST}
ENV_DB_PORT=${ENV_DB_PORT}
ENV_DB_NAME=${ENV_DB_NAME}
ENV_DB_USER=${ENV_DB_USER}
ENV_DB_PASS=${ENV_DB_PASS}
JWT_SECRET=${JWT_SECRET}
JWT_EXPIRATION_MS=86400000
CORS_ALLOWED_ORIGINS=${DOMAIN_URL}
VITE_BASE_PATH=${VITE_BASE_PATH}
VITE_API_URL=${VITE_API_URL}
EOF

                        docker compose -p "barberia-${DEPLOY_ENV}" up -d --build --remove-orphans
                    '''
                }
            }
        }

        stage('Verificar Contenedores') {
            steps {
                sh '''
                    docker compose -p "barberia-${DEPLOY_ENV}" ps
                '''
            }
        }
    }

    post {
        always {
            sh 'rm -f .env'
            sh 'docker image prune -f || true'
        }
        success {
            echo "Despliegue exitoso en entorno ${env.DEPLOY_ENV}: ${env.DOMAIN_URL}${env.VITE_BASE_PATH}"
        }
        failure {
            echo "El pipeline fallo en el entorno ${env.DEPLOY_ENV}. Revisa la consola de Jenkins."
        }
    }
}
