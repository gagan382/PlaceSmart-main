# Quick Start Guide - Three Dashboards

## System Architecture

Your PlaceSmart platform now has **3 distinct dashboards** for 3 different user roles:

```
┌─────────────────────────────────────────────────────────────────┐
│                   PlaceSmart Portal                             │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  Students              Admins                Coordinators        │
│  ├─ Login at          ├─ Login at            ├─ Login at         │
│  │  /login            │  /admin/login        │  /coordinator/    │
│  │                    │                      │  login             │
│  ├─ Dashboard:        ├─ Dashboard:          ├─ Dashboard:       │
│  │  Home              │  /admin              │  /coordinator     │
│  │  Applications      │                      │                   │
│  │  Placements        ├─ Features:           ├─ Features:        │
│  │  Profile           │  • Manage Students   │  • View Stats     │
│  │                    │  • Add Companies     │  • Track Apps     │
│  └─ Features:         │  • Evaluate Results  │  • Analytics      │
│     • Track Apps      │  • Verify Eligibility│  • Company Info   │
│     • Check Offers    │                      │                   │
│     • Update Profile  └─────────────────────┴────────────────────┘
│                                                                   │
└─────────────────────────────────────────────────────────────────┘
```

---

## 1. STUDENT DASHBOARD

### What is it?
Personal placement tracking interface for students to monitor their job search progress.

### How to Access
```
URL: http://localhost:5173/
or: http://localhost:5173/student-dashboard
```

### Features
✅ **Application Tracking**
   - See all companies applied to
   - Check application status (Applied, Interview, Accepted, Rejected)
   - Track interview round progress

✅ **Placement Status**
   - View if placed or not
   - See received offers with package details
   - Monitor conversion rates

✅ **Profile Management**
   - Complete profile sections
   - Upload resume
   - Update preferences

✅ **Prep Resources**
   - DSA preparation materials
   - HR & soft skills resources
   - Company-specific prep guides

### Sample Data
```javascript
{
  applications: [
    {
      company: "Google",
      status: "Accepted",
      appliedDate: "2024-01-15",
      rounds: "4/4 Completed",
      package: "₹30 LPA"
    },
    {
      company: "Microsoft",
      status: "Interview",
      appliedDate: "2024-01-20",
      rounds: "2/4 Completed"
    }
  ],
  placementStatus: true,
  offersCount: 2,
  placedAt: "Google"
}
```

### Key Metrics Displayed
- **Applications Sent**: 8
- **Offers Received**: 2
- **In Interview**: 3
- **Profile Views**: 234

---

## 2. ADMIN DASHBOARD

### What is it?
Administrative panel for managing companies, students, and evaluating placement results.

### How to Access
```
URL: http://localhost:5173/admin/login
Username: admin@alumni.com
Password: admin123
Redirect: http://localhost:5173/admin (after login)
```

### Features
✅ **Company Management**
   - Add new recruiting companies
   - Set eligibility criteria (CGPA, branch, etc.)
   - Manage job positions and packages

✅ **Student Management**
   - View all student profiles
   - Check academic details
   - Verify eligibility for companies

✅ **Results Evaluation**
   - Evaluate applications
   - Update placement results
   - Bulk status updates
   - Track placed students

✅ **Statistics**
   - Total registered students
   - Placement rate
   - Company-wise applications
   - Average package

### Dashboard Tabs
1. **Evaluate Results** - Process and update application statuses
2. **Add Company** - Register new companies with job details
3. **Student Details** - View and manage student information

### Permissions
- ✅ Create companies
- ✅ View students
- ✅ Update results
- ✅ Manage eligibility
- ❌ Cannot login as student

---

## 3. PLACEMENT COORDINATOR DASHBOARD

### What is it?
Oversight dashboard for placement coordinators to monitor overall placement activities and statistics.

### How to Access
```
URL: http://localhost:5173/coordinator/login
Email: coordinator@alumni.com
Password: coordinator123
Redirect: http://localhost:5173/coordinator (after login)
```

### Features
✅ **Placement Overview**
   - Total students registered
   - Active companies on campus
   - Total applications submitted
   - Placed student count
   - Overall placement rate
   - Average package offered

✅ **Recent Applications Monitor**
   - Track latest applications in real-time
   - See application statuses
   - Monitor interview progress

✅ **Student Analytics**
   - Total registered students breakdown
   - Currently active students
   - Average CGPA metrics
   - Department-wise distribution

✅ **Company Information**
   - List of active companies
   - Open positions per company
   - Salary ranges
   - Department-wise recruitment

### Dashboard Tabs
1. **Overview** - Placement statistics and rates
2. **Recent Applications** - Latest application updates
3. **Student Analytics** - Student data and trends
4. **Company Info** - Company profiles and positions

### Sample Statistics
```javascript
{
  totalStudents: 450,
  activeCompanies: 15,
  totalApplications: 1230,
  placedStudents: 180,
  placementRate: "40%",
  averagePackage: "₹8.5 LPA",
  interviewRate: "37.5%"
}
```

### Permissions
- ✅ View statistics
- ✅ Monitor applications
- ✅ Analyze trends
- ✅ Export reports
- ❌ Cannot modify data
- ❌ Cannot add companies

---

## Testing Workflow

### Step 1: Start the Application
```bash
# Terminal 1: Backend
cd Backend
npm start

# Terminal 2: Frontend
cd Frontend
npm run dev
```

### Step 2: Test Student Path
```
1. Open http://localhost:5173/
2. See Student Home with companies
3. Navigate to Dashboard features
4. Check application tracking
5. View placement status
```

### Step 3: Test Admin Path
```
1. Open http://localhost:5173/admin/login
2. Login with admin@alumni.com / admin123
3. Access Admin Dashboard at /admin
4. Try each tab:
   - Evaluate Results
   - Add Company
   - Student Details
```

### Step 4: Test Coordinator Path
```
1. Open http://localhost:5173/coordinator/login
2. Login with coordinator@alumni.com / coordinator123
3. Access Coordinator Dashboard at /coordinator
4. Try each tab:
   - Overview
   - Recent Applications
   - Student Analytics
   - Company Info
```

### Step 5: Verify Navigation
```
Test these transitions:
- Student Home (/) → Student Dashboard
- /admin/login → /admin (with admin navbar)
- /coordinator/login → /coordinator (with coordinator navbar)
- Check dark mode works on all dashboards
- Verify logout functionality
```

---

## Database Setup

### Create Test Accounts

Run these commands in MongoDB:

**For Admin:**
```javascript
db.admins.insertOne({
  email: "admin@alumni.com",
  password: "$2b$10$...", // bcrypt hash of "admin123"
})
```

**For Coordinator:**
```javascript
db.coordinators.insertOne({
  email: "coordinator@alumni.com",
  password: "$2b$10$...", // bcrypt hash of "coordinator123"
  name: "John Doe",
  phone: "9876543210",
  department: "Placement Cell"
})
```

Or use the bcrypt module:
```javascript
const bcrypt = require('bcrypt');
const hash = await bcrypt.hash('admin123', 10);
console.log(hash); // Use this in database
```

---

## Visual Differences

### Navbar Colors
| Dashboard | Color | Letter |
|-----------|-------|--------|
| Student | Blue (#0ea5e9) | S |
| Admin | Cyan (#0ea5e9) | A |
| Coordinator | Purple (#8b5cf6) | C |

### Button Styles
| Element | Student | Admin | Coordinator |
|---------|---------|-------|-------------|
| Primary Button | Blue | Cyan | Purple |
| Hover State | Darker Blue | Darker Cyan | Darker Purple |
| Login Badge | S | A | C |

---

## Key Routes Summary

| Route | User | Purpose |
|-------|------|---------|
| `/` | Student | Home page |
| `/login` | Student | Student login |
| `/student-dashboard` | Student | Placement tracking |
| `/admin/login` | Admin | Admin login |
| `/admin` | Admin | Admin panel |
| `/coordinator/login` | Coordinator | Coordinator login |
| `/coordinator` | Coordinator | Coordinator dashboard |

---

## Troubleshooting

### Issue: Coordinator login not working
**Solution:**
1. Verify coordinator account exists in MongoDB
2. Check `/api/coordinator/login` endpoint is working
3. Verify JWT_SECRET in env file

### Issue: Wrong navbar showing
**Solution:**
1. Check URL path matches route definitions
2. Clear browser cache
3. Verify context provider is at root level

### Issue: Logout not working
**Solution:**
1. Check localStorage is cleared properly
2. Verify redirect URL is correct
3. Check for pending API calls

### Issue: Data not loading
**Solution:**
1. The dashboards use mock data for now
2. Replace with API calls to backend
3. Check API endpoints are correct

---

## Next Steps

1. **Integrate Real Data**
   - Replace mock data with actual API calls
   - Complete statistics implementation

2. **Add More Admin Features**
   - Company management CRUD
   - Bulk operations
   - Student verification

3. **Enhance Coordinator Dashboard**
   - Real-time notifications
   - Advanced analytics
   - Excel export functionality

4. **Improve Student Dashboard**
   - Resume management
   - Interview preparation timeline
   - Company comparison tool

---

## Support

For issues or questions:
1. Check DASHBOARD_SETUP.md for detailed setup guide
2. Review backend API endpoints
3. Check browser console for errors
4. Verify all environment variables are set

Happy Placement Season! 🎉
