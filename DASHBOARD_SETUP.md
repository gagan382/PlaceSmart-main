# Alumni Gate - Three Dashboard System

## Overview
The Alumni Gate platform now supports **3 separate dashboards** for different user roles:
1. **Student Dashboard** - For students to track placements and applications
2. **Admin Dashboard** - For administrators to manage companies and students
3. **Placement Coordinator Dashboard** - For placement coordinators to monitor overall placement statistics

---

## Dashboard Features

### 1. Student Dashboard
**Route:** `/student-dashboard` (or based on your implementation)
**Features:**
- View placement status and offers received
- Track application progress for each company
- Monitor interview rounds completion
- Access preparation resources
- Update profile and preferences
- See real-time conversion and interview rates

**Key Metrics:**
- Total applications sent
- Offers received
- Interviews in progress
- Profile views from companies

---

### 2. Admin Dashboard  
**Route:** `/admin`
**Login Route:** `/admin/login`
**Features:**
- Add and manage companies
- View student profiles and details
- Evaluate applications and results
- Bulk status updates for placement results
- Monitor company eligibility criteria

**Tabs:**
- Evaluate Results
- Add Company
- Student Details

---

### 3. Placement Coordinator Dashboard
**Route:** `/coordinator`
**Login Route:** `/coordinator/login`
**Features:**
- Overview of placement statistics
- Monitor recent applications
- Analyze student placement data
- View company information and positions
- Track placement rates and metrics

**Tabs:**
- Overview (Dashboard overview with placement rates)
- Recent Applications (Latest application statuses)
- Student Analytics (Placement data and trends)
- Company Info (Active companies and positions)

**Key Metrics:**
- Total students and placement rate
- Active companies
- Average package
- Student analytics (registered, active, average CGPA)

---

## Backend Setup

### 1. Create Coordinator Model
File: `Backend/src/models/coordinator.js`
- Email (unique)
- Password (hashed)
- Name
- Phone
- Department

### 2. Coordinator Authentication Controller
File: `Backend/src/controllers/admin/coordinatorAuth.controller.js`
- Login endpoint: `POST /coordinator/login`
- Get details endpoint: `GET /coordinator/me`

### 3. Token Verification Middleware
File: `Backend/middlewares/VerifyCoordinatorToken.js`
- Verifies JWT token for coordinator requests

### 4. Coordinator Routes
File: `Backend/src/routes/admin/coordinatorRoute.js`
- Post login route
- Get coordinator details route

### 5. Register Routes in app.js
```javascript
import coordinatorRoute from "./src/routes/admin/coordinatorRoute.js";
app.use("/api/coordinator", coordinatorRoute);
```

---

## Frontend Setup

### 1. Coordinator Context
File: `Frontend/src/context/CoordinatorAuthContext.js`
- Creates context for coordinator authentication state

### 2. Coordinator Auth Provider
File: `Frontend/src/context/CoordinatorAuthProvider.jsx`
- Manages coordinator login state
- Handles token management
- Auto logout on token expiry
- Persists authentication

### 3. Coordinator Routes Protection
Files:
- `Frontend/src/CoordinatorRoutes/CoordinatorPrivateRoute.jsx`
- `Frontend/src/CoordinatorRoutes/CoordinatorPublicRoute.jsx`

Implements:
- Access control based on login status
- Automatic redirect to login if not authenticated
- Redirect to dashboard if already logged in

### 4. Coordinator Login Page
File: `Frontend/src/CoordinatorPages/CoordinatorLogin.jsx`
- Email and password login form
- Error handling and validation
- Loading states

### 5. Coordinator Dashboard
File: `Frontend/src/CoordinatorPages/CoordinatorDashboard.jsx`
- Displays placement statistics
- Shows recent applications
- Analyzes student data
- Lists company information

### 6. Coordinator Navbar
File: `Frontend/src/CoordinatorPages/CoordinatorNavbar.jsx`
- Navigation for coordinator
- Logout functionality
- Theme toggle

### 7. Student Dashboard (New)
File: `Frontend/src/pages/StudentDashboard.jsx`
- Student-specific placement tracking
- Application progress monitoring
- Prep resources access
- Profile completion status

### 8. Updated App.jsx
- Added coordinator imports
- Added coordinator routes
- Integrated CoordinatorAuthProvider
- Updated navbar logic for 3 user types

---

## Authentication Flow

### Coordinator Login Flow
```
1. User enters email and password at /coordinator/login
2. Credentials sent to POST /api/coordinator/login
3. Backend validates and returns JWT token
4. Token stored in localStorage as "coordinatorToken"
5. CoordinatorAuthProvider decodes token and fetches coordinator data
6. User redirected to /coordinator dashboard
```

### Token Management
- **Expiry:** 7 days
- **Storage:** localStorage
- **Auto-logout:** Timer set based on token expiry
- **Refresh:** Not implemented (use 7-day expiry or implement refresh tokens)

---

## Database Seeding

To create test accounts, run these MongoDB queries:

### Create Admin Account
```javascript
db.admins.insertOne({
  email: "admin@alumni.com",
  password: await bcrypt.hash("admin123", 10)
})
```

### Create Coordinator Account
```javascript
db.coordinators.insertOne({
  email: "coordinator@alumni.com",
  password: await bcrypt.hash("coordinator123", 10),
  name: "John Doe",
  phone: "9876543210",
  department: "Placement Cell"
})
```

### Create Student Account (If testing student dashboard)
```javascript
db.students.insertOne({
  rollno: "001",
  name: "Jane Smith",
  email: "student@alumni.com",
  password: await bcrypt.hash("student123", 10),
  year: 4,
  semester: 8,
  branch: "CSE",
  cgpa: 8.5
})
```

---

## API Endpoints

### Coordinator Endpoints
```
POST   /api/coordinator/login          - Coordinator login
GET    /api/coordinator/me              - Get coordinator details (requires auth)
```

### Student Endpoints
```
POST   /api/auth/login                  - Student login
GET    /api/profile                     - Get student profile (requires auth)
```

### Admin Endpoints
```
POST   /api/admin/login                 - Admin login
GET    /api/admin/me                    - Get admin details (requires auth)
GET    /api/admin/student               - Get student details (requires auth)
POST   /api/admin/company               - Add company (requires auth)
```

---

## Color Scheme

### Dashboard Colors
- **Student:** Blue (#0ea5e9)
- **Admin:** Cyan (#0ea5e9)
- **Coordinator:** Purple (#8b5cf6)

### Status Badge Colors
- **Accepted/Complete:** Green (#10b981)
- **Pending/In Progress:** Yellow (#f59e0b)
- **Interview:** Blue (#0ea5e9)
- **Rejected:** Red (#ef4444)

---

## Environment Variables

Add to `.env` file:
```
MONGODB_URL=your_mongodb_connection_string
JWT_SECRET=your_secret_key
PORT=8080
FRONTEND_URL=http://localhost:5173
```

---

## File Structure

```
Frontend/
├── src/
│   ├── context/
│   │   ├── AuthContext.js
│   │   ├── AdminAuthContext.js
│   │   ├── CoordinatorAuthContext.js
│   │   ├── AdminAuthProvider.jsx
│   │   └── CoordinatorAuthProvider.jsx
│   ├── AdminPages/
│   │   ├── AdminHome.jsx
│   │   ├── AdminLogin.jsx
│   │   └── AdminNavbar.jsx
│   ├── AdminRoutes/
│   │   ├── AdminPrivateRoute.jsx
│   │   └── AdminPublicRoute.jsx
│   ├── CoordinatorPages/
│   │   ├── CoordinatorDashboard.jsx
│   │   ├── CoordinatorLogin.jsx
│   │   └── CoordinatorNavbar.jsx
│   ├── CoordinatorRoutes/
│   │   ├── CoordinatorPrivateRoute.jsx
│   │   └── CoordinatorPublicRoute.jsx
│   ├── pages/
│   │   └── StudentDashboard.jsx
│   └── App.jsx

Backend/
├── src/
│   ├── models/
│   │   ├── coordinator.js (NEW)
│   │   ├── admin.js
│   │   └── student.js
│   ├── controllers/
│   │   └── admin/
│   │       ├── coordinatorAuth.controller.js (NEW)
│   │       └── adminAuth.controller.js
│   └── routes/
│       └── admin/
│           ├── coordinatorRoute.js (NEW)
│           └── login.js
├── middlewares/
│   ├── VerifyCoordinatorToken.js (NEW)
│   └── VerifyAdminToken.js
└── app.js
```

---

## Common Issues & Solutions

### 1. Coordinator Login Not Working
**Solution:**
- Check if coordinator account exists in MongoDB
- Verify JWT_SECRET in .env matches backend and frontend
- Check token expiry in browser console

### 2. Routes Not Accessible
**Solution:**
- Verify CoordinatorAuthProvider is wrapping AppContent
- Check route paths match between App.jsx and navigation

### 3. Dark Mode Not Working
**Solution:**
- ThemeContext should be wrapping all components
- Check CSS dark: classes are properly defined

### 4. Navbar Not Changing
**Solution:**
- Ensure isCoordinatorRoute logic in AppContent is correct
- Check location.pathname includes "/coordinator"

---

## Testing the Implementation

### Test Coordinator Login
1. Open browser and go to `http://localhost:5173/coordinator/login`
2. Enter test credentials (from seeding)
3. Click Login
4. Should redirect to `/coordinator` dashboard
5. Verify all tabs work and display data

### Test 3-Way Navigation
1. Go to `/` (Student home)
2. Go to `/admin/login` (Admin login page)
3. Go to `/coordinator/login` (Coordinator login)
4. Verify each has correct navbar and styling

---

## Future Enhancements

1. **Dashboard Analytics**
   - Add charts and graphs using Chart.js or Recharts
   - Real-time statistics

2. **Data Export**
   - Export placement reports as PDF/Excel
   - Bulk student data export for admin

3. **Notifications**
   - Real-time notifications for application updates
   - Email notifications for important events

4. **Advanced Filtering**
   - Filter students by branch, CGPA, placement status
   - Filter companies by salary range, sector

5. **Interview Scheduling**
   - Schedule interviews directly from dashboard
   - Calendar integration

6. **Resume Management**
   - Centralized resume storage and management
   - Multiple resume versions

---

## Notes

- All passwords are securely hashed using bcrypt before storage
- JWT tokens expire after 7 days
- Protected routes require valid authentication token
- Each user type has isolated authentication context
- Real data integration can be added by replacing mock data with API calls
