#!/usr/bin/env bash
# Deploys the latest master to the Droplet using Docker Compose.
# Run on the Droplet: bash /home/deploy/hobbyhub/scripts/deploy.sh
# (The CD workflow in .github/workflows/cd.yml runs this automatically.)

# stop at the first error, and treat unset variables and failed pipes as errors
set -euo pipefail

APP_DIR="/home/deploy/hobbyhub"
HEALTH_URL="http://127.0.0.1:8080/api/health"

cd "$APP_DIR"

echo "==> Pulling latest master"
git fetch origin master
git checkout master
git pull --ff-only origin master

if [ ! -f back-end/.env ]; then
  echo "ERROR: back-end/.env is missing. Docker Compose needs it to start the back-end."
  exit 1
fi

echo "==> Rebuilding and restarting containers"
docker compose up -d --build --remove-orphans

echo "==> Waiting for the app to respond at $HEALTH_URL"
for attempt in $(seq 1 15); do
  if curl -fsS "$HEALTH_URL" > /dev/null; then
    echo "==> Health check passed on attempt $attempt"
    break
  fi

  if [ "$attempt" -eq 15 ]; then
    echo "ERROR: app did not respond after 15 attempts. Recent back-end logs:"
    docker compose logs --tail=50 backend
    exit 1
  fi

  sleep 2
done

echo "==> Running smoke tests"
bash scripts/smoke-test.sh http://127.0.0.1:8080

echo "==> Removing old unused images"
docker image prune -f

docker compose ps
echo "==> Deploy finished"
