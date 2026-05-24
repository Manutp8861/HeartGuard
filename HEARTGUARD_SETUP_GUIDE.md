# HeartGuard — AI-Powered Heart Risk Prediction Platform

**Production-Ready Cardiac Risk Assessment System**

A comprehensive heart health monitoring platform that ingests wearable data through Google Fit or Health Connect (Android), computes risk scores using XGBoost ML model, detects high/medium/low risk patterns, and delivers real-time predictions through an interactive dashboard.

---

## 🎯 Key Features

- ✅ **Dual data source support** - Google Fit (web) or Health Connect (Android)
- ✅ **JWT authentication** - Secure user registration and login
- ✅ **Background sync every 15 minutes** - Automatic data collection
- ✅ **XGBoost ML model** - 99.5% accuracy risk prediction
- ✅ **Real-time dashboard** - Interactive charts and metrics
- ✅ **Risk trend analysis** - Historical data visualization
- ✅ **Contributing factors** - Detailed risk breakdown

---

## 📦 What You Get (At a Glance)

### Core Capabilities
- Automatic wearable data sync via Google Fit or Health Connect
- Heart Risk Score: Low / Medium / High classification
- Health metrics tracking: Heart rate, HRV, SpO2, sleep, steps
- Real-time risk prediction with ML-powered analysis
- Interactive dashboard with trend charts and historical data
- Secure user authentication with JWT tokens
- Cross-platform support: Web dashboard + Android companion app

---

## 🚀 Quick Start Options

### Option 1: Google Fit (Easiest - Any Device)
- Works on any device with a browser
- OAuth2 authentication in web dashboard
- Auto-syncs every 15 minutes via backend
- **Best for:** Quick setup, cross-platform users

### Option 2: Health Connect (Android Only - Most Direct)
- Requires Android companion app
- Direct access to Health Connect data
- Auto-syncs every 15 minutes via WorkManager
- **Best for:** Android users, more data sources

---

## 📋 System Requirements

### For Backend Server (PC/Laptop)

#### Required Software:
| Software | Version | Purpose |
|----------|---------|---------|
| Node.js | 18+ | Backend API server |
| Python | 3.11+ | ML service |
| MySQL | 8.0+ | Database |
| Git | Latest | Version control |

#### Optional Software:
| Software | Version | Purpose |
|----------|---------|---------|
| Docker | Latest | Containerized deployment |
| Android Studio | Latest | Build Android app |

#### System Specifications:
- **OS:** Windows 10/11, macOS, or Linux
- **RAM:** 4GB minimum, 8GB recommended
- **Storage:** 2GB free space
- **Network:** Internet connection required

### For Android App (Optional)

#### Device Requirements:
- **OS:** Android 9.0 (API 28) or higher
- **RAM:** 2GB minimum
- **Storage:** 50MB free space
- **Sensors:** Heart rate monitor (via connected wearable)

#### Required Apps:
- Google Health Connect (from Play Store)
- Fitness tracker app (Fitbit, Samsung Health, etc.)
- HeartGuard Android app (provided)

---

## 🔧 Installation Guide

### Step 1: Download the Project

#### Option A: Clone from GitHub
```bash
git clone https://github.com/anbunathanr/ai-heart-risk-analysis.git
cd ai-heart-risk-analysis
```

#### Option B: Download ZIP
1. Go to: https://github.com/anbunathanr/ai-heart-risk-analysis
2. Click "Code" → "Download ZIP"
3. Extract to your desired location

---

### Step 2: Install Backend Dependencies

#### 2.1 Install Node.js Dependencies
```bash
cd backend
npm install
```

**Packages installed:**
- express - Web framework
- mysql2 - Database driver
- jsonwebtoken - JWT authentication
- bcrypt - Password hashing
- axios - HTTP client
- node-cron - Scheduled tasks
- cors - Cross-origin support

#### 2.2 Install Python Dependencies
```bash
cd ../ml-service
pip install -r requirements.txt
```

**Packages installed:**
- fastapi - ML API framework
- uvicorn - ASGI server
- xgboost - ML model
- scikit-learn - Data preprocessing
- pandas - Data manipulation
- numpy - Numerical computing

#### 2.3 Install Frontend Dependencies
```bash
cd ../frontend
npm install
```

**Packages installed:**
- react - UI framework
- typescript - Type safety
- vite - Build tool
- tailwindcss - Styling
- recharts - Data visualization
- axios - API client

---

### Step 3: Database Setup

#### 3.1 Install MySQL

**Windows:**
1. Download MySQL Installer from: https://dev.mysql.com/downloads/installer/
2. Run installer and select "MySQL Server"
3. Set root password during installation
4. Complete installation

**macOS:**
```bash
brew install mysql
brew services start mysql
```

**Linux (Ubuntu/Debian):**
```bash
sudo apt update
sudo apt install mysql-server
sudo systemctl start mysql
```

#### 3.2 Create Database
```bash
mysql -u root -p
```

```sql
CREATE DATABASE heartdb;
EXIT;
```

#### 3.3 Run Database Migrations
```bash
cd backend
node src/db/migrate.js
```

**Tables created:**
- `users` - User accounts
- `health_readings` - Wearable data
- `predictions` - Risk predictions
- `google_fit_tokens` - OAuth tokens

---

### Step 4: Configure Environment Variables

#### 4.1 Backend Configuration

Create `backend/.env` file:

```env
# Database Configuration
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=heartdb

# Application Settings
JWT_SECRET=your_secure_random_string_here
ML_SERVICE_URL=http://localhost:8001
FRONTEND_URL=http://localhost:5173
PORT=4000

# Google OAuth2 (for Google Fit)
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_REDIRECT_URI=http://localhost:4000/api/fit/callback
```

#### 4.2 Frontend Configuration

Create `frontend/.env` file:

```env
VITE_API_URL=http://localhost:4000
```

#### 4.3 Get Google OAuth Credentials (for Google Fit)

1. Go to: https://console.cloud.google.com
2. Create a new project or select existing
3. Enable **Fitness API**:
   - APIs & Services → Library
   - Search "Fitness API"
   - Click "Enable"
4. Create OAuth2 credentials:
   - APIs & Services → Credentials
   - Create Credentials → OAuth client ID
   - Application type: Web application
   - Authorized redirect URIs: `http://localhost:4000/api/fit/callback`
5. Copy Client ID and Client Secret to `backend/.env`
6. OAuth consent screen:
   - Add your email as test user
   - Add scopes: `fitness.heart_rate.read`, `fitness.activity.read`

---

### Step 5: Train ML Model

```bash
cd ml-service
python generate_and_train.py
```

**What happens:**
- Generates 10,000 synthetic training samples
- Trains XGBoost model
- Saves model files to `model/` folder:
  - `heart_risk_model.pkl` - Trained model
  - `scaler.pkl` - Feature scaler
  - `feature_names.pkl` - Feature list

**Expected output:**
```
Training XGBoost model...
Model Accuracy: 99.5%
Model saved successfully!
```

---

### Step 6: Start the Application

#### Option A: One-Command Startup (Windows)

```bash
start.bat
```

This will:
1. Start ML service on port 8001
2. Start backend on port 4000
3. Start frontend on port 5173
4. Open browser automatically

#### Option B: Manual Startup (All Platforms)

**Terminal 1 - ML Service:**
```bash
cd ml-service
uvicorn main:app --port 8001
```

**Terminal 2 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 3 - Frontend:**
```bash
cd frontend
npm run dev
```

#### Option C: Docker (All-in-One)

```bash
docker-compose up --build
```

---

### Step 7: Access the Application

Open your browser and go to:

**Frontend Dashboard:** http://localhost:5173

**Backend API:** http://localhost:4000

**ML Service:** http://localhost:8001

---

## 📱 Android App Setup (Optional - for Health Connect)

### Prerequisites

1. **Install Android Studio**
   - Download from: https://developer.android.com/studio
   - Install with default settings

2. **Install Health Connect on Phone**
   - Open Google Play Store
   - Search "Health Connect"
   - Install the app

3. **Connect Fitness Tracker**
   - Open your fitness tracker app (Fitbit, Samsung Health, etc.)
   - Enable Health Connect integration
   - Grant heart rate permissions

### Build and Install Android App

#### Step 1: Open Project in Android Studio
1. Launch Android Studio
2. File → Open
3. Navigate to: `ai-heart-risk-analysis/android-app/`
4. Click "OK"
5. Wait for Gradle sync to complete

#### Step 2: Configure Backend URL

Edit `app/src/main/java/com/heartguard/healthconnect/ApiClient.kt`:

```kotlin
private const val BASE_URL = "http://YOUR_PC_IP:4000/"
```

**Find your PC IP:**
- Windows: Open CMD → type `ipconfig` → look for IPv4 Address
- macOS/Linux: Open Terminal → type `ifconfig` → look for inet address

Example: `http://192.168.1.100:4000/`

#### Step 3: Get JWT Token

1. Open web dashboard: http://localhost:5173
2. Register/login with your account
3. Press F12 (Developer Tools)
4. Go to: Application → Local Storage → http://localhost:5173
5. Copy the `token` value

#### Step 4: Add Token to App

Edit `app/src/main/java/com/heartguard/healthconnect/ApiClient.kt`:

```kotlin
private const val AUTH_TOKEN = "your_jwt_token_here"
```

#### Step 5: Build APK

1. In Android Studio: Build → Build Bundle(s) / APK(s) → Build APK(s)
2. Wait for build to complete
3. Click "locate" in the notification
4. APK location: `app/build/outputs/apk/debug/app-debug.apk`

#### Step 6: Install on Android Device

**Option A: USB Installation**
1. Enable USB debugging on phone:
   - Settings → About phone → Tap "Build number" 7 times
   - Settings → Developer options → Enable "USB debugging"
2. Connect phone to PC via USB
3. In Android Studio: Run → Run 'app'
4. Select your device
5. App will install automatically

**Option B: ADB Installation**
```bash
adb devices
adb install app/build/outputs/apk/debug/app-debug.apk
```

**Option C: Direct Installation**
1. Copy APK to phone
2. Open file manager on phone
3. Tap APK file
4. Allow installation from unknown sources if prompted
5. Tap "Install"

---

## 🔄 Data Sync Setup Guide

Set up Google Fit or Health Connect to enable continuous heart-rate sync, background uploads, and real-time dashboard updates.

### Option 1: Google Fit Setup

| Step | Configuration |
|------|---------------|
| **1. Connect Google Fit** | Open web dashboard → Login → Click "Connect Google Fit" → Complete OAuth flow → Grant permissions |
| **2. Verify Connection** | Dashboard should show "Connected to Google Fit" |
| **3. Manual Sync** | Click "Sync Now" button to test |
| **4. Auto-Sync** | Backend automatically syncs every 15 minutes |
| **5. Data Flow** | Wearable → Google Fit → Backend (cron) → Database → ML → Dashboard |

### Option 2: Health Connect Setup

| Step | Configuration |
|------|---------------|
| **1. Fitness Tracker App** | Open Fitbit/Samsung Health app → Enable Health Connect → Grant heart rate permissions |
| **2. Health Connect App** | Open Health Connect → App permissions → Your fitness app → Allow Heart rate read/write → App permissions → HeartGuard → Allow Heart rate read |
| **3. HeartGuard App** | Install and open app → Register with name, email → Grant Health Connect permission → App auto-syncs on launch and every 15 minutes |
| **4. Android Settings** | Settings → Apps → HeartGuard → Battery → Unrestricted → Do the same for fitness tracker app → Keep Bluetooth ON |
| **5. Data Flow** | Wearable → Fitness App → Health Connect → HeartGuard App → Backend → Database → ML → Dashboard |

### Data Sync Frequency

Both methods sync automatically:
- **Google Fit:** Backend cron job every 15 minutes
- **Health Connect:** Android WorkManager every 15 minutes
- **Manual sync:** Available via dashboard or app button

---

## 🏗️ Platform Architecture

### System Components

```
┌─────────────────────────────────────────────────────────────┐
│                    HeartGuard Platform                       │
└─────────────────────────────────────────────────────────────┘

┌──────────────┐         ┌──────────────┐
│  Smartwatch  │         │  Fitness     │
│  / Tracker   │────────▶│  Tracker App │
└──────────────┘         └──────┬───────┘
                                │
                    ┌───────────┴───────────┐
                    │                       │
            ┌───────▼────────┐    ┌────────▼─────────┐
            │  Google Fit    │    │ Health Connect   │
            │  (Web OAuth)   │    │ (Android SDK)    │
            └───────┬────────┘    └────────┬─────────┘
                    │                      │
                    │              ┌───────▼─────────┐
                    │              │ HeartGuard App  │
                    │              │ (Android)       │
                    │              └───────┬─────────┘
                    │                      │
                    └──────────┬───────────┘
                               │
                    ┌──────────▼──────────┐
                    │   Backend API       │
                    │   (Node.js + JWT)   │
                    │   Port 4000         │
                    └──────────┬──────────┘
                               │
                    ┌──────────▼──────────┐
                    │   MySQL Database    │
                    │   (Health Data)     │
                    └──────────┬──────────┘
                               │
                    ┌──────────▼──────────┐
                    │   ML Service        │
                    │   (XGBoost Model)   │
                    │   Port 8001         │
                    └──────────┬──────────┘
                               │
                    ┌──────────▼──────────┐
                    │   Web Dashboard     │
                    │   (React + Charts)  │
                    │   Port 5173         │
                    └─────────────────────┘
```

---

## 📊 Platform Modules

### Module Overview

| Module | Primary Capabilities |
|--------|---------------------|
| **Web Dashboard** | User registration/login, Google Fit OAuth, risk visualization, trend charts, health metrics display |
| **Backend API** | JWT authentication, data ingestion, Google Fit sync, Health Connect endpoint, cron scheduling |
| **ML Service** | XGBoost prediction, risk classification (Low/Medium/High), feature engineering, model serving |
| **Android App** | Health Connect integration, background sync, WorkManager scheduling, local data cache |
| **Database** | User management, health readings storage, prediction history, OAuth token storage |

### Detailed Module Breakdown

#### 1. Web Dashboard (React Frontend)
**Technology:** React 18, TypeScript, Tailwind CSS, Recharts

**Features:**
- User authentication (register/login)
- Google Fit OAuth integration
- Real-time health metrics display
- Interactive risk trend charts
- Historical data visualization
- Responsive design

**Pages:**
- Login page
- Registration page
- Dashboard (main view)

#### 2. Backend API (Node.js)
**Technology:** Express, MySQL, JWT, Axios, Node-cron

**Endpoints:**
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `GET /api/fit/connect` - Google Fit OAuth URL
- `GET /api/fit/callback` - OAuth callback
- `POST /api/fit/sync` - Manual Google Fit sync
- `POST /api/health/sync-healthconnect` - Health Connect data
- `GET /api/predictions/latest` - Latest prediction
- `GET /api/predictions/history` - Prediction history
- `POST /api/predictions/run` - Run prediction
- `GET /api/predictions/stats` - Statistics

**Background Jobs:**
- Google Fit sync (every 15 minutes)
- Token refresh (automatic)

#### 3. ML Service (Python)
**Technology:** FastAPI, XGBoost, scikit-learn, pandas

**Endpoints:**
- `POST /predict` - Risk prediction

**Model Details:**
- Algorithm: XGBoost Classifier
- Accuracy: 99.5%
- Training samples: 10,000
- Features: 9 health metrics
- Output: Low / Medium / High risk

**Features Used:**
- Age
- Sex
- Resting heart rate
- Max heart rate
- HRV (Heart Rate Variability)
- SpO2 (Blood oxygen)
- Sleep hours
- Sleep quality
- Daily steps

#### 4. Android App (Kotlin)
**Technology:** Kotlin, Jetpack Compose, Health Connect SDK, Retrofit, WorkManager

**Features:**
- Health Connect permission management
- Background data sync (15-minute intervals)
- Manual sync button
- Latest reading display
- Auto-sync on app launch

**Components:**
- MainActivity - UI and permissions
- HealthConnectManager - Read Health Connect data
- ApiClient - HTTP communication
- HealthSyncWorker - Background sync

#### 5. Database (MySQL)
**Tables:**
- `users` - User accounts and profiles
- `health_readings` - Wearable data (heart rate, steps, sleep, etc.)
- `predictions` - Risk predictions and scores
- `google_fit_tokens` - OAuth access/refresh tokens

---

## 🔄 Data Processing Pipeline

### Pipeline Flow

```
┌─────────────────────────────────────────────────────────────┐
│                    Data Ingestion                            │
└─────────────────────────────────────────────────────────────┘

Wearable Device
    │
    ├─ Continuous heart rate monitoring
    ├─ Step counting
    ├─ Sleep tracking
    └─ SpO2 measurement
    │
    ▼
Data Source (Google Fit OR Health Connect)
    │
    ├─ Data aggregation
    ├─ Standardization
    └─ API access
    │
    ▼
Backend API (Node.js)
    │
    ├─ Authentication (JWT)
    ├─ Data validation
    ├─ Database insertion
    └─ Trigger ML prediction
    │
    ▼
MySQL Database
    │
    ├─ Store health readings
    ├─ User profiles
    └─ Historical data
    │
    ▼
ML Service (Python + XGBoost)
    │
    ├─ Feature extraction
    ├─ Data preprocessing
    ├─ Model inference
    └─ Risk classification
    │
    ▼
Risk Prediction
    │
    ├─ Risk level: Low / Medium / High
    ├─ Contributing factors
    ├─ Confidence score
    └─ Recommendations
    │
    ▼
Dashboard Display
    │
    ├─ Real-time charts
    ├─ Trend analysis
    ├─ Health metrics
    └─ Alert notifications
```

### Data Flow Details

#### 1. Data Collection
**Source:** Smartwatch/Fitness Tracker
**Frequency:** Continuous monitoring
**Metrics:**
- Heart rate (BPM)
- Steps (count)
- Sleep (hours)
- SpO2 (percentage)
- HRV (milliseconds)

#### 2. Data Aggregation
**Google Fit Path:**
- Wearable → Google Fit App → Google Fit API → Backend (cron)

**Health Connect Path:**
- Wearable → Fitness App → Health Connect → Android App → Backend (API)

#### 3. Data Processing
**Backend Processing:**
1. Receive data from source
2. Validate JWT token
3. Parse and validate data
4. Insert into `health_readings` table
5. Trigger ML prediction

#### 4. ML Prediction
**ML Service Processing:**
1. Receive health data
2. Extract features
3. Normalize values
4. Run XGBoost model
5. Classify risk level
6. Return prediction

#### 5. Result Storage
**Database Storage:**
- Prediction result in `predictions` table
- Risk level and score
- Contributing factors
- Timestamp

#### 6. Dashboard Update
**Frontend Display:**
- Auto-refresh every 5 seconds
- Display latest metrics
- Update trend charts
- Show risk level

---

## 📈 Dashboard Experience

### Dashboard Views

#### 1. Overview Panel
**What it shows:**
- Latest risk score (0-100)
- Risk level: Low (green) / Medium (yellow) / High (red)
- Last updated timestamp
- Quick health metrics summary

**Metrics displayed:**
- Heart Rate: Current BPM
- HRV: Variability score
- SpO2: Blood oxygen level
- Sleep: Hours last night
- Steps: Daily count

#### 2. Risk Gauge
**Visual representation:**
- Circular gauge (0-100 scale)
- Color-coded zones:
  - 0-33: Low risk (green)
  - 34-66: Medium risk (yellow)
  - 67-100: High risk (red)
- Animated needle
- Risk level label

#### 3. Health Metrics Cards
**Individual metric cards:**
- Heart Rate: BPM with trend indicator
- HRV: Milliseconds with status
- SpO2: Percentage with normal range
- Sleep: Hours with quality indicator
- Steps: Count with daily goal

#### 4. Trend Chart
**Interactive line chart:**
- Last 30 predictions
- X-axis: Date/time
- Y-axis: Risk score (0-100)
- Color-coded line by risk level
- Hover tooltips with details
- Zoom and pan controls

#### 5. Contributing Factors
**Risk breakdown:**
- List of factors affecting risk
- Each factor with:
  - Name (e.g., "High resting heart rate")
  - Impact level (High/Medium/Low)
  - Current value
  - Normal range

#### 6. Sync Status
**Connection information:**
- Data source: Google Fit or Health Connect
- Last sync time
- Sync status: Connected / Syncing / Error
- Manual sync button

#### 7. User Profile
**Account information:**
- Name and email
- Age and gender
- Account created date
- Logout button

---

## 🔐 Security Features

### Authentication & Authorization
- JWT token-based authentication
- Secure password hashing (bcrypt)
- Token expiration (7 days)
- Protected API endpoints

### Data Security
- Environment variables for secrets
- SQL injection protection (parameterized queries)
- CORS configuration
- HTTPS ready (production)

### OAuth Security
- Google OAuth2 flow
- Secure token storage
- Automatic token refresh
- Scope-limited access

---

## 🧪 Testing the System

### Test Checklist

#### Backend Testing
- [ ] Server starts without errors
- [ ] Database connection successful
- [ ] User registration works
- [ ] User login returns JWT token
- [ ] Google Fit OAuth flow completes
- [ ] Health Connect endpoint accepts data
- [ ] ML prediction endpoint responds

#### Frontend Testing
- [ ] Dashboard loads successfully
- [ ] Login page works
- [ ] Registration page works
- [ ] Google Fit connection button works
- [ ] Charts display correctly
- [ ] Metrics update in real-time

#### ML Service Testing
- [ ] Service starts on port 8001
- [ ] Model files loaded successfully
- [ ] Prediction endpoint returns results
- [ ] Risk classification is correct

#### Android App Testing (if using Health Connect)
- [ ] App installs successfully
- [ ] Health Connect permissions granted
- [ ] Manual sync works
- [ ] Auto-sync schedules correctly
- [ ] Data appears on dashboard

---

## 🐛 Troubleshooting

### Common Issues

#### Issue: Backend won't start
**Error:** `EADDRINUSE: address already in use :::4000`

**Solution:**
```bash
# Windows
netstat -ano | findstr :4000
taskkill /PID <PID> /F

# macOS/Linux
lsof -ti:4000 | xargs kill -9
```

#### Issue: Database connection failed
**Error:** `ER_ACCESS_DENIED_ERROR`

**Solution:**
- Check MySQL is running
- Verify credentials in `.env`
- Test connection: `mysql -u root -p`

#### Issue: ML model not found
**Error:** `FileNotFoundError: model/heart_risk_model.pkl`

**Solution:**
```bash
cd ml-service
python generate_and_train.py
```

#### Issue: Google Fit OAuth fails
**Error:** `redirect_uri_mismatch`

**Solution:**
- Check redirect URI in Google Console matches `.env`
- Must be exactly: `http://localhost:4000/api/fit/callback`

#### Issue: Android app sync fails
**Error:** `Network error` or `Connection refused`

**Solution:**
- Verify backend is running
- Check PC IP address in `ApiClient.kt`
- Ensure PC and phone on same WiFi
- Check Windows Firewall allows port 4000

#### Issue: JWT token expired
**Error:** `401 Unauthorized`

**Solution:**
- Login again to get new token
- For Android app: Copy new token from dashboard

---

## 📞 Support & Resources

### Documentation Files
- `README.md` - Project overview
- `EXECUTION_GUIDE.md` - Detailed setup
- `HEALTH_CONNECT_INTEGRATION.md` - Android app guide
- `PROJECT_STATUS.md` - Current status
- `NEXT_STEPS.md` - What to do next

### GitHub Repository
https://github.com/anbunathanr/ai-heart-risk-analysis

### Tech Stack Documentation
- React: https://react.dev
- Node.js: https://nodejs.org
- FastAPI: https://fastapi.tiangolo.com
- XGBoost: https://xgboost.readthedocs.io
- Health Connect: https://developer.android.com/health-connect

---

## 🎉 Success Criteria

You'll know everything is working when:

1. ✅ Backend runs on port 4000 without errors
2. ✅ ML service responds on port 8001
3. ✅ Frontend loads on port 5173
4. ✅ User can register and login
5. ✅ Google Fit or Health Connect syncs data
6. ✅ Dashboard shows health metrics
7. ✅ Risk predictions appear
8. ✅ Charts display trend data
9. ✅ Auto-sync works every 15 minutes

---

## 📄 License

MIT License - Free to use for personal and commercial projects

---

## 🙏 Acknowledgments

Built with ❤️ for preventive healthcare and early cardiac risk detection.

**Version:** 1.0.0  
**Last Updated:** May 2026  
**Maintained by:** HeartGuard Team

---

**Ready to start? Follow the installation guide above and get your HeartGuard platform running in minutes!** 🚀
