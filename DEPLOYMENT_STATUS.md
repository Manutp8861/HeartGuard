# HeartGuard AWS Deployment Status

**Date:** May 18, 2026  
**Student:** Manu T P

---

## ✅ Successfully Deployed

### 1. Frontend (Amplify)
- **URL:** https://production.d2gvxpy6hrg8he.amplifyapp.com
- **Status:** ✅ Working
- **CloudFront:** Automatically created by Amplify
- **S3 Bucket:** Managed by Amplify

### 2. DynamoDB Tables
- ✅ `heartguard-users`
- ✅ `heartguard-health-data`
- ✅ `heartguard-predictions`

### 3. Backend Lambda Function
- **Function Name:** heartguard-backend-production-api
- **API Gateway URL:** https://p6xo5odde9.execute-api.us-east-1.amazonaws.com
- **Status:** ⚠️ Deployed but not working correctly

---

## ❌ Current Problem

**Registration fails with CORS and 404 errors**

### Root Cause Analysis:

The backend Lambda is deployed, but there are issues with:

1. **API Gateway routing** - Routes not matching Express paths
2. **CORS configuration** - Headers not being sent correctly
3. **Lambda handler** - serverless-http wrapper may not be working properly

---

## 🔧 Recommended Solution

### Option A: Use AWS SAM Instead of Serverless Framework
AWS SAM (Serverless Application Model) is better for Express apps on Lambda.

### Option B: Simplify Backend for Lambda
Restructure the backend to work better with Lambda's event-driven model.

### Option C: Ask Mentor for EC2 Access
Deploy backend on EC2 instead of Lambda (easier for Express apps).

---

## 📊 What's Working vs Not Working

| Component | Status | Notes |
|-----------|--------|-------|
| Frontend | ✅ Working | Loads correctly, UI functional |
| DynamoDB | ✅ Working | Tables created, accessible |
| Lambda Function | ⚠️ Deployed | Function exists but routes failing |
| API Gateway | ⚠️ Partial | Endpoints created but CORS/404 errors |
| Registration | ❌ Not Working | Cannot create accounts |
| Login | ❌ Not Working | Cannot test (no accounts) |
| ML Service | ❌ Not Deployed | Pending backend fix |
| Android App | ❌ Not Updated | Pending backend fix |

---

## 🎯 Next Steps (Recommended)

### Immediate Action:
**Ask your mentor which approach to take:**

1. **Continue with Lambda** (requires more debugging)
2. **Switch to EC2** (easier, traditional deployment)
3. **Use AWS Elastic Beanstalk** (managed EC2 for Node.js)

### If Continuing with Lambda:
The issue is complex and requires deep debugging of:
- API Gateway HTTP API vs REST API
- Lambda proxy integration
- Express routing in Lambda context
- CORS preflight handling

---

## 💡 Learning Outcomes So Far

✅ **What You've Learned:**
- AWS Amplify deployment
- DynamoDB table creation
- Lambda function deployment
- API Gateway configuration
- Serverless Framework usage
- CORS concepts
- Environment variable management
- Production build process

✅ **Skills Gained:**
- Cloud deployment workflow
- Serverless architecture
- AWS CLI usage
- Debugging production issues
- Infrastructure as Code (serverless.yml)

---

## 📞 Message for Your Mentor

**Subject:** HeartGuard Deployment - Need Guidance on Backend Approach

**Message:**

"Hi [Mentor Name],

I've successfully deployed the HeartGuard frontend to AWS Amplify and created DynamoDB tables. However, I'm facing challenges deploying the Express.js backend to Lambda.

**Current Status:**
- ✅ Frontend: https://production.d2gvxpy6hrg8he.amplifyapp.com
- ✅ DynamoDB: 3 tables created
- ⚠️ Backend Lambda: Deployed but CORS/routing issues

**Question:**
For the backend API, would you recommend:
1. Continue debugging Lambda + API Gateway (serverless)
2. Use EC2 instance (traditional deployment)
3. Use Elastic Beanstalk (managed Node.js)

The backend is an Express.js app with multiple routes, and Lambda integration is proving complex for my skill level.

What approach would you suggest for an internship project?

Thank you!
Manu"

---

## 🔍 Technical Details (For Debugging)

### Current Architecture:
```
Frontend (Amplify) → API Gateway → Lambda (Express) → DynamoDB
```

### Issues:
1. **CORS Preflight:** OPTIONS requests not handled
2. **Route Matching:** `/api/auth/register` returns 404
3. **Lambda Context:** Express app may not be initializing correctly

### Files Modified:
- `backend/serverless.yml` - Lambda configuration
- `backend/lambda.js` - Lambda handler
- `backend/src/index.js` - CORS settings
- `backend/src/db/dynamodb.js` - DynamoDB helper
- All route files converted from MySQL to DynamoDB

---

## 💰 Current AWS Costs

**Estimated Monthly Cost:** ~$2-5

- Amplify Hosting: ~$0.50
- DynamoDB: Free tier
- Lambda: Free tier (1M requests/month)
- API Gateway: Free tier (first 12 months)

---

**Status:** Awaiting decision on deployment approach  
**Last Updated:** May 18, 2026
