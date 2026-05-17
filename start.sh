#!/bin/bash

echo "============================================"
echo "  Recipe Book - Starting Application"
echo "============================================"
echo ""

echo "[1/2] Installing backend dependencies..."
cd backend && npm install
cd ..

echo ""
echo "[2/2] Installing frontend dependencies..."
cd frontend && npm install
cd ..

echo ""
echo "============================================"
echo "  Starting servers..."
echo "  Backend  : http://localhost:5000"
echo "  Frontend : http://localhost:3000"
echo "============================================"
echo ""
echo "Credentials:"
echo "  Admin  : admin / Admin@123"
echo "  Member : member1 / Ali19950520@"
echo ""

# Start backend in background
cd backend
npm start &
BACKEND_PID=$!
cd ..

# Wait for backend
sleep 2

# Start frontend in background
cd frontend
npm run dev &
FRONTEND_PID=$!
cd ..

echo "Both servers running."
echo "Open http://localhost:3000 in your browser."
echo ""
echo "Press Ctrl+C to stop both servers."

# Wait and cleanup on exit
trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; echo 'Servers stopped.'" EXIT
wait
