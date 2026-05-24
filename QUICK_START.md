# HeartGuard - Quick Start Guide

## 🚀 Get Running in 5 Minutes

### Step 1: Prerequisites Check ✓

- [ ] Node.js installed (`node --version`)
- [ ] Python installed (`python --version`)
- [ ] MySQL installed and running
- [ ] Git installed

### Step 2: Database Setup (2 minutes)

```bash
# Open MySQL and create database
mysql -u root -p
CREATE DATABASE heartdb;
exit;
```

### Step 3: Configure Environment (1 minute)

**Backend (.env):**
```bash
cd heart-risk-saas/backend
copy .env.example .env
# Edit .env - add your MySQL password
```

**Frontend (.env):**
```bash
cd ../frontend
copy .env.example .env
# No changes needed for local testing
```

### Step 4: Install Dependencies (1 minute)

```bash
# Backend
cd heart-risk-saas/backend
npm install

# Frontend
cd ../frontend
npm install

# ML Service
cd ../ml-service
pip install -r requirements.txt
```

### Step 5: Setup Database & Train Model (1 minute)

```bash
# Create tables
cd heart-risk-saas/backend
node src/db/migrate.js

# Train ML model
cd ../ml-service
python generate_and_train.py
```

### Step 6: Run Everything! 🎉

**Option A - One Command (Windows):**
```bash
cd heart-risk-saas
start.bat
```

**Option B - Three Terminals:**

Terminal 1:
```bash
cd heart-risk-saas/ml-service
uvicorn main:app --port 8001
```

Terminal 2:
```bash
cd heart-risk-saas/backend
npm run dev
```

Terminal 3:
```bash
cd heart-risk-saas/frontend
npm run dev
```

### Step 7: Test It! 🧪

1. Open http://localhost:5173
2. Click "Register" → Create account
3. Login with your credentials
4. You're in! 🎊

---

## 🔗 Connect Your Wearable

### Option 1: Google Fit (Easiest)

1. Click "Connect Google Fit" on dashboard
2. Login with Gmail
3. Grant permissions
4. Click "Sync Now"
5. Done! ✅

**Setup Google OAuth first:** See [EXECUTION_GUIDE.md](EXECUTION_GUIDE.md#step-3-google-oauth-setup)

### Option 2: Health Connect (Android)

1. Install Health Connect from Play Store
2. Open Android Studio
3. Open `android-app/` folder
4. Follow [android-app/README.md](android-app/README.md)
5. Build and install app
6. Grant permissions
7. Tap "Sync Now"
8. Done! ✅

---

## 📊 What You'll See

**Dashboard shows:**
- ❤️ Latest Health Metrics (heart rate, steps, sleep, SpO2, HRV)
- 🎯 Risk Score (Low/Medium/High)
- 📈 Risk Trend Chart
- 📧 Email alerts for high risk

**Auto-sync every 15 minutes!**

---

## 🆘 Quick Troubleshooting

### Port Already in Use?

```bash
# Kill process on port 4000
netstat -ano | findstr :4000
taskkill /PID <PID> /F

# Kill process on port 8001
netstat -ano | findstr :8001
taskkill /PID <PID> /F
```

### Database Connection Failed?

- Check MySQL is running (Services → MySQL80)
- Verify password in `backend/.env`

### Google Fit Not Working?

- Need to setup OAuth first (see EXECUTION_GUIDE.md)
- Add your Gmail as test user
- Grant all permissions

---

## 📚 Full Documentation

- **[EXECUTION_GUIDE.md](EXECUTION_GUIDE.md)** - Complete step-by-step setup
- **[README.md](README.md)** - Project overview and architecture
- **[HEALTH_CONNECT_INTEGRATION.md](HEALTH_CONNECT_INTEGRATION.md)** - Android app details
- **[android-app/README.md](android-app/README.md)** - Android build guide

---

## 🎯 Architecture Overview

```
┌─────────────────┐
│  Smartwatch     │
│  Fitness Band   │
└────────┬────────┘
         │
    ┌────┴────┐
    │         │
┌───▼──┐  ┌──▼────────┐
│Google│  │Health     │
│Fit   │  │Connect    │
│(Web) │  │(Android)  │
└───┬──┘  └──┬────────┘
    │        │
    └────┬───┘
         │
    ┌────▼────────┐
    │  Backend    │
    │  (Node.js)  │
    └────┬────────┘
         │
    ┌────▼────────┐
    │  MySQL DB   │
    └────┬────────┘
         │
    ┌────▼────────┐
    │ ML Service  │
    │ (XGBoost)   │
    └────┬────────┘
         │
    ┌────▼────────┐
    │  Dashboard  │
    │  (React)    │
    └─────────────┘
```

---

## ✅ Checklist

- [ ] All services running (ML, Backend, Frontend)
- [ ] Account created and logged in
- [ ] Google Fit connected OR Android app installed
- [ ] First sync completed
- [ ] Dashboard showing data
- [ ] Risk prediction visible

**All checked? You're ready to go! 🚀**

---

## 🎓 Next Steps

1. **Wear your fitness tracker** - Let it collect data
2. **Check dashboard daily** - Monitor your heart health
3. **Review email alerts** - Act on high risk warnings
4. **View trends** - Track improvements over time

---

## 💡 Pro Tips

- Keep backend running 24/7 for continuous monitoring
- Wear your fitness tracker consistently for accurate data
- Check dashboard after exercise to see immediate changes
- Email alerts are sent only for HIGH risk (not medium/low)
- Data syncs every 15 minutes automatically

---

**Need help? Check [EXECUTION_GUIDE.md](EXECUTION_GUIDE.md) for detailed troubleshooting!**
