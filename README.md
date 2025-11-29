# Task Management System

A complete Task Management System built with Node.js + TypeScript + Express + Prisma (Backend) and Next.js + TypeScript (Frontend).

## Features

### Backend API
- **Authentication**: Register, Login, Logout, and Token Refresh using JWT
- **Task CRUD**: Create, Read, Update, Delete, and Toggle tasks
- **Pagination**: Load tasks in batches
- **Filtering**: Filter by completion status (pending/completed)
- **Searching**: Search tasks by title
- **Security**: Password hashing with bcrypt, JWT access + refresh tokens

### Frontend Web App
- **Responsive Design**: Works on desktop and mobile
- **User Authentication**: Register and Login pages
- **Task Dashboard**: View, create, edit, delete, and toggle tasks
- **Real-time Search**: Search tasks as you type
- **Filter Tasks**: Show all, pending, or completed tasks

## Technologies Used

### Backend
- Node.js + TypeScript
- Express (web framework)
- Prisma ORM with SQLite
- JWT (jsonwebtoken)
- bcrypt (password hashing)

### Frontend
- Next.js 13 (App Router)
- React + TypeScript
- Native fetch API

## Setup & Run

### Backend

1. Navigate to backend folder:
   ```powershell
   cd backend
   ```

2. Install dependencies:
   ```powershell
   npm install
   ```

3. Copy environment file:
   ```powershell
   Copy-Item .env.example .env
   ```

4. Generate Prisma client:
   ```powershell
   npm run prisma:generate
   ```

5. Run database migration:
   ```powershell
   npm run prisma:migrate
   ```

6. Start development server:
   ```powershell
   npm run dev
   ```

Backend will run on `http://localhost:4000`

### Frontend

1. Navigate to frontend folder:
   ```powershell
   cd frontend
   ```

2. Install dependencies:
   ```powershell
   npm install
   ```

3. Start development server:
   ```powershell
   npm run dev
   ```

Frontend will run on `http://localhost:3000`

## Usage

1. Open browser and go to `http://localhost:3000/auth/register`
2. Create a new account with email and password
3. Login at `http://localhost:3000/auth/login`
4. Access the dashboard at `http://localhost:3000`
5. Create, edit, delete, and toggle tasks

## API Endpoints

### Authentication
- `POST /auth/register` - Register new user
- `POST /auth/login` - Login and get access token
- `POST /auth/refresh` - Refresh access token
- `POST /auth/logout` - Logout (clear refresh token)

### Tasks (require authentication)
- `GET /tasks` - List tasks (with pagination, filter, search)
- `POST /tasks` - Create new task
- `GET /tasks/:id` - Get single task
- `PATCH /tasks/:id` - Update task
- `DELETE /tasks/:id` - Delete task
- `POST /tasks/:id/toggle` - Toggle task completion status