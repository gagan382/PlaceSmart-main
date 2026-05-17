# 🤖 PlaceSmart ML Service

AI-powered resume analysis and placement prediction microservice using FastAPI.

## 🚀 Setup

### Windows

```bash
# Navigate to ml-service folder
cd ml-service

# Create virtual environment
python -m venv venv

# Activate virtual environment
venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run the service
python main.py
```

### macOS/Linux

```bash
cd ml-service
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python main.py
```

## 📡 Service runs on

```
http://localhost:8000
```

## 📚 API Endpoints

### Health Check
```
GET http://localhost:8000/
```

### Analyze Resume
```
POST http://localhost:8000/analyze-resume
Content-Type: application/json

{
  "resume_text": "Your resume text here..."
}
```

**Response:**
```json
{
  "success": true,
  "extracted_skills": [
    {
      "skill": "python",
      "score": 85,
      "category": "languages",
      "confidence": 95
    }
  ],
  "overall_score": 75,
  "skill_count": 12,
  "company_recommendations": [
    {
      "company": "Google",
      "tier": "PREMIUM",
      "match_score": 75,
      "required_skills": ["python", "data-structures"],
      "match_reason": "Matched 75% of required skills"
    }
  ],
  "summary": "Strong candidate with expertise in python, javascript, react..."
}
```

### Predict Placement
```
POST http://localhost:8000/predict-placement
Content-Type: application/json

{
  "cgpa": 8.5,
  "skill_count": 12,
  "resume_score": 85,
  "internships": 2,
  "projects": 4
}
```

## 🔌 Integration with Node Backend

Call from your Node.js backend:

```javascript
const axios = require('axios');

app.post('/api/analyze-resume', async (req, res) => {
  try {
    const response = await axios.post(
      'http://localhost:8000/analyze-resume',
      { resume_text: req.body.resumeText }
    );
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
```

## 📊 Features

✅ Resume skill extraction  
✅ Company recommendations based on skills  
✅ Overall skill score calculation  
✅ Placement probability prediction  
✅ CORS enabled for frontend communication  
✅ Production-ready FastAPI service  

## 🛑 Troubleshooting

**Port 8000 already in use:**
```python
# In main.py, change port number
uvicorn.run(app, host="0.0.0.0", port=8001)
```

**Module not found errors:**
```bash
pip install --upgrade pip
pip install -r requirements.txt
```

**Python not found:**
- Ensure Python 3.8+ is installed
- Check PATH environment variable

## 📦 Dependencies

- FastAPI - Modern web framework
- Uvicorn - ASGI server
- Pydantic - Data validation
- scikit-learn - Machine learning
- pandas - Data processing
- joblib - Model serialization

## 🔄 Service Architecture

```
Frontend (React)
    ↓
Node Backend (Express)
    ↓
Python ML Service (FastAPI)
    ↓
[Resume Analysis & Recommendations]
```

---

**Version**: 1.0  
**Status**: ✅ Production Ready
