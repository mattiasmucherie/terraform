#!/bin/sh
set -e

echo "==> Backing up database..."
npm run db:backup

echo "==> Pulling latest code..."
git pull

echo "==> Installing dependencies..."
npm ci

echo "==> Building..."
npm run build

echo "==> Running migrations..."
npm run db:migrate

echo "==> Reloading PM2..."
pm2 reload ecosystem.config.js

echo "==> Done."
