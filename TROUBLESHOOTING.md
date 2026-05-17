# 🔧 Troubleshooting Guide

## "Login failed." error

This almost always means **the backend server is not running**.

### Fix: Start the backend first

Open a terminal in the `recipe-book/backend` folder and run:

```bash
npm install       # only needed first time
npm start
```

You should see:
```
🍴  Recipe Book API  →  http://localhost:5000

   Credentials:
   Admin  →  username: admin    password: Admin@123
   Member →  username: member1  password: Ali19950520@
```

Then in another terminal, start the frontend:

```bash
cd frontend
npm install       # only needed first time
npm run dev
```

Open: **http://localhost:3000**

---

## Quick Start (Windows)

Double-click **`start.bat`** — it installs dependencies and opens both servers automatically.

## Quick Start (Mac / Linux)

```bash
chmod +x start.sh
./start.sh
```

---

## Common Issues

### Port 5000 already in use
```bash
# Windows — find and kill the process
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Mac/Linux
lsof -ti:5000 | xargs kill
```

### Port 3000 already in use
Edit `frontend/vite.config.js` and change `port: 3000` to `port: 3001`, then open `http://localhost:3001`.

### `npm install` fails
Make sure you have **Node.js 16+** installed: https://nodejs.org

### Frontend shows blank page
Make sure both backend AND frontend are running. The frontend proxies API calls to port 5000.

### Session doesn't persist after refresh
This is expected — the backend uses in-memory storage, so restarting the backend clears all sessions. Just log in again.

---

## Verify backend is running

Visit: **http://localhost:5000/api/health**

You should see: `{"status":"ok","time":"..."}`

If you get "This site can't be reached", the backend is not running.
