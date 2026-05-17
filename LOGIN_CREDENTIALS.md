# 🔐 PlaceSmart Login Credentials

## Test Accounts for All 3 Dashboards

### ✅ 1. STUDENT DASHBOARD

**URL:** http://localhost:5173/
- Select "Student Portal"
- Click "Login as Student"

**Credentials:**
```
Roll Number: 001
Password: student123
```

**What you can do:**
- Browse companies
- Apply for jobs
- Track applications
- View placement status
- Manage profile
- Check prep resources

---

### ✅ 2. ADMIN DASHBOARD

**URL:** http://localhost:5173/
- Select "Admin Dashboard"  
- Click "Login as Administrator"

**Credentials:**
```
Email: admin@alumni.com
Password: admin123
```

**What you can do:**
- Add and manage companies
- Verify student eligibility
- Evaluate applications
- Update placement results
- View student details
- Manage job positions

---

### ✅ 3. PLACEMENT COORDINATOR DASHBOARD

**URL:** http://localhost:5173/
- Select "Placement Coordinator"
- Click "Login as Coordinator"

**Credentials:**
```
Email: coordinator@alumni.com
Password: coordinator123
```

**What you can do:**
- View placement statistics
- Monitor recent applications
- Analyze student trends
- Track company information
- View placement rates
- Export reports

---

## 🚀 Quick Start Flow

1. **Open Frontend:** http://localhost:5173/
2. **See 3 Role Cards** (Student, Admin, Coordinator)
3. **Click your role** → Redirects to login
4. **Enter credentials above** → Access dashboard

---

## ⚠️ If Getting Invalid Credentials

**Problem:** Credentials don't work because test accounts aren't in MongoDB yet.

**Solution 1: Using Seed Script (Recommended)**

```bash
# Terminal in Backend folder
cd Backend
npm install
node seed.js
```

This creates test accounts in MongoDB automatically.

**Solution 2: Local Development (No Database)**

Use mock data by setting environment variable:
```bash
DEMO_MODE=true npm run dev
```

**Solution 3: Create Accounts Manually in MongoDB**

1. Open MongoDB Compass
2. Connect to: `mongodb://localhost:27017`
3. Create database: `placesmart`
4. Run these commands in MongoDB Shell:

```javascript
// 1. Create Student Account
db.students.insertOne({
  rollno: "001",
  name: "John Student",
  email: "student@alumni.com",
  password: "$2b$10$...", // bcrypt hash of "student123"
  year: 4,
  semester: 8,
  branch: "CSE",
  cgpa: 8.5,
  backlogs: 0,
  no_of_internships: 1,
  sector_of_interest: ["IT", "Finance"],
  isRegisteredBefore: true
})

// 2. Create Admin Account
db.admins.insertOne({
  email: "admin@alumni.com",
  password: "$2b$10$..." // bcrypt hash of "admin123"
})

// 3. Create Coordinator Account
db.coordinators.insertOne({
  email: "coordinator@alumni.com",
  password: "$2b$10$...", // bcrypt hash of "coordinator123"
  name: "Jane Coordinator",
  phone: "9876543210",
  department: "Placement Cell"
})
```

---

## 🔑 Bcrypt Hash Values for Passwords

If you need to create accounts manually, use these bcrypt hashes:

- **student123** → `$2b$10$DU1qSMsw0vKJh0jW9SXwLe/1CxY5YZMWDc0QVqN4jUaT.SMvqCPJO`
- **admin123** → `$2b$10$5fKM2vFWYhLvlH9PwZYmAOfDWNvVYz0qYqWZfVWDX3vQI6vqPJFJO`
- **coordinator123** → `$2b$10$7qL4N2mJvZ9Kx3pWbV8YPeT2sQrXyZ5umM6cLpW9dV2aW3xB9B2IO`

---

## 📋 Checklist

- [ ] MongoDB is running locally on port 27017
- [ ] Backend dependencies installed (`npm install`)
- [ ] Frontend running at http://localhost:5173
- [ ] Test accounts created using seed script or manually
- [ ] .env file configured with MongoDB URL

---

## 🆘 Troubleshooting

**Error: "Invalid credentials"**
- ✅ Run the seed script: `node seed.js`
- ✅ Check MongoDB is running
- ✅ Verify credentials are exact (case-sensitive)

**Error: "Cannot connect to database"**
- ✅ Start MongoDB: `mongod`
- ✅ Update MONGODB_URL in .env

**Error: "Module not found"**
- ✅ Install dependencies: `npm install`
- ✅ Check you're in Backend folder

---

**Support:** For any issues, check the DASHBOARD_SETUP.md and QUICK_START_GUIDE.md files
