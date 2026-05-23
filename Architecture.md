# 🏗️ LinkSnap — System Architecture Document

> Version: 1.0 | Stack: MERN | Type: Full-Stack Web Application

---

## 1. OVERVIEW

LinkSnap is a full-stack URL Shortener application built on the **MERN stack** (MongoDB, Express.js, React, Node.js). It allows users to shorten long URLs, track analytics per link, and manage all links from a central dashboard.

---

## 2. HIGH-LEVEL ARCHITECTURE

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT (Browser)                          │
│                                                                   │
│   React App (Vite)  →  React Router  →  Axios (REST calls)      │
│   Port: 5173                                                      │
└──────────────────────────────┬──────────────────────────────────┘
                                │ HTTP REST API (JSON)
                                │ Authorization: Bearer <JWT>
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                     SERVER (Node.js + Express)                    │
│                                                                   │
│   Rate Limiter → CORS → Routes → Middleware → Controllers        │
│   Port: 5000                                                      │
└──────────────────────────────┬──────────────────────────────────┘
                                │ Mongoose ODM
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                     DATABASE (MongoDB)                            │
│                                                                   │
│   Collections: users | urls | analytics                          │
│   Local: mongodb://localhost:27017/url-shortener                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## 3. FOLDER STRUCTURE (COMPLETE)

```
url-shortener/
│
├── client/                          ← React Frontend (Vite)
│   ├── index.html                   ← HTML entry point
│   ├── vite.config.js               ← Vite + proxy config
│   ├── package.json                 ← Frontend dependencies
│   ├── .env.example                 ← Frontend env template
│   └── src/
│       ├── main.jsx                 ← ReactDOM.render entry
│       ├── App.jsx                  ← Routes + Providers
│       ├── index.css                ← Global CSS variables + base styles
│       │
│       ├── context/
│       │   ├── AuthContext.jsx      ← JWT auth state (login/logout/user)
│       │   └── ThemeContext.jsx     ← Dark/Light mode toggle
│       │
│       ├── pages/
│       │   ├── LandingPage.jsx      ← Public home page
│       │   ├── LandingPage.module.css
│       │   ├── LoginPage.jsx        ← User login form
│       │   ├── RegisterPage.jsx     ← User register form
│       │   ├── AuthPage.module.css  ← Shared auth styles
│       │   ├── DashboardPage.jsx    ← Main authenticated page
│       │   ├── DashboardPage.module.css
│       │   ├── AnalyticsPage.jsx    ← Per-URL analytics detail
│       │   └── AnalyticsPage.module.css
│       │
│       ├── components/
│       │   ├── common/
│       │   │   ├── SkeletonCard.jsx          ← Loading placeholder
│       │   │   └── SkeletonCard.module.css
│       │   ├── dashboard/
│       │   │   ├── CreateUrlModal.jsx        ← Create new short link
│       │   │   ├── CreateUrlModal.module.css
│       │   │   ├── EditUrlModal.jsx          ← Edit existing link
│       │   │   ├── UrlCard.jsx               ← Single URL row card
│       │   │   └── UrlCard.module.css
│       │   └── analytics/
│       │       ├── OverviewChart.jsx         ← Area chart (dashboard)
│       │       ├── ClickTrendsChart.jsx      ← Bar chart (analytics page)
│       │       └── DonutChart.jsx            ← Pie chart (browser/device/OS)
│       │
│       ├── hooks/
│       │   └── useUrls.js           ← Custom hook: URL CRUD operations
│       │
│       ├── services/
│       │   └── api.js               ← Axios instance + all API calls
│       │
│       └── utils/
│           └── helpers.js           ← copyToClipboard, formatDate, exportCSV
│
└── server/                          ← Node.js + Express Backend
    ├── server.js                    ← App entry, middleware, routes setup
    ├── package.json                 ← Backend dependencies
    ├── .env.example                 ← Environment variable template
    │
    ├── config/
    │   └── db.js                    ← MongoDB connection (Mongoose)
    │
    ├── models/
    │   ├── User.js                  ← User schema (name, email, password)
    │   ├── Url.js                   ← URL schema (shortCode, clicks, expiry)
    │   └── Analytics.js             ← Click event schema (device, browser, OS)
    │
    ├── controllers/
    │   ├── authController.js        ← register(), login(), getProfile()
    │   ├── urlController.js         ← createUrl(), getAllUrls(), updateUrl(),
    │   │                               deleteUrl(), redirectUrl(), bulkCreate()
    │   └── analyticsController.js   ← getAnalytics(), getTrends(), getOverview()
    │
    ├── routes/
    │   ├── authRoutes.js            ← /api/auth/* routes
    │   ├── urlRoutes.js             ← /api/url/* routes
    │   └── analyticsRoutes.js       ← /api/analytics/* routes
    │
    └── middleware/
        ├── auth.js                  ← JWT verification (protect middleware)
        └── errorHandler.js          ← Global error handler
```

---

## 4. DATABASE DESIGN

### Collection 1: users
```
Field       Type      Description
─────────────────────────────────────────────
_id         ObjectId  Auto-generated primary key
name        String    User full name (2-50 chars)
email       String    Unique, lowercase, indexed
password    String    bcrypt hashed (12 salt rounds) - never returned in queries
createdAt   Date      Auto-timestamp
updatedAt   Date      Auto-timestamp
```

### Collection 2: urls
```
Field         Type      Description
─────────────────────────────────────────────────────
_id           ObjectId  Auto-generated primary key
userId        ObjectId  Reference → users._id (owner)
originalUrl   String    Full destination URL
shortCode     String    Unique 7-char NanoID code (indexed)
customAlias   String    Optional user-defined alias
qrCode        String    Base64 encoded QR image (data:image/png)
clicks        Number    Total click count (default: 0)
expiryDate    Date      Optional expiry (null = no expiry)
isActive      Boolean   Active/inactive flag (default: true)
lastVisited   Date      Timestamp of most recent click
createdAt     Date      Auto-timestamp
updatedAt     Date      Auto-timestamp
```

### Collection 3: analytics
```
Field           Type      Description
──────────────────────────────────────────────────────
_id             ObjectId  Auto-generated primary key
urlId           ObjectId  Reference → urls._id (indexed)
timestamp       Date      When the click happened
device          String    "mobile" | "desktop" | "tablet"
browser         String    "Chrome" | "Firefox" | "Safari" etc.
os              String    "Android" | "Windows" | "iOS" etc.
ipAddress       String    Visitor IP address
location        Object    { country, city } (optional)
referrer        String    Where the click came from ("Direct" if none)
createdAt       Date      Auto-timestamp
```

### Relationships
```
users ──(1 to many)──► urls
urls  ──(1 to many)──► analytics
```

---

## 5. API DESIGN (REST)

### Base URL: `http://localhost:5000`

### Authentication APIs
```
POST   /api/auth/register
       Body: { name, email, password }
       Response: { token, user }

POST   /api/auth/login
       Body: { email, password }
       Response: { token, user }

GET    /api/auth/profile
       Header: Authorization: Bearer <token>
       Response: { user }
```

### URL APIs
```
POST   /api/url/create
       Header: Authorization: Bearer <token>
       Body: { originalUrl, customAlias?, expiryDate? }
       Response: { url, shortUrl }

GET    /api/url/all?page=1&limit=8&search=
       Header: Authorization: Bearer <token>
       Response: { urls[], pagination }

PUT    /api/url/:id
       Header: Authorization: Bearer <token>
       Body: { originalUrl?, expiryDate? }
       Response: { url }

DELETE /api/url/:id
       Header: Authorization: Bearer <token>
       Response: { message }

POST   /api/url/bulk
       Header: Authorization: Bearer <token>
       Body: { urls: [url1, url2, ...] }
       Response: { results[] }

GET    /:shortCode          ← Public redirect
       Response: 301 redirect to originalUrl
```

### Analytics APIs
```
GET    /api/analytics/overview
       Header: Authorization: Bearer <token>
       Response: { totalUrls, totalClicks, topUrls[], recentTrend[] }

GET    /api/analytics/:id
       Header: Authorization: Bearer <token>
       Response: { url, totalClicks, browserStats[], deviceStats[], osStats[], recentVisits[] }

GET    /api/analytics/trends/:id
       Header: Authorization: Bearer <token>
       Response: { trends: [{ date, clicks }] }
```

---

## 6. AUTHENTICATION FLOW

```
REGISTER:
User fills form → Frontend validates → POST /api/auth/register
→ Backend validates (express-validator)
→ Check email exists
→ bcrypt.hash(password, 12)
→ Save to MongoDB
→ Generate JWT (7 days)
→ Return { token, user }
→ Frontend stores token in localStorage
→ Redirect to /dashboard

LOGIN:
User fills form → POST /api/auth/login
→ Find user by email
→ bcrypt.compare(password, hashedPassword)
→ Generate JWT
→ Return { token, user }
→ Frontend stores token in localStorage

PROTECTED REQUEST:
Frontend → axios interceptor adds header automatically
→ Authorization: Bearer eyJhbGci...
→ Backend auth.js middleware verifies JWT
→ Attaches req.user
→ Controller runs
```

---

## 7. URL REDIRECT FLOW

```
User clicks: http://localhost:5000/kR7mN2p
      ↓
Express route: GET /:shortCode
      ↓
urlController.redirectUrl()
      ↓
Find URL in MongoDB by shortCode
      ↓
Check: isActive = true? expiryDate passed?
      ↓
Parse User-Agent header (ua-parser-js)
→ Extract: browser, device, OS
      ↓
Create Analytics document in MongoDB
      ↓
Increment url.clicks by 1
Update url.lastVisited = now
      ↓
res.redirect(301, originalUrl)
      ↓
Browser goes to original destination
```

---

## 8. FRONTEND STATE MANAGEMENT

```
App
├── ThemeProvider (ThemeContext)
│   └── theme: "dark" | "light"
│       stored in localStorage
│
└── AuthProvider (AuthContext)
    ├── user: { id, name, email }
    ├── isAuthenticated: boolean
    ├── loading: boolean (initial token check)
    ├── login()
    ├── register()
    └── logout()

Per-page state:
DashboardPage → useUrls() hook
  ├── urls[]
  ├── pagination
  ├── loading
  ├── fetchUrls()
  ├── createUrl()
  ├── deleteUrl()
  └── updateUrl()
```

---

## 9. SECURITY MEASURES

```
1. PASSWORD HASHING
   bcrypt with 12 salt rounds
   Plain text password never stored

2. JWT AUTHENTICATION
   Token expires in 7 days
   Verified on every protected request
   Token stored in localStorage

3. RATE LIMITING
   Auth routes: 20 requests / 15 min
   API routes: 100 requests / 15 min
   Prevents brute force attacks

4. INPUT VALIDATION
   express-validator on all routes
   URL format validation
   Custom alias alphanumeric check

5. CORS PROTECTION
   Only CLIENT_URL allowed
   Blocks other origins

6. USER ISOLATION
   All URL queries filtered by userId
   Users cannot access other users' data
   DELETE checks userId ownership
```

---

## 10. TECH STACK SUMMARY

```
FRONTEND                          BACKEND
────────────────────              ────────────────────────
React 18                          Node.js v18+
React Router DOM v6               Express.js v4
Axios (HTTP client)               Mongoose ODM
React Hot Toast                   bcryptjs (password hash)
React Icons (Feather)             jsonwebtoken (JWT)
Recharts (charts)                 NanoID (short codes)
CSS Modules                       express-validator
Vite (build tool)                 express-rate-limit
                                  ua-parser-js (UA detect)
                                  node-qrcode (QR generate)
                                  morgan (HTTP logging)
                                  cors
                                  dotenv

DATABASE
────────────────────
MongoDB
Mongoose ODM
Collections: users, urls, analytics
```

---

## 11. ENVIRONMENT VARIABLES

### server/.env
```
PORT              → Express server port (5000)
MONGODB_URI       → MongoDB connection string
JWT_SECRET        → Secret key for signing JWT tokens
JWT_EXPIRE        → Token expiry duration (7d)
BASE_URL          → Backend URL (used in short URLs)
CLIENT_URL        → Frontend URL (used in CORS)
NODE_ENV          → development | production
```

### client/.env
```
VITE_API_URL      → Backend URL for Axios base URL
VITE_APP_NAME     → App display name
```

---

## 12. DEPLOYMENT ARCHITECTURE

```
PRODUCTION:

User Browser
    ↓ HTTPS
Vercel (Frontend)                 Render (Backend)
client/ → React build             server/ → Node.js
URL: https://linksnap.vercel.app  URL: https://linksnap.onrender.com
    ↓                                 ↓
    └─────── REST API calls ──────────┘
                                      ↓
                              MongoDB 
                              ( Database)
                             
```