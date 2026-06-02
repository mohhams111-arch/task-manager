# TaskFlow - Task Management System

A full-stack web application for managing tasks with user authentication, built with Node.js, Express, SQLite, and Vanilla JavaScript.

---

## Features

- User registration and login with JWT authentication
- Full CRUD operations for tasks
- Filter tasks by status and priority
- Search tasks by keyword
- Group tasks by due date
- Responsive dark UI

---

## Technologies

- Frontend: HTML, CSS, Vanilla JavaScript
- Backend: Node.js, Express
- Database: SQLite
- Authentication: JWT, bcryptjs
- API Docs: Swagger / OpenAPI 3.0
- Testing: Jest

---

## Installation & Setup

1. Clone the repository

git clone https://github.com/YOUR_USERNAME/task-manager.git
cd task-manager

2. Install dependencies

npm install

3. Start the server

node backend/server.js

4. Open in browser

http://localhost:3000

---

## Running Tests

npm test

Expected output:
PASS backend/tests/validators.test.js
PASS backend/tests/authHelpers.test.js
Tests: 17 passed, 17 total

---

## API Documentation

Swagger UI available at:
http://localhost:3000/api-docs

### Auth Endpoints
- POST /api/auth/register - Register new user
- POST /api/auth/login - Login user

### Task Endpoints (require JWT token)
- GET    /api/tasks - Get all tasks
- POST   /api/tasks - Create new task
- GET    /api/tasks/:id - Get single task
- PUT    /api/tasks/:id - Update task
- DELETE /api/tasks/:id - Delete task
- GET    /api/tasks/search?keyword= - Search tasks

---

## Authentication

All task endpoints require a Bearer token in the header:
Authorization: Bearer YOUR_JWT_TOKEN

The token is received after login or register.

---

## Author

- Name: Mohanad
- Course: Sistem Analizi ve Tasarimi
- Semester: Spring 2026