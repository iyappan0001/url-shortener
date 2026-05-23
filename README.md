# 🔗 LinkSnap — Smart URL Shortener

> Simplify and track your links smarter.

A full-stack MERN URL Shortener application with analytics, QR code generation, custom aliases, and a beautiful responsive dashboard.


## ✨ Features

### Authentication
- ✅ JWT-based secure authentication
- ✅ Password hashing with bcrypt (12 salt rounds)
- ✅ Protected routes (frontend + backend)
- ✅ Session persistence via localStorage
- ✅ Register / Login / Logout

### URL Management
- ✅ Shorten long URLs instantly
- ✅ Custom alias support (e.g. `lnksnp.io/my-link`)
- ✅ QR Code generation (auto-generated per link)
- ✅ Optional expiry date per link
- ✅ Edit original URL
- ✅ Delete URL (with analytics cleanup)
- ✅ Copy to clipboard button
- ✅ Bulk URL creation via API

### Dashboard
- ✅ Paginated URL table (8 per page)
- ✅ Search/filter links
- ✅ Per-link: clicks, last visited, created date
- ✅ Edit and delete actions
- ✅ One-click analytics button
- ✅ Overview stats cards
- ✅ Weekly click trends chart

### Analytics
- ✅ Total click count
- ✅ Click trend chart (last 30 days)
- ✅ Browser breakdown (donut chart)
- ✅ Device breakdown (donut chart)
- ✅ OS breakdown (donut chart)
- ✅ Recent 10 visits table
- ✅ Export analytics as CSV
- ✅ QR code download

### UI/UX
- ✅ Dark / Light mode toggle
- ✅ Responsive design (mobile + desktop)
- ✅ Skeleton loading states
- ✅ Toast notifications
- ✅ Animated transitions

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 18, React Router DOM v6, Axios |
| **Styling** | CSS Modules, CSS Variables |
| **Charts** | Recharts |
| **Icons** | React Icons (Feather) |
| **Notifications** | React Hot Toast |
| **Backend** | Node.js, Express.js |
| **Auth** | JWT (jsonwebtoken), bcryptjs |
| **Database** | MongoDB, Mongoose ODM |
| **Short Codes** | NanoID |
| **QR Codes** | node-qrcode |
| **Validation** | express-validator |
| **Security** | express-rate-limit, CORS |
| **Build Tool** | Vite |

---

## 📁 Project Structure

```
url-shortener/
├── client/                     # React Frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/         # Shared components (Skeleton, etc.)
│   │   │   ├── dashboard/      # URL card, Create/Edit modals
│   │   │   └── analytics/      # Charts (Area, Bar, Donut)
│   │   ├── context/            # AuthContext, ThemeContext
│   │   ├── hooks/              # useUrls custom hook
│   │   ├── pages/              # LandingPage, Login, Register, Dashboard, Analytics
│   │   ├── services/           # Axios API service layer
│   │   ├── utils/              # Helper functions (copy, format, export)
│   │   ├── App.jsx             # Root component + routing
│   │   ├── main.jsx            # React entry point
│   │   └── index.css           # Global styles + CSS variables
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
└── server/                     # Node.js + Express Backend
    ├── config/
    │   └── db.js               # MongoDB connection
    ├── controllers/
    │   ├── authController.js   # Register, Login, Profile
    │   ├── urlController.js    # CRUD + redirect + bulk
    │   └── analyticsController.js  # Stats, trends, overview
    ├── middleware/
    │   ├── auth.js             # JWT protect middleware
    │   └── errorHandler.js     # Global error handler
    ├── models/
    │   ├── User.js             # User schema
    │   ├── Url.js              # URL schema
    │   └── Analytics.js        # Click analytics schema
    ├── routes/
    │   ├── authRoutes.js
    │   ├── urlRoutes.js
    │   └── analyticsRoutes.js
    ├── server.js               # Express app entry point
    └── package.json
```

---

## 🚀 Installation & Setup

### Prerequisites
- Node.js v18+
- MongoDB Atlas account (or local MongoDB)
- Git

### 1. Clone the repository

```bash
git clone https://github.com/yourusername/url-shortener.git
cd url-shortener
```

### 2. Setup the Backend

```bash
cd server
npm install

# Create environment file
cp .env.example .env
# Edit .env with your values (see Environment Variables section)

npm run dev   # Starts on http://localhost:5000
```

### 3. Setup the Frontend

```bash
cd client
npm install

# Create environment file
cp .env.example .env
# Set VITE_API_URL=http://localhost:5000

npm run dev   # Starts on http://localhost:5173
```

---

## ⚙️ Environment Variables

### Backend (`server/.env`)

```env
PORT=5000
MONGODB_URI=mongodb+srv://<user>:<pass>@cluster0.xxxxx.mongodb.net/url-shortener
JWT_SECRET=your_super_secret_jwt_key_min_32_chars
JWT_EXPIRE=7d
BASE_URL=http://localhost:5000
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

### Frontend (`client/.env`)

```env
VITE_API_URL=http://localhost:5000
VITE_APP_NAME=LinkSnap
```

---

## 📡 API Documentation

### Auth Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | ❌ | Register new user |
| POST | `/api/auth/login` | ❌ | Login user, returns JWT |
| GET | `/api/auth/profile` | ✅ | Get current user profile |

### URL Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/url/create` | ✅ | Create short URL |
| GET | `/api/url/all` | ✅ | Get all user URLs (paginated) |
| PUT | `/api/url/:id` | ✅ | Update URL |
| DELETE | `/api/url/:id` | ✅ | Delete URL + analytics |
| POST | `/api/url/bulk` | ✅ | Bulk create URLs |
| GET | `/:shortCode` | ❌ | Redirect to original URL |

### Analytics Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/analytics/overview` | ✅ | User-level overview stats |
| GET | `/api/analytics/:id` | ✅ | Per-URL analytics |
| GET | `/api/analytics/trends/:id` | ✅ | 30-day click trends |

### Query Parameters for `GET /api/url/all`

| Param | Type | Default | Description |
|-------|------|---------|-------------|
| `page` | number | 1 | Page number |
| `limit` | number | 10 | Items per page |
| `search` | string | — | Search in URL/code |

---

## 🌐 Deployment

### Backend → Render

1. Push code to GitHub
2. Create new Web Service on [render.com](https://render.com)
3. Root directory: `server`
4. Build command: `npm install`
5. Start command: `node server.js`
6. Add all environment variables from `.env`

### Frontend → Vercel

1. Push code to GitHub
2. Import project on [vercel.com](https://vercel.com)
3. Root directory: `client`
4. Framework preset: Vite
5. Add environment variable: `VITE_API_URL=https://your-backend.onrender.com`
6. Deploy

### Database → MongoDB 

1. Create mongodb.compass(localdatabase)
2. Create database user with read/write access
3. Whitelist IP: `0.0.0.0/0` (for Render)
4. Copy connection string to `MONGODB_URI` in backend env

---

## 🔮 Future Improvements

- [ ] Password reset via email (Nodemailer)
- [ ] OAuth login (Google, GitHub)
- [ ] Link click heatmaps
- [ ] Team/workspace support
- [ ] Branded domains (CNAME support)
- [ ] API key management for programmatic access
- [ ] Rate limiting per user
- [ ] Webhook notifications on click events
- [ ] A/B testing for URLs
- [ ] Link-in-bio page builder

---

## 📄 License

MIT License — free to use, modify, and distribute.

---

## 🤝 Contributing

Pull requests are welcome! For major changes, please open an issue first.

---

**Built with ❤️ for the Hackathon**
 [youtube](https://youtu.be/ii8VgGvb7-4?si=5kHa_rGgCOh5VCMa)
 [youtube](https://youtu.be/VAPD-7hEScY?si=8SW5X73vzFrM9e7f)
 [GitHub](https://github.com/iyappan0001/url-shortener) 
