# Task Management API - Complete Backend Implementation

## 📋 Overview

This is a **production-ready Task Management API** built with modern technologies:
- **TypeScript** for type safety
- **Express.js** for the HTTP server
- **Prisma ORM** for database management
- **MySQL** for data persistence
- **JWT** for secure authentication
- **bcryptjs** for password hashing
- **Zod** for input validation

## ✨ Features

### 🔐 User Authentication
- User registration with email validation
- Secure login with password hashing (bcryptjs)
- JWT-based authentication with dual tokens:
  - **Access Token**: Short-lived (15 minutes) for API access
  - **Refresh Token**: Long-lived (7 days) for token renewal
- Secure logout with token cleanup
- httpOnly cookies for token storage

### 📝 Task Management (CRUD)
- ✅ Create tasks with title, description, and status
- ✅ Read tasks with advanced querying
- ✅ Update task details and status
- ✅ Delete tasks
- ✅ Toggle task status through workflow

### 🔍 Advanced Query Features
- **Pagination**: Configurable page and limit (max 100 items per page)
- **Filtering**: Filter tasks by status (PENDING, IN_PROGRESS, COMPLETED)
- **Searching**: Full-text search in title and description
- **Sorting**: Tasks sorted by creation date (newest first)

### 🛡️ Security
- TypeScript type safety
- Input validation with Zod schemas
- bcryptjs password hashing
- httpOnly cookies (secure by default)
- CORS configuration
- User-scoped data isolation
- Standard HTTP status codes

## 📁 Project Structure

```
server/
├── src/
│   ├── controllers/
│   │   ├── auth.ts          # Authentication logic
│   │   └── task.ts          # Task CRUD operations
│   ├── middleware/
│   │   └── auth.ts          # JWT verification middleware
│   ├── routes/
│   │   ├── auth.ts          # Auth endpoints
│   │   └── task.ts          # Task endpoints
│   ├── utils/
│   │   ├── jwt.ts           # Token generation & verification
│   │   └── validation.ts    # Zod schemas
│   └── index.ts             # Main application entry
├── prisma/
│   └── schema.prisma        # Database schema
├── dist/                    # Compiled JavaScript (build output)
├── tsconfig.json            # TypeScript configuration
├── package.json             # Dependencies
└── .env                     # Environment variables
```

## 🚀 Quick Start

### 1. Prerequisites
- Node.js (v18 or higher)
- npm or yarn
- MySQL database (local or cloud)

### 2. Installation

```bash
cd server
npm install
```

### 3. Environment Setup

Create a `.env` file in the `server` directory:

```env
# Database Configuration
DATABASE_URL="mysql://username:password@host:port/database_name"

# Server Port
PORT=8000

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here
JWT_REFRESH_SECRET=your_super_secret_refresh_key_here
ACCESS_TOKEN_EXPIRY=15m
REFRESH_TOKEN_EXPIRY=7d

# Optional: Email configuration
MAIL_HOST=smtp.gmail.com
MAIL_USER=your_email@gmail.com
MAIL_PASS=your_app_password
```

### 4. Database Setup

Initialize the database with Prisma:

```bash
npx prisma db push
```

This command will:
- Create tables in your MySQL database
- Set up relationships
- Create indexes for optimization

### 5. Build & Run

**Development Mode** (with auto-reload):
```bash
npm run dev
```

**Production Mode**:
```bash
npm run build
npm start
```

**View Database** (Prisma Studio):
```bash
npx prisma studio
```

## 📚 API Documentation

### Authentication Endpoints

#### Register User
```bash
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

#### Login
```bash
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

Returns:
- `accessToken` - Use for API requests
- `refreshToken` - Use to get new access token
- Sets httpOnly cookies for browser-based clients

#### Refresh Token
```bash
POST /api/auth/refresh
Content-Type: application/json

{
  "refreshToken": "your_refresh_token"
}
```

#### Logout
```bash
POST /api/auth/logout
Authorization: Bearer <accessToken>
```

### Task Endpoints

#### Create Task
```bash
POST /api/tasks
Authorization: Bearer <accessToken>
Content-Type: application/json

{
  "title": "Task Title",
  "description": "Task description",
  "status": "PENDING"
}
```

#### Get All Tasks (with Pagination, Filtering, Searching)
```bash
GET /api/tasks?page=1&limit=10&status=PENDING&search=keyword
Authorization: Bearer <accessToken>
```

Query Parameters:
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 10, max: 100)
- `status` - Filter by: PENDING, IN_PROGRESS, COMPLETED
- `search` - Search in title or description

#### Get Task by ID
```bash
GET /api/tasks/:id
Authorization: Bearer <accessToken>
```

#### Update Task
```bash
PATCH /api/tasks/:id
Authorization: Bearer <accessToken>
Content-Type: application/json

{
  "title": "Updated Title",
  "description": "Updated description",
  "status": "IN_PROGRESS"
}
```

#### Toggle Task Status
```bash
PATCH /api/tasks/:id/toggle
Authorization: Bearer <accessToken>
```

Cycles: PENDING → IN_PROGRESS → COMPLETED → PENDING

#### Delete Task
```bash
DELETE /api/tasks/:id
Authorization: Bearer <accessToken>
```

## 📊 Database Schema

### Users Table
```sql
CREATE TABLE users (
  id VARCHAR(255) PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### Tasks Table
```sql
CREATE TABLE tasks (
  id VARCHAR(255) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  status ENUM('PENDING', 'IN_PROGRESS', 'COMPLETED') DEFAULT 'PENDING',
  userId VARCHAR(255) NOT NULL,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
  INDEX (userId)
);
```

### Refresh Tokens Table
```sql
CREATE TABLE refresh_tokens (
  id VARCHAR(255) PRIMARY KEY,
  token VARCHAR(255) UNIQUE NOT NULL,
  userId VARCHAR(255) UNIQUE NOT NULL,
  expiresAt DATETIME NOT NULL,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
);
```

## 🧪 Testing

### Using Postman
1. Import the `postman_collection.json` file into Postman
2. Replace placeholder tokens and IDs
3. Test all endpoints

### Using cURL

**Register:**
```bash
curl -X POST http://localhost:8000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password123"}'
```

**Login:**
```bash
curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -c cookies.txt \
  -d '{"email":"user@example.com","password":"password123"}'
```

**Create Task:**
```bash
curl -X POST http://localhost:8000/api/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{"title":"My Task","description":"Task description"}'
```

**Get Tasks:**
```bash
curl http://localhost:8000/api/tasks?page=1&limit=10 \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

## 🔒 Security Best Practices Implemented

1. **Password Security**
   - Bcryptjs hashing with salt rounds (10)
   - Never store plain passwords

2. **Token Security**
   - Short-lived access tokens (15 minutes)
   - Secure refresh token rotation
   - httpOnly cookies to prevent XSS attacks
   - Secure flag for HTTPS environments

3. **Input Validation**
   - Zod schemas for all inputs
   - Email format validation
   - Minimum password length
   - Type checking with TypeScript

4. **Data Protection**
   - User data isolation
   - CORS configuration
   - Standard HTTP status codes
   - No sensitive data in error messages

## 🐛 Error Handling

The API returns appropriate HTTP status codes:

- **200** - Success
- **201** - Created
- **400** - Bad Request (validation error)
- **401** - Unauthorized (invalid token)
- **403** - Forbidden (no permission)
- **404** - Not Found
- **500** - Server Error

Example Error Response:
```json
{
  "success": false,
  "message": "Invalid email address",
  "errors": {
    "fieldErrors": {
      "email": ["Invalid email address"]
    }
  }
}
```

## 🔄 Authentication Flow

### Login Flow
1. User sends email and password
2. Server verifies credentials
3. Server generates access and refresh tokens
4. Tokens sent in response and cookies
5. Client stores tokens

### API Request Flow
1. Client sends request with access token
2. Server verifies token
3. Token valid: Process request
4. Token expired: Return 401
5. Client refreshes token and retries

### Token Refresh Flow
1. Access token expires
2. Client receives 401 error
3. Client calls `/api/auth/refresh` with refresh token
4. Server validates and issues new access token
5. Client retries original request

## 📦 Build & Deployment

### Build for Production
```bash
npm run build
```

This creates a `dist/` folder with compiled JavaScript.

### Start Production Server
```bash
npm start
```

### Environment for Production
Update `.env` with production values:
```env
NODE_ENV=production
DATABASE_URL=your_production_database_url
PORT=8000
# Use strong secret keys for production
JWT_SECRET=very_long_random_string_here
JWT_REFRESH_SECRET=another_very_long_random_string
```

## 📝 API Response Format

All responses follow a consistent format:

**Success Response:**
```json
{
  "success": true,
  "message": "Operation successful",
  "data": {
    // Response data
  }
}
```

**Error Response:**
```json
{
  "success": false,
  "message": "Error description",
  "errors": {} // Optional validation errors
}
```

## 🤝 Integration with Frontend

The React frontend can integrate with these endpoints:

1. **Register**: `POST /api/auth/register`
2. **Login**: `POST /api/auth/login`
3. **Create Task**: `POST /api/tasks`
4. **Get Tasks**: `GET /api/tasks`
5. **Update Task**: `PATCH /api/tasks/:id`
6. **Delete Task**: `DELETE /api/tasks/:id`
7. **Toggle Task**: `PATCH /api/tasks/:id/toggle`

Example React integration:
```typescript
const API_URL = "http://localhost:8000/api";

// Login
const loginResponse = await fetch(`${API_URL}/auth/login`, {
  method: "POST",
  credentials: "include", // Include cookies
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email, password })
});

// Get Tasks
const tasksResponse = await fetch(`${API_URL}/tasks?page=1&limit=10`, {
  headers: {
    "Authorization": `Bearer ${accessToken}`
  }
});
```

## 📞 Troubleshooting

### Database Connection Error
```
Error: Can't reach database server
```
- Check DATABASE_URL in .env
- Verify database server is running
- Check network connectivity

### Token Expired
- Automatically handled by refresh token mechanism
- Client should call `/api/auth/refresh` on 401

### Validation Errors
- Check request body format
- Ensure all required fields are provided
- Review error message for specific issues

## 📄 Additional Resources

- [Prisma Documentation](https://www.prisma.io/docs/)
- [Express.js Guide](https://expressjs.com/)
- [JWT Best Practices](https://tools.ietf.org/html/rfc7519)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Zod Documentation](https://zod.dev/)

## 🎯 What's Next?

1. **Frontend Integration**: Connect React frontend
2. **Testing**: Add Jest tests for API endpoints
3. **Logging**: Implement Winston or Pino for logging
4. **Rate Limiting**: Add express-rate-limit middleware
5. **API Documentation**: Generate Swagger/OpenAPI docs
6. **CI/CD**: Set up GitHub Actions for automated deployment
7. **Monitoring**: Add Sentry for error tracking

## 📝 License

This project is open source and available for educational purposes.

---

**Happy Coding!** 🚀
