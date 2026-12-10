
# StockFlow – Smart Inventory Management System

StockFlow is a full-stack inventory management application designed to help businesses manage products, stock levels, suppliers, purchases, and sales efficiently.

## Project Overview

StockFlow provides a centralized platform for monitoring inventory operations, tracking stock movements, managing suppliers, and analyzing business performance.

## Features

- Dashboard with inventory statistics
- Product management
- Inventory and stock tracking
- Supplier management
- Purchase management
- Sales management
- Low-stock alerts
- Reports and analytics
- Secure user authentication

## Technology Stack

### Frontend
- React.js
- Vite
- Tailwind CSS
- Recharts
- Lucide React

### Backend
- Node.js
- Express.js
- REST APIs

### Database
- SQLite
- Prisma ORM

### Tools
- Git
- GitHub
- VS Code

## Project Structure

```text
StockFlow/
├── frontend/
├── backend/
├── .gitignore
└── README.md
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/kasireddyvigneshwarreddy/StockFlow.git
```

### 2. Navigate to frontend

```bash
cd StockFlow/frontend
```

### 3. Set up the backend

In a second terminal:

```bash
cd StockFlow/backend
npm install
copy .env.example .env
npx prisma generate
npx prisma migrate dev
npm run dev
```

Set DATABASE_URL=file:./dev.db and a strong JWT_SECRET in backend/.env.

### 4. Install frontend dependencies

```bash
npm install
```

### 5. Start development server

```bash
npm run dev
```

Open http://localhost:5173 in your browser.

## Project Status

Currently under development.

## Author

Vigneshwar Reddy
