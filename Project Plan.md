# 📋 LinkSnap — Project Plan Document

| Type: Hackathon Project | Stack: MERN

---

## 1. PROJECT OVERVIEW

| Field         | Details                                      |
|---------------|----------------------------------------------|
| Project Name  | LinkSnap — Smart URL Shortener               |
| Type          | Full-Stack Web Application                   |
| Stack         | MongoDB, Express.js, React, Node.js (MERN)   |
| Goal          | Shorten URLs + Track Analytics               |
| Target Users  | Students, Developers, Startups, Marketers    |

---

## 2. PROBLEM STATEMENT

Long URLs are hard to share, remember, and track. There is no easy way to know:
- How many people clicked your link
- What device or browser they used
- When they clicked it

**LinkSnap solves this** by providing a simple URL shortener with built-in analytics dashboard.

---

## 3. OBJECTIVES

- Allow users to register and login securely
- Shorten any long URL to a compact link
- Support custom aliases for branded links
- Generate QR codes automatically per link
- Track every click with device, browser, OS info
- Show analytics with charts on a dashboard
- Make all data private per user

---

## 4. SCOPE

### In Scope ✅
- User authentication (Register, Login, Logout)
- URL shortening with NanoID
- Custom alias support
- QR code generation
- Expiry date per link
- Dashboard with all user links
- Click analytics (browser, device, OS)
- Click trend charts (30 days)
- Search and filter links
- Pagination
- Dark / Light mode
- Responsive design (mobile + desktop)
- Skeleton loading states
- Toast notifications
- Export analytics as CSV
- Bulk URL creation

### Out of Scope ❌
- Email verification
- Password reset via email
- OAuth (Google / GitHub login)
- Team / workspace sharing
- Custom branded domains
- Payment / subscription plans

---

## 5. FUNCTIONAL REQUIREMENTS

### FR-01: User Registration
- User can sign up with name, email, password
- Password minimum 6 characters
- Email must be unique
- Password hashed with bcrypt before storing

### FR-02: User Login
- User can login with email + password
- JWT token generated on success (7 day expiry)
- Token stored in localStorage
- Invalid credentials show error message

### FR-03: Protected Routes
- Dashboard and Analytics pages require login
- Unauthenticated users redirected to /login
- JWT verified on every API request

### FR-04: Create Short URL
- User enters long URL
- URL format validated (must include https://)
- Optional custom alias (3-20 alphanumeric chars)
- Optional expiry date
- NanoID generates unique 7-character short code
- QR code auto-generated and stored
- Short URL format: http://localhost:5000/{shortCode}

### FR-05: Dashboard
- Shows all URLs created by logged-in user only
- Each URL shows: original URL, short URL, clicks, last visited, created date
- Paginated (8 per page)
- Search by URL or short code
- Copy, Edit, Delete, Analytics buttons per URL

### FR-06: Edit URL
- User can update the original destination URL
- User can update or clear expiry date
- QR code regenerated if URL changes

### FR-07: Delete URL
- User can delete their own URL
- All associated analytics deleted too
- Confirmation required before delete

### FR-08: URL Redirect
- Anyone visits http://localhost:5000/{shortCode}
- Server checks if URL is active and not expired
- Server records analytics (device, browser, OS, IP)
- Server increments click count
- Server redirects (301) to original URL

### FR-09: Analytics
- Per-URL page shows:
  - Total clicks
  - Click trend chart (last 30 days bar chart)
  - Browser breakdown (donut chart)
  - Device breakdown (donut chart)
  - OS breakdown (donut chart)
  - Recent 10 visits table
  - QR code download
  - Export visits as CSV

### FR-10: Dark / Light Mode
- Toggle button in navbar and dashboard
- Preference saved in localStorage
- Applied via CSS variables

---

## 6. NON-FUNCTIONAL REQUIREMENTS

| Requirement   | Implementation                              |
|---------------|---------------------------------------------|
| Security      | bcrypt hashing, JWT auth, rate limiting      |
| Performance   | MongoDB indexes on shortCode and urlId       |
| Scalability   | Stateless JWT, modular architecture          |
| Usability     | Responsive design, skeleton loaders, toasts  |
| Maintainability| CSS Modules, context separation, hooks      |
| Validation    | express-validator backend + frontend checks  |

---

## 7. SYSTEM MODULES

### Module 1: Authentication
```
Files:
  server/controllers/authController.js
  server/routes/authRoutes.js
  server/middleware/auth.js
  server/models/User.js
  client/src/context/AuthContext.jsx
  client/src/pages/LoginPage.jsx
  client/src/pages/RegisterPage.jsx

Responsibilities:
  - Register new user
  - Login with email/password
  - Hash passwords with bcrypt
  - Generate and verify JWT
  - Protect backend routes
  - Maintain auth state in frontend
```

### Module 2: URL Management
```
Files:
  server/controllers/urlController.js
  server/routes/urlRoutes.js
  server/models/Url.js
  client/src/hooks/useUrls.js
  client/src/components/dashboard/CreateUrlModal.jsx
  client/src/components/dashboard/EditUrlModal.jsx
  client/src/components/dashboard/UrlCard.jsx

Responsibilities:
  - Create short URL (NanoID + QR)
  - List user URLs (paginated + search)
  - Update URL destination
  - Delete URL + analytics
  - Handle redirect with analytics tracking
  - Bulk URL creation
```

### Module 3: Analytics
```
Files:
  server/controllers/analyticsController.js
  server/routes/analyticsRoutes.js
  server/models/Analytics.js
  client/src/pages/AnalyticsPage.jsx
  client/src/components/analytics/OverviewChart.jsx
  client/src/components/analytics/ClickTrendsChart.jsx
  client/src/components/analytics/DonutChart.jsx

Responsibilities:
  - Record click event (device, browser, OS, IP)
  - Aggregate browser/device/OS stats
  - Generate 30-day click trends
  - Dashboard overview stats
  - Export analytics as CSV
```

### Module 4: UI / Theme
```
Files:
  client/src/context/ThemeContext.jsx
  client/src/index.css
  client/src/pages/LandingPage.jsx
  client/src/components/common/SkeletonCard.jsx

Responsibilities:
  - Dark/Light mode toggle
  - CSS variables for theming
  - Landing page with hero, features, stats
  - Skeleton loading states
  - Toast notifications
```

---

## 8. TECH CONSTRAINTS MAPPING

| Constraint                          | How We Satisfy It                                    |
|-------------------------------------|------------------------------------------------------|
| Frontend: React                     | React 18 with Vite, React Router DOM v6              |
| Backend: Node.js (Express)          | Express.js v4 with modular routes and controllers    |
| Database: MongoDB                   | MongoDB with Mongoose ODM, 3 collections             |
| Use REST APIs                       | All communication via HTTP REST (JSON)               |
| Server-side redirect handling       | Express GET /:shortCode → res.redirect()             |
| Environment variables               | dotenv, server/.env and client/.env                  |
| Passwords must be hashed            | bcryptjs with 12 salt rounds, pre-save hook          |
| Analytics stored in database        | Analytics collection, one document per click         |
| Proper backend validation           | express-validator on all routes                      |
| No external URL shortening service  | NanoID generates codes internally, no Bitly/TinyURL  |
| UI libraries allowed if documented  | Recharts, React Icons, React Hot Toast — all in README|

---

## 9. DATA FLOW DIAGRAMS

### User Registration Flow
```
[User fills form]
      ↓
[Frontend validates: name, email, password length]
      ↓
[POST /api/auth/register]
      ↓
[express-validator checks backend]
      ↓
[Check email not already in DB]
      ↓
[bcrypt.hash(password, 12)]
      ↓
[User.create({ name, email, hashedPassword })]
      ↓
[jwt.sign({ id }, JWT_SECRET, { expiresIn: '7d' })]
      ↓
[Return { token, user }]
      ↓
[localStorage.setItem('token', token)]
      ↓
[Navigate to /dashboard]
```

### URL Shortening Flow
```
[User enters long URL + optional alias + optional expiry]
      ↓
[Frontend validates URL format]
      ↓
[POST /api/url/create  + Bearer token header]
      ↓
[auth middleware verifies JWT → attaches req.user]
      ↓
[Validate URL format with new URL()]
      ↓
[customAlias? Check if taken : nanoid(7)]
      ↓
[QRCode.toDataURL(shortUrl) → base64 string]
      ↓
[Url.create({ userId, originalUrl, shortCode, qrCode, expiryDate })]
      ↓
[Return { url, shortUrl: BASE_URL/shortCode }]
      ↓
[Dashboard updates with new URL card]
```

### Click Redirect Flow
```
[Visitor clicks: http://localhost:5000/kR7mN2p]
      ↓
[Express: GET /:shortCode → redirectUrl()]
      ↓
[Url.findOne({ shortCode: 'kR7mN2p', isActive: true })]
      ↓
[Check expiryDate not passed]
      ↓
[ua-parser-js parses User-Agent header]
  → browser = "Chrome"
  → device  = "mobile"
  → os      = "Android"
      ↓
[Analytics.create({ urlId, browser, device, os, ipAddress, timestamp })]
      ↓
[Url.findByIdAndUpdate → clicks+1, lastVisited=now]
      ↓
[res.redirect(originalUrl)]
      ↓
[Visitor lands on original page]
```

---

## 10. UI PAGES SUMMARY

| Page           | Route            | Auth  | Description                              |
|----------------|------------------|-------|------------------------------------------|
| Landing        | /                | No    | Hero, features, CTA, stats               |
| Login          | /login           | No    | Email + password login form              |
| Register       | /register        | No    | Name + email + password register form    |
| Dashboard      | /dashboard       | Yes   | Stats, charts, URL list, search, paginate|
| Analytics      | /analytics/:id   | Yes   | Per-URL charts, visits table, QR code    |

---

## 11. COMPONENT TREE

```
App
├── ThemeProvider
└── AuthProvider
    └── Router
        ├── LandingPage (/)
        │   ├── Navbar
        │   ├── Hero Section
        │   ├── Stats Section
        │   ├── Features Section
        │   ├── CTA Section
        │   └── Footer
        │
        ├── LoginPage (/login)
        ├── RegisterPage (/register)
        │
        ├── DashboardPage (/dashboard)  [Protected]
        │   ├── Sidebar
        │   ├── Topbar
        │   ├── Stats Cards (3x)
        │   ├── OverviewChart
        │   ├── Search Input
        │   ├── UrlCard (per URL)
        │   │   ├── EditUrlModal (conditional)
        │   │   └── Action Buttons
        │   ├── SkeletonCard (loading)
        │   ├── Pagination
        │   └── CreateUrlModal (conditional)
        │
        └── AnalyticsPage (/analytics/:id)  [Protected]
            ├── Back Button
            ├── URL Info Header
            ├── Stats Cards (3x)
            ├── ClickTrendsChart
            ├── DonutChart × 3 (browser, device, OS)
            ├── Recent Visits Table
            └── QR Code Card
```

---

## 12. PACKAGES USED

### Backend Packages

| Package              | Version  | Purpose                                    |
|----------------------|----------|--------------------------------------------|
| express              | ^4.18.2  | Web framework                              |
| mongoose             | ^8.0.3   | MongoDB ODM                                |
| bcryptjs             | ^2.4.3   | Password hashing                           |
| jsonwebtoken         | ^9.0.2   | JWT generation and verification            |
| nanoid               | ^3.3.7   | Short code generation (URL-safe)           |
| qrcode               | ^1.5.3   | QR code generation (base64)                |
| express-validator    | ^7.0.1   | Input validation                           |
| express-rate-limit   | ^7.1.5   | Rate limiting (brute force protection)     |
| ua-parser-js         | ^1.0.37  | Parse browser, device, OS from user-agent  |
| cors                 | ^2.8.5   | Cross-origin resource sharing              |
| dotenv               | ^16.3.1  | Environment variable loading               |
| morgan               | ^1.10.0  | HTTP request logging (dev only)            |
| nodemon              | ^3.0.2   | Auto-restart server in development         |

### Frontend Packages

| Package              | Version  | Purpose                                    |
|----------------------|----------|--------------------------------------------|
| react                | ^18.2.0  | UI library                                 |
| react-dom            | ^18.2.0  | React DOM rendering                        |
| react-router-dom     | ^6.21.0  | Client-side routing                        |
| axios                | ^1.6.2   | HTTP client for API calls                  |
| recharts             | ^2.10.3  | Chart components (Area, Bar, Pie)          |
| react-icons          | ^4.12.0  | Icon library (Feather icons used)          |
| react-hot-toast      | ^2.4.1   | Toast notification system                  |
| vite                 | ^5.0.8   | Build tool and dev server                  |
| @vitejs/plugin-react | ^4.2.1   | Vite plugin for React JSX                  |

---

## 13. DEVELOPMENT SETUP STEPS

```
Step 1: Clone / Extract project
─────────────────────────────
unzip url-shortener.zip
cd url-shortener

Step 2: Setup Backend
─────────────────────────────
cd server
npm install
cp .env.example .env

Edit .env:
  MONGODB_URI=mongodb://localhost:27017/url-shortener
  JWT_SECRET=AnyRandomSecretString123
  BASE_URL=http://localhost:5000
  CLIENT_URL=http://localhost:5173

npm run dev

Expected output:
  ✅ MongoDB Connected: localhost
  🚀 Server running on port 5000

Step 3: Setup Frontend
─────────────────────────────
cd ../client
npm install
cp .env.example .env

Edit .env:
  VITE_API_URL=http://localhost:5000

npm run dev

Expected output:
  ➜ Local: http://localhost:5173/

Step 4: Open Browser
─────────────────────────────
http://localhost:5173
```

---

## 14. TESTING CHECKLIST

### Auth
- [ ] Register with valid data → success toast, redirect to dashboard
- [ ] Register with existing email → error message
- [ ] Login with correct credentials → dashboard loads
- [ ] Login with wrong password → error message
- [ ] Access /dashboard without login → redirected to /login
- [ ] Logout → redirected to landing page

### URL
- [ ] Create URL without https:// → validation error
- [ ] Create URL with valid https:// → short URL generated
- [ ] Create URL with custom alias → alias used as short code
- [ ] Create URL with existing alias → error "alias taken"
- [ ] Copy short URL button → clipboard updated, toast shown
- [ ] Click short URL in browser → redirected to original URL
- [ ] Delete URL → removed from list
- [ ] Edit URL → original URL updated

### Analytics
- [ ] Click short URL → click count increments
- [ ] Analytics page → charts visible
- [ ] Export CSV → file downloaded

---

## 15. DEPLOYMENT PLAN

### Step 1: Push to GitHub
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/username/url-shortener.git
git push -u origin main
```

## 16. FUTURE IMPROVEMENTS

| Feature                    | Priority | Effort |
|----------------------------|----------|--------|
| Email verification         | High     | Medium |
| Password reset via email   | High     | Medium |
| Google OAuth login         | Medium   | Medium |
| Geolocation tracking       | Medium   | Low    |
| Custom branded domains     | Low      | High   |
| Team/workspace support     | Low      | High   |
| API key access             | Medium   | Medium |
| Webhook on click events    | Low      | Medium |
| Link-in-bio page builder   | Low      | High   |
| Click heatmaps             | Low      | High   |

---

*Document prepared for Hackathon submission — LinkSnap v1.0*