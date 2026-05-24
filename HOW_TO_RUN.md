# 🚀 How to Run HeartGuard Locally

## Quick Start (Easiest Way)

### ✅ Start Everything
**Double-click `start.bat`** in the project folder

This will:
- ✅ Start ML Service (port 8001)
- ✅ Start Backend (port 4000)
- ✅ Start Frontend (port 5173)
- ✅ Open your browser automatically

### ⏹️ Stop Everything
**Double-click `stop.bat`** in the project folder

This will stop all running services.

---

## Prerequisites

Before running `start.bat`, make sure:

1. ✅ **MySQL is running** (it should already be running on your PC)
2. ✅ **Node.js is installed** (you already have it)
3. ✅ **Python is installed** (you already have it)
4. ✅ **Dependencies are installed**:
   - Backend: `cd backend && npm install`
   - Frontend: `cd frontend && npm install`
   - ML Service: `cd ml-service && pip install -r requirements.txt`

---

## What Happens When You Run start.bat

1. **Three command windows will open**:
   - Window 1: ML Service (Python/FastAPI)
   - Window 2: Backend (Node.js/Express)
   - Window 3: Frontend (React/Vite)

2. **Your browser will open** to http://localhost:5173

3. **You can now**:
   - Register a new account
   - Login with existing account
   - Use all features

---

## Manual Start (Alternative)

If you prefer to start services manually:

### Terminal 1 - ML Service
```bash
cd ml-service
python -m uvicorn main:app --host 0.0.0.0 --port 8001
```

### Terminal 2 - Backend
```bash
cd backend
npm start
```

### Terminal 3 - Frontend
```bash
cd frontend
npm run dev
```

Then open: http://localhost:5173

---

## Troubleshooting

### "Port already in use" error
- Services are already running
- Run `stop.bat` first, then `start.bat` again

### "MySQL connection error"
- Make sure MySQL is running on your PC
- Check `backend/.env` has correct MySQL password

### "Model not found" error
- Make sure `ml-service/model/` folder has the .pkl files

---

## Database

- **Type**: MySQL
- **Host**: localhost:3306
- **Database**: heartdb
- **User**: root
- **Password**: (in backend/.env)

All your data (users, health readings, predictions) is stored here.

---

## For Your Mentor Demo Tomorrow

1. Double-click `start.bat`
2. Wait 10-15 seconds for all services to start
3. Browser will open automatically
4. Register/Login and show features
5. When done, double-click `stop.bat`

**That's it!** 🎉
