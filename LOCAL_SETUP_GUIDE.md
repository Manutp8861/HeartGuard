# Local Development Setup Guide

## Prerequisites
✅ Docker Desktop installed and running

## Step 1: Start MySQL Container

Open PowerShell in the project directory and run:

```powershell
cd C:\Users\pmanu\OneDrive\Desktop\wearables\heart-risk-saas
docker compose -f docker-compose-mysql-only.yml up -d
```

This will:
- Start MySQL 8.0 container
- Create database: `heartdb`
- MySQL credentials:
  - User: `heartuser`
  - Password: `heartpass`
  - Root password: `rootpassword`
- Expose MySQL on port 3306

## Step 2: Verify MySQL is Running

```powershell
docker ps
```

You should see `heartguard-mysql` container running.

## Step 3: Run Database Migration

```powershell
cd backend
node src/db/migrate.js
```

This creates all necessary tables in MySQL.

## Step 4: Start Backend Server

```powershell
cd backend
npm start
```

Backend will run on: `http://localhost:4000`

## Step 5: Start ML Service

Open a new PowerShell window:

```powershell
cd C:\Users\pmanu\OneDrive\Desktop\wearables\heart-risk-saas\ml-service
python main.py
```

ML service will run on: `http://localhost:8001`

## Step 6: Start Frontend

Open another PowerShell window:

```powershell
cd C:\Users\pmanu\OneDrive\Desktop\wearables\heart-risk-saas\frontend
npm run dev
```

Frontend will run on: `http://localhost:5173`

## Step 7: Test the Application

1. Open browser: `http://localhost:5173`
2. Click "Sign up"
3. Register with:
   - Email: pmanu6563@gmail.com
   - Password: test123456
   - Name: Manu
   - Age: 25
   - Sex: Male
4. Login and test features

## Troubleshooting

### MySQL Connection Error
If backend can't connect to MySQL, update `backend/.env`:
```
DB_HOST=localhost
DB_PORT=3306
DB_USER=heartuser
DB_PASSWORD=heartpass
DB_NAME=heartdb
```

### Port Already in Use
- MySQL (3306): Stop other MySQL instances
- Backend (4000): Change PORT in backend/.env
- ML Service (8001): Change port in ml-service/main.py
- Frontend (5173): Vite will auto-assign another port

### Docker Not Running
Start Docker Desktop from Windows Start menu.

## Stop Everything

```powershell
# Stop MySQL container
docker compose -f docker-compose-mysql-only.yml down

# Stop backend/ML/frontend: Press Ctrl+C in each PowerShell window
```

## Database Access

To access MySQL directly:

```powershell
docker exec -it heartguard-mysql mysql -u heartuser -pheartpass heartdb
```

## Success Criteria

✅ MySQL container running
✅ Backend starts without errors
✅ ML service starts without errors
✅ Frontend loads in browser
✅ Can register new user
✅ Can login
✅ Can view dashboard
