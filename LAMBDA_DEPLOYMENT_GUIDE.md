# HeartGuard Backend - AWS Lambda Deployment Guide

## ✅ What's Been Completed

### 1. DynamoDB Tables Created
- ✅ heartguard-users
- ✅ heartguard-health-data
- ✅ heartguard-predictions

### 2. Code Converted to DynamoDB
- ✅ Created `src/db/dynamodb.js` - DynamoDB helper functions
- ✅ Updated `src/routes/auth.js` - User authentication with DynamoDB
- ✅ Updated `src/routes/predictions.js` - Predictions with DynamoDB
- ✅ Updated `src/routes/health.js` - Health data with DynamoDB
- ✅ Updated `src/services/prediction.js` - ML predictions with DynamoDB

### 3. Lambda Configuration Created
- ✅ Created `serverless.yml` - Serverless Framework config
- ✅ Created `lambda.js` - Lambda handler wrapper
- ✅ Created `.env.lambda` - Environment variables

### 4. Dependencies Installed
- ✅ @aws-sdk/client-dynamodb
- ✅ @aws-sdk/lib-dynamodb
- ✅ serverless-http
- ✅ serverless (global)

---

## 🚀 Deploy Backend to Lambda

### Step 1: Set Environment Variables

Open PowerShell in backend folder:
```powershell
cd C:\Users\pmanu\OneDrive\Desktop\wearables\heart-risk-saas\backend
```

Set environment variables for deployment:
```powershell
$env:JWT_SECRET="heartguard-production-secret-key-2024-very-long-and-secure-random-string"
$env:ML_SERVICE_URL="https://your-ml-lambda-url-here"
```

---

### Step 2: Deploy to Lambda

```powershell
serverless deploy --region us-east-1 --stage production
```

**This will:**
- Package your backend code
- Create Lambda function
- Create API Gateway
- Set up IAM roles
- Deploy everything to AWS

**Expected output:**
```
Service deployed to stack heartguard-backend-production

endpoint: ANY - https://xxxxxxxxxx.execute-api.us-east-1.amazonaws.com/{proxy+}
functions:
  api: heartguard-backend-production-api
```

---

### Step 3: Save Your API URL

Copy the API Gateway URL from the output. It will look like:
```
https://xxxxxxxxxx.execute-api.us-east-1.amazonaws.com
```

This is your **Backend API URL**!

---

## 📝 Update Frontend with Backend URL

### Step 1: Update Frontend Environment Variable

Edit `frontend/.env.production`:
```
VITE_API_URL=https://xxxxxxxxxx.execute-api.us-east-1.amazonaws.com
```

Replace `xxxxxxxxxx` with your actual API Gateway ID.

---

### Step 2: Rebuild and Redeploy Frontend

```powershell
cd C:\Users\pmanu\OneDrive\Desktop\wearables\heart-risk-saas\frontend
npm run build
amplify publish
```

---

## 🧪 Test Your Deployed Backend

### Test 1: Health Check
```powershell
curl https://xxxxxxxxxx.execute-api.us-east-1.amazonaws.com/health
```

**Expected response:**
```json
{"status":"ok","timestamp":"2026-05-18T..."}
```

---

### Test 2: Register a User

```powershell
curl -X POST https://xxxxxxxxxx.execute-api.us-east-1.amazonaws.com/api/auth/register `
  -H "Content-Type: application/json" `
  -d '{\"email\":\"test@example.com\",\"password\":\"test123\",\"name\":\"Test User\",\"age\":30,\"sex\":1}'
```

**Expected response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "...",
    "email": "test@example.com",
    "name": "Test User",
    "age": 30,
    "sex": 1
  }
}
```

---

## 🎯 Next Steps

1. ✅ Backend deployed to Lambda
2. ⏳ Deploy ML Service to Lambda (next phase)
3. ⏳ Update Android app with backend URL
4. ⏳ Test end-to-end functionality

---

## 🐛 Troubleshooting

### Error: "Module not found"
```powershell
npm install
serverless deploy
```

### Error: "Access Denied"
Check your AWS credentials:
```powershell
aws sts get-caller-identity
```

### Error: "Timeout"
Increase timeout in `serverless.yml`:
```yaml
provider:
  timeout: 60
```

---

## 📊 Monitor Your Lambda

### View Logs
```powershell
serverless logs -f api --tail
```

### View Metrics
```powershell
aws cloudwatch get-metric-statistics --namespace AWS/Lambda --metric-name Invocations --dimensions Name=FunctionName,Value=heartguard-backend-production-api --start-time 2026-05-18T00:00:00Z --end-time 2026-05-18T23:59:59Z --period 3600 --statistics Sum
```

---

## 💰 Cost Estimate

**Lambda:**
- First 1M requests/month: FREE
- After: $0.20 per 1M requests

**API Gateway:**
- First 1M requests/month: FREE (first 12 months)
- After: $3.50 per 1M requests

**DynamoDB:**
- First 25GB storage: FREE
- First 25 read/write units: FREE

**Total for small usage: ~$0-5/month** ✅

---

## 🎓 What You Learned

- ✅ Converting MySQL to DynamoDB
- ✅ Deploying Node.js to AWS Lambda
- ✅ Creating API Gateway endpoints
- ✅ Serverless architecture
- ✅ AWS IAM roles and permissions
- ✅ Environment variable management
- ✅ Production deployment workflow

---

**Ready to deploy? Run the commands in Step 1 and Step 2!** 🚀
