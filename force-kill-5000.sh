#!/bin/bash
# Aggressively kill processes on port 5000
# Run this if you need port 5000 for development

echo "🔄 Forcefully killing all processes on port 5000..."

# Kill ControlCenter (AirPlay Receiver)
killall -9 ControlCenter 2>/dev/null

# Kill any process on port 5000
while true; do
    PIDS=$(lsof -ti:5000 2>/dev/null)
    if [ -z "$PIDS" ]; then
        echo "✅ Port 5000 is free"
        break
    fi
    
    for PID in $PIDS; do
        echo "🛑 Killing PID $PID..."
        kill -9 $PID 2>/dev/null
    done
    
    sleep 0.5
done

echo "💡 To permanently free port 5000, disable AirPlay Receiver:"
echo "   System Settings > General > AirDrop & Handoff > AirPlay Receiver (OFF)"
