#!/bin/bash
# Starts both backend and frontend in split terminals using tmux
# Usage: ./dev.sh
# Requires: tmux

set -e
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

if ! command -v tmux &>/dev/null; then
  echo "tmux not found. Start manually:"
  echo "  Terminal 1: ./start_backend.sh"
  echo "  Terminal 2: ./start_frontend.sh"
  exit 1
fi

SESSION="teacher"
tmux kill-session -t $SESSION 2>/dev/null || true
tmux new-session -d -s $SESSION -x 220 -y 50

# Left pane → backend
tmux send-keys -t $SESSION "cd '$SCRIPT_DIR' && ./start_backend.sh" Enter

# Right pane → frontend
tmux split-window -h -t $SESSION
tmux send-keys -t $SESSION "cd '$SCRIPT_DIR' && ./start_frontend.sh" Enter

echo "✅ Teacher dev environment started in tmux session '$SESSION'"
echo "   Attach with:  tmux attach -t $SESSION"
echo "   Frontend:     http://localhost:3000"
echo "   Backend API:  http://localhost:8000/docs"

tmux attach -t $SESSION
