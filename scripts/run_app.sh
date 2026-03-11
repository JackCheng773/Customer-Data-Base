#!/usr/bin/env bash
set -euo pipefail

APP_NAME="customer-db-app"
ACTION="${1:-start}"
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

cd "$ROOT_DIR"

if ! command -v node >/dev/null 2>&1; then
  echo "Error: node is not installed." >&2
  exit 1
fi

if ! command -v npm >/dev/null 2>&1; then
  echo "Error: npm is not installed." >&2
  exit 1
fi

if command -v pm2 >/dev/null 2>&1; then
  PM2_CMD=(pm2)
else
  PM2_CMD=(npx pm2)
fi

echo "Installing dependencies..."
npm install

if [[ ! -f ".env" ]]; then
  cp .env.example .env
  echo "Created .env from .env.example. Review .env before production use."
fi

start_or_restart() {
  if "${PM2_CMD[@]}" describe "$APP_NAME" >/dev/null 2>&1; then
    echo "Restarting existing PM2 app: $APP_NAME"
    "${PM2_CMD[@]}" restart "$APP_NAME" --update-env
  else
    echo "Starting new PM2 app from ecosystem.config.js"
    "${PM2_CMD[@]}" start ecosystem.config.js --env production --update-env
  fi

  "${PM2_CMD[@]}" save
  "${PM2_CMD[@]}" status "$APP_NAME"
}

case "$ACTION" in
  start)
    start_or_restart
    ;;
  restart)
    "${PM2_CMD[@]}" restart "$APP_NAME" --update-env
    "${PM2_CMD[@]}" status "$APP_NAME"
    ;;
  stop)
    "${PM2_CMD[@]}" stop "$APP_NAME"
    ;;
  status)
    "${PM2_CMD[@]}" status "$APP_NAME"
    ;;
  logs)
    "${PM2_CMD[@]}" logs "$APP_NAME"
    ;;
  delete)
    "${PM2_CMD[@]}" delete "$APP_NAME"
    ;;
  *)
    echo "Usage: bash scripts/run_app.sh {start|restart|stop|status|logs|delete}" >&2
    exit 1
    ;;
esac
