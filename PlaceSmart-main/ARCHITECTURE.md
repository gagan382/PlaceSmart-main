# PlaceSmart - System Architecture Diagram

## Overall System Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         PLACESMART PLATFORM                                │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                               │
│                            FRONTEND (React + Vite)                           │
│                                                                               │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │                      App Component                                    │  │
│  │  ┌────────────────────────────────────────────────────────────────┐ │  │
│  │  │  ThemeProvider                                               │ │  │
│  │  │  ┌──────────────────────────────────────────────────────────┐ │ │  │
│  │  │  │  Router                                                 │ │ │  │
│  │  │  │  ┌────────────────────────────────────────────────────┐ │ │ │  │
│  │  │  │  │  AdminAuthProvider                                │ │ │ │  │
│  │  │  │  │  ┌──────────────────────────────────────────────┐ │ │ │ │  │
│  │  │  │  │  │  CoordinatorAuthProvider                    │ │ │ │ │  │
│  │  │  │  │  │  ┌────────────────────────────────────────┐ │ │ │ │ │  │
│  │  │  │  │  │  │  AppContent                           │ │ │ │ │ │  │
│  │  │  │  │  │  │  ├─ Navbar (Dynamic)                 │ │ │ │ │ │  │
│  │  │  │  │  │  │  └─ Routes                           │ │ │ │ │ │  │
│  │  │  │  │  │  └────────────────────────────────────────┘ │ │ │ │ │  │
│  │  │  │  │  └──────────────────────────────────────────────┘ │ │ │ │  │
│  │  │  │  └────────────────────────────────────────────────────┘ │ │ │  │
│  │  │  └──────────────────────────────────────────────────────────┘ │ │  │
│  │  └────────────────────────────────────────────────────────────────┘ │  │
│  └──────────────────────────────────────────────────────────────────────┘  │
│                                                                               │
│  ROUTES:                                                                     │
│  ┌─────────────────────┐  ┌────────────────────┐  ┌──────────────────────┐ │
│  │  STUDENT ROUTES    │  │  ADMIN ROUTES     │  │ COORDINATOR ROUTES   │ │
│  ├─────────────────────┤  ├────────────────────┤  ├──────────────────────┤ │
│  │ / (Home)           │  │ /admin/login      │  │ /coordinator/login   │ │
│  │ /login             │  │ /admin            │  │ /coordinator         │ │
│  │ /companies         │  │ (AdminHome)       │  │ (CoordinatorDash...)  │ │
│  │ /apply/:code       │  │                    │  │                      │ │
│  │ /profile           │  │ Features:          │  │ Features:            │ │
│  │ /applied-companies │  │ - Manage Students  │  │ - View Stats         │ │
│  │ /registration      │  │ - Add Companies    │  │ - Track Apps         │ │
│  │ /resources         │  │ - Evaluate Results │  │ - Analytics          │ │
│  │                    │  │                    │  │ - Company Info       │ │
│  └─────────────────────┘  └────────────────────┘  └──────────────────────┘ │
│                                                                               │
│  CONTEXT HIERARCHY:                                                          │
│  ┌─────────────────────┐  ┌────────────────────┐  ┌──────────────────────┐ │
│  │ AuthContext        │  │ AdminAuthContext  │  │ CoordinatorAuthCtx   │ │
│  │ - Student login    │  │ - Admin login     │  │ - Coordinator login  │ │
│  │ - Student data     │  │ - Admin data      │  │ - Coordinator data   │ │
│  │ - Auth state       │  │ - Auth state      │  │ - Auth state         │ │
│  │ - Token mgmt       │  │ - Token mgmt      │  │ - Token mgmt         │ │
│  └─────────────────────┘  └────────────────────┘  └──────────────────────┘ │
│                                                                               │
└─────────────────────────────────────────────────────────────────────────────┘
                                        ↓
                                  HTTP Requests
                                        ↓
┌─────────────────────────────────────────────────────────────────────────────┐
│                        BACKEND (Node.js + Express)                           │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                               │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │                      Route Handlers                                   │  │
│  │                                                                        │  │
│  │  ┌────────────────┐  ┌──────────────┐  ┌────────────────────────┐  │  │
│  │  │ Student Routes │  │ Admin Routes │  │  Coordinator Routes    │  │  │
│  │  ├────────────────┤  ├──────────────┤  ├────────────────────────┤  │  │
│  │  │ /auth/login    │  │ /admin/login │  │ /coordinator/login     │  │  │
│  │  │ /profile       │  │ /admin/me    │  │ /coordinator/me        │  │  │
│  │  │ /applications  │  │ /student/*   │  │                        │  │  │
│  │  │ /eligibility   │  │ /company/*   │  │ Middleware:            │  │  │
│  │  │                │  │ /results/*   │  │ VerifyCoordinatorToken │  │  │
│  │  │ Middleware:    │  │              │  │                        │  │  │
│  │  │ verifyToken    │  │ Middleware:  │  │                        │  │  │
│  │  │                │  │ VerifyAdmin  │  │                        │  │  │
│  │  │                │  │ Token        │  │                        │  │  │
│  │  └────────────────┘  └──────────────┘  └────────────────────────┘  │  │
│  └──────────────────────────────────────────────────────────────────────┘  │
│                                        ↓                                      │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │                    Controllers                                        │  │
│  │                                                                        │  │
│  │  ┌────────────────┐  ┌──────────────┐  ┌────────────────────────┐  │  │
│  │  │ auth.controller│  │ admin/       │  │ admin/coordinator      │  │  │
│  │  │                │  │ adminAuth    │  │ Auth.controller        │  │  │
│  │  │ - login        │  │ .controller  │  │                        │  │  │
│  │  │ - register     │  │              │  │ - login                │  │  │
│  │  │ - password     │  │ - login      │  │ - getCoordDetails      │  │  │
│  │  │   reset        │  │ - getDetails │  │                        │  │  │
│  │  │                │  │              │  │                        │  │  │
│  │  └────────────────┘  └──────────────┘  └────────────────────────┘  │  │
│  └──────────────────────────────────────────────────────────────────────┘  │
│                                        ↓                                      │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │                      MongoDB Models                                   │  │
│  │                                                                        │  │
│  │  ┌────────────┐  ┌──────────┐  ┌──────────────────┐                │  │
│  │  │  Student   │  │  Admin   │  │  Coordinator     │                │  │
│  │  ├────────────┤  ├──────────┤  ├──────────────────┤                │  │
│  │  │ rollno     │  │ email    │  │ email (unique)   │                │  │
│  │  │ name       │  │ password │  │ password (hashed)│                │  │
│  │  │ email      │  │          │  │ name             │                │  │
│  │  │ password   │  │          │  │ phone            │                │  │
│  │  │ cgpa       │  │          │  │ department       │                │  │
│  │  │ branch     │  │          │  │ createdAt        │                │  │
│  │  │ resume     │  │          │  │                  │                │  │
│  │  │ ...        │  │          │  │                  │                │  │
│  │  └────────────┘  └──────────┘  └──────────────────┘                │  │
│  └──────────────────────────────────────────────────────────────────────┘  │
│                                                                               │
└─────────────────────────────────────────────────────────────────────────────┘
                                        ↓
┌─────────────────────────────────────────────────────────────────────────────┐
│                         MONGODB DATABASE                                     │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                               │
│  Collections:                                                                │
│  ├── students        (Student documents with all fields)                    │
│  ├── admins          (Admin accounts - email & password)                    │
│  ├── coordinators    (Coordinator accounts - email, password, details)      │
│  ├── companies       (Company profiles with eligibility criteria)           │
│  ├── applications    (Student applications to companies)                    │
│  ├── results         (Interview results and final placement status)         │
│  └── preferences     (Student preference settings)                           │
│                                                                               │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Authentication & Authorization Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                    LOGIN FLOW                                    │
└─────────────────────────────────────────────────────────────────┘

COORDINATOR LOGIN FLOW:
┌──────────────────────┐
│ CoordinatorLogin.jsx │ (Form)
└──────────┬───────────┘
           │ Submit email + password
           ↓
┌──────────────────────────────────────┐
│ POST /api/coordinator/login          │
└──────────┬───────────────────────────┘
           │
           ↓ (Backend)
┌────────────────────────────────────────────────────────────┐
│ coordinatorAuth.controller.js                             │
│ 1. Find coordinator by email                              │
│ 2. Compare password with bcrypt                           │
│ 3. Generate JWT token (7d expiry)                         │
│ 4. Return token + coordinator data                        │
└────────────┬─────────────────────────────────────────────┘
             │ Return { token, coordinator }
             ↓
┌────────────────────────────────────────┐
│ CoordinatorAuthProvider                │
│ 1. Store token in localStorage         │
│ 2. Decode token for expiry time        │
│ 3. Setup auto-logout timer             │
│ 4. Fetch coordinator details           │
│ 5. Update context state                │
└────────────┬───────────────────────────┘
             │
             ↓ (Redirect)
┌──────────────────────────────────────────┐
│ /coordinator (CoordinatorDashboard)      │
│ ✅ Now authenticated and authorized      │
└──────────────────────────────────────────┘


PROTECTED ROUTE GUARD:
┌──────────────────────────────────────┐
│ CoordinatorPrivateRoute               │
│ Check: isCoordinatorLoggedIn?         │
├──────────────────────────────────────┤
│ YES ✅ → Render CoordinatorDashboard  │
│ NO  ❌ → Redirect to /coordinator/   │
│          login                       │
└──────────────────────────────────────┘


PUBLIC ROUTE GUARD:
┌──────────────────────────────────────┐
│ CoordinatorPublicRoute                │
│ Check: isCoordinatorLoggedIn?         │
├──────────────────────────────────────┤
│ YES ✅ → Redirect to /coordinator     │
│ NO  ❌ → Render CoordinatorLogin      │
└──────────────────────────────────────┘
```

---

## Token Management

```
┌─────────────────────────────────────────────────────────┐
│           JWT TOKEN LIFECYCLE                           │
└─────────────────────────────────────────────────────────┘

1. GENERATION
   ┌──────────────────────────────────────────────────────┐
   │ Backend generates JWT with:                          │
   │ - Payload: { id: coordinatorId, role: "coordinator" }│
   │ - Secret: process.env.JWT_SECRET                     │
   │ - Expiry: 7 days                                     │
   └──────────────────────────────────────────────────────┘

2. STORAGE
   ┌──────────────────────────────────────────────────────┐
   │ Browser localStorage stores:                         │
   │ Key: "coordinatorToken"                              │
   │ Value: "eyJhbGciOiJIUzI1NiIsInR5cCI..."             │
   └──────────────────────────────────────────────────────┘

3. USAGE IN REQUESTS
   ┌──────────────────────────────────────────────────────┐
   │ Every API request includes:                          │
   │ Headers: {                                           │
   │   "Authorization": "Bearer <token>"                  │
   │ }                                                    │
   └──────────────────────────────────────────────────────┘

4. VERIFICATION
   ┌──────────────────────────────────────────────────────┐
   │ Backend middleware checks:                           │
   │ - Token exists in header                            │
   │ - Token is valid (not tampered)                     │
   │ - Token not expired                                 │
   │ - Set req.coordinatorId for controller access      │
   └──────────────────────────────────────────────────────┘

5. EXPIRATION & AUTO-LOGOUT
   ┌──────────────────────────────────────────────────────┐
   │ CoordinatorAuthProvider sets timer:                  │
   │ - Calculate remaining time = expiry - now            │
   │ - setTimeout(() => logoutCoordinator(), remaining)   │
   │ - Show toast: "Session expired"                      │
   │ - Clear localStorage                                │
   │ - Update context state                              │
   │ - Redirect to login                                 │
   └──────────────────────────────────────────────────────┘
```

---

## Data Flow - Dashboard Display

```
COORDINATOR DASHBOARD DATA FLOW:

1. COMPONENT MOUNT
   CoordinatorDashboard.jsx
   └─ useEffect()

2. FETCH DATA (Mock currently)
   ├─ Fetch stats: { totalStudents, totalApplications, ... }
   └─ Fetch applications: [{ id, company, status, date }, ...]

3. UPDATE STATE
   setStats(mockStats)
   setRecentApplications(mockApplications)

4. RENDER TABS
   ├─ Overview Tab
   │  ├─ StatCard (Students, Companies, Applications, Placed)
   │  └─ Metrics (Placement Rate, Avg Package)
   │
   ├─ Recent Applications Tab
   │  └─ Table with: Student | Company | Status | Date
   │
   ├─ Student Analytics Tab
   │  ├─ Total Registered: 450
   │  ├─ Currently Active: 380
   │  └─ Avg CGPA: 7.8
   │
   └─ Company Info Tab
      └─ List with: Name | Positions | Salary | Department

5. DISPLAY WITH ANIMATIONS
   motion.div → opacity fade + slide animations
   Framer Motion effects for smooth transitions
```

---

## File Organization

```
FRONTEND_STRUCTURE:

src/
├── context/
│   ├── AuthContext.js              (Student auth context)
│   ├── AdminAuthContext.js         (Admin auth context)
│   ├── CoordinatorAuthContext.js   (Coordinator auth context) ✨ NEW
│   ├── AdminAuthProvider.jsx       (Admin provider)
│   ├── CoordinatorAuthProvider.jsx (Coordinator provider) ✨ NEW
│   └── ThemeContext.jsx
│
├── AdminPages/                      (Existing)
│   ├── AdminHome.jsx
│   ├── AdminLogin.jsx
│   └── AdminNavbar.jsx
│
├── AdminRoutes/
│   ├── AdminPrivateRoute.jsx
│   └── AdminPublicRoute.jsx
│
├── CoordinatorPages/                (NEW FOLDER)
│   ├── CoordinatorDashboard.jsx    ✨ NEW
│   ├── CoordinatorLogin.jsx        ✨ NEW
│   └── CoordinatorNavbar.jsx       ✨ NEW
│
├── CoordinatorRoutes/               (NEW FOLDER)
│   ├── CoordinatorPrivateRoute.jsx ✨ NEW
│   └── CoordinatorPublicRoute.jsx  ✨ NEW
│
├── pages/
│   ├── StudentDashboard.jsx        ✨ NEW
│   └── ... (existing student pages)
│
├── components/
│   ├── Navbar.jsx (Student)
│   └── ... (existing components)
│
└── App.jsx                          (✨ UPDATED)

BACKEND_STRUCTURE:

src/
├── models/
│   ├── student.js
│   ├── admin.js
│   └── coordinator.js              ✨ NEW
│
├── controllers/
│   ├── auth.controller.js
│   └── admin/
│       ├── adminAuth.controller.js
│       └── coordinatorAuth.controller.js ✨ NEW
│
├── routes/
│   ├── auth.js
│   └── admin/
│       ├── login.js
│       └── coordinatorRoute.js     ✨ NEW
│
├── middlewares/
│   ├── VerifyAdminToken.js
│   └── VerifyCoordinatorToken.js   ✨ NEW
│
└── app.js                           (✨ UPDATED)
```

---

## Security Model

```
┌─────────────────────────────────────────────────────────┐
│              THREE-TIER SECURITY                        │
└─────────────────────────────────────────────────────────┘

TIER 1: PASSWORD SECURITY
├─ bcrypt hashing (10 salt rounds)
├─ Never store plain text passwords
├─ Passwords are verified with bcrypt.compare()
└─ No password returned in API responses

TIER 2: TOKEN SECURITY
├─ JWT with HMAC signing
├─ Secret key from environment variable
├─ 7-day expiration
├─ Auto-logout on expiration
└─ Token validated on every protected request

TIER 3: ROUTE PROTECTION
├─ Private routes check authentication
├─ Public routes redirect if authenticated
├─ Middleware validates token before handler
├─ Role-based access control
└─ Unauthorized requests get 401/403 status


AUTHORIZATION MATRIX:

               Student  Admin  Coordinator
           ┌─────────┬──────┬─────────────┐
View Home  │    ✅   │  ❌  │      ❌     │
           ├─────────┼──────┼─────────────┤
Login      │    ✅   │  ✅  │      ✅     │
           ├─────────┼──────┼─────────────┤
Dashboard  │    ✅   │  ✅  │      ✅     │
           ├─────────┼──────┼─────────────┤
Mgmt Feat  │    ❌   │  ✅  │      ❌     │
           ├─────────┼──────┼─────────────┤
View Stats │    ❌   │  ❌  │      ✅     │
           ├─────────┼──────┼─────────────┤
Logout     │    ✅   │  ✅  │      ✅     │
           └─────────┴──────┴─────────────┘
```

---

## Key Technologies

```
FRONTEND:
├─ React 18+ (UI library)
├─ Vite (Build tool)
├─ Tailwind CSS (Styling)
├─ Framer Motion (Animations)
├─ React Router v6 (Navigation)
├─ Axios (HTTP client)
├─ lucide-react (Icons)
└─ jwt-decode (Token parsing)

BACKEND:
├─ Node.js + Express.js
├─ MongoDB (Database)
├─ Mongoose (ODM)
├─ JWT (Authentication)
├─ bcrypt (Password hashing)
├─ CORS (Cross-origin)
└─ dotenv (Environment config)

DEPLOYMENT READY:
├─ production-grade security
├─ Error handling middleware
├─ Input validation
├─ Rate limiting ready
└─ Scalable architecture
```

---

This completes the comprehensive system architecture for the PlaceSmart Three Dashboard System! 🚀
