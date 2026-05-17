# INTEGRATION GUIDE - Resume Analyzer into Dashboard

Complete guide to integrate the AI-powered Resume Analyzer into your existing PlaceSmart dashboard.

## 🎯 INTEGRATION OVERVIEW

This guide shows exactly how to:
1. Add the Resume Analyzer component to dashboard pages
2. Connect it to existing student profiles
3. Display results with company recommendations
4. Update student profile with extracted skills

---

## 📋 TABLE OF CONTENTS

1. [Option A: Standalone Dashboard](#option-a-standalone-dashboard)
2. [Option B: Embed in Existing Dashboard](#option-b-embed-in-existing-dashboard)
3. [Option C: Add as Modal/Popup](#option-c-add-as-modalpopup)
4. [Testing & Verification](#testing--verification)
5. [Database Integration](#database-integration)
6. [Troubleshooting](#troubleshooting)

---

## OPTION A: Standalone Dashboard

### Use the New EnhancedStudentDashboard Page

**Location:** [Frontend/src/pages/EnhancedStudentDashboard.jsx](Frontend/src/pages/EnhancedStudentDashboard.jsx)

This page includes everything:
- ✅ Resume analyzer component
- ✅ Quick stats (skills count, score, strength)
- ✅ How-it-works guide
- ✅ Benefits section
- ✅ Pro tips

### Step 1: Import the Page

**In your main router file** (e.g., `App.jsx` or `Router.jsx`):

```javascript
import EnhancedStudentDashboard from './pages/EnhancedStudentDashboard';

// Add to routes:
const routes = [
  {
    path: '/dashboard/resume-analysis',
    component: EnhancedStudentDashboard,
    protected: true, // requires login
    label: 'Resume Analysis'
  },
  // ... other routes
];
```

### Step 2: Update Navigation

**Add link in sidebar/navbar:**

```jsx
// In Navbar.jsx or Sidebar component
<NavLink 
  to="/dashboard/resume-analysis"
  className="flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-blue-100"
>
  <span className="text-2xl">📊</span>
  <span>Resume Analysis</span>
</NavLink>
```

---

## OPTION B: Embed in Existing Dashboard

### Add to Your Current Dashboard Page

**In your existing student dashboard** (e.g., `StudentDashboard.jsx`):

### Step 1: Import the Component

```javascript
import AdvancedResumeAnalyzer from '../components/AdvancedResumeAnalyzer';
```

### Step 2: Add to JSX with Tabs

```jsx
import React, { useState } from 'react';
import AdvancedResumeAnalyzer from '../components/AdvancedResumeAnalyzer';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/Tabs'; // or your tabs component

const StudentDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');

  return (
    <div className="space-y-6">
      {/* Tabs for different sections */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="resume-analysis">Resume Analysis</TabsTrigger>
          <TabsTrigger value="applications">Applications</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          {/* Your existing overview content */}
          <OverviewSection />
        </TabsContent>

        <TabsContent value="resume-analysis">
          {/* Resume Analyzer Component */}
          <AdvancedResumeAnalyzer 
            onAnalysisComplete={handleAnalysisComplete}
          />
        </TabsContent>

        <TabsContent value="applications">
          {/* Your existing applications content */}
          <ApplicationsSection />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default StudentDashboard;
```

### Step 3: Handle Analysis Results

```javascript
const handleAnalysisComplete = (analysisResult) => {
  console.log('Resume analyzed:', analysisResult);
  
  // Update UI state
  setAnalysisResult(analysisResult);
  
  // Show success toast
  addToast('Resume analyzed successfully!', 'success');
  
  // Optional: Save to local storage
  localStorage.setItem('lastAnalysis', JSON.stringify(analysisResult));
};
```

---

## OPTION C: Add as Modal/Popup

### Launch Resume Analyzer from Button Click

**In your existing dashboard:**

### Step 1: Create Modal Component

```jsx
// Frontend/src/components/ResumeAnalyzerModal.jsx

import React, { useState } from 'react';
import AdvancedResumeAnalyzer from './AdvancedResumeAnalyzer';

const ResumeAnalyzerModal = ({ isOpen, onClose, onAnalysisComplete }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-2xl font-bold">Resume Analysis Tool</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-2xl"
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          <AdvancedResumeAnalyzer 
            onAnalysisComplete={(result) => {
              onAnalysisComplete(result);
              // Optionally close after completion
              setTimeout(onClose, 1500);
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default ResumeAnalyzerModal;
```

### Step 2: Use Modal in Dashboard

```jsx
// StudentDashboard.jsx

import { useState } from 'react';
import ResumeAnalyzerModal from '../components/ResumeAnalyzerModal';

const StudentDashboard = () => {
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <div className="space-y-6">
      {/* Your existing dashboard content */}
      
      {/* Button to open analyzer */}
      <button
        onClick={() => setModalOpen(true)}
        className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center gap-2"
      >
        <span>📊</span>
        Analyze Resume
      </button>

      {/* Modal */}
      <ResumeAnalyzerModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onAnalysisComplete={handleAnalysisComplete}
      />
    </div>
  );

  function handleAnalysisComplete(result) {
    console.log('Analysis complete:', result);
    // Update state, refresh data, etc.
  }
};

export default StudentDashboard;
```

---

## Testing & Verification

### Test Resume Analyzer Locally

### Step 1: Start All Services

```bash
# Terminal 1: Python ML Service
cd ml-service
venv\Scripts\activate
python main.py

# Terminal 2: Node Backend
cd Backend
npm start

# Terminal 3: React Frontend
cd Frontend
npm run dev
```

### Step 2: Manual Testing

```bash
# Test Python service directly
curl -X POST http://localhost:8000/analyze-resume \
  -H "Content-Type: application/json" \
  -d '{
    "resume_text": "Senior Developer with 5 years experience. 
                    Skills: Python, React, MongoDB, Docker, AWS.
                    Expertise in full-stack development."
  }'

# Expected response:
{
  "skills": [
    {"name": "Python", "category": "backend", "score": 95},
    {"name": "React", "category": "frontend", "score": 90},
    {"name": "MongoDB", "category": "database", "score": 85},
    {"name": "Docker", "category": "devops", "score": 88},
    {"name": "AWS", "category": "cloud", "score": 85}
  ],
  "overall_score": 88.6,
  "summary": "Excellent full-stack developer profile"
}
```

### Step 3: UI Testing Checklist

- [ ] Paste or upload resume successfully
- [ ] See "Analyzing..." message while processing
- [ ] Skills tab shows extracted skills with scores
- [ ] Companies tab shows recommended companies by tier
- [ ] Can switch between tabs without issues
- [ ] Overall score displays prominently
- [ ] "Analyze Another Resume" button works
- [ ] "Save to Profile" button works
- [ ] No console errors in browser DevTools

---

## Database Integration

### How Skills Are Saved to Student Profile

**The system automatically updates the student record:**

```javascript
// After analysis completes, student document includes:
{
  _id: "student_id",
  name: "John Doe",
  email: "john@example.com",
  
  // NEW: Resume analysis data
  extractedSkills: [
    {
      name: "Python",
      category: "backend",
      score: 95,
      addedAt: "2024-01-15T10:30:00Z"
    },
    {
      name: "React",
      category: "frontend", 
      score: 90,
      addedAt: "2024-01-15T10:30:00Z"
    },
    // ... more skills
  ],
  resumeSkillScore: 88.6,
  lastAnalysisDate: "2024-01-15T10:30:00Z"
}
```

### Query Skills from Database

**In any component, retrieve skills:**

```javascript
import apiClient from '../config/api';

const fetchStudentSkills = async () => {
  try {
    const response = await apiClient.get('/me'); // or /profile
    const skills = response.data.student.extractedSkills;
    const score = response.data.student.resumeSkillScore;
    
    console.log(`Skills: ${skills.length}, Score: ${score}`);
  } catch (error) {
    console.error('Error fetching skills:', error);
  }
};
```

### Display Skills in Another Component

```jsx
// ProfileCard.jsx - Show extracted skills

const ProfileCard = () => {
  const [skills, setSkills] = useState([]);

  useEffect(() => {
    fetchUserProfile();
  }, []);

  const fetchUserProfile = async () => {
    const response = await apiClient.get('/me');
    setSkills(response.data.student.extractedSkills || []);
  };

  return (
    <div className="bg-white p-6 rounded-lg">
      <h3 className="text-xl font-bold mb-4">My Skills</h3>
      <div className="flex flex-wrap gap-2">
        {skills.map(skill => (
          <span
            key={skill.name}
            className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
            title={`Score: ${skill.score}`}
          >
            {skill.name}
          </span>
        ))}
      </div>
    </div>
  );
};
```

---

## Advanced Integration: Sync with Applications

### Auto-Match Companies on Resume Upload

```javascript
// In AdvancedResumeAnalyzer.jsx - handleAnalysisComplete

const handleAnalysisComplete = async (analysisResult) => {
  // ... existing code ...

  // NEW: Auto-match and filter companies
  const matchedCompanies = await fetchMatchedCompanies(analysisResult.overallScore);
  
  // Show matched companies
  setCompanies(matchedCompanies);
  
  // NEW: Auto-filter application suggestions
  await updateApplicationRecommendations(analysisResult.skills);
};

async function fetchMatchedCompanies(score) {
  try {
    const response = await apiClient.post('/ml-analysis/get-companies', {
      overall_score: score,
      extracted_skills: skills
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching companies:', error);
    return { premium: [], tier1: [], tier2: [], startup: [] };
  }
}
```

### Show Suitable Companies in "Browse Companies" Page

```jsx
// In BrowseCompanies.jsx

const BrowseCompanies = () => {
  const [companies, setCompanies] = useState([]);
  const [userScore, setUserScore] = useState(0);

  useEffect(() => {
    loadUserSkillsAndCompanies();
  }, []);

  const loadUserSkillsAndCompanies = async () => {
    // Get user's skill score
    const profile = await apiClient.get('/me');
    const score = profile.data.student.resumeSkillScore || 0;
    setUserScore(score);

    // Get all companies
    const companiesResponse = await apiClient.get('/companies');
    
    // Filter by score tier
    const filtered = companiesResponse.data.filter(company => {
      if (score >= 80) return true; // Can apply to any
      if (score >= 60) return company.tier !== 'PREMIUM';
      if (score >= 40) return company.tier === 'TIER-2' || company.tier === 'STARTUP';
      return company.tier === 'STARTUP';
    });

    setCompanies(filtered);
  };

  return (
    <div className="space-y-6">
      {/* Show user's current score */}
      <div className="bg-blue-100 p-4 rounded-lg">
        <p>Your Resume Skill Score: <strong>{userScore}/100</strong></p>
      </div>

      {/* Show filtered companies */}
      <div className="grid gap-4">
        {companies.map(company => (
          <CompanyCard key={company._id} company={company} />
        ))}
      </div>
    </div>
  );
};
```

---

## Troubleshooting

### Issue: Component Not Rendering

**Error:** `Cannot find module 'AdvancedResumeAnalyzer'`

**Solution:**
```javascript
// Check file path is correct:
import AdvancedResumeAnalyzer from '../components/AdvancedResumeAnalyzer';
// Should point to: Frontend/src/components/AdvancedResumeAnalyzer.jsx
```

---

### Issue: "Analyze" Button Not Working

**Error:** `ML service not reachable` (in console)

**Check:**
1. Is Python ML service running on port 8000?
```bash
curl http://localhost:8000
```

2. Is Node backend running on port 5000?
```bash
curl http://localhost:5000/health
```

3. Is `ML_SERVICE_URL` in Backend/.env correct?

**Solution:**
```bash
# Backend/.env
ML_SERVICE_URL=http://localhost:8000
```

---

### Issue: Skills Not Saving to Database

**Error:** Skills appear in component but not in profile

**Check:**
1. MongoDB connection working?
2. User authenticated with valid JWT token?
3. Check Backend console for errors

**Solution:**
```javascript
// Verify token in local storage:
console.log(localStorage.getItem('authToken'));

// Manually test API:
curl -X GET http://localhost:5000/me \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

### Issue: PDF Upload Not Working

**Error:** `multer error` or file not uploaded

**Solution:**
```bash
# 1. Check multer is installed
npm list multer

# 2. If missing:
npm install multer

# 3. Restart backend
npm start
```

---

### Issue: Results Not Displaying

**Error:** Spinner keeps loading

**Check:**
```javascript
// In browser console (DevTools -> Network tab):
// Should see request to /ml-analysis/analyze-resume
// Response should include skills array

// Check for errors:
console.error() messages in console
```

**Solution:**
```javascript
// Add detailed logging in AdvancedResumeAnalyzer.jsx:
console.log('Sending to backend:', { resume_text });
console.log('Response from backend:', response.data);
```

---

## Final Checklist

- [ ] All three services running (Python, Node, React)
- [ ] Resume Analyzer component loads without errors
- [ ] Can upload/paste resume text
- [ ] Skills display with scores
- [ ] Companies display by tier (Premium, Tier-1, Tier-2, Startup)
- [ ] Results save to student profile
- [ ] Can view skills in profile page
- [ ] Companies page shows filtered results based on score
- [ ] No TypeScript/ESLint errors
- [ ] Ready for user testing

---

## 🎉 SUCCESS!

Once all above steps are complete, your PlaceSmart is ready with:

✅ **Resume Analysis** - Real-time skill extraction  
✅ **Company Matching** - Smart tier-based recommendations  
✅ **Profile Integration** - Skills saved to student record  
✅ **Dashboard Views** - Multiple integration options  
✅ **Professional UI** - Beautiful results display  

**Your system is now production-ready!**

---

**For more help:**
- Check [ML_DEPLOYMENT_GUIDE.md](ML_DEPLOYMENT_GUIDE.md) for service setup
- Check Python service [ml-service/README.md](ml-service/README.md) for API details
- Check component code comments for inline documentation
