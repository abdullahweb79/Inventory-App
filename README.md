# 🧵 Threads — Clothing Inventory & Sales Management System

A complete inventory and sales management system built for clothing businesses. Track stock by color, record sales, calculate profit, and export reports.

---

## ✨ Features

### 📦 Product Management
- Add products with name, category, cost price, selling price
- Track stock per color (e.g. 5 red maxis, 3 black maxis)
- Edit and soft-delete products
- Low stock & out-of-stock alerts

### 💰 Sales Tracking
- Record sales with product, color, quantity, date
- Stock auto-reduces when a sale is recorded
- Undo a sale (restores stock automatically)
- Filter by date range or category

### 📊 Profit Calculation
- Auto-calculates: Profit = Selling Price − Cost Price
- Shows daily profit, total profit, total revenue
- 7-day profit trend chart on dashboard

### 📈 Reports & Dashboard
- Live dashboard with key metrics
- Daily sales breakdown table
- Top-selling products leaderboard
- Export to **PDF** or **Excel**

### 🔍 Search & Filter
- Search products by name
- Filter by category, color, price
- Filter sales by date range

### 🔐 Login System
- Admin login with session-based auth
- Secure password hashing (bcrypt)
- Register page (first-time setup only)

---

## 🚀 Setup & Installation

### Prerequisites
- [Node.js](https://nodejs.org/) v16+
- [MongoDB](https://www.mongodb.com/try/download/community) (local) or MongoDB Atlas (cloud)

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Configure Environment
```bash
cp .env.example .env
```
Edit `.env` with your MongoDB URI:
```
PORT=3000
MONGODB_URI=mongodb://localhost:27017/clothing_inventory
SESSION_SECRET=change_this_to_a_random_secret
```

### Step 3: Seed the Database (optional but recommended)
Creates an admin user and 5 sample products:
```bash
node seed.js
```
Default credentials: **username:** `admin` | **password:** `admin123`

### Step 4: Start the Server
```bash
npm start
# or for development with auto-reload:
npm run dev
```

### Step 5: Open in Browser
```
http://localhost:3000
```

---

## 📁 Project Structure

```
clothing-inventory/
├── server.js              # Main entry point
├── seed.js                # Database seeder
├── .env.example           # Environment template
├── models/
│   ├── Product.js         # Product schema (with color stock)
│   ├── Sale.js            # Sale schema (with auto profit calc)
│   └── User.js            # User schema (with bcrypt)
├── routes/
│   ├── dashboard.js       # Dashboard stats
│   ├── products.js        # CRUD for products
│   ├── sales.js           # Record & manage sales
│   ├── reports.js         # Reports + PDF/Excel export
│   ├── api.js             # AJAX endpoints
│   └── auth.js            # Login/register/logout
├── views/
│   ├── partials/
│   │   ├── header.ejs     # Sidebar + nav
│   │   └── footer.ejs     # Closing tags
│   ├── dashboard.ejs      # Main dashboard
│   ├── auth/
│   │   ├── login.ejs
│   │   └── register.ejs
│   ├── products/
│   │   ├── index.ejs      # Product grid with filters
│   │   ├── add.ejs        # Add product form
│   │   ├── edit.ejs       # Edit product form
│   │   └── detail.ejs     # Product detail + history
│   ├── sales/
│   │   ├── index.ejs      # Sales table
│   │   └── new.ejs        # Record sale form
│   └── reports/
│       └── index.ejs      # Reports page
└── public/
    ├── css/style.css      # Full stylesheet
    └── js/main.js         # Frontend JS
```

---

## 📋 Categories Supported
`shirt`, `pants`, `maxi`, `dress`, `skirt`, `jacket`, `top`, `jeans`, `kurta`, `dupatta`, `other`

---

## 🔧 Common Operations

### Add a Product
1. Go to **Products → Add Product**
2. Fill in name, category, prices
3. Add one or more color rows with quantities
4. Click **Save Product**

### Record a Sale
1. Go to **Sales → Record Sale** (or click the gold button in sidebar)
2. Select product → colors auto-load with available stock
3. Select color, enter quantity
4. See estimated profit live
5. Click **Record Sale** — stock updates instantly

### Export Report
- Go to **Reports**
- Click **Export Excel** or **Export PDF**

### Restock a Product
- Go to **Products**, find the product, click **Edit**
- Update the quantity for any color and save

---

## 🌐 Using MongoDB Atlas (Cloud)

1. Create a free cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas)
2. Get your connection string
3. Update `.env`:
```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/clothing_inventory
```

---

## 📦 Tech Stack

| Layer | Technology |
|-------|-----------|
| Runtime | Node.js |
| Framework | Express.js |
| Database | MongoDB + Mongoose |
| Templating | EJS |
| Auth | bcryptjs + express-session |
| PDF Export | PDFKit |
| Excel Export | ExcelJS |
| Styling | Custom CSS (no frameworks) |
<img width="959" height="470" alt="Screenshot 2026-05-16 124931" src="https://github.com/user-attachments/assets/e397505a-d9d5-4ab9-9233-70a2e6fefc9f" />
<img width="958" height="470" alt="Screenshot 2026-05-16 124909" src="https://github.com/user-attachments/assets/79aa88ab-311c-45e9-acc4-bbd0ab2614e4" />
<img width="956" height="473" alt="Screenshot 2026-05-16 124849" src="https://github.com/user-attachments/assets/217b7ddc-efd9-434c-b8a7-92eab5588499" />
<img width="959" height="476" alt="Screenshot 2026-05-16 124833" src="https://github.com/user-attachments/assets/c265dce7-5b45-48f3-9a26-80b3d74fd8a3" />
<img width="956" height="472" alt="Screenshot 2026-05-16 124820" src="https://github.com/user-attachments/assets/b1d572e4-01bc-4355-9071-6639b5a0b206" />
<img width="959" height="472" alt="Screenshot 2026-05-16 124807" src="https://github.com/user-attachments/assets/aa6c9c85-c0dc-410c-83e4-eccf7042bccb" />

Made By SG LEGEND 79(Abdullah)❤️


## Live demo

> **Live demo:** [Add the deployed URL here after deployment has completed and the site has been tested.]

This placeholder is intentional. Do not publish an unverified URL. For server-backed applications, deploy the backend and database before adding a public demo link.
