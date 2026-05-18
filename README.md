# 🛒 ShopNova — Modern E-Commerce Web Application

A full-stack, production-ready e-commerce platform built with React, Node.js, Express, and MongoDB.

## 🚀 Live Demo
> Coming soon after deployment

---

## 📸 Features

### 🧑 User Features
- 🔐 JWT Authentication (Register, Login, Forgot/Reset Password)
- 👤 User Profile Management + Avatar Upload
- 📦 Order History & Tracking
- ❤️ Wishlist Management
- 🏠 Address Book
- 🛒 Cart with Save-for-Later
- 🎟️ Coupon System

### 🏪 Shopping Features
- 🔍 Full-text Product Search
- 🗂️ Category Filtering
- 💰 Price Range Filter
- ⭐ Rating Filter & Sort
- 📄 Pagination
- ⭐ Product Reviews & Ratings
- 🏷️ Discount Badges

### 💳 Checkout & Payment
- Multi-step Checkout Flow
- Stripe Payment Integration
- Cash on Delivery
- Order Confirmation Emails

### 🔧 Admin Panel
- 📊 Analytics Dashboard
- 📦 Product CRUD + Image Upload
- 🛍️ Order Management (Status Updates)
- 👥 User Management (Activate/Deactivate)
- 🏷️ Category Management
- 🎟️ Coupon Management

### 🎨 UI/UX
- 🌙 Dark / Light Mode
- 📱 Mobile-First Responsive Design
- ✨ Smooth Animations
- 🔔 Toast Notifications
- 💀 Skeleton Loading States
- 🎯 Glassmorphism Design Elements

---

## 🏗️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite |
| Styling | Tailwind CSS v3 |
| State | Redux Toolkit |
| HTTP | Axios |
| Routing | React Router v6 |
| Backend | Node.js + Express |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcrypt |
| Images | Cloudinary |
| Email | Nodemailer |
| Payment | Stripe |
| Security | Helmet, CORS, Rate Limiting |

---

## 📁 Project Structure

```
ShopNova/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── layout/       # Navbar, Footer, Layout
│   │   │   ├── cart/         # CartDrawer
│   │   │   ├── product/      # ProductCard
│   │   │   ├── admin/        # AdminLayout
│   │   │   └── common/       # ProtectedRoute
│   │   ├── pages/
│   │   │   ├── HomePage.jsx
│   │   │   ├── ProductsPage.jsx
│   │   │   ├── ProductDetailPage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   ├── RegisterPage.jsx
│   │   │   ├── CheckoutPage.jsx
│   │   │   ├── DashboardPage.jsx
│   │   │   └── admin/
│   │   │       ├── AdminDashboard.jsx
│   │   │       ├── AdminProducts.jsx
│   │   │       ├── AdminOrders.jsx
│   │   │       └── AdminUsers.jsx
│   │   ├── store/            # Redux slices
│   │   ├── services/         # API calls
│   │   └── index.css         # Global styles
│   └── .env
└── backend/
    ├── config/               # DB, Cloudinary
    ├── controllers/          # Business logic
    ├── middleware/           # Auth, Error, Upload
    ├── models/               # Mongoose schemas
    ├── routes/               # Express routes
    ├── utils/                # Helpers
    └── server.js
```

---

## ⚙️ Getting Started

### Prerequisites
- Node.js v18+
- MongoDB Atlas account
- Cloudinary account
- Stripe account (optional)

### 1. Clone the repo
```bash
git clone https://github.com/yourname/shopnova.git
cd shopnova
```

### 2. Backend Setup
```bash
cd backend
npm install
```

Edit `backend/.env` with your credentials:
```env
MONGO_URI=mongodb+srv://...
JWT_SECRET=your_secret
CLOUDINARY_CLOUD_NAME=...
STRIPE_SECRET_KEY=sk_test_...
```

Start backend:
```bash
npm run dev
```

Seed sample data:
```bash
npm run seed
```

### 3. Frontend Setup
```bash
cd frontend
npm install
```

Edit `frontend/.env`:
```env
VITE_API_URL=http://localhost:5000/api
```

Start frontend:
```bash
npm run dev
```

### 4. Access the app
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000/api/health

---

## 🔑 Demo Accounts (after seeding)

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@shopnova.com | Admin@1234 |
| User | user@shopnova.com | User@1234 |

---

## 📡 API Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | /api/auth/register | Register user | Public |
| POST | /api/auth/login | Login | Public |
| GET | /api/auth/me | Get current user | Private |
| POST | /api/auth/forgot-password | Forgot password | Public |
| GET | /api/products | Get all products | Public |
| GET | /api/products/:id | Get product | Public |
| POST | /api/products | Create product | Admin |
| GET | /api/cart | Get cart | Private |
| POST | /api/cart | Add to cart | Private |
| POST | /api/orders | Place order | Private |
| GET | /api/orders/my | My orders | Private |
| GET | /api/orders | All orders | Admin |
| GET | /api/admin/analytics | Dashboard data | Admin |

---

## 🚀 Deployment

### Frontend (Vercel)
```bash
cd frontend
npm run build
# Connect to Vercel and set VITE_API_URL env var
```

### Backend (Render)
1. Create Web Service on Render
2. Set environment variables from `.env`
3. Build command: `npm install`
4. Start command: `npm start`

### Database (MongoDB Atlas)
1. Create free cluster
2. Add connection string to `MONGO_URI`
3. Whitelist `0.0.0.0/0` for production

---

## 🔒 Security Features
- ✅ JWT Authentication with HTTP-only cookies
- ✅ Password hashing with bcrypt (12 rounds)
- ✅ Helmet.js HTTP headers
- ✅ CORS with origin whitelist
- ✅ Rate limiting (100 req/15min)
- ✅ Input validation with express-validator
- ✅ MongoDB injection prevention
- ✅ XSS protection via Helmet

---

## 📝 License
MIT © ShopNova 2024
