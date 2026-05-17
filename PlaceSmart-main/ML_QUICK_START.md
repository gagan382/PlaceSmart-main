# 🚀 Quick Start Guide - AI/ML Features

Follow this guide to quickly integrate and test the new ML features in PlaceSmart.

---

## ⚡ Installation & Setup

### Step 1: Install Dependencies ✅
Already done! The following packages are installed:
```bash
npm install natural pdf-parse stopword @tensorflow/tfjs @tensorflow/tfjs-node
```

### Step 2: Start the Backend
```bash
cd Backend
npm start
```

The server will:
1. Start on `http://localhost:8080`
2. Initialize the ML model (trains if not found)
3. Load in-memory model for predictions

### Step 3: Start the Frontend
```bash
cd Frontend
npm run dev
```

The frontend will be available on `http://localhost:5173` (or configured port)

---

## 🎯 Testing the ML Features

### Test 1: Resume Skill Extraction

1. Open the student dashboard
2. Navigate to ML Dashboard (if available as a route)
3. In "Resume Skill Extraction" section:
   - Paste this sample resume text:

```
Professional Summary:
Results-driven software engineer with 3+ years of experience building scalable web applications.
Expert in full-stack development with strong emphasis on Node.js and React ecosystems.

Technical Skills:
- Backend: Node.js, Express.js, MongoDB, PostgreSQL
- Frontend: React, Vue.js, Tailwind CSS, Webpack
- DevOps: Docker, Kubernetes, AWS, CI/CD with GitHub Actions
- Testing: Jest, Cypress, Mocha
- Tools: Git, VS Code, JIRA

Experience:
- Built REST APIs using Node.js and Express handling 1M+ requests/day
- Developed React-based dashboards with Redux state management
- Implemented Docker containerization reducing deployment time by 60%
- Led team of 4 engineers in Agile/Scrum environment
- Worked with PostgreSQL and MongoDB databases

Projects:
- E-commerce Platform: Node.js + React + PostgreSQL (GitHub link)
- Real-time Notification System: WebSocket + Express + Redis
- Analytics Dashboard: React + D3.js + Express backend
```

4. Click "Extract Skills"
5. Expected output: ~15-20 skills extracted with scores (Node.js, React, MongoDB, Docker, etc.)

### Test 2: Placement Prediction

1. After skill extraction, go to "Placement Probability Predictor"
2. Enter test data:
   - CGPA: 8.5
   - Number of Skills: 12 (from extraction, or enter manually)
   - Resume Skill Score: 85 (from extraction, or enter manually)
   - Internships: 2
   - Projects: 3

3. Click "Predict Placement"
4. Expected output:
   - Placement Probability: 80-85%
   - Insights about academic performance, skills, experience
   - Company suggestions (Premium, Tier-1, etc.)

### Test 3: Improvement Suggestions

1. After prediction, check the "Improvement Roadmap" section
2. Should show:
   - Current placement score
   - Suggestions for improvement (if any)
   - Estimated impact of improvements

---

## 📱 Frontend Integration

### Add ML Dashboard to Routes

In your main routing file (likely `Frontend/src/App.jsx`):

```jsx
import MLDashboard from './pages/MLDashboard';

function App() {
  return (
    <Routes>
      {/* ... other routes ... */}
      
      {/* ML Features - Protected route */}
      <Route element={<PrivateRoute />}>
        <Route path="/dashboard/ml" element={<MLDashboard />} />
      </Route>
    </Routes>
  );
}
```

### Add Link to Navigation

In your student navbar/navigation component:

```jsx
<Link to="/dashboard/ml" className="nav-link">
  🧠 AI-Powered Dashboard
</Link>
```

---

## 🔧 API Testing with cURL

### Extract Skills
```bash
curl -X POST http://localhost:8080/api/ml/extract-skills \
  -H "Authorization: Bearer YOUR_STUDENT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "resumeText": "Worked with Node.js and React on multiple projects..."
  }'
```

### Predict Placement
```bash
curl -X POST http://localhost:8080/api/ml/predict-placement \
  -H "Authorization: Bearer YOUR_STUDENT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "cgpa": 8.5,
    "skillCount": 10,
    "resumeSkillScore": 80,
    "internships": 2,
    "projects": 3
  }'
```

### Get Student ML Profile
```bash
curl -X GET http://localhost:8080/api/ml/student-profile/STUDENT_ID \
  -H "Authorization: Bearer YOUR_STUDENT_TOKEN"
```

### Get Model Stats
```bash
curl -X GET http://localhost:8080/api/ml/model-stats \
  -H "Authorization: Bearer YOUR_STUDENT_TOKEN"
```

### Get Improvement Suggestions (Admin)
```bash
curl -X GET http://localhost:8080/api/ml/improvement-suggestions/STUDENT_ID \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

---

## 🖥️ Admin Features

### Train New Model (Admin)
```bash
curl -X POST http://localhost:8080/api/ml/train-model \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "dataSize": 500
  }'
```

**Response:**
```json
{
  "success": true,
  "data": {
    "message": "Model trained and saved successfully",
    "epochs": 150,
    "finalLoss": 0.45,
    "finalAccuracy": 0.78,
    "trainingDate": "2026-02-21T..."
  }
}
```

### Bulk Predict All Students (Admin)
```bash
curl -X POST http://localhost:8080/api/ml/bulk-predict \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

**Response:**
```json
{
  "success": true,
  "data": {
    "totalStudents": 150,
    "successfulPredictions": 145,
    "predictions": [
      {
        "studentName": "John Doe",
        "placementProbability": 85,
        "insights": [...]
      },
      ...
    ]
  }
}
```

---

## 📊 Model File Location

Models are stored in: **`Backend/ml_models/placement_model/`**

Contents:
- `model.json` - Model metadata and structure
- `weights.bin` - Trained neural network weights

**First Run**: Model will be auto-trained (2-3 minutes)

---

## ⚙️ Configuration

### Skill Database Modification

If you want to add/modify skills for your domain:

Edit `Backend/src/utils/resumeSkillExtraction.js`:

```javascript
const SKILL_DATABASE = {
  languages: [
    'javascript', 'python', 'java',
    // Add more languages
  ],
  frontend: [
    'react', 'vue', 'angular',
    // Add more frameworks
  ],
  // ... other categories
};
```

### Model Hyperparameter Tuning

In `Backend/src/utils/placementPredictionModel.js`:

```javascript
// Adjust training parameters
await model.fit(xs, ys, {
  epochs: 150,        // Increase for better accuracy
  batchSize: 32,      // Adjust batch size
  validationSplit: 0.2, // More validation data
});
```

---

## 🐛 Troubleshooting

### Issue: "Model not found" on first run
- **Expected behavior**: System will auto-train (takes 2-3 mins)
- Check server logs for training progress
- Wait for "Model training completed!" message

### Issue: Skill extraction returns empty
- Resume text might be too short (minimum 10 characters)
- Check that resume contains recognized skills
- Review skill database for missing skills

### Issue: Placement probability always same value
- Model might need retraining with real data
- Run: `POST /api/ml/train-model` as admin
- Check model architecture in model-stats

### Issue: 401 Unauthorized
- Token expired: Re-login to get new token
- Missing token: Include in Authorization header
- Wrong role: Admin endpoints need admin token

### Issue: Port already in use
```bash
# Kill process on port 8080 (Windows)
netstat -ano | findstr :8080
taskkill /PID <PID> /F

# Or use different port
PORT=3000 npm start
```

---

## 📈 Performance Optimization

### For Large Datasets
- Batch API calls: Group multiple predictions
- Cache results: Store predictions for 24 hours
- Async processing: Use message queues for bulk operations

### For Faster Skill Extraction
- Limit resume to first 5000 characters
- Optimize tokenizer: Pre-compile regex patterns
- Add parallel processing: Process multiple resumes simultaneously

---

## 🔐 Security Checklist

- ✅ All endpoints authenticated
- ✅ Admin-only endpoints protected
- ✅ Input validation on all numeric fields
- ✅ No sensitive data in logs
- ✅ HTTPS required in production
- ✅ CORS properly configured
- ✅ Rate limiting recommended (add npm package: `express-rate-limit`)

---

## 📚 Next Steps

1. ✅ Test individual components
2. ✅ Integrate into student dashboard
3. ✅ Add admin analytics dashboard (shows bulk predictions)
4. ✅ Setup automated model retraining (weekly/monthly)
5. ✅ Add company-specific models
6. ✅ Implement active learning with real outcomes

---

## 💡 Usage Tips

### For Students
1. Upload complete resume for best skill extraction
2. Keep your CGPA and experience data updated
3. Check improvement suggestions weekly
4. Follow recommendations to boost placement chances

### For Admins
1. Train model with real student data for accuracy
2. Monitor bulk predictions for insights
3. Identify students needing support
4. Share placement analytics with coordinators

---

## 📞 Support Resources

- Main Guide: `ML_FEATURES_GUIDE.md`
- Architecture: `ARCHITECTURE.md`
- Issues: Check logs in `Backend/logs/`

---

**Ready to use! 🚀**

Start with the test cases above and customize for your use case.
