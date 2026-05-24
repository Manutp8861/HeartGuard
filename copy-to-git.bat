@echo off
echo ========================================
echo Copying files to Git repository...
echo ========================================
echo.

set SOURCE=C:\Users\pmanu\OneDrive\Desktop\wearables\heart-risk-saas
set DEST=C:\Users\pmanu\OneDrive\Documents\GitHub\ai-heart-risk-analysis

echo Copying android-app folder...
xcopy "%SOURCE%\android-app" "%DEST%\android-app" /E /I /Y /EXCLUDE:%SOURCE%\copy-exclude.txt

echo.
echo Copying new documentation files...
copy "%SOURCE%\HEALTH_CONNECT_INTEGRATION.md" "%DEST%\" /Y
copy "%SOURCE%\AUTO_SYNC_UPDATE.md" "%DEST%\" /Y
copy "%SOURCE%\DATA_SYNC_BEHAVIOR.md" "%DEST%\" /Y
copy "%SOURCE%\HEALTH_CONNECT_AUTO_SYNC.md" "%DEST%\" /Y
copy "%SOURCE%\REMOVED_EMAIL_FEATURE.md" "%DEST%\" /Y
copy "%SOURCE%\GITHUB_COMMIT_CHECKLIST.md" "%DEST%\" /Y
copy "%SOURCE%\READY_TO_COMMIT.md" "%DEST%\" /Y
copy "%SOURCE%\GITHUB_COMPARISON.md" "%DEST%\" /Y
copy "%SOURCE%\COMMIT_NOW.md" "%DEST%\" /Y

echo.
echo Copying updated files...
copy "%SOURCE%\README.md" "%DEST%\" /Y
copy "%SOURCE%\PROJECT_STATUS.md" "%DEST%\" /Y
copy "%SOURCE%\NEXT_STEPS.md" "%DEST%\" /Y

echo.
echo Copying backend changes...
copy "%SOURCE%\backend\src\routes\health.js" "%DEST%\backend\src\routes\" /Y

echo.
echo ========================================
echo ✅ All files copied successfully!
echo ========================================
echo.
echo Next steps:
echo 1. Open GitHub Desktop
echo 2. Select repository: ai-heart-risk-analysis
echo 3. Review changes
echo 4. Commit with message: "feat: Add Health Connect integration via Android app"
echo 5. Push to origin
echo.
pause
