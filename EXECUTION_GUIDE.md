# HeartGuard - Complete Execution Guide

This guide walks you through running the entire HeartGuard system from scratch.

## 📋 Table of Contents

1. [Prerequisites](#prerequisites)
2. [Initial Setup](#initial-setup)
3. [Running the Application](#running-the-application)
4. [Connecting Wearable Data](#connecting-wearable-data)
5. [Testing the System](#testing-the-system)
6. [Troubleshooting](#troubleshooting)

---

## Prerequisites

### Required Software

1. **Node.js 18+**
   - Download: https://nodejs.org/
   - Verify: `node --version`

2. **Python 3.11+**
   - Download: https://www.python.org/downloads/
   - Verify: `python --version`

3. **MySQL 8.0+**
   - Download: https://dev.mysql.com/downloads/installer/
   - During installation, set root password (remember it!)
   - Verify: `mysql --version`

4. **Git** (for cloning/version control)
   - Download: https://git-scm.com/downloads

5. **(Optional) Android Studio** - only if using Health Connect
   - Download: https://developer.android.com/studio

### Required Accounts

1. **Google Cloud Console** (for Google Fit OAuth)
   - Create account: https://console.cloud.google.com

2. **SendGrid** (for email alerts)
   - Create free account: https://sendgrid.com/
   - Get API key from Settings → API Keys

3. **Gmail Account** (for testing)
   - Use same email for everything (user, developer, test user)

---

## Initial Setup

### Step 1: Database Setup

1. **Start MySQL**
   - Windows: Open "Services" → Start "MySQL80"
   - Or: Open MySQL Workbench

2. **Create Database**
   ```sql
   CREATE DATABASE heartdb;
   ```

3. **Verify Connection**
   ```bash
   mysql -u root -p
   # Enter your password
   SHOW DATABASES;
   # You should see 'heartdb'
   ```

### Step 2: Backend Configuration

1. **Navigate to backend folder**
   ```bash
   cd heart-risk-saas/backend
   ```

2. **Create .env file**
   ```bash
   copy .env.example .env
   ```

3. **Edit backend/.env** with your values:
   ```env
   PORT=4000
   JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
   
   # MySQL Database
   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=your_mysql_password_here
   DB_NAME=heartdb
   
   # Google OAuth (get from Step 3)
   GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
   GOOGLE_CLIENT_SECRET=your-client-secret
   GOOGLE_REDIRECT_URI=http://localhost:4000/api/fit/callback
   
   # SendGrid Email
   SENDGRID_API_KEY=SG.your-sendgrid-api-key
   SENDGRID_FROM_EMAIL=your-email@gmail.com
   
   # ML Service
   ML_SERVICE_URL=http://localhost:8001
   ```

4. **Install dependencies**
   ```bash
   npm install
   ```

5. **Create database tables**
   ```bash
   node src/db/migrate.js
   ```
   
   You should see: `✅ Migration completed. All tables created in database: heartdb`

### Step 3: Google OAuth Setup

1. **Go to Google Cloud Console**
   - Visit: https://console.cloud.google.com

2. **Create New Project**
   - Click "Select a project" → "New Project"
   - Name: "HeartGuard" (or any name)
   - Click "Create"

3. **Enable Fitness API**
   - Go to "APIs & Services" → "Library"
   - Search for "Fitness API"
   - Click "Enable"

4. **Configure OAuth Consent Screen**
   - Go to "APIs & Services" → "OAuth consent screen"
   - Choose "External" → Click "Create"
   - Fill in:
     - App name: HeartGuard
     - User support email: your-email@gmail.com
     - Developer contact: your-email@gmail.com
   - Click "Save and Continue"
   - On Scopes page: Click "Save and Continue" (skip)
   - On Test users page: Click "+ Add Users" → add your-email@gmail.com
   - Click "Save and Continue"
   - Click "Back to Dashboard"

5. **Create OAuth Credentials**
   - Go to "APIs & Services" → "Credentials"
   - Click "+ Create Credentials" → "OAuth client ID"
   - Application type: "Web application"
   - Name: "HeartGuard Web Client"
   - Authorized redirect URIs: Click "+ Add URI"
     - Add: `http://localhost:4000/api/fit/callback`
   - Click "Create"
   - **Copy Client ID and Client Secret** to backend/.env

6. **Add OAuth Scopes**
   - In OAuth consent screen, click "Edit App"
   - Go to "Scopes" → Click "Add or Remove Scopes"
   - Add these scopes:
     - `https://www.googleapis.com/auth/fitness.heart_rate.read`
     - `https://www.googleapis.com/auth/fitness.activity.read`
     - `https://www.googleapis.com/auth/fitness.sleep.read`
     - `https://www.googleapis.com/auth/fitness.oxygen_saturation.read`
   - Click "Update" → "Save and Continue"

### Step 4: Frontend Configuration

1. **Navigate to frontend folder**
   ```bash
   cd ../frontend
   ```

2. **Create .env file**
   ```bash
   copy .env.example .env
   ```

3. **Edit frontend/.env**
   ```env
   VITE_API_URL=http://localhost:4000
   ```

4. **Install dependencies**
   ```bash
   npm install
   ```

### Step 5: ML Service Setup

1. **Navigate to ml-service folder**
   ```bash
   cd ../ml-service
   ```

2. **Install Python dependencies**
   ```bash
   pip install -r requirements.txt
   ```

3. **Train the ML model** (one-time only)
   ```bash
   python generate_and_train.py
   ```
   
   This will:
   - Generate 10,000 synthetic training records
   - Train XGBoost model
   - Save model files to `model/` folder
   - Takes ~30 seconds

---

## Running the Application

### Option A: One-Command Startup (Easiest)

From the `heart-risk-saas` folder:

```bash
start.bat
```

This opens 3 terminal windows:
1. ML Service (port 8001)
2. Backend (port 4000)
3. Frontend (port 5173) + opens browser

### Option B: Manual Startup (3 separate terminals)

**Terminal 1 - ML Service:**
```bash
cd heart-risk-saas/ml-service
uvicorn main:app --port 8001
```
Wait for: `Model loaded successfully.`

**Terminal 2 - Backend:**
```bash
cd heart-risk-saas/backend
npm run dev
```
Wait for: `Server running on port 4000`

**Terminal 3 - Frontend:**
```bash
cd heart-risk-saas/frontend
npm run dev
```
Wait for: `Local: http://localhost:5173/`

**Open browser:** http://localhost:5173

---

## Connecting Wearable Data

You have **two options** - choose one:

### Option 1: Google Fit (Web-based) ✅ Recommended for Quick Start

1. **Register Account**
   - Open http://localhost:5173
   - Click "Register"
   - Fill in: Name, Email, Password, Age, Sex
   - Click "Register"

2. **Login**
   - Enter your email and password
   - Click "Login"

3. **Connect Google Fit**
   - On dashboard, click "Connect Google Fit"
   - You'll be redirected to Google OAuth
   - Select your Gmail account
   - Click "Continue" (ignore "Google hasn't verified this app" warning)
   - Check all permission boxes
   - Click "Continue"
   - You'll be redirected back to dashboard

4. **Sync Data**
   - Click "Sync Now" button
   - Wait 5-10 seconds
   - Latest Health Metrics will update
   - Risk prediction will appear

5. **Auto-Sync**
   - Backend automatically syncs every 15 minutes
   - No action needed - just keep the backend running

### Option 2: Health Connect (Android App) 📱 For Android Users

See detailed guide: [android-app/README.md](android-app/README.md)

**Quick steps:**
1. Install Health Connect from Play Store
2. Connect your fitness tracker to Health Connect
3. Open Android Studio → Open `android-app/` folder
4. Edit `ApiClient.kt` with your PC's IP address
5. Get JWT token from web dashboard (F12 → Application → Local Storage)
6. Add token to `ApiClient.kt`
7. Build and run app on your Android device
8. Grant Health Connect permissions
9. Tap "Sync Now" to test
10. Tap "Enable Auto-Sync" for background syncing

---

## Testing the System

### 1. Verify All Services Running

Check these URLs in browser:

- **Frontend**: http://localhost:5173 (should show login page)
- **Backend**: http://localhost:4000 (should show "HeartGuard API")
- **ML Service**: http://localhost:8001/docs (should show API docs)

### 2. Test Registration & Login

1. Register a new account
2. Login with credentials
3. You should see the dashboard

### 3. Test Google Fit Connection

1. Click "Connect Google Fit"
2. Complete OAuth flow
3. Status should change to "Connected"

### 4. Test Data Sync

1. Click "Sync Now"
2. Check backend terminal - should see:
   ```
   Syncing data for user: your-email@gmail.com
   Sync complete for user: your-email@gmail.com
   ```
3. Dashboard should update with:
   - Latest Health Metrics (heart rate, steps, etc.)
   - Risk Score (Low/Medium/High)
   - Contributing Factors
   - Risk Trend Chart

### 5. Test Auto-Sync

1. Wait 15 minutes
2. Check backend terminal for automatic sync logs
3. Dashboard will update automatically

### 6. Test Email Alerts

1. If risk is HIGH, you should receive an email
2. Check your Gmail inbox
3. Email subject: "⚠️ High Heart Risk Alert - HeartGuard"

---

## Troubleshooting

### Backend Won't Start

**Error: `EADDRINUSE: address already in use :::4000`**

Solution:
```bash
# Find process using port 4000
netstat -ano | findstr :4000

# Kill the process (replace PID with actual number)
taskkill /PID <PID> /F
```

### ML Service Won't Start

**Error: `address already in use :::8001`**

Solution:
```bash
# Find and kill process on port 8001
netstat -ano | findstr :8001
taskkill /PID <PID> /F
```

### Database Connection Failed

**Error: `Access denied for user 'root'@'localhost'`**

Solution:
- Check `DB_PASSWORD` in `backend/.env` matches your MySQL password
- Verify MySQL is running: Open Services → MySQL80 should be "Running"

### Google Fit Not Syncing

**Issue: Metrics show "---" or null values**

Possible causes:
1. **No smartband connected**: Google Fit needs a fitness tracker
2. **No recent data**: Wear your device and wait for data to sync to Google Fit
3. **Permissions not granted**: Re-connect Google Fit and check all permissions
4. **Token expired**: Disconnect and reconnect Google Fit

### Email Alerts Not Working

**Issue: No emails received for high risk**

Solution:
1. Check `SENDGRID_API_KEY` in `backend/.env`
2. Verify SendGrid account is active
3. Check SendGrid dashboard for delivery status
4. Check spam folder

### Android App Can't Connect

**Issue: "Sync failed: Cannot connect"**

Solution:
1. **Emulator**: Use `http://10.0.2.2:4000` in `ApiClient.kt`
2. **Physical Device**: 
   - Find your PC's IP: `ipconfig` in CMD
   - Use `http://192.168.1.XXX:4000` in `ApiClient.kt`
   - Ensure device and PC on same WiFi
   - Check Windows Firewall isn't blocking port 4000

### JWT Token Expired

**Issue: "Sync failed: 401"**

Solution:
1. Tokens expire after 7 days
2. Login again to web dashboard
3. Get new token from DevTools (F12 → Application → Local Storage)
4. Update `ApiClient.kt` with new token

---

## Daily Usage

### Starting the App

1. Ensure MySQL is running
2. Run `start.bat` (or start 3 services manually)
3. Open http://localhost:5173
4. Login with your credentials

### Checking Your Risk

1. Dashboard shows latest prediction automatically
2. Click "Sync Now" for immediate update
3. View risk trend chart for history
4. Check email for high risk alerts

### Stopping the App

1. Close all 3 terminal windows (or press Ctrl+C in each)
2. MySQL can keep running (or stop it from Services)

### Next Day

1. Just run `start.bat` again
2. Login with same credentials
3. All your data is saved in MySQL
4. Auto-sync continues every 15 minutes

---

## Production Deployment

For deploying to production (AWS, Azure, etc.):

1. **Use environment variables** for all secrets
2. **Use managed MySQL** (AWS RDS, Azure Database)
3. **Enable HTTPS** for all services
4. **Use proper OAuth redirect URIs** (your domain)
5. **Set up CI/CD** (GitHub Actions, Jenkins)
6. **Monitor logs** (CloudWatch, Application Insights)
7. **Scale ML service** (multiple instances behind load balancer)
8. **Secure JWT tokens** (use Android Keystore in app)

---

## Support

If you encounter issues not covered here:

1. Check terminal logs for error messages
2. Verify all prerequisites are installed
3. Ensure all ports (4000, 5173, 8001) are available
4. Check MySQL is running and accessible
5. Verify Google OAuth credentials are correct

---

**You're all set! 🎉**

Your HeartGuard system is now running. Connect your wearable and start monitoring your heart health!
