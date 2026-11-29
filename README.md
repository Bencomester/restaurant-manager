# Flavoria — Restaurant Manager

A full-stack restaurant management web application built with **Spring Boot** and **React + TypeScript + Vite**. It supports customer browsing, interactive table selection, cart & order placement, a role-based kitchen/waiter order lifecycle, and an admin management panel.

> **Note:** This repository is a university/portfolio project configured for local development and demonstration (H2 console enabled, CSRF disabled for local SPA development, and seeded demo accounts). It is not intended for production deployment without hardening.

---

## Tech Stack

**Backend (`backend/`)**
- Java & Spring Boot
- Spring Security (Session + HTTP Basic, method-level `@PreAuthorize`, BCrypt)
- Spring Data JPA / Hibernate (H2 for dev/test, PostgreSQL compatible)
- MapStruct & Lombok
- JUnit 5, Spring Boot Test & MockMvc

**Frontend (`frontend/`)**
- React, TypeScript & Vite
- React Router

---

## Key Features

- **Customer Experience**
  - Browse categorized menu items with prices, descriptions, and deterministically sorted allergen tags
  - Interactive 3D floor-plan map to view table availability, reserve a table, and release it
  - Shopping cart with quantity controls, order notes, and order placement linked to the user's selected table
  - Account registration and session-based login/logout
- **Order Lifecycle & Staff Workflows (`COOK`, `WAITER`, `ADMIN`)**
  - Kitchen queue (`GET /api/order/kitchen`) listing `PENDING`, `COOKING`, and `READY` orders in FIFO creation order
  - Per-table order lookup (`GET /api/order/table/{tableId}`)
  - Role-validated status transitions:
    - `COOK`: `PENDING → COOKING → READY`
    - `WAITER`: `READY → DELIVERED → COMPLETED`, or `CANCELLED` (before delivery)
    - `ADMIN`: All valid workflow transitions (step-skipping and terminal-order edits are blocked)
  - Automatic table release when a guest's last active order is marked `COMPLETED`
- **Admin Management (`ADMIN`)**
  - Full CRUD for menu items, categories, allergens, and tables
  - User and role management with safeguards against demoting/deleting the last admin or deleting users with active orders/tables
- **Security & Error Handling**
  - Defense-in-depth authorization (`SecurityConfig` URL rules + `@PreAuthorize` service guards)
  - BOLA (Broken Object Level Authorization) ownership checks via `SecurityUtil`
  - Session fixation protection (`changeSessionId`) and global `Response<T>` error formatting

---

## Project Structure

```text
restaurant-manager/
├── backend/        # Spring Boot REST API, JPA entities, security, and tests
└── frontend/       # React + TypeScript + Vite single-page application
```

---

## Getting Started

### Prerequisites
- **Java 21+** (or the JDK version configured in `backend/pom.xml`)
- **Node.js 18+** & **npm**

### 1. Run the Backend
```bash
cd backend
./mvnw spring-boot:run
```
On Windows:
```cmd
cd backend
mvnw.cmd spring-boot:run
```
By default, the API runs on `http://localhost:8080` and seeds sample categories, menu items, allergens, tables, users, and an example order via `data.sql`.

### 2. Run the Frontend
```bash
cd frontend
npm install
npm run dev
```
The Vite dev server starts on `http://localhost:5173` and proxies `/api` requests to the backend.

### 3. Run Backend Tests
```bash
cd backend
./mvnw clean test
```

---

## Demo Accounts (`data.sql`)

All pre-seeded accounts use the password **`password`**:

| Username | Role | Notes |
| :--- | :--- | :--- |
| `janos` | `GUEST` | Seated at Table 1 with a sample `PENDING` order |
| `pincer1` | `WAITER` | Waiter account |
| `szakacs1` | `COOK` | Kitchen / cook account |
| `admin` | `ADMIN` | Full administrative access |

---

## API Overview

All responses are wrapped in a consistent envelope:
```json
{
  "success": true,
  "data": {},
  "error": null,
  "timestamp": "2026-11-29T12:00:00"
}
```

| Module | Base Path | Key Endpoints |
| :--- | :--- | :--- |
| **Users & Auth** | `/api/user` | `POST /register`, `POST /login`, `POST /logout`, `GET /me`, `GET /all`, `PUT /{id}`, `PUT /{id}/admin`, `PATCH /{id}/role`, `DELETE /{id}` |
| **Menu** | `/api/menu` | `GET /`, `GET /{id}`, `POST /`, `PUT /{id}`, `DELETE /{id}`, `/category/**`, `/allergen/**` |
| **Tables** | `/api/table` | `GET /`, `GET /{id}`, `POST /`, `PUT /{id}`, `DELETE /{id}`, `POST /{id}/select`, `POST /{id}/free` |
| **Orders** | `/api/order` | `GET /all`, `GET /kitchen`, `GET /table/{tableId}`, `GET /user/{userId}`, `GET /{id}`, `POST /`, `PUT /{id}`, `PATCH /{id}/status`, `DELETE /{id}` |
