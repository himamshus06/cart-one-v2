# CART One — Full Stack Project

A minimalistic monochrome shopping cart application built using React, Vite, Node.js, Express, and SQLite.

---

# Tech Stack

## Frontend
- React
- Vite
- Tailwind CSS

## Backend
- Node.js
- Express.js

## Database
- SQLite

---

# Backend Installation & Run

```bash
cd backend
npm install
npm run dev
```

Backend runs on:

```txt
http://localhost:5000
```

---

# Frontend Installation & Run

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on:

```txt
http://localhost:5173
```

---

# Environment Variables

Create a `.env` file inside the `/backend` directory.

| Variable | Purpose |
|---|---|
| `JWT_SECRET` | Secret key used for signing and verifying JWT authentication tokens |
| `PORT` | Port used by the backend server |

Example:

```env
JWT_SECRET=supersecretkey
PORT=5000
```

---

# Core Features

- Product catalog system
- Persistent cart management
- JWT authentication
- SQLite database persistence
- Real-time stock validation
- Minimal monochrome UI
- Quantity management and cart updates

---

# Technical Approach

## Real-Time Inventory Validation

The frontend compares inventory stock against the quantity already present in the user's cart before dispatching API requests. This prevents over-purchasing locally and reduces invalid backend operations.

## Persistent Relational Storage

SQLite is used instead of volatile in-memory storage to ensure:
- cart persistence across refreshes
- multi-user separation
- reliable relational querying
- lightweight deployment

## Authentication System

JWT-based authentication is used to isolate cart sessions between users and securely protect cart operations.

---

# Known Limitations / Future Improvements

Given additional development time, the following improvements would be implemented:

1. Atomic database transactions to prevent race conditions during simultaneous checkouts.

2. Global frontend state management using React Context or Zustand.

3. Comprehensive API and frontend testing using Jest, Supertest, and Vitest.

4. Production deployment pipeline with Docker and CI/CD support.

5. Additional user features including:
   - product search and filtering
   - order history
   - payment gateway integration
   - improved mobile responsiveness

---

# Author

Himamshu S.