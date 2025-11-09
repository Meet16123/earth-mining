#!/bin/bash
# Script to forcefully kill all processes on port 5000
# macOS ControlCenter (AirPlay Receiver) uses this port by default

echo "🔍 Finding processes on port 5000..."

# Kill all processes using port 5000
PIDS=$(lsof -ti:5000 2>/dev/null)

if [ -z "$PIDS" ]; then
    echo "✅ Port 5000 is already free"
    exit 0
fi

echo "📋 Found processes: $PIDS"

# Kill each process
for PID in $PIDS; do
    echo "🛑 Killing process $PID..."
    kill -9 $PID 2>/dev/null
done

# Wait a moment
sleep 1

# Check if port is free now
REMAINING=$(lsof -ti:5000 2>/dev/null)
if [ -z "$REMAINING" ]; then
    echo "✅ Port 5000 is now free"
else
    echo "⚠️  Some processes may have restarted. Port 5000 is still in use."
    echo "💡 Tip: Disable AirPlay Receiver in System Settings > General > AirDrop & Handoff"
    echo "💡 Or use port 5001 for your server (already configured)"
fi

