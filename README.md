# ☁️ SkyCakes — Sweetness Above the Clouds 🎂

<p align="center">
  <img src="frontend/public/Firefly.png" alt="SkyCakes Logo" width="180" />
</p>

<h3 align="center">A little piece of happiness, baked with love! 💙</h3>

<p align="center">
  A full-stack MERN bakery e-commerce application with a beautiful sky-inspired design, interactive animations, online shopping experience, and admin management system.
</p>

<p align="center">
  🌐 <a href="https://skycakes.vercel.app">Live Website</a> •
  💻 <a href="https://github.com/preethi-200702/SkyCakes">GitHub Repository</a>
</p>

---

## 🌸 About the Project

**SkyCakes** is a full-stack bakery e-commerce web application developed using the MERN stack.

The project provides customers with an interactive bakery shopping experience where they can explore cakes, manage their shopping carts, place orders, and track their purchases.

It also includes an admin dashboard for managing products, orders, customers, and business statistics.

The application combines functionality with a creative, cloud-inspired visual identity and smooth animations.

## ✨ Key Features

### 🛍️ Customer Experience
- User registration and secure login.
- Browse available bakery products.
- Search and filter products.
- View detailed product information.
- Add, update, and remove cart items.
- Persistent shopping cart.
- Secure checkout and delivery address validation.
- Order history and order tracking.
- Responsive shopping experience.

### 💳 Demo Payment System
- Simulated UPI payment.
- Simulated credit and debit card payments.
- Simulated net banking.
- Cash on Delivery (COD).
- Success and failure payment scenarios.
- Unique demo transaction references.

> ⚠️ **Educational Project:** No real payment gateway or banking integration is connected. All online payment methods are simulations for demonstration and learning purposes. No actual money is transferred.

### 👩‍💼 Admin Dashboard
- Admin authentication and protected routes.
- Dashboard with live database statistics.
- Add, edit, and delete products.
- Upload and manage product images.
- Manage customer orders.
- Update order and payment statuses.
- View low-stock products and recent orders.

### 🎨 UI & Animations
- Sky-inspired bakery branding.
- Premium typography and pastel colour palette.
- Responsive navigation and layouts.
- Liquid Glass effects.
- Silk Page transitions.
- Pour Scroll section reveals.
- Book Flip storytelling experience.
- Flavour Spin interactive showcase.
- Reduced-motion accessibility support.

## 🛠️ Tech Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, Vite, Tailwind CSS / CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JWT, bcryptjs |
| API Communication | Axios |
| Animations | GSAP, Framer Motion |
| Image Storage | Cloudinary, Multer |
| Icons | Lucide React |
| Frontend Deployment | Vercel |
| Backend Deployment | Render |
| Version Control | Git, GitHub |

## 🏗️ Project Structure

```text
SkyCakes/
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   └── server.js
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── public/
│   │   ├── images/
│   │   └── Firefly.png
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── index.css
│   ├── .env.example
│   ├── vercel.json
│   └── package.json
│
├── Firefly.png
├── .gitignore
└── README.md
```

## ⚙️ Installation & Setup

Follow these steps to run SkyCakes locally.

### 1. Clone the Repository

```bash
git clone https://github.com/preethi-200702/SkyCakes.git
cd SkyCakes
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the `backend` folder:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_secret_key
CLIENT_URL=http://localhost:5173

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

Start the backend:

```bash
npm start
```

Backend runs at:

`http://localhost:5000`

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the `frontend` folder:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Frontend runs at:

`http://localhost:5173`

## 🔐 Security

- Password hashing using bcryptjs.
- JWT-based authentication.
- Role-based access control.
- Protected customer and admin routes.
- Server-side product price calculations.
- Stock validation during checkout.
- MongoDB-backed data persistence.
- Environment variables for sensitive credentials.
- Cloudinary image management.

**Never upload your actual `.env` files, database passwords, JWT secrets, or Cloudinary secrets to GitHub.**

## ☁️ Deployment

SkyCakes is deployed using:

| Service | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | MongoDB Atlas |
| Image Storage | Cloudinary |

🌐 **Live Application:** https://skycakes.vercel.app

💻 **Source Code:** https://github.com/preethi-200702/SkyCakes

## 🧪 Testing & Quality Assurance

The application has undergone development and QA checks covering:

- Authentication and authorization.
- Product CRUD operations.
- Shopping cart functionality.
- Stock validation.
- Checkout and demo payments.
- Order creation and tracking.
- Admin dashboard and management.
- Cloudinary image uploads and deletion.
- API and database connectivity.
- Frontend production build.
- Backend syntax checks.
- Security and error handling.

## 🎯 Project Objective

The main objective of SkyCakes is to demonstrate the development of a complete full-stack e-commerce application using the MERN stack, integrating database operations, authentication, REST APIs, image storage, order management, responsive UI design, animations, and deployment.

## 👩‍💻 Developer

**Preethi E**

Third-Year Computer Science and Engineering Student

Interested in Full-Stack Web Development, UI/UX Design, and Building Creative Web Applications.

📌 GitHub: https://github.com/preethi-200702

---

<p align="center">
  ☁️ Made with creativity, code, and lots of sweetness! 💙
</p>

<p align="center">
  <b>SkyCakes — Every Bite Feels Like a Little Piece of Heaven! 🎂</b>
</p>