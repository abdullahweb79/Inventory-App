# Threads — Clothing Inventory and Sales Management System

A full-stack inventory and sales management application designed for clothing businesses. It supports product and color-level stock tracking, sales recording, profit summaries, reporting, and administrator authentication.

## Overview

The application is built with Node.js, Express, EJS, and MongoDB. Server-rendered views provide the management interface, while route modules handle products, sales, authentication, dashboard data, and reports.

## Features

### Product and stock management
- Create and update product records.
- Store product category, cost price, selling price, and stock by color.
- Soft-delete product records.
- View low-stock and out-of-stock indicators.

### Sales management
- Record sales with product, color, quantity, and date.
- Update stock when sales are recorded.
- Undo sales and restore stock.
- Filter sales by date range or category.

### Dashboard and reporting
- Dashboard metrics for sales and business performance.
- Daily sales breakdown.
- Top-selling product summaries.
- Profit and revenue calculations.
- Seven-day profit trend visualization.
- PDF and Excel report exports.

### Authentication
- Admin login with session-based authentication.
- Password hashing with bcrypt.
- First-time registration flow.

## Technology

- Node.js
- Express 4
- EJS
- MongoDB with Mongoose
- express-session
- bcryptjs
- dotenv
- PDFKit
- ExcelJS
- Moment.js
- method-override

## Architecture

```text
Inventory-App/
├── server.js             # Express application entry point
├── seed.js               # Optional sample-data seeder
├── package.json          # Dependencies and scripts
├── models/               # Product, sale, and user schemas
├── routes/               # Dashboard, products, sales, reports, API, auth
├── views/                # EJS templates and shared partials
├── public/               # CSS, JavaScript, and static assets
└── .env.example          # Environment variable template
```

## Prerequisites

- Node.js 16 or later
- npm
- MongoDB locally or MongoDB Atlas

## Installation and setup

1. Clone the repository:
   ```bash
   git clone https://github.com/abdullahweb79/Inventory-App.git
   cd Inventory-App
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a local `.env` file based on `.env.example`:
   ```env
   PORT=3000
   MONGODB_URI=mongodb://127.0.0.1:27017/clothing_inventory
   SESSION_SECRET=replace_with_a_long_random_secret
   ```
4. Start MongoDB and confirm the connection string is correct.
5. Start the application:
   ```bash
   npm start
   ```
6. Open `http://localhost:3000` unless a different port is configured.

For development with automatic restart:
```bash
npm run dev
```

Optional database seeding, after reviewing the script:
```bash
node seed.js
```

## Available scripts

| Command | Purpose |
|---|---|
| `npm start` | Starts the Express server |
| `npm run dev` | Starts the server with Nodemon |

## Environment variables

The documented setup uses `PORT`, `MONGODB_URI`, and `SESSION_SECRET`. Confirm the current application configuration before deployment. Never commit real secrets or production credentials.

## Live demo and deployment

**Status:** No verified public demo URL is currently recorded.

This application needs a Node.js host and a persistent MongoDB database. GitHub Pages cannot host the server-side application.

Before deployment:
- Configure production environment variables.
- Use a managed MongoDB database with restricted access.
- Set a strong session secret and secure session-cookie settings.
- Review first-time registration and admin account setup.
- Confirm PDF and Excel export behavior in the production environment.
- Verify that all routes and static assets work behind the production host.

## Testing checklist

- Verify database connection and initial setup.
- Test admin login and logout.
- Test product creation, editing, and soft deletion.
- Verify color-specific stock changes.
- Record and undo sales; confirm stock is restored correctly.
- Check revenue and profit calculations.
- Test date/category filters.
- Generate and open PDF and Excel reports.
- Test responsive layout on desktop and mobile.

No automated test script is currently declared in `package.json`.

## Security considerations

- Never commit `.env` or real credentials.
- Use strong administrator passwords and session secrets.
- Validate and authorize all product and sales operations on the server.
- Review first-time registration access before public deployment.
- Validate report/export inputs and avoid exposing sensitive business records.

## Future improvements

Potential next steps include automated tests for stock and profit calculations, role-based access, audit logs, backup/restore procedures, and production monitoring.

## Author

**Muhammad Abdullah** — [GitHub](https://github.com/abdullahweb79)

## Repository

[View Inventory-App on GitHub](https://github.com/abdullahweb79/Inventory-App)
