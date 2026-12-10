// =============================================================================
// Barbería Pro — Pipeline Multibranch (frontend + backend)
//
//  develop / PR-*  -> pruebas + build de imágenes (no despliega)
//  test            -> pruebas + build + despliegue blue/green en TEST  (https://test-barberia.<dominio>)
//  prod            -> pruebas + build + despliegue blue/green en PROD  (https://barberia.<dominio>)
//
// Credenciales (Manage Jenkins -> Credentials, tipo "Secret file"):
//  - barberia-test-env   .env real del ambiente test (ver .env.example)
//  - barberia-prod-env   .env real del ambiente prod
//
// Disparo automático: webhook de GitHub (push) -> Jenkins /git/notifyCommit
// =============================================================================
pipeline {
    agent any

    options {
        timestamps()
        disableConcurrentBuilds()
        buildDiscarder(logRotator(numToKeepStr: '15'))
        timeout(time: 40, unit: 'MINUTES')
    }

    environment {
        APP         = 'barberia'
        MAVEN_IMAGE = 'maven:3.9.9-eclipse-temurin-21-alpine'
    }

    stages {
        stage('Detectar ambiente') {
            steps {
                script {
                    env.DEPLOY_ENV = (env.CHANGE_ID == null && env.BRANCH_NAME in ['test', 'prod']) ? env.BRANCH_NAME : ''
                    env.IMAGE_TAG  = "${env.BRANCH_NAME}-${env.GIT_COMMIT.take(8)}-b${env.BUILD_NUMBER}".toLowerCase().replaceAll('[^a-z0-9_.-]', '-')
                    def base = [prod: 3201, test: 3211][env.DEPLOY_ENV] ?: 0
                    env.FRONT_BASE = "${base}"
                    env.API_BASE   = "${base + 1}"
                    echo "Rama=${env.BRANCH_NAME} | Destino PR=${env.CHANGE_TARGET ?: '-'} | Despliegue=${env.DEPLOY_ENV ?: 'ninguno'} | Tag=${env.IMAGE_TAG}"
                }
            }
        }

        stage('Pruebas unitarias backend') {
            steps {
                sh '''
                    docker run --rm \
                      -v "$WORKSPACE/backend:/app" -v barberia-m2:/root/.m2 -w /app \
                      "$MAVEN_IMAGE" sh -c "mvn -B -ntp test -Dtest=JwtServiceTest,AppointmentServiceTest -Dsurefire.failIfNoSpecifiedTests=false; rc=\\$?; chown -R $(id -u):$(id -g) /app/target 2>/dev/null; exit \\$rc"
                '''
            }
        }

        stage('Construir imágenes') {
            steps {
                // El build no necesita secretos: se valida y construye con la plantilla .env.example
                sh '''
                    set -eu
                    export FRONT_PORT=1 API_PORT=2
                    docker compose -p "$APP-build" --env-file .env.example config --quiet
                    docker compose -p "$APP-build" --env-file .env.example build --pull
                '''
            }
        }

        stage('Desplegar (blue/green)') {
            when { expression { env.DEPLOY_ENV } }
            steps {
                withCredentials([file(credentialsId: "barberia-${env.DEPLOY_ENV}-env", variable: 'ENV_FILE')]) {
                    sh '''
                        set -eu
                        grep -qx "APP_ENV=$DEPLOY_ENV" "$ENV_FILE" || { echo "ERROR: la credencial no corresponde a APP_ENV=$DEPLOY_ENV"; exit 1; }
                        bash deploy/bluegreen.sh "$APP" "$DEPLOY_ENV" "$ENV_FILE" \
                          "${APP}_${DEPLOY_ENV}_front=FRONT_PORT:$FRONT_BASE" \
                          "${APP}_${DEPLOY_ENV}_api=API_PORT:$API_BASE"
                    '''
                }
            }
        }

        stage('Smoke test') {
            when { expression { env.DEPLOY_ENV } }
            steps {
                sh '''
                    set -eu
                    up() { grep -o '127.0.0.1:[0-9]*' "/etc/nginx/upstreams/${APP}_${DEPLOY_ENV}_$1.conf" | cut -d: -f2; }
                    curl -fsS --max-time 5 "http://127.0.0.1:$(up api)/api/health" >/dev/null && echo "OK backend ($DEPLOY_ENV)"
                    curl -fsS --max-time 5 "http://127.0.0.1:$(up front)/healthz"   >/dev/null && echo "OK frontend ($DEPLOY_ENV)"
                '''
            }
        }
    }

    post {
        always {
            sh '''
                for repo in barberia-backend barberia-frontend; do
                  docker image ls "$repo" --format '{{.Repository}}:{{.Tag}}' | tail -n +6 | xargs -r docker rmi >/dev/null 2>&1 || true
                done
                docker image prune -f >/dev/null 2>&1 || true
            '''
        }
        success { echo "Pipeline OK (${env.DEPLOY_ENV ?: 'sin despliegue'})" }
        failure { echo "Pipeline FALLÓ en ${env.BRANCH_NAME}. El tráfico sigue en el color anterior." }
    }
}
