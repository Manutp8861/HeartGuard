# Health Connect - Automatic Sync (Like Google Fit)

## What Changed

Health Connect now syncs **automatically** just like Google Fit does! No need to click "Enable Auto-Sync" button anymore.

---

## How It Works Now

### 1. **Grant Permissions (One-Time)**
- Open HeartGuard app on your phone
- Click "Grant Health Connect Permissions"
- Select all health data types
- Click "Allow"

### 2. **Auto-Sync Starts Immediately**
- As soon as permissions are granted, auto-sync is **automatically enabled**
- Data syncs every 15 minutes in background
- No button clicking needed!

### 3. **Works in Background**
- App doesn't need to be open
- Syncs automatically every 15 minutes
- Just like Google Fit!

---

## Comparison: Before vs After

### Before (Old Behavior):
```
1. Grant permissions
2. Click "Enable Auto-Sync" button ❌ (Extra step!)
3. Auto-sync starts
```

### After (New Behavior):
```
1. Grant permissions
2. Auto-sync starts automatically ✅ (Just like Google Fit!)
```

---

## What You'll See in the App

### Before Permissions:
```
⚠️ Permissions Required
Grant permissions to enable automatic sync

[Grant Health Connect Permissions]
```

### After Permissions:
```
✓ Auto-Sync Active
✓ Auto-sync enabled (every 15 min)

Last Sync Data:
Steps: 8,234
Heart Rate: 72 bpm
Sleep: 7.5 hrs
SpO2: 98%

[Sync Now (Manual)]

Data syncs automatically every 15 minutes in background
```

---

## How It Works Technically

### On App Start:
```kotlin
override fun onCreate(savedInstanceState: Bundle?) {
    // Check if permissions already granted
    if (healthConnectManager.checkPermissions()) {
        schedulePeriodicSync() // Auto-start sync!
    }
}
```

### After Granting Permissions:
```kotlin
private val requestPermissions = registerForActivityResult(...) { result ->
    // Permissions just granted
    if (healthConnectManager.checkPermissions()) {
        schedulePeriodicSync() // Auto-start sync!
    }
}
```

### Background Worker:
```kotlin
PeriodicWorkRequestBuilder<HealthSyncWorker>(15, TimeUnit.MINUTES)
    .setConstraints(constraints)
    .build()
```

---

## Setup Steps (Updated)

### 1. Install App (If Not Already)
```bash
cd heart-risk-saas/android-app
gradlew.bat installDebug
```

### 2. Open App on Phone
- Find "HeartGuard" app
- Open it

### 3. Grant Permissions
- Click "Grant Health Connect Permissions"
- Allow all health data access
- **Done!** Auto-sync starts immediately

### 4. Verify It's Working
- Wait 1-2 minutes
- Open dashboard: http://localhost:5173
- You should see health data appearing

---

## Verification

### Check Backend Logs:
```
POST /api/health/sync-healthconnect 200
Synced health data for user: [your_user_id]
```

### Check Phone App:
```
✓ Auto-Sync Active
✓ Auto-sync enabled (every 15 min)
```

### Check Dashboard:
- Open: http://localhost:5173
- Health metrics should update automatically

---

## Comparison with Google Fit

| Feature | Google Fit | Health Connect (New) |
|---------|-----------|---------------------|
| **Setup** | OAuth2 login via web | Grant permissions in app |
| **Auto-Sync** | Automatic after login | Automatic after permissions ✅ |
| **Sync Frequency** | Every 15 minutes | Every 15 minutes |
| **Background Sync** | Yes | Yes |
| **Requires App** | No (cloud-based) | Yes (phone-based) |
| **Manual Button** | No | No (removed!) ✅ |

**Both now work identically - fully automatic!**

---

## Rebuilding the App

If you already have the app installed, rebuild it to get the new automatic behavior:

```bash
cd heart-risk-saas/android-app

# Clean previous build
gradlew.bat clean

# Build and install
gradlew.bat installDebug
```

Then:
1. Open the app
2. Permissions should already be granted (from before)
3. Auto-sync will start immediately!

---

## Troubleshooting

### "Auto-sync not starting"
- Make sure permissions are granted
- Close and reopen the app
- Check backend is running on PC

### "No data in dashboard"
- Wait 15 minutes for first sync
- Or click "Sync Now (Manual)" in app
- Check backend logs for sync requests

### "Sync failed" error
- Make sure PC and phone on same WiFi
- Verify backend running: http://10.87.91.12:4000/health
- Check Windows Firewall allows Node.js

---

## Summary

✅ **Health Connect now works exactly like Google Fit**
✅ **No manual "Enable Auto-Sync" button needed**
✅ **Automatic sync starts as soon as permissions granted**
✅ **Syncs every 15 minutes in background**
✅ **App doesn't need to be open**

**Just grant permissions once, and it works automatically forever!**
