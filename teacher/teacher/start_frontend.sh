#!/bin/bash
set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
FRONTEND_DIR="$SCRIPT_DIR/frontend"

cd "$FRONTEND_DIR"

echo "📦 Installing Node dependencies..."
npm install --silent

echo "🚀 Starting Teacher frontend on http://localhost:3000"
npm start
