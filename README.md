# 🍔 CraveKart – MERN Food Delivery Application

CraveKart is a full-stack food delivery web application built using the MERN stack. It allows customers to browse food items, add products to their cart, place orders, track deliveries, and submit food reviews.

## 🚀 Features

### 👤 Customer Features
- User Registration and Login (JWT Authentication)
- Browse and Search Food Items
- Add to Cart and Manage Quantities
- Checkout and Delivery Address Management
- Coupon and Discount System
- Cash on Delivery and Demo Online Payment
- Order History and Live Order Tracking
- Order Cancellation
- Food Rating and Review System
- Order Invoice PDF Download
- Real-time Notifications

### 🛠️ Admin Features
- Admin Dashboard
- Manage Food Items (Add, Edit, Delete)
- Manage Customer Orders
- Update Order Status
- View Customer Details
- View and Manage Customer Reviews
- Dashboard Statistics

## 💻 Tech Stack

**Frontend**
- React.js
- Vite
- React Router
- CSS
- Lucide React
- Socket.IO Client
- jsPDF

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- Socket.IO

## 📁 Project Structure

```text
CraveKart/
├── frontend/
├── backend/
├── .gitignore
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd CraveKart
```

### 2. Install frontend dependencies

```bash
cd frontend
npm install
```

### 3. Install backend dependencies

```bash
cd ../backend
npm install
```

### 4. Configure environment variables

Create a `.env` file inside the backend folder.

Add the following variables:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
FRONTEND_URL=http://localhost:5173
```

### 5. Start the backend

```bash
cd backend
npm run dev
```

### 6. Start the frontend

Open another terminal:

```bash
cd frontend
npm run dev
```

Open the local URL shown by Vite in your browser.

## 🔐 Security Note

- Never upload `.env` files or database credentials to GitHub.
- Online payment functionality currently uses a demo payment simulation.

## 👨‍💻 Developer

**Prakhar Seth**

GitHub: prakharseth982004-eng

---

⭐ If you like this project, consider giving it a star!
