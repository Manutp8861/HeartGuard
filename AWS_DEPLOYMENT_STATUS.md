# AWS Deployment Status - HeartGuard Project

**Date:** May 8, 2026  
**Student:** Manu T P  
**AWS Account:** 976193236457  
**User:** manutp  

---

## ✅ What Has Been Completed

### 1. AWS CLI Configuration
- ✅ AWS CLI installed and configured
- ✅ Credentials set up (Access Key + Secret Key)
- ✅ Region: us-east-1
- ✅ Output format: json

### 2. Frontend Deployment
- ✅ Frontend built for production (`npm run build`)
- ✅ S3 bucket created: `heartguard-frontend-2026`
- ✅ All frontend files uploaded to S3
- ✅ Static website hosting enabled

**Files uploaded:**
- index.html
- assets/index-CtJWAE2_.css
- assets/index-DuUGdepT.js
- favicon.svg
- icons.svg

---

## ❌ Permission Issues Encountered

### 1. S3 Public Access Blocked
**Error:** `BlockPublicPolicy setting in S3 Block Public Access`  
**Attempted:** `s3:PutBucketPolicy`  
**Result:** Access Denied

### 2. CloudFront Access Denied
**Error:** `User is not authorized to perform: cloudfront:CreateDistribution`  
**Attempted:** Create CloudFront distribution  
**Result:** Access Denied

### 3. RDS/EC2 Access Denied
**Error:** `InternServerlessOnly policy` prevents EC2/RDS usage  
**Policy:** `arn:aws:iam::976193236457:policy/InternServerlessOnly`  
**Result:** Can only use serverless services

---

## ✅ Confirmed Access to These Services

- ✅ **S3** - Storage (can create buckets and upload files)
- ✅ **Lambda** - Serverless functions
- ✅ **API Gateway** - API management
- ✅ **DynamoDB** - Serverless database

---

## 🎯 What I Need to Complete Deployment

### Option 1: CloudFront Distribution (Recommended)
**Request:** Create CloudFront distribution for my frontend

**Configuration needed:**
- **Origin Domain:** `heartguard-frontend-2026.s3.us-east-1.amazonaws.com`
- **Default Root Object:** `index.html`
- **Error Document:** `index.html` (for React routing)
- **Viewer Protocol Policy:** Redirect HTTP to HTTPS

**OR give me permission:**
- `cloudfront:CreateDistribution`
- `cloudfront:UpdateDistribution`
- `cloudfront:GetDistribution`

---

### Option 2: AWS Amplify (Alternative)
**Request:** Allow me to use AWS Amplify for frontend deployment

**Why Amplify:**
- Handles CloudFront automatically
- Built-in CI/CD
- Easier for students
- No manual CloudFront setup needed

**Permissions needed:**
- `amplify:CreateApp`
- `amplify:CreateBranch`
- `amplify:StartDeployment`

---

### Option 3: Manual CloudFront Setup
**Request:** You create the CloudFront distribution for me

**I will provide:**
- S3 bucket name: `heartguard-frontend-2026`
- Region: us-east-1
- Required settings (listed in Option 1)

**You provide:**
- CloudFront distribution URL
- Distribution ID (for future updates)

---

## 📋 Next Steps After Frontend Access

Once frontend is publicly accessible, I will:

1. **Deploy Backend API** using Lambda + API Gateway
2. **Deploy ML Service** using Lambda
3. **Setup DynamoDB** tables (replacing MySQL)
4. **Update Frontend** with backend API URL
5. **Test end-to-end** functionality
6. **Update Android app** with production URLs

---

## 🏗️ Proposed Architecture (Serverless)

```
Users
  ↓
CloudFront (Frontend)
  ↓
API Gateway (Backend API)
  ↓
Lambda Functions (Node.js)
  ↓
DynamoDB (Database)
  ↓
Lambda Function (ML Service - Python)
```

**Benefits:**
- ✅ Serverless (no EC2/RDS needed)
- ✅ Auto-scaling
- ✅ Pay per use (cheaper)
- ✅ Complies with InternServerlessOnly policy

---

## 💰 Estimated Monthly Cost

- **S3 Storage:** ~$0.50 (5GB)
- **CloudFront:** ~$1.00 (1GB transfer)
- **Lambda:** ~$0.20 (1M requests)
- **API Gateway:** ~$3.50 (1M requests)
- **DynamoDB:** ~$1.25 (25GB storage)

**Total:** ~$6.45/month (well within free tier for first 12 months)

---

## 📞 Questions for Mentor

1. **Which option do you prefer for frontend deployment?**
   - Option 1: You give me CloudFront permissions
   - Option 2: I use AWS Amplify
   - Option 3: You create CloudFront distribution

2. **Should I proceed with Lambda backend deployment?**
   - I have access to Lambda and API Gateway
   - Can start backend deployment while waiting for frontend

3. **Any specific AWS services I should use?**
   - Are there preferred tools/services for interns?
   - Any existing infrastructure I should integrate with?

---

## 📂 Project Repository

**GitHub:** https://github.com/anbunathanr/ai-heart-risk-analysis

**Current Status:**
- ✅ All code complete and tested locally
- ✅ Frontend built and uploaded to S3
- ⏳ Waiting for public access setup
- ⏳ Backend deployment pending frontend URL

---

## 🎓 Learning Outcomes So Far

- ✅ AWS CLI configuration and usage
- ✅ S3 bucket creation and file upload
- ✅ Understanding AWS IAM policies and permissions
- ✅ Serverless architecture design
- ✅ Production build process
- ✅ AWS service limitations and workarounds

---

**Thank you for your guidance!**

**Student:** Manu T P  
**Contact:** pmanu6563@gmail.com  
**Date:** May 8, 2026
