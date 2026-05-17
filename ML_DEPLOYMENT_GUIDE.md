# DEPLOYMENT & SETUP GUIDE - Python ML Microservice

Complete step-by-step guide to deploy and run the PlaceSmart ML system.

## 🏗️ ARCHITECTURE OVERVIEW

```
┌─────────────────────────────────────────────────────────────┐
│  FRONTEND (React - Port 5173)                               │
│  AdvancedResumeAnalyzer Component                           │
│  EnhancedStudentDashboard Page                              │
└───────────────────────────────────────────────────────────┘
                           ↓
                    axios API calls
                           ↓
┌──────────────────────────────────────────────────────────────┐
│  BACKEND (Node.js/Express - Port 5000)                      │
│  /api/ml-analysis/analyze-resume                            │
│  /api/ml-analysis/get-companies                             │
│  /api/ml-analysis/extract-pdf                               │
└──────────────────────────────────────────────────────────────┘
                           ↓
                    axios HTTP calls
                           ↓
┌──────────────────────────────────────────────────────────────┐
│  PYTHON ML SERVICE (FastAPI - Port 8000)                    │
│  POST /analyze-resume → Returns skills + score              │
│  POST /predict-placement → Returns placement probability     │
└──────────────────────────────────────────────────────────────┘
```

## 📁 DIRECTORY STRUCTURE

```
PlaceSmart-main/
├── Backend/
│   ├── src/
│   │   ├── controllers/
│   │   │   └── mlAnalysis.controller.js      ← NEW: ML logic
│   │   ├── routes/
│   │   │   └── mlAnalysis.js                 ← NEW: API routes
│   │   └── utils/
│   │       └── mlService.js                  ← NEW: Python service client
│   ├── app.js                                 ← UPDATED: Added ML routes
│   ├── package.json
│   └── .env
├── Frontend/
│   ├── src/
│   │   ├── components/
│   │   │   └── AdvancedResumeAnalyzer.jsx    ← NEW: Resume analyzer UI
│   │   └── pages/
│   │       └── EnhancedStudentDashboard.jsx  ← NEW: Dashboard page
│   ├── package.json
│   └── .env
└── ml-service/                                ← NEW: Python FastAPI service
    ├── main.py                               ← ML service application
    ├── requirements.txt                      ← Python dependencies
    ├── .env.example                          ← Environment template
    └── README.md                             ← Service documentation
```

## 🚀 QUICK START GUIDE

### STEP 1: Set Up Python ML Service

**1.1 Create Virtual Environment**

```bash
# Navigate to ml-service directory
cd ml-service

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate
```

**1.2 Install Dependencies**

```bash
pip install -r requirements.txt
```

**Expected output:**
```
Successfully installed FastAPI-0.104.1 uvicorn-0.24.0 pydantic-2.5.0 
scikit-learn-1.3.2 pandas-2.1.1 python-multipart-0.0.6 ...
```

**1.3 Configure Environment**

```bash
# Copy example env file
cp .env.example .env

# Edit .env (optional - defaults work)
# UVICORN_HOST=127.0.0.1
# UVICORN_PORT=8000
# ENVIRONMENT=development
```

**1.4 Start Python Service**

```bash
python main.py
```

**Expected output:**
```
INFO:     Uvicorn running on http://127.0.0.1:8000 (Press CTRL+C to quit)
INFO:     Application startup complete
```

**1.5 Verify Python Service is Running**

```bash
# Open browser or curl
curl http://localhost:8000

# Expected response:
{"message": "PlaceSmart ML Service is running"}
```

---

### STEP 2: Configure Node Backend

**2.1 Check Backend Dependencies**

```bash
cd Backend
npm install
```

**Verify these packages are installed:**
```bash
npm list multer pdf-parse axios
```

If missing, install:
```bash
npm install multer pdf-parse axios
```

**2.2 Update Backend .env**

```bash
# In Backend/.env, add or verify:
MONGODB_URI=your_mongodb_connection
JWT_SECRET=your_jwt_secret
PORT=5000
NODE_ENV=development

# NEW: Python ML Service
ML_SERVICE_URL=http://localhost:8000
```

**2.3 Start Backend Server**

```bash
npm start
# or
node app.js
```

**Expected output:**
```
Connected to MongoDB
Server running on port 5000
```

---

### STEP 3: Configure Frontend

**3.1 Update Frontend .env**

```bash
cd Frontend

# Create .env file with:
VITE_API_URL=http://localhost:5000/api
```

**3.2 Start Frontend Development Server**

```bash
npm run dev
```

**Expected output:**
```
  VITE v4.5.0  ready in 245 ms

  ➜  Local:   http://localhost:5173/
  ➜  press h to show help
```

---

## ✅ VERIFICATION CHECKLIST

### Verify Each Service Independently

**1. Python ML Service (Port 8000)**
```bash
# Test health endpoint
curl http://localhost:8000

# Test skill extraction
curl -X POST http://localhost:8000/analyze-resume \
  -H "Content-Type: application/json" \
  -d '{"resume_text": "Python Django React MongoDB Docker AWS"}'

# Expected: {"skills": [...], "overall_score": 75.5}
```

**2. Node Backend (Port 5000)**
```bash
# Test backend health
curl http://localhost:5000/health

# Verify ML routes registered
curl http://localhost:5000/api/ml-analysis/health

# Expected: 200 OK
```

**3. Frontend (Port 5173)**
```
Open http://localhost:5173 in browser
Should load without errors
```

---

## 🔧 IMPORTANT CONFIGURATION FILES

### Backend/app.js - ML Routes Registration

**Look for these lines (already added):**

```javascript
// Import ML routes
import mlAnalysisRoutes from "./src/routes/mlAnalysis.js";

// Register ML routes (after other routes)
app.use("/api/ml-analysis", mlAnalysisRoutes);
```

**If missing, add them:**
```javascript
// After other route imports
app.use("/api/ml-analysis", mlAnalysisRoutes);
```

### Backend/.env - ML Service URL

**Required variable:**
```
ML_SERVICE_URL=http://localhost:8000
```

### Frontend/src/config/api.js - API Configuration

**Verify axios base URL:**
```javascript
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  withCredentials: true,
});
```

---

## 📊 ML SERVICE FEATURES

### Skill Taxonomy (100+ skills)

**Categories:**
- Backend: Node.js, Python, Java, PHP, C#, Go, Rust, etc.
- Frontend: React, Vue, Angular, TypeScript, HTML5, CSS3, etc.
- Database: MySQL, PostgreSQL, MongoDB, Redis, etc.
- DevOps: Docker, Kubernetes, Jenkins, GitHub Actions, etc.
- Testing: Jest, Mocha, Pytest, Selenium, etc.
- Cloud: AWS, Azure, GCP, Heroku, etc.
- Languages: JavaScript, Python, Java, C++, etc.

### Company Database (30+ companies in 4 tiers)

**Tier Structure:**
- **PREMIUM** (Score 80+): 7 companies
  - Google, Microsoft, Amazon, Apple, Meta, Goldman Sachs, JPMorgan Chase
  
- **TIER-1** (Score 60-79): 8 companies
  - Atlassian, Stripe, Airbnb, Netflix, Uber, PayPal, Shopify, Figma

- **TIER-2** (Score 40-59): 8 companies
  - Flipkart, Swiggy, Ola, Zomato, BookMyShow, Dailyhunt, OYO, Unacademy

- **STARTUP** (Score 0-39): 6+ startups
  - Emerging tech startups with flexible requirements

### Recommendation Algorithm

**How it works:**
1. Extract skills from resume text
2. Calculate skill scores (0-100)
3. Calculate overall score (average of all skills)
4. Match against company tier requirements
5. Return ranked companies by match percentage

---

## 🔌 API ENDPOINTS

### Frontend → Backend → Python

**1. Analyze Resume**
```
POST /api/ml-analysis/analyze-resume
Body: { resume_text: string }
Response: { 
  skills: [{name, category, score}, ...],
  overall_score: number,
  summary: string
}
```

**2. Get Company Recommendations**
```
POST /api/ml-analysis/get-companies
Body: { extracted_skills: array, overall_score: number }
Response: { 
  premium: [companies],
  tier1: [companies],
  tier2: [companies],
  startup: [companies]
}
```

**3. Extract PDF Text**
```
POST /api/ml-analysis/extract-pdf (multipart/form-data)
Body: { pdf_file: File }
Response: { text: string, character_count: number }
```

---

## 🐛 TROUBLESHOOTING

### Python Service Won't Start

**Error:** `ModuleNotFoundError: No module named 'fastapi'`

**Solution:**
```bash
# Reactivate venv
venv\Scripts\activate  # Windows
source venv/bin/activate  # macOS/Linux

# Reinstall
pip install -r requirements.txt
```

---

### Backend Can't Connect to Python Service

**Error:** `Connection refused: 127.0.0.1:8000`

**Check:**
1. Is Python service running? `http://localhost:8000`
2. Is `ML_SERVICE_URL` correct in `.env`?
3. Is the port 8000 available?

**Solution:**
```bash
# Change Python port if 8000 is taken
# Edit .env in ml-service:
UVICORN_PORT=8001

# Then update Backend .env:
ML_SERVICE_URL=http://localhost:8001
```

---

### Frontend Can't Call Backend

**Error:** `CORS error` or `404 from /api/ml-analysis`

**Check:**
1. Backend running on port 5000?
2. Routes registered in app.js?
3. VITE_API_URL correct in .env?

**Solution:**
```bash
# Verify routes
curl http://localhost:5000/api/ml-analysis/health

# If 404, check app.js imports
```

---

### File Upload Not Working

**Error:** `multer error` or `Cannot find module 'multer'`

**Solution:**
```bash
cd Backend
npm install multer pdf-parse
```

---

## 🚀 DEPLOYMENT CHECKLIST

### Development Verification
- [ ] Python service running on port 8000
- [ ] Node backend running on port 5000  
- [ ] React frontend running on port 5173
- [ ] Can access http://localhost:5173
- [ ] Resume upload button appears
- [ ] Can upload/paste resume text
- [ ] Skills display with scores
- [ ] Companies display by tier
- [ ] No console errors in browser DevTools

### Pre-Production Steps
- [ ] Update .env with production MongoDB URI
- [ ] Change JWT_SECRET to strong random value
- [ ] Set NODE_ENV to 'production'
- [ ] Update VITE_API_URL to production backend URL
- [ ] Update ML_SERVICE_URL to production Python service
- [ ] Enable HTTPS for security
- [ ] Set up error logging/monitoring
- [ ] Configure CORS for production domains

### Production Deployment
- [ ] Use process manager (PM2) for Node backend
- [ ] Use Gunicorn/uWSGI for Python FastAPI
- [ ] Set up reverse proxy (Nginx) for routing
- [ ] Enable database backups
- [ ] Set up monitoring and alerts
- [ ] Document deployment architecture
- [ ] Create runbook for troubleshooting

---

## 📈 PERFORMANCE MONITORING

### Monitor Python Service

**Check memory/CPU:**
```bash
# While service is running in another terminal
python -m psutil  # or use OS tools
```

**Check response times:**
```bash
# Test with timing
curl -w "@curl_format.txt" -o /dev/null -s http://localhost:8000
```

**Enable logging:**
```python
# In main.py, logging is already configured
# Check console for request logs
```

---

## 🔐 SECURITY NOTES

### Important Security Configurations

1. **Environment Variables**: Never commit `.env` files
2. **JWT Tokens**: Used for API authentication
3. **CORS**: Restricted to frontend domain only
4. **Input Validation**: Resume text validated before processing
5. **File Upload**: Restricted to PDF and TXT files only

### Production Security

```javascript
// In Backend .env
JWT_SECRET=very_long_random_string_min_32_chars
NODE_ENV=production
ALLOW_ORIGINS=https://yourdomain.com
```

```python
# In ml-service main.py
# CORS is configured for localhost/development
# Update for production:
origins = ["https://yourdomain.com"]
```

---

## 📞 SUPPORT & DEBUGGING

### Enable Verbose Logging

**Python service:**
```bash
# Run with logging
python main.py --log-level debug
```

**Node backend:**
```bash
# In Backend/.env add:
DEBUG=*
LOG_LEVEL=debug
```

**React frontend:**
```javascript
// In browser console
localStorage.setItem('debug', '*');
location.reload();
```

---

## 🎯 INTEGRATION WITH EXISTING SYSTEM

### Add to Student Dashboard

**In** [Frontend/src/pages/EnhancedStudentDashboard.jsx](Frontend/src/pages/EnhancedStudentDashboard.jsx):

```javascript
import AdvancedResumeAnalyzer from '../components/AdvancedResumeAnalyzer';

// Inside component JSX:
<AdvancedResumeAnalyzer onAnalysisComplete={handleAnalysisComplete} />
```

### Add to Student Menu

**In navigation/sidebar**, add link:
```javascript
{
  path: '/dashboard/resume-analysis',
  label: 'Resume Analysis',
  icon: '📊',
  component: EnhancedStudentDashboard
}
```

### Connect to Profile Updates

**Resume results automatically update student profile:**
```javascript
// Student record updated with:
{
  extractedSkills: [{name, score, category}, ...],
  resumeSkillScore: 72.5,
  lastAnalysisDate: Date
}
```

---

## 📚 ADDITIONAL RESOURCES

- **FastAPI Documentation**: https://fastapi.tiangolo.com
- **Express.js Documentation**: https://expressjs.com
- **React Documentation**: https://react.dev
- **MongoDB Documentation**: https://docs.mongodb.com

---

## ✅ SUCCESS CRITERIA

✓ All three services running without errors  
✓ Resume analyzer component loads on dashboard  
✓ Can upload/paste resume successfully  
✓ Skills extracted and displayed with scores  
✓ Companies recommended by tier  
✓ Overall score calculated and shown  
✓ Results saved to student profile  
✓ No console errors in browser  

**Once all above are satisfied, the system is ready for use!**

---

**Last Updated**: 2024  
**Version**: 1.0 - Production Ready
