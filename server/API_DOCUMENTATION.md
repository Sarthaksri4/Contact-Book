# Task Management API - Backend Implementation

## Overview
This is a modern Task Management API built with **Node.js, TypeScript, Express.js, Prisma ORM, and MySQL**. The API provides user authentication with JWT tokens (access and refresh) and complete task CRUD operations with pagination, filtering, and searching capabilities.

## Tech Stack
- **Runtime**: Node.js
- **Language**: TypeScript
- **Framework**: Express.js
- **ORM**: Prisma
- **Database**: MySQL
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcryptjs
- **Validation**: Zod

## Project Structure
```
src/
├── controllers/
│   ├── auth.ts       # Authentication logic (register, login, refresh, logout)
│   └── task.ts       # Task CRUD operations
├── middleware/
│   └── auth.ts       # JWT authentication middleware
├── routes/
│   ├── auth.ts       # Auth endpoints
│   └── task.ts       # Task endpoints
├── utils/
│   ├── jwt.ts        # JWT token generation and verification
│   └── validation.ts # Zod schemas for input validation
└── index.ts          # Main application file
```

## Installation & Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Setup Environment Variables
Create a `.env` file in the `server` directory:
```env
DATABASE_URL="mysql://user:password@host:port/database"
PORT=8000
JWT_SECRET=your_jwt_secret_key
JWT_REFRESH_SECRET=your_refresh_secret_key
ACCESS_TOKEN_EXPIRY=15m
REFRESH_TOKEN_EXPIRY=7d
```

### 3. Setup Database with Prisma
```bash
npx prisma db push
```

### 4. Build & Run
```bash
# Build TypeScript to JavaScript
npm run build

# Run the server
npm start

# Development mode with auto-reload
npm run dev
```

## API Endpoints

### Authentication Endpoints

#### 1. Register User
- **Method**: `POST`
- **URL**: `/api/auth/register`
- **Request Body**:
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```
- **Response** (201):
```json
{
  "success": true,
  "message": "User registered successfully",
  "user": {
    "id": "cuid123",
    "email": "user@example.com"
  }
}
```

#### 2. Login
- **Method**: `POST`
- **URL**: `/api/auth/login`
- **Request Body**:
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```
- **Response** (200):
```json
{
  "success": true,
  "message": "User login successful",
  "accessToken": "eyJhbGciOiJIUzI1NiIs...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "cuid123",
    "email": "user@example.com"
  }
}
```
- **Cookies Set**:
  - `accessToken` (15 minutes, httpOnly)
  - `refreshToken` (7 days, httpOnly)

#### 3. Refresh Access Token
- **Method**: `POST`
- **URL**: `/api/auth/refresh`
- **Request Body**:
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
}
```
- **Or use cookie**: Browser automatically sends `refreshToken` cookie
- **Response** (200):
```json
{
  "success": true,
  "message": "Token refreshed successfully",
  "accessToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

#### 4. Logout
- **Method**: `POST`
- **URL**: `/api/auth/logout`
- **Authentication**: Required (Bearer token or cookie)
- **Response** (200):
```json
{
  "success": true,
  "message": "User logout successful"
}
```

---

### Task Management Endpoints

#### 1. Create Task
- **Method**: `POST`
- **URL**: `/api/tasks`
- **Authentication**: Required
- **Request Body**:
```json
{
  "title": "Complete project documentation",
  "description": "Write comprehensive API documentation",
  "status": "PENDING"
}
```
- **Response** (201):
```json
{
  "success": true,
  "message": "Task created successfully",
  "task": {
    "id": "task_cuid123",
    "title": "Complete project documentation",
    "description": "Write comprehensive API documentation",
    "status": "PENDING",
    "userId": "user_cuid123",
    "createdAt": "2024-01-29T10:30:00Z",
    "updatedAt": "2024-01-29T10:30:00Z"
  }
}
```

#### 2. Get All Tasks (with Pagination, Filtering, Searching)
- **Method**: `GET`
- **URL**: `/api/tasks`
- **Authentication**: Required
- **Query Parameters**:
  - `page` (default: 1) - Page number
  - `limit` (default: 10, max: 100) - Items per page
  - `status` (optional) - Filter by status: `PENDING`, `IN_PROGRESS`, `COMPLETED`
  - `search` (optional) - Search in title or description
- **Examples**:
  ```
  GET /api/tasks?page=1&limit=10
  GET /api/tasks?status=PENDING
  GET /api/tasks?search=documentation
  GET /api/tasks?page=2&limit=20&status=IN_PROGRESS&search=project
  ```
- **Response** (200):
```json
{
  "success": true,
  "tasks": [
    {
      "id": "task_cuid123",
      "title": "Complete project documentation",
      "description": "Write comprehensive API documentation",
      "status": "PENDING",
      "userId": "user_cuid123",
      "createdAt": "2024-01-29T10:30:00Z",
      "updatedAt": "2024-01-29T10:30:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 25,
    "totalPages": 3
  }
}
```

#### 3. Get Task by ID
- **Method**: `GET`
- **URL**: `/api/tasks/:id`
- **Authentication**: Required
- **URL Parameters**:
  - `id` - Task ID
- **Response** (200):
```json
{
  "success": true,
  "task": {
    "id": "task_cuid123",
    "title": "Complete project documentation",
    "description": "Write comprehensive API documentation",
    "status": "PENDING",
    "userId": "user_cuid123",
    "createdAt": "2024-01-29T10:30:00Z",
    "updatedAt": "2024-01-29T10:30:00Z"
  }
}
```

#### 4. Update Task
- **Method**: `PATCH`
- **URL**: `/api/tasks/:id`
- **Authentication**: Required
- **Request Body** (all fields optional):
```json
{
  "title": "Updated task title",
  "description": "Updated description",
  "status": "IN_PROGRESS"
}
```
- **Response** (200):
```json
{
  "success": true,
  "message": "Task updated successfully",
  "task": {
    "id": "task_cuid123",
    "title": "Updated task title",
    "description": "Updated description",
    "status": "IN_PROGRESS",
    "userId": "user_cuid123",
    "createdAt": "2024-01-29T10:30:00Z",
    "updatedAt": "2024-01-29T11:30:00Z"
  }
}
```

#### 5. Delete Task
- **Method**: `DELETE`
- **URL**: `/api/tasks/:id`
- **Authentication**: Required
- **Response** (200):
```json
{
  "success": true,
  "message": "Task deleted successfully"
}
```

#### 6. Toggle Task Status
- **Method**: `PATCH`
- **URL**: `/api/tasks/:id/toggle`
- **Authentication**: Required
- **Behavior**: Cycles through statuses
  - `PENDING` → `IN_PROGRESS`
  - `IN_PROGRESS` → `COMPLETED`
  - `COMPLETED` → `PENDING`
- **Response** (200):
```json
{
  "success": true,
  "message": "Task toggled successfully",
  "task": {
    "id": "task_cuid123",
    "title": "Complete project documentation",
    "description": "Write comprehensive API documentation",
    "status": "IN_PROGRESS",
    "userId": "user_cuid123",
    "createdAt": "2024-01-29T10:30:00Z",
    "updatedAt": "2024-01-29T11:30:00Z"
  }
}
```

---

## Authentication

### How JWT Works in This API

1. **Access Token**: Short-lived token (15 minutes) used for API requests
2. **Refresh Token**: Long-lived token (7 days) used to get a new access token
3. **Token Storage**: Tokens are stored in httpOnly cookies (secure) and also returned in response body

### Using Tokens

**Option 1: Using Cookies (Browser)**
- Login automatically sets cookies
- All subsequent requests send cookies automatically
- Browser handles token refresh

**Option 2: Using Authorization Header (API Clients)**
```bash
Authorization: Bearer <accessToken>
```

### Token Refresh Flow
1. Access token expires after 15 minutes
2. Client receives 401 Unauthorized
3. Client calls `/api/auth/refresh` with refresh token
4. Server validates refresh token
5. Server returns new access token
6. Client retries original request with new token

---

## Error Handling

### Standard Error Responses

**400 - Bad Request** (Validation Error)
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": {
    "fieldErrors": {
      "email": ["Invalid email address"]
    }
  }
}
```

**401 - Unauthorized**
```json
{
  "success": false,
  "message": "Invalid or expired token"
}
```

**403 - Forbidden**
```json
{
  "success": false,
  "message": "You do not have permission to access this task"
}
```

**404 - Not Found**
```json
{
  "success": false,
  "message": "Task not found"
}
```

**500 - Internal Server Error**
```json
{
  "success": false,
  "message": "Failed to create task"
}
```

---

## Validation Rules

### User Registration
- Email: Valid email format
- Password: Minimum 6 characters

### Task Creation
- Title: Required, 1-255 characters
- Description: Optional
- Status: Optional (default: PENDING)

### Task Update
- All fields are optional
- Can update any combination of fields

---

## Key Features Implemented

✅ **User Authentication**
- User registration with password hashing (bcryptjs)
- Secure login with JWT tokens
- Access token (15m) + Refresh token (7d) system
- Logout with token cleanup

✅ **Task Management**
- Create, Read, Update, Delete tasks
- Tasks belong to authenticated users
- Toggle task status through workflow

✅ **Advanced Queries**
- Pagination with configurable page and limit
- Filter tasks by status
- Full-text search by title and description
- Sorted by creation date (newest first)

✅ **Security**
- TypeScript for type safety
- Input validation with Zod
- httpOnly cookies for token storage
- CORS configuration
- User-scoped data isolation

✅ **Error Handling**
- Standard HTTP status codes
- Detailed validation error messages
- Try-catch blocks with logging

---

## Database Schema

### Users Table
```sql
- id (String, Primary Key)
- email (String, Unique)
- password (String, Hashed)
- createdAt (DateTime)
- updatedAt (DateTime)
```

### Tasks Table
```sql
- id (String, Primary Key)
- title (String)
- description (String, Optional)
- status (Enum: PENDING, IN_PROGRESS, COMPLETED)
- userId (String, Foreign Key)
- createdAt (DateTime)
- updatedAt (DateTime)
```

### RefreshTokens Table
```sql
- id (String, Primary Key)
- token (String, Unique)
- userId (String, Unique, Foreign Key)
- expiresAt (DateTime)
- createdAt (DateTime)
```

---

## Testing with cURL

### 1. Register
```bash
curl -X POST http://localhost:8000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password123"}'
```

### 2. Login
```bash
curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -c cookies.txt \
  -d '{"email":"user@example.com","password":"password123"}'
```

### 3. Create Task
```bash
curl -X POST http://localhost:8000/api/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <access_token>" \
  -d '{"title":"My First Task","description":"Task description"}'
```

### 4. Get Tasks
```bash
curl http://localhost:8000/api/tasks?page=1&limit=10 \
  -H "Authorization: Bearer <access_token>" \
  -b cookies.txt
```

### 5. Update Task
```bash
curl -X PATCH http://localhost:8000/api/tasks/<task_id> \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <access_token>" \
  -d '{"status":"IN_PROGRESS"}'
```

### 6. Toggle Task
```bash
curl -X PATCH http://localhost:8000/api/tasks/<task_id>/toggle \
  -H "Authorization: Bearer <access_token>"
```

### 7. Delete Task
```bash
curl -X DELETE http://localhost:8000/api/tasks/<task_id> \
  -H "Authorization: Bearer <access_token>"
```

---

## Next Steps

1. **Connect to Database**: Update .env with your MySQL connection details
2. **Run Prisma Migration**: `npx prisma db push`
3. **Start Development Server**: `npm run dev`
4. **Test Endpoints**: Use the cURL examples above or Postman collection
5. **Frontend Integration**: Connect React frontend to these endpoints

