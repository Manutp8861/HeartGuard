# Data Sync Behavior - Updated

## Current Configuration

### ✅ Health Connect (Primary - Automatic)
- **Sync Type:** Automatic
- **Frequency:** Every 15 minutes
- **Trigger:** Background worker on phone
- **User Action:** None needed (fully automatic)
- **Status:** Always active after permissions granted

### ✅ Google Fit (Secondary - Manual Only)
- **Sync Type:** Manual
- **Frequency:** Only when button clicked
- **Trigger:** User clicks "Sync Google Fit Data" button in dashboard
- **User Action:** Required (manual click)
- **Status:** On-demand only

---

## How It Works

### Default Behavior (No User Action):
```
Health Connect → Phone App → Backend → Database → Predictions
(Every 15 minutes automatically)
```

### When User Clicks Google Fit Sync Button:
```
Dashboard → Backend → Google Fit API → Database → Predictions
(Only when clicked)
```

---

## Data Flow

### Automatic (Health Connect):
1. Phone app reads Health Connect data
2. Sends to backend every 15 minutes
3. Backend stores in database
4. Predictions run automatically
5. Dashboard shows updated data

### Manual (Google Fit):
1. User opens dashboard
2. User clicks "Sync Google Fit Data" button
3. Backend fetches from Google Fit API
4. Backend stores in database
5. Predictions run
6. Dashboard shows updated data

---

## Dashboard Behavior

### Without Clicking Google Fit Button:
- Shows data from Health Connect only
- Updates every 15 minutes automatically
- Predictions based on Health Connect data

### After Clicking Google Fit Button:
- Fetches latest data from Google Fit
- Merges with Health Connect data
- Shows most recent data from either source
- Predictions use latest available data

---

## Use Cases

### Normal Daily Use:
- Just use your phone normally
- Health Connect syncs automatically
- No dashboard interaction needed
- Predictions happen automatically

### Want Google Fit Data:
- Open dashboard
- Click "Sync Google Fit Data" button
- Get latest Google Fit data
- Useful if you want to compare or prefer Google Fit

---

## Backend Changes

### Removed:
- Automatic Google Fit sync cron job (every 15 minutes)
- `startSyncJob()` call on backend startup

### Kept:
- Manual Google Fit sync endpoint: `POST /api/fit/sync`
- Google Fit OAuth2 connection
- Google Fit data fetching capability

### Added:
- Console message explaining sync behavior on startup

---

## What This Means

✅ **Health Connect is now the primary data source**
✅ **Automatic predictions use Health Connect data**
✅ **Google Fit is available as backup/alternative**
✅ **User has full control over Google Fit sync**
✅ **No unnecessary API calls to Google**

---

## Restart Backend

To apply changes, restart the backend:

```bash
cd heart-risk-saas/backend
npm run dev
```

You should see:
```
Backend running on http://localhost:4000
Google Fit sync: Manual only (click button in dashboard)
Health Connect sync: Automatic (every 15 min from phone app)
```

---

## Summary

**Primary:** Health Connect (automatic, every 15 min)
**Secondary:** Google Fit (manual, on-demand)

**Predictions always use the most recent data available, with Health Connect being the default automatic source.**
