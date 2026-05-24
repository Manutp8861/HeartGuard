# HeartGuard Android App - Health Connect Integration

This Android companion app syncs health data from **Health Connect** to the HeartGuard backend for heart risk prediction.

## 📱 What This App Does

- Reads health metrics from Health Connect (heart rate, steps, sleep, SpO2, HRV)
- Sends data to HeartGuard backend API
- Auto-syncs every 15 minutes in the background
- Works alongside the web dashboard (same predictions, same ML model)

## 🔧 Prerequisites

### 1. Install Health Connect
- Download **Health Connect** from Google Play Store
- Open Health Connect and complete setup
- Connect your fitness tracker/smartwatch to Health Connect

### 2. Development Tools
- **Android Studio** (latest version recommended)
- **JDK 17** or higher
- Android device or emulator with **Android 9 (API 28)** or higher

### 3. Backend Running
- Ensure your HeartGuard backend is running on `http://localhost:4000`
- You must be logged in to the web dashboard to get your JWT token

## 🚀 Setup Instructions

### Step 1: Open Project in Android Studio

1. Open Android Studio
2. Click **File → Open**
3. Navigate to `heart-risk-saas/android-app/`
4. Click **OK**
5. Wait for Gradle sync to complete

### Step 2: Configure Backend URL

Edit `app/src/main/java/com/heartguard/healthconnect/ApiClient.kt`:

```kotlin
// For Android Emulator (testing on same PC):
private val baseUrl = "http://10.0.2.2:4000"

// For Physical Device (replace with your PC's IP):
private val baseUrl = "http://192.168.1.100:4000"
```

**To find your PC's IP address:**
- Windows: Open CMD → type `ipconfig` → look for "IPv4 Address"
- The device must be on the same WiFi network as your PC

### Step 3: Get Your JWT Token

1. Open web dashboard at `http://localhost:5173`
2. Login with your email/password
3. Open browser DevTools (F12)
4. Go to **Application → Local Storage → http://localhost:5173**
5. Copy the value of `token`

### Step 4: Add Token to App

Edit `app/src/main/java/com/heartguard/healthconnect/ApiClient.kt`:

```kotlin
suspend fun syncHealthData(healthData: HealthData): Response<SyncResponse> {
    // Replace YOUR_JWT_TOKEN_HERE with the token you copied
    val token = "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
    
    // ... rest of code
}
```

### Step 5: Build and Run

1. Connect your Android device via USB (enable USB debugging) OR start an emulator
2. Click the **Run** button (green play icon) in Android Studio
3. Select your device/emulator
4. Wait for app to install and launch

## 📖 How to Use the App

### First Time Setup

1. **Grant Permissions**
   - Tap "Grant Health Connect Permissions"
   - You'll be redirected to Health Connect
   - Allow access to: Heart Rate, Steps, Sleep, SpO2, HRV
   - Return to HeartGuard app

2. **Manual Sync**
   - Tap "Sync Now" to test the connection
   - You should see "✓ Synced successfully"
   - Check the web dashboard to see the new data

3. **Enable Auto-Sync**
   - Tap "Enable Auto-Sync"
   - App will sync every 15 minutes automatically
   - Works even when app is closed

### Viewing Results

- Open the web dashboard at `http://localhost:5173`
- Your latest health metrics will appear
- ML model will generate risk predictions
- Email alerts will be sent if risk is high

## 🔍 Troubleshooting

### "Sync failed: 401"
- Your JWT token expired (tokens last 7 days)
- Get a new token from the web dashboard (Step 3)
- Update `ApiClient.kt` with the new token

### "Sync failed: 500"
- Check that backend is running (`http://localhost:4000`)
- Check backend terminal for error messages
- Verify MySQL database is running

### "Cannot connect to backend"
- **Emulator**: Use `http://10.0.2.2:4000`
- **Physical Device**: Use your PC's IP (e.g., `http://192.168.1.100:4000`)
- Ensure device and PC are on same WiFi network
- Check Windows Firewall isn't blocking port 4000

### "Health Connect not installed"
- Install Health Connect from Google Play Store
- Restart the app after installation

### No data showing in app
- Open Health Connect app
- Verify your fitness tracker is connected
- Check that data is visible in Health Connect
- Try syncing again

## 📊 Data Flow

```
Smartwatch/Fitness Tracker
    ↓
Health Connect (Android)
    ↓
HeartGuard Android App
    ↓
Backend API (Node.js)
    ↓
ML Service (Python)
    ↓
Web Dashboard (React)
```

## 🔐 Security Notes

- JWT tokens are stored in code for simplicity (demo purposes)
- For production, use Android Keystore or EncryptedSharedPreferences
- Never commit tokens to Git
- Tokens expire after 7 days for security

## 🏗️ Project Structure

```
android-app/
├── app/
│   ├── src/main/
│   │   ├── java/com/heartguard/healthconnect/
│   │   │   ├── MainActivity.kt          # UI and main logic
│   │   │   ├── HealthConnectManager.kt  # Reads from Health Connect
│   │   │   ├── ApiClient.kt             # Backend API calls
│   │   │   └── HealthSyncWorker.kt      # Background sync job
│   │   ├── res/                         # Resources (strings, colors)
│   │   └── AndroidManifest.xml          # App permissions
│   └── build.gradle                     # App dependencies
├── build.gradle                         # Project config
├── settings.gradle                      # Module settings
└── README.md                            # This file
```

## 🔄 Sync Behavior

- **Manual Sync**: Tap "Sync Now" anytime
- **Auto Sync**: Every 15 minutes when enabled
- **Background Sync**: Works even when app is closed
- **Battery Optimization**: Android may delay syncs to save battery
- **Network Required**: Syncs only when connected to WiFi/mobile data

## 🆚 Health Connect vs Google Fit

| Feature | Health Connect | Google Fit (Web) |
|---------|---------------|------------------|
| Data Source | Android app required | Web OAuth only |
| Setup | Install app + grant permissions | OAuth in browser |
| Compatibility | Android 9+ | Any device with browser |
| Background Sync | Yes (WorkManager) | Yes (backend cron job) |
| Dashboard | Same web dashboard | Same web dashboard |
| Predictions | Same ML model | Same ML model |

Both methods work identically - only the data collection method differs!

## 📝 Next Steps

1. **Improve Token Management**: Store JWT securely using EncryptedSharedPreferences
2. **Add Login Screen**: Let users login directly in the app
3. **Show Predictions**: Display risk scores in the app (not just web)
4. **Notifications**: Alert users when new predictions are available
5. **Offline Support**: Queue syncs when offline, send when online

## 🐛 Known Issues

- Token must be manually copied from web dashboard
- No in-app login yet
- Requires manual permission grant in Health Connect app
- Background sync may be delayed by Android battery optimization

## 📞 Support

If you encounter issues:
1. Check backend logs in the terminal
2. Check Android Logcat in Android Studio
3. Verify Health Connect has data
4. Ensure backend is accessible from your device

---

**Built with ❤️ for HeartGuard SaaS Platform**
