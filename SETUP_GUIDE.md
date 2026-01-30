# Task Management System - Complete Setup Guide

## Overview

This is a full-stack Task Management System with:
- **Backend**: Node.js + Express + TypeScript + Prisma ORM + MySQL
- **Frontend**: React 18 + React Router v6 + TailwindCSS + Axios
- **Authentication**: JWT with dual tokens (Access + Refresh)

## Prerequisites

Before starting, ensure you have:

1. **Node.js** (v14 or higher) - [Download](https://nodejs.org/)
2. **npm** (comes with Node.js)
3. **MySQL Server** - [Download](https://dev.mysql.com/downloads/mysql/)
4. **Git** - [Download](https://git-scm.com/)
5. **Code Editor** - VS Code recommended - [Download](https://code.visualstudio.com/)

## Project Structure

```
Contact/
├── client/                 # React Frontend
│   ├── public/
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── utils/         # API client & utilities
│   │   ├── App.js         # Main app component
│   │   └── index.js       # React entry point
│   ├── package.json
│   ├── .env.local         # Frontend environment variables
│   └── README_FRONTEND.md
│
└── server/                # Node.js Backend
    ├── src/
    │   ├── index.ts       # Express server setup
    │   ├── controllers/    # Business logic
    │   ├── routes/        # API routes
    │   ├── middleware/    # Custom middleware
    │   ├── utils/         # Helper functions
    │   └── types/         # TypeScript types
    ├── prisma/
    │   └── schema.prisma  # Database schema
    ├── dist/              # Compiled JavaScript
    ├── package.json
    ├── tsconfig.json      # TypeScript config
    ├── .env.local         # Backend environment variables
    └── README_BACKEND.md
```

## Step-by-Step Setup

### Phase 1: Database Setup

1. **Open MySQL**:
   ```bash
   # On Windows, open MySQL Command Line Client
   # Or use MySQL Workbench
   ```

2. **Create Database and User**:
   ```sql
   CREATE DATABASE task_management;
   CREATE USER 'taskuser'@'localhost' IDENTIFIED BY 'securepassword123';
   GRANT ALL PRIVILEGES ON task_management.* TO 'taskuser'@'localhost';
   FLUSH PRIVILEGES;
   ```

3. **Update Backend .env.local**:
   ```
   DATABASE_URL="mysql://taskuser:securepassword123@localhost:3306/task_management"
   JWT_ACCESS_SECRET="your_super_secret_access_key_32_chars_minimum"
   JWT_REFRESH_SECRET="your_super_secret_refresh_key_32_chars_minimum"
   JWT_ACCESS_EXPIRY="15m"
   JWT_REFRESH_EXPIRY="7d"
   PORT=3001
   NODE_ENV=development
   CORS_ORIGIN="http://localhost:3000"
   ```

### Phase 2: Backend Setup

1. **Navigate to server directory**:
   ```bash
   cd server
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Setup Prisma** (Initialize database schema):
   ```bash
   npx prisma migrate dev --name init
   ```

4. **Generate Prisma Client**:
   ```bash
   npx prisma generate
   ```

5. **Build TypeScript**:
   ```bash
   npm run build
   ```

6. **Start Backend Server**:
   ```bash
   npm run dev
   ```
   
   You should see:
   ```
   Server is running on port 3001
   ```

### Phase 3: Frontend Setup

1. **Open new terminal, navigate to client**:
   ```bash
   cd client
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Update Frontend .env.local**:
   ```
   REACT_APP_API_URL=http://localhost:3001/api
   ```

4. **Start Frontend**:
   ```bash
   npm start
   ```

   The app will open at `http://localhost:3000` automatically.

## Testing the Application

### 1. **Register a New Account**
   - Go to `http://localhost:3000/register`
   - Fill in email and password (min 6 characters)
   - Click "Register"
   - Redirect to login page

### 2. **Login**
   - Go to `http://localhost:3000/login`
   - Use the email and password you just registered
   - Click "Login"
   - Redirect to `/dashboard`

### 3. **Create a Task**
   - Click "+ Add Task" button
   - Fill in title (required), description (optional)
   - Select status (PENDING, IN_PROGRESS, COMPLETED)
   - Click "Create Task"

### 4. **Manage Tasks**
   - **Search**: Type in search box to filter by title
   - **Filter**: Select status from dropdown
   - **Pagination**: Use page buttons to navigate
   - **Edit**: Click "Edit" button to modify task
   - **Complete**: Click "Complete" to mark as done
   - **Delete**: Click "Delete" to remove task

### 5. **Logout**
   - Click "Logout" button in header
   - Redirect to login page

## API Endpoints

All requests should include `Authorization: Bearer {accessToken}` header.

### Authentication Endpoints

```
POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/refresh
POST   /api/auth/logout
```

### Task Endpoints (Protected)

```
GET    /api/tasks                 # Get all tasks with pagination/filtering
POST   /api/tasks                 # Create new task
GET    /api/tasks/:id             # Get single task
PATCH  /api/tasks/:id             # Update task
DELETE /api/tasks/:id             # Delete task
POST   /api/tasks/:id/toggle      # Toggle task completion status
```

### Query Parameters for GET /api/tasks

```
page=1              # Page number (default: 1)
limit=10            # Items per page (default: 10)
status=PENDING      # Filter by status (PENDING, IN_PROGRESS, COMPLETED)
search=title        # Search by task title
```

## Troubleshooting

### Backend Issues

**Port 3001 already in use**:
```bash
# Windows
netstat -ano | findstr :3001
taskkill /PID <PID> /F

# Mac/Linux
lsof -i :3001
kill -9 <PID>
```

**Database connection error**:
- Check MySQL is running
- Verify DATABASE_URL in .env.local
- Run `npx prisma migrate dev --name init` again

**TypeScript compilation error**:
- Delete `node_modules` and `dist/` folders
- Run `npm install` and `npm run build` again

### Frontend Issues

**API request fails**:
- Check backend is running on port 3001
- Verify `REACT_APP_API_URL` is correct
- Open browser DevTools (F12) and check Network tab

**Module not found error**:
- Delete `node_modules` folder
- Run `npm install` again

**Blank login page**:
- Check browser console for errors
- Clear browser cache (Ctrl+Shift+Delete)
- Refresh page (Ctrl+R)

## Development Workflow

### Terminal 1: Backend
```bash
cd server
npm run dev
```

### Terminal 2: Frontend
```bash
cd client
npm start
```

### Terminal 3: Optional - Prisma Studio
```bash
cd server
npx prisma studio
```

Access Prisma Studio at `http://localhost:5555` to view/edit database directly.

## Environment Variables Reference

### Backend (.env.local)

| Variable | Purpose | Example |
|----------|---------|---------|
| DATABASE_URL | MySQL connection string | `mysql://user:pass@localhost:3306/db` |
| JWT_ACCESS_SECRET | Secret key for access tokens | Min 32 characters |
| JWT_REFRESH_SECRET | Secret key for refresh tokens | Min 32 characters |
| JWT_ACCESS_EXPIRY | Access token validity | `15m` |
| JWT_REFRESH_EXPIRY | Refresh token validity | `7d` |
| PORT | Server port | `3001` |
| NODE_ENV | Environment | `development` or `production` |
| CORS_ORIGIN | Frontend URL for CORS | `http://localhost:3000` |

### Frontend (.env.local)

| Variable | Purpose | Example |
|----------|---------|---------|
| REACT_APP_API_URL | Backend API base URL | `http://localhost:3001/api` |

## Production Deployment

### Backend Deployment

1. **Set environment variables on server**:
   - Use a .env file (keep secure)
   - Or use hosting platform's env variable settings

2. **Build and deploy**:
   ```bash
   npm run build
   npm start
   ```

3. **Database migration**:
   ```bash
   npx prisma migrate deploy
   ```

### Frontend Deployment

1. **Build for production**:
   ```bash
   npm run build
   ```

2. **Deploy build folder** to:
   - Vercel
   - Netlify
   - GitHub Pages
   - AWS S3 + CloudFront
   - Your own server

3. **Update API URL** in production .env:
   ```
   REACT_APP_API_URL=https://your-api.com/api
   ```

## Security Checklist

- [ ] Change JWT_ACCESS_SECRET to a strong random string
- [ ] Change JWT_REFRESH_SECRET to a strong random string
- [ ] Use strong database password
- [ ] Enable HTTPS in production
- [ ] Set CORS_ORIGIN to your frontend domain only
- [ ] Never commit .env.local to version control
- [ ] Use environment variables for sensitive data
- [ ] Keep dependencies updated

## Additional Resources

- [Express.js Documentation](https://expressjs.com/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Prisma Documentation](https://www.prisma.io/docs/)
- [React Documentation](https://react.dev/)
- [JWT.io](https://jwt.io/)
- [TailwindCSS Docs](https://tailwindcss.com/docs)

## Support

For issues or questions:
1. Check the troubleshooting section above
2. Review error messages in browser DevTools
3. Check backend logs in terminal
4. Review Prisma Studio for database issues

## Next Steps

After setup is complete:

1. **Customize**: Modify colors, branding, layout to your preference
2. **Extend**: Add new features like due dates, categories, sharing
3. **Deploy**: Move to production with proper security measures
4. **Monitor**: Setup error tracking and analytics

Enjoy your Task Management System! 🚀
