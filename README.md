# Book Management System — Setup & Run Guide

## Prerequisites
- Node.js v18+
- MongoDB Atlas account (already configured in .env)

---

## Backend Setup

```bash
cd backend
npm install
npm run dev       # development (nodemon)
# OR
npm start         # production
```
Runs on: http://localhost:5000

---

## Frontend Setup

```bash
cd frontend
npm install
npm run dev
```
Runs on: http://localhost:5173

---

## Default Admin Account
Create a user via Register, then manually set `role: "admin"` in MongoDB Atlas for that user.

---

## Environment Variables (backend/.env)
```
DATABASE_URL=<your MongoDB connection string>
JWT_SECRET=<your secret>
EMAIL=<gmail for OTP>
APP_PASSWORD=<gmail app password>
```
