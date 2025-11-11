# Car Rental Service API

A RESTful API for car rental management with JWT authentication, inventory management, rental processing, and automated billing.

- **Live health check:** https://car-rental-api-7a1k.onrender.com/health
- **Repository:** https://github.com/Raakshass/car-rental-api

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Configuration](#configuration)
- [API](#api)
  - [Authentication](#authentication)
  - [Cars](#cars)
  - [Users](#users)
  - [Rentals (Protected)](#rentals-protected)
  - [Health](#health)
- [Data Models](#data-models)
- [Responses & Errors](#responses--errors)
- [Security](#security)
- [Deployment (Render + MongoDB Atlas)](#deployment-render--mongodb-atlas)
- [Project Structure](#project-structure)
- [License](#license)

---

## Overview

The Car Rental Service API provides endpoints to register/login users, manage cars, create/return rentals, and view rental history. It uses JWT for authentication and MongoDB (via Mongoose) for persistence.

---

## Features

- Car inventory CRUD (create and list exposed; update/delete can be extended)
- User registration and login with hashed passwords
- JWT-based auth for protected routes
- Rental creation/return with cost calculation (`ceil` per day)
- Pagination and filtering on list endpoints
- Centralized error handling and structured logging

---

## Tech Stack

- **Runtime:** Node.js 20+
- **Framework:** Express 4.x
- **Database:** MongoDB (Atlas or local) with Mongoose 8.x
- **Auth:** JWT (HS256), bcryptjs (10 rounds)
- **Dev/Ops:** dotenv, ESLint, Pino

---

## Getting Started

```bash
git clone https://github.com/Raakshass/car-rental-api.git
cd car-rental-api
npm install
cp .env.example .env
# edit .env values
npm run dev
````

Quick check:

```bash
curl http://localhost:3000/health
# {"status":"ok"}
```

> Note: Free-tier deployments may have cold starts on initial requests.

---

## Configuration

Set the following environment variables in `.env`:

```ini
NODE_ENV=development
PORT=3000
MONGODB_URI=mongodb://localhost:27017/car_rental
JWT_SECRET=replace_with_strong_random_value
```

**Security:** Do not commit `.env`. Use long, random `JWT_SECRET` in production.

---

## API

### Base URLs

```
Production: https://car-rental-api-7a1k.onrender.com
Local:      http://localhost:3000
```

### Authentication

#### Register

```
POST /auth/register
Content-Type: application/json
```

Body:

```json
{ "name": "John Doe", "email": "john@example.com", "password": "securepass123" }
```

Response (201):

```json
{ "success": true, "data": { "user": { "_id": "...", "name": "John Doe", "email": "john@example.com" }, "token": "..." } }
```

#### Login

```
POST /auth/login
Content-Type: application/json
```

Body:

```json
{ "email": "john@example.com", "password": "securepass123" }
```

Response (200):

```json
{ "success": true, "data": { "user": { "_id": "...", "name": "John Doe", "email": "john@example.com" }, "token": "..." } }
```

**Auth header for protected routes:**

```
Authorization: Bearer <token>
```

### Cars

#### Add Car

```
POST /cars
Content-Type: application/json
```

Body:

```json
{ "brand": "Toyota", "model": "Camry", "dailyRate": 50 }
```

#### List Cars (with optional filters)

```
GET /cars?available=true&page=1&limit=10
```

### Users

#### Create User (legacy; prefer /auth/register)

```
POST /users
```

#### Get User Rental History

```
GET /users/:id/rentals
```

### Rentals (Protected)

#### Create Rental

```
POST /rentals
Authorization: Bearer <token>
Content-Type: application/json
```

Body:

```json
{ "carId": "..." }
```

#### Return Rental

```
PUT /rentals/:id/return
Authorization: Bearer <token>
```

### Health

```
GET /health
```

---

## Data Models

### Car

```json
{
  "brand": "String (2-50)",
  "model": "String (1-50)",
  "dailyRate": "Number (>=0)",
  "available": "Boolean (default: true)",
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

### User

```json
{
  "name": "String (required)",
  "email": "String (unique, valid email)",
  "password": "String (min 6, hashed)",
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

### Rental

```json
{
  "userId": "ObjectId -> User",
  "carId": "ObjectId -> Car",
  "startDate": "Date (default: now)",
  "endDate": "Date | null",
  "totalCost": "Number (default: 0)",
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

**Cost formula:**

```
days = ceil((endDate - startDate) / 86400000)
totalCost = days * car.dailyRate
```

---

## Responses & Errors

**Success**

```json
{ "success": true, "data": { ... } }
```

**Error**

```json
{ "success": false, "error": "Human-readable message" }
```

Common status codes:

* 200 OK / 201 Created
* 400 Bad Request (validation)
* 401 Unauthorized (missing/invalid JWT)
* 403 Forbidden (ownership/permission)
* 404 Not Found
* 409 Conflict (duplicate email)
* 500 Internal Server Error

---

## Security

* Passwords hashed with bcrypt (10 rounds); never returned in responses
* JWT (HS256) with 7-day expiration; verified on protected routes
* HTTPS recommended for production
* Environment variables for secrets and configuration
* Centralized error handling; no sensitive data in logs

Recommended hardening (production):

* Rate limiting (`express-rate-limit`)
* CORS (`cors`)
* Security headers (`helmet`)
* Regular dependency audits (`npm audit`)

---

## Deployment (Render + MongoDB Atlas)

1. **MongoDB Atlas**

   * Create M0 cluster, database user, allow network access
   * Obtain connection string (`MONGODB_URI`)

2. **Render**

   * New Web Service → connect GitHub repo
   * Build: `npm install` | Start: `npm start`
   * Set env vars: `NODE_ENV`, `PORT`, `MONGODB_URI`, `JWT_SECRET`
   * Deploy and verify `/health`

---

## Project Structure

```
car-rental-api/
├─ src/
│  ├─ middleware/        # auth.js
│  ├─ models/            # Car.js, User.js, Rental.js, index.js
│  ├─ routes/            # auth.js, cars.js, users.js, rentals.js
│  ├─ app.js             # express app, middleware, routes
│  ├─ db.js              # mongo connection
│  └─ server.js          # server bootstrap
├─ .env.example
├─ .eslintrc.json
├─ package.json
└─ README.md
```

---

## License

MIT © 2025 Raakshass
