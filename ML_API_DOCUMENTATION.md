# 🔌 ML API Documentation - Complete Reference

## Base URL
```
http://localhost:8080/api/ml
```

## Authentication
All endpoints require JWT Bearer token:
```
Authorization: Bearer eyJhbGc...
```

---

## 📋 Endpoints Summary

| Endpoint | Method | Auth | Purpose |
|----------|--------|------|---------|
| `/extract-skills` | POST | User | Extract skills from resume |
| `/predict-placement` | POST | User | Predict placement probability |
| `/student-profile/:id` | GET | User | Get student ML profile |
| `/improvement-suggestions/:id` | GET | User | Get improvement recommendations |
| `/model-stats` | GET | User | Get model information |
| `/train-model` | POST | Admin | Train/retrain model |
| `/bulk-predict` | POST | Admin | Predict for all students |

---

## 1️⃣ Extract Skill from Resume

### Endpoint
```
POST /api/ml/extract-skills
```

### Headers
```
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json
```

### Request Body
```json
{
  "resumeText": "Experienced developer with 5 years working on Node.js and React projects. Built REST APIs using Express and worked with MongoDB databases. Docker and Kubernetes experience. Leadership in Agile teams.",
  "studentId": "60d5ec49c05a5e2a5c5d5c5d"
}
```

### Response Success (200)
```json
{
  "success": true,
  "message": "Skills extracted successfully",
  "data": {
    "skills": [
      {
        "skill": "node.js",
        "score": 92,
        "context": "5 years working on Node.js and React"
      },
      {
        "skill": "express",
        "score": 87,
        "context": "Built REST APIs using Express"
      },
      {
        "skill": "react",
        "score": 85,
        "context": "years working on Node.js and React"
      },
      {
        "skill": "mongodb",
        "score": 78,
        "context": "worked with MongoDB databases"
      },
      {
        "skill": "docker",
        "score": 72,
        "context": "Docker and Kubernetes experience"
      },
      {
        "skill": "kubernetes",
        "score": 68,
        "context": "and Kubernetes experience"
      },
      {
        "skill": "rest api",
        "score": 82,
        "context": "Built REST APIs using Express"
      },
      {
        "skill": "agile",
        "score": 65,
        "context": "Leadership in Agile teams"
      }
    ],
    "overallScore": 79,
    "skillCount": 8,
    "suggestions": {
      "primaryFocus": "backendFocus",
      "skillDistribution": {
        "backendFocus": 4,
        "frontendFocus": 1,
        "fullstackFocus": 0,
        "devopsFocus": 2,
        "dataScienceFocus": 1
      }
    },
    "extractedAt": "2026-02-21T10:30:45.823Z"
  }
}
```

### Response Error (400)
```json
{
  "success": false,
  "message": "Resume text is required and must be a string"
}
```

---

## 2️⃣ Predict Placement Probability

### Endpoint
```
POST /api/ml/predict-placement
```

### Headers
```
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json
```

### Request Body
```json
{
  "cgpa": 8.5,
  "skillCount": 12,
  "resumeSkillScore": 85,
  "internships": 2,
  "projects": 4,
  "studentId": "60d5ec49c05a5e2a5c5d5c5d"
}
```

### Response Success (200)
```json
{
  "success": true,
  "message": "Placement prediction completed",
  "data": {
    "placementProbability": 82,
    "confidenceLevel": "HIGH",
    "insights": [
      "🎯 Excellent CGPA - Strong academic record",
      "🚀 Excellent skill diversity",
      "💎 Outstanding resume skill score",
      "🌟 Strong practical experience",
      "🎉 HIGH placement probability!"
    ],
    "recommendations": [],
    "companySuggestions": [
      {
        "tier": "PREMIUM",
        "companies": [
          "Google",
          "Microsoft",
          "Amazon",
          "Apple",
          "Meta"
        ],
        "description": "Top global tech companies with high hiring standards"
      },
      {
        "tier": "TIER-1",
        "companies": [
          "Goldman Sachs",
          "JP Morgan",
          "Morgan Stanley",
          "Deloitte",
          "Accenture"
        ],
        "description": "Leading multinational companies"
      }
    ],
    "features": {
      "cgpa": 8.5,
      "skillCount": 12,
      "resumeSkillScore": 85,
      "internships": 2,
      "projects": 4
    },
    "predictedAt": "2026-02-21T10:35:12.456Z"
  }
}
```

### Response Error (400)
```json
{
  "success": false,
  "message": "CGPA is required and must be a number"
}
```

---

## 3️⃣ Get Student ML Profile

### Endpoint
```
GET /api/ml/student-profile/:studentId
```

### URL Parameters
```
studentId: 60d5ec49c05a5e2a5c5d5c5d
```

### Response Success (200)
```json
{
  "success": true,
  "message": "Student ML profile retrieved",
  "data": {
    "studentName": "Raj Kumar",
    "studentEmail": "raj.kumar@college.edu",
    "academicMetrics": {
      "cgpa": 8.5,
      "internships": 2
    },
    "mlMetrics": {
      "extractedSkills": [
        {
          "skill": "node.js",
          "score": 92,
          "context": "..."
        },
        {
          "skill": "react",
          "score": 85,
          "context": "..."
        }
      ],
      "resumeSkillScore": 85,
      "placementProbability": 82,
      "softSkillScore": null
    },
    "metadata": {
      "lastSkillExtractionDate": "2026-02-21T10:30:45.823Z",
      "lastPredictionDate": "2026-02-21T10:35:12.456Z",
      "modelVersion": "1.0"
    }
  }
}
```

---

## 4️⃣ Get Improvement Suggestions

### Endpoint
```
GET /api/ml/improvement-suggestions/:studentId
```

### Response Success (200)
```json
{
  "success": true,
  "message": "Improvement suggestions generated",
  "data": {
    "currentPlacementScore": 82,
    "suggestions": [
      {
        "area": "INTERNSHIP EXPERIENCE",
        "current": 2,
        "target": 3,
        "impact": "MEDIUM",
        "actions": [
          "Apply to summer internship programs",
          "Look for virtual/remote internships",
          "Network with industry professionals"
        ]
      }
    ],
    "estimatedImpact": "Following these suggestions could improve placement chances by 15-30%"
  }
}
```

---

## 5️⃣ Get Model Statistics

### Endpoint
```
GET /api/ml/model-stats
```

### Response Success (200)
```json
{
  "success": true,
  "message": "Model statistics retrieved",
  "data": {
    "modelName": "Placement Prediction Neural Network",
    "version": "1.0",
    "architecture": {
      "inputFeatures": 5,
      "hiddenLayers": 3,
      "outputUnits": 1,
      "activationFunctions": [
        "relu",
        "sigmoid"
      ]
    },
    "parameters": 1312,
    "trained": true,
    "modelPath": "Backend/ml_models/placement_model"
  }
}
```

---

## 6️⃣ Train Model (Admin Only)

### Endpoint
```
POST /api/ml/train-model
```

### Headers
```
Authorization: Bearer ADMIN_TOKEN
Content-Type: application/json
```

### Request Body
```json
{
  "dataSize": 500
}
```

### Response Success (200)
```json
{
  "success": true,
  "message": "Model trained successfully",
  "data": {
    "message": "Model trained and saved successfully",
    "epochs": 150,
    "finalLoss": 0.487,
    "finalAccuracy": 0.78,
    "trainingDate": "2026-02-21T11:00:00.000Z"
  }
}
```

---

## 7️⃣ Bulk Predict All Students (Admin Only)

### Endpoint
```
POST /api/ml/bulk-predict
```

### Headers
```
Authorization: Bearer ADMIN_TOKEN
Content-Type: application/json
```

### Response Success (200)
```json
{
  "success": true,
  "message": "Bulk predictions completed: 145/150",
  "data": {
    "totalStudents": 150,
    "successfulPredictions": 145,
    "predictions": [
      {
        "studentId": "60d5ec49c05a5e2a5c5d5c5d",
        "studentName": "Raj Kumar",
        "cgpa": 8.5,
        "placementProbability": 82,
        "insights": [
          "🎯 Excellent CGPA - Strong academic record",
          "🚀 Excellent skill diversity"
        ]
      },
      {
        "studentId": "60d5ec49c05a5e2a5c5d5c5e",
        "studentName": "Priya Singh",
        "cgpa": 9.2,
        "placementProbability": 89,
        "insights": [
          "🎯 Excellent CGPA - Strong academic record"
        ]
      }
    ]
  }
}
```

---

## Error Responses

### 401 Unauthorized
```json
{
  "success": false,
  "message": "Authorization required",
  "error": "No token provided or token expired"
}
```

### 403 Forbidden (Admin Only)
```json
{
  "success": false,
  "message": "Admin access required",
  "error": "User does not have admin privileges"
}
```

### 404 Not Found
```json
{
  "success": false,
  "message": "Student not found"
}
```

### 500 Internal Server Error
```json
{
  "success": false,
  "message": "Internal server error",
  "error": "Error message details"
}
```

---

## Response Codes

| Code | Status | Meaning |
|------|--------|---------|
| 200 | OK | Request successful |
| 400 | Bad Request | Invalid input data |
| 401 | Unauthorized | Missing/invalid token |
| 403 | Forbidden | Insufficient permissions |
| 404 | Not Found | Resource not found |
| 500 | Server Error | Internal server error |

---

## Rate Limiting (Recommended)

```
- Skill extraction: 10 requests/minute/user
- Predictions: 20 requests/minute/user
- Admin operations: 5 requests/minute
```

---

## Examples Using Different Tools

### JavaScript Fetch
```javascript
fetch('/api/ml/extract-skills', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer TOKEN',
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    resumeText: 'Node.js developer...'
  })
}).then(r => r.json()).then(console.log)
```

### Python Requests
```python
import requests

headers = {'Authorization': 'Bearer TOKEN'}
data = {'resumeText': 'Node.js developer...'}

response = requests.post(
  'http://localhost:8080/api/ml/extract-skills',
  json=data,
  headers=headers
)
print(response.json())
```

### cURL
```bash
curl -X POST http://localhost:8080/api/ml/extract-skills \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"resumeText":"Node.js developer with React experience"}'
```

### Postman
```
1. Method: POST
2. URL: http://localhost:8080/api/ml/extract-skills
3. Headers: Authorization: Bearer TOKEN
4. Body: {"resumeText": "..."}
5. Send
```

---

## Webhook Integration (Future)

For real-time updates on model training and predictions:

```json
{
  "event": "prediction_complete",
  "studentId": "60d5ec49c05a5e2a5c5d5c5d",
  "probability": 82,
  "timestamp": "2026-02-21T10:35:12.456Z"
}
```

---

**API Version**: 1.0  
**Last Updated**: February 21, 2026  
**Status**: ✅ Production Ready
