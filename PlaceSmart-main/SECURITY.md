# PlaceSmart - Security Implementation Guide

## Overview
This document outlines the comprehensive security measures implemented in the PlaceSmart placement management system.

---

## 1. Authentication & Authorization ✅

### JWT (JSON Web Tokens)
- **Implementation**: Token-based authentication for student, admin, and coordinator roles
- **Expiry**: 7-day token expiration
- **Secure Token Storage**: Stored in browser localStorage (for frontend)
- **Token Verification**: All protected routes require valid JWT token
- **Auto-Logout**: Session automatically expires after token expiration

### Role-Based Access Control (RBAC)
- **Student Routes**: `/api/auth`, `/api/profile`, `/api/companies`, `/api/apply`
- **Admin Routes**: `/api/admin/*` (protected with admin token)
- **Coordinator Routes**: `/api/coordinator/*` (protected with coordinator token)
- **Route Guards**: Frontend PrivateRoute, AdminPrivateRoute, CoordinatorPrivateRoute components

---

## 2. Password Security ✅

### Password Hashing
- **Algorithm**: bcrypt with 10 salt rounds
- **Implementation**: All passwords are hashed before storage
- **Comparison**: Secure bcrypt comparison during login (prevents timing attacks)
- **No Plain Text**: Passwords are never returned in API responses

### Password Reset
- **Token**: Cryptographically secure reset token (32 bytes)
- **Expiry**: Reset tokens expire in 10 minutes
- **Email Verification**: Reset link sent to registered email
- **One-Time Use**: Each reset token is valid only once

---

## 3. Input Validation & Sanitization ✅ (NEW)

### Joi Schema Validation
All user inputs are validated using Joi schemas before processing:

#### Login Validation
```javascript
{
  rollno: String (required, alphanumeric),
  password: String (required, min 6 chars)
}
```

#### Registration Validation
```javascript
{
  no_of_internships: Number (required, min 0),
  sector_of_interest: JSON Array (required, valid array)
}
```

#### Update Preferences Validation
```javascript
{
  internship: Number (optional, min 0),
  sector_of_interest: JSON Array (optional, valid array)
}
```

### Sanitization
- **Unknown Fields**: Removed from request body
- **Type Coercion**: Invalid types rejected
- **String Trimming**: Whitespace removed from inputs
- **JSON Parsing**: Strict validation of JSON arrays

### Validation Response
Errors return 400 status with detailed error messages:
```json
{
  "message": "Validation error",
  "errors": ["Roll number is required", "Password must be at least 6 characters"]
}
```

---

## 4. Account Lockout Protection ✅ (NEW)

### Brute Force Attack Prevention
- **Max Failed Attempts**: 5 consecutive failed login attempts
- **Lockout Duration**: 30 minutes
- **Tracking**: Failed attempts stored in Student model

### Implementation Details
```javascript
// Fields in Student Schema
failedLoginAttempts: Number (default: 0)
accountLockedUntil: Date (default: null)
```

### Login Flow with Lockout
1. Check if account is locked
2. If locked, return 403 with remaining lock time
3. On failed password, increment failedLoginAttempts
4. After 5 attempts, lock account for 30 minutes
5. On successful login, reset failedLoginAttempts to 0

### User Feedback
```json
{
  "message": "Invalid Roll Number or Password",
  "remainingAttempts": 2
}
```

When locked:
```json
{
  "message": "Account is locked due to too many failed login attempts. Try again in 28 minutes."
}
```

---

## 5. Request Logging & Audit Trail ✅ (NEW)

### Access Logging
All HTTP requests are logged to `/logs/access.log`:
```
127.0.0.1 - - [17/Feb/2026:10:45:23] "POST /api/auth/login HTTP/1.1" 200 256 "-" "Mozilla/5.0..." - 45 ms
```

**Fields Logged**:
- Client IP address
- HTTP method
- Request path
- HTTP version
- Response status code
- Response size
- User agent
- Response time

### Security Event Logging
All security events logged to `/logs/security.log`:
```
[2026-02-17T10:45:23.123Z] [SECURITY] Successful login {"rollno": "001", "userId": "507f1f77bcf86cd799439011"}
[2026-02-17T10:46:15.456Z] [SECURITY] Failed login attempt {"rollno": "002", "attempts": 1, "remainingAttempts": 4}
[2026-02-17T10:47:30.789Z] [SECURITY] Account locked after max failed attempts {"rollno": "002", "attempts": 5, "lockedUntil": "2026-02-17T11:17:30.789Z"}
```

### Error Logging
All errors logged to `/logs/error.log` with context:
```
[2026-02-17T10:50:00.000Z] [ERROR] Database connection failed {...}
```

---

## 6. Protected APIs

### Backend API Protection
All sensitive endpoints require JWT token in Authorization header:
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Protected Student Routes
- `GET /api/me` - Get current user profile
- `POST /api/register` - Complete registration
- `PUT /api/update-preferences` - Update preferences
- `POST /api/apply` - Apply to company
- `GET /api/applied-companies` - View applications

### Protected Admin Routes
- `GET /api/admin/*` - All admin operations
- `POST /api/admin/company` - Add company
- `GET /api/admin/student/*` - View students

### Protected Coordinator Routes
- `GET /api/coordinator/*` - All coordinator operations
- `GET /api/coordinator/dashboard` - View dashboard

---

## 7. Environment Variable Protection ✅

### Sensitive Configurations
All sensitive data stored in `.env` file (never committed):
```
JWT_SECRET=your-secret-key
MONGODB_URL=mongodb://...
CLOUDINARY_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
FRONTEND_URL=http://localhost:5173
```

### Database Credentials
- MongoDB connection string encrypted
- Never exposed in version control
- Environment-specific configurations

### API Keys
- Cloudinary API credentials secured
- SendGrid email API key protected
- JWT_SECRET kept confidential

---

## 8. CORS Configuration

### Cross-Origin Resource Sharing
```javascript
cors({
  origin: "*",  // In production, restrict to specific domains
  credentials: true
})
```

**Recommendation for Production**:
```javascript
cors({
  origin: ["https://yourdomain.com"],
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"]
})
```

---

## 9. Data Protection

### Student Data Security
- Passwords hashed with bcrypt
- Sensitive fields validated before storage
- Demo mode prevents accidental DB access
- Email addresses validated and unique

### Resume Handling
- Files uploaded to Cloudinary (not local server)
- PDF only allowed (validated on frontend & backend)
- Max file size: 5MB
- Temporary files deleted after upload

---

## 10. Security Best Practices Implemented

### ✅ Implemented
1. **JWT Authentication** - Stateless, scalable auth
2. **Password Hashing** - bcrypt with 10 salt rounds
3. **Role-Based Access Control** - Separate routes for roles
4. **Input Validation** - Joi schemas for all endpoints
5. **Account Lockout** - Prevent brute force attacks
6. **Request Logging** - Audit trail of all API access
7. **Security Event Logging** - Track login attempts, auth events
8. **Environment Variables** - Sensitive data protection
9. **Token Expiration** - 7-day auto-logout
10. **Error Handling** - Proper HTTP status codes

### 📋 Recommended for Production
1. **HTTPS/TLS** - Use SSL certificates
2. **Rate Limiting** - Limit requests per IP
3. **HSTS Headers** - Enforce HTTPS
4. **CSP Headers** - Content Security Policy
5. **X-Frame-Options** - Prevent clickjacking
6. **CORS Hardening** - Restrict to known origins
7. **API Versioning** - v1, v2 endpoints
8. **Database Encryption** - At-rest encryption
9. **Secrets Manager** - AWS Secrets, HashiCorp Vault
10. **Security Headers** - Helmet.js middleware

---

## 11. Log File Locations

### Access Logs
```
Backend/logs/access.log
```
Contains all HTTP requests with timestamps and response times.

### Security Logs
```
Backend/logs/security.log
```
Contains authentication events, failed attempts, account lockouts.

### Error Logs
```
Backend/logs/error.log
```
Contains application errors and exceptions.

---

## 12. Testing Security Features

### Test Account Lockout
```bash
# Attempt login 5 times with wrong password (or via API)
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"rollno":"001", "password":"wrongpassword"}'

# On 5th attempt, account locks for 30 minutes
```

### Test Input Validation
```bash
# Missing required field
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"rollno":"001"}'

# Response: 400 Validation error
```

### View Logs
```bash
# Check access logs
tail -f Backend/logs/access.log

# Check security logs
tail -f Backend/logs/security.log

# Check error logs
tail -f Backend/logs/error.log
```

---

## 13. Security Configuration Summary

| Feature | Status | Implementation |
|---------|--------|-----------------|
| JWT Authentication | ✅ | 7-day expiry, automatic logout |
| Password Hashing | ✅ | bcrypt, 10 rounds |
| Input Validation | ✅ | Joi schema validation |
| Account Lockout | ✅ | 5 attempts, 30 min lockout |
| Request Logging | ✅ | Morgan + file logging |
| Security Events | ✅ | Custom event logger |
| RBAC | ✅ | Student/Admin/Coordinator roles |
| Environment Variables | ✅ | .env file protection |
| Error Handling | ✅ | Proper HTTP status codes |
| Protected APIs | ✅ | JWT verification |

---

## 14. Future Enhancements

- [ ] Two-Factor Authentication (2FA)
- [ ] Rate Limiting per IP address
- [ ] HSTS & Security Headers (Helmet.js)
- [ ] Database encryption at rest
- [ ] API versioning (v1, v2)
- [ ] Secrets management (Vault, AWS Secrets Manager)
- [ ] WAF (Web Application Firewall)
- [ ] SIEM (Security Information & Event Management)
- [ ] Vulnerability scan automation
- [ ] Disaster recovery & backup strategy

---

## 15. Compliance & Standards

- **OWASP Top 10**: Addresses major web vulnerabilities
- **GDPR**: Email collected for password reset
- **Data Protection**: Passwords hashed, PII in secure storage
- **Session Management**: Secure JWT implementation
- **Error Handling**: No sensitive info in error messages

---

**Last Updated**: February 17, 2026  
**Version**: 1.0  
**Author**: Security Implementation Team
