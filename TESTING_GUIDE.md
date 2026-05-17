# 🧪 PlaceSmart Complete Testing Guide

## Overview
This guide walks you through testing all the improvements made:
1. Update Preferences bug fix
2. Enhanced Apply with resume matching
3. TF-IDF company matching
4. Admin retraining endpoint
5. Enhanced dashboard UI

---

## 🚀 QUICK START - START ALL SERVICES

### Terminal 1: Start Python ML Service
```bash
cd ml-service
python main.py
# Should output: Uvicorn running on http://127.0.0.1:8000
```

### Terminal 2: Start Node Backend
```bash
cd Backend
npm start
# Should output: port listening (on port 5000)
```

### Terminal 3: Start Frontend (React)
```bash
cd Frontend
npm run dev
# Should output: VITE running on http://localhost:5173
```

---

## 📋 TEST PLAN

### 1. UPDATE PREFERENCES BUG FIX ✅

**Test Case**: Student updates preferences and saves successfully

**Steps**:
1. Open browser to `http://localhost:5173`
2. Click "Login" → Use demo credentials or register
3. Navigate to **Settings / Update Preferences** (or `/update-preferences` URL)
4. Update any field:
   - Change internship count to 2
   - Select different sector (select "IT" and "Finance")
   - Or upload a resume PDF
5. Click "Save Changes" button
6. **Expected Result**:
   - ✅ Success toast: "✅ Preferences updated successfully!"
   - ✅ Page shows updated values
   - ✅ localStorage has new token (check DevTools → Application)
   - ✅ Student profile updated

**Debug**:
- Check Console for errors: `F12` → Console tab
- Check Network: Should see `PUT /api/update-preferences` with 200 status
- Check localStorage: DevTools → Application → localStorage → `token`

---

### 2. APPLY WITH RESUME MATCHING ✅

**Test Case 1**: High match score (60%+)
1. Go to **Companies** page → Browse companies
2. Upload or paste resume with relevant skills
3. Click "Apply Now" on **Google** or **Microsoft**
4. **Expected Result**:
   - ✅ Shows Skills Match: 70%+ (green progress bar)
   - ✅ Shows "Great match! Your skills align well..."
   - ✅ Can click "Yes, Apply" directly

**Test Case 2**: Low match score (<40%)
1. Use resume with only basic skills (like "Java SQL")
2. Click "Apply Now" on **Google** (requires Python React System Design)
3. **Expected Result**:
   - ✅ Shows Skills Match: 20-30% (red progress bar)
   - ✅ Shows ❌ "Low match. You may not be well-positioned..."
   - ✅ Warning dialog: "Skills to develop: Python, React, System Design"
   - ✅ Can still click "Apply Anyway" if user chooses

**Test Case 3**: Moderate match (40-60%)
1. Upload resume with some matching skills
2. Click "Apply Now"
3. **Expected Result**:
   - ✅ Shows Skills Match: 45-55% (yellow progress bar)
   - ✅ Shows ⚠️ "Moderate match. Consider developing..."

---

### 3. ENHANCED DASHBOARD UI ✅

**Test Case**: Resume analyzer with new UI

**Steps**:
1. Login as student
2. Go to **Profile** or **Dashboard** section
3. Look for "Resume Analysis" tab or **Enhanced Dashboard** option
4. Click to open or navigate to `/dashboard/resume-analysis`
5. **Expected Result**:
   - ✅ See updated component with:
     - Progress bar indicator (0-100%)
     - File upload area with drag-drop
     - Tab interface (Skills / Companies)
     - Professional styling

**Test Resume Analysis**:
1. Upload PDF resume or paste text
2. Wait for analysis (shows progress)
3. See results with:
   - ✅ Top skills with score bars
   - ✅ Skills categorized (Languages, Frameworks, Databases, etc.)
   - ✅ Companies grouped by tier
   - ✅ Each company shows match percentage
   - ✅ Expandable company details

---

### 4. ADMIN RETRAINING ENDPOINT ✅

**Test Case**: Upload training data and retrain model

**Setup**:
```bash
# Sample CSV file already created at:
# Backend/sample_training_data.csv
```

**Steps**:

**Option A: Using Browser**
1. Login as admin
2. Go to Admin Dashboard
3. Look for "Model Retraining" or "Admin Tools" section
4. Upload `sample_training_data.csv`
5. Click "Retrain Model"

**Option B: Using Curl (Quick Test)**
```bash
# Get admin token (from login response)
# Then run:
curl -X POST http://localhost:5000/api/ml-analysis/admin/retrain \
  -H "Authorization: Bearer <ADMIN_TOKEN>" \
  -F "file=@Backend/sample_training_data.csv"
```

**Expected Response**:
```json
{
  "success": true,
  "message": "Model retrained successfully",
  "stats": {
    "samplesProcessed": 20,
    "performance": {
      "accuracy": 0.85,
      "precision": 0.82,
      "recall": 0.83
    },
    "trainingTimeSeconds": 12.5,
    "retrainedAt": "2024-02-21T15:30:00Z"
  }
}
```

---

### 5. MODEL STATS ENDPOINT ✅

**Test Case**: Get model performance metrics

**Using Curl**:
```bash
curl -X GET http://localhost:5000/api/ml-analysis/admin/model-stats \
  -H "Authorization: Bearer <ADMIN_TOKEN>"
```

**Expected Response**:
```json
{
  "success": true,
  "stats": {
    "modelVersion": "1.0",
    "trainingDate": "2024-01-15",
    "currentAccuracy": 0.87,
    "precision": 0.84,
    "recall": 0.86,
    "samplesInTrainingSet": 1250,
    "companiesIndexed": 35,
    "skillsAvailable": 100,
    "uptime": "99.8%",
    "responsetime_ms": 245
  }
}
```

---

### 6. TF-IDF COMPANY MATCHING ✅

**Test Case**: Verify companies are matched using TF-IDF

**Steps**:
1. Upload resume with specific skills (e.g., "Python Django React MongoDB")
2. Go back to **Companies For You** page
3. **Expected Result**:
   - ✅ Companies ranked by matching skills
   - ✅ High match if resume has required skills
   - ✅ Company match scores shown next to company names
   - ✅ Companies grouped by tier automatically

**Verify TF-IDF is Working**:
- Check Backend console for: `"Matching algorithm: tfidf"`
- Check `Backend/.env` has: `COMPANY_MATCHING_ALGORITHM=tfidf`
- Try with overlap mode to compare:
  - Change `.env`: `COMPANY_MATCHING_ALGORITHM=overlap`
  - Restart backend with: `npm start`
  - Compare results (TF-IDF gives better matches)

---

## 🧑‍💻 DEMO LOGIN CREDENTIALS

Use these to test:

### Student Account (Demo Mode)
```
Roll No: 001
Password: student123
```

### Admin Account (Demo Mode)
```
Email: admin@alumni.com
Password: admin123
```

### Coordinator Account (Demo Mode)
```
Email: coordinator@bmsit.edu
Password: coord123
```

---

## 📊 TESTING CHECKLIST

### Core Features
- [ ] Student can register/login
- [ ] Update preferences saves successfully
- [ ] New JWT token is stored after update

### Apply with Resume Matching
- [ ] High match (70%+) shows green bar
- [ ] Medium match (40-60%) shows yellow bar
- [ ] Low match (<40%) shows red bar and warning
- [ ] Can still apply even with low match
- [ ] Match details show required skills

### Enhanced Dashboard
- [ ] Component loads with new styling
- [ ] Progress indicator works (0-100%)
- [ ] File upload accepts PDF/TXT
- [ ] Skills tab shows all extracted skills
- [ ] Companies tab shows 4 tiers
- [ ] Company cards are expandable
- [ ] Job match score displayed

### Admin Features
- [ ] Can upload CSV training data
- [ ] Model returns training stats
- [ ] Can retrieve model statistics
- [ ] Admin-only restrictions work

### TF-IDF Matching
- [ ] High skill overlap = high match score
- [ ] Low skill overlap = low match score
- [ ] Tier 1/2/Startup companies recommended appropriately
- [ ] Settings saved to `Backend/.env`

---

## 🔧 TROUBLESHOOTING

### Issue: "ML service not reachable"
```bash
# Check Python service is running on 8000
curl http://localhost:8000/

# If not working, start it:
cd ml-service
python main.py
```

### Issue: "Backend not responding"
```bash
# Check Node is running on 5000
curl http://localhost:5000/

# If not working, start it:
cd Backend
npm start
```

### Issue: Update preferences shows error
```bash
# Check Network tab for exact error
# Likely causes:
# 1. Token expired → Login again
# 2. Backend down → Restart with npm start
# 3. Wrong endpoint → Check Backend/src/routes/profile.js
```

### Issue: No companies showing match score
```bash
# Check ML_SERVICE_URL in Backend/.env
# Should be: ML_SERVICE_URL=http://localhost:8000

# Check Python service returned skills:
# Look at Network tab → /ml-analysis/get-companies response
```

### Issue: Resume matching showing wrong scores
```bash
# Check COMPANY_MATCHING_ALGORITHM in .env
# If using 'overlap': simple keyword matching
# If using 'tfidf': text similarity based

# Toggle between them to compare:
# COMPANY_MATCHING_ALGORITHM=overlap  # Then restart backend
# or
# COMPANY_MATCHING_ALGORITHM=tfidf    # Then restart backend
```

---

## 📝 TESTING NOTES

**Date Tested**: _____________
**Tester Name**: _____________
**Issues Found**: 
- [ ] None
- [ ] Updates not saving
- [ ] Matching scores incorrect
- [ ] Components not displaying
- [ ] Other: _______________

**Resolution**: _______________

---

## 📚 FILES MODIFIED

### Frontend
- ✅ `src/pages/ApplyPage.jsx` - Added resume matching validation
- ✅ `src/pages/EnhancedStudentDashboard.jsx` - Updated imports, enhanced component
- ✅ `src/pages/update-preferences.jsx` - Fixed context method, token handling (previous)

### Backend
- ✅ `src/controllers/mlAnalysis.controller.js` - TF-IDF + admin endpoints
- ✅ `src/routes/mlAnalysis.js` - Admin routes for retrain/stats
- ✅ `.env` - ML service configuration

### Python/ML Service
- ✅ `main.py` - Added /retrain and /model-stats endpoints

---

## 🎯 NEXT STEPS

1. **Run tests above** ✅
2. **Document any issues** 📝
3. **Check all items in checklist** ☑️
4. **If all pass**: Ready for production deployment! 🚀
5. **If issues**: Check troubleshooting section

---

## 📞 QUICK REFERENCE

| Component | Running On | Check Health |
|-----------|-----------|---------------|
| Frontend (React) | localhost:5173 | http://localhost:5173 |
| Backend (Node) | localhost:5000 | curl http://localhost:5000 |
| ML Service (Python) | localhost:8000 | curl http://localhost:8000 |

---

**Status**: Ready for testing! 🎉
**Last Updated**: February 21, 2026
