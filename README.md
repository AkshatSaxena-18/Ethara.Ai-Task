# Team Task Manager

A MERN stack application for managing projects, tasks, team members, and progress with role-based access control.

## Overview

This project was built for a full-stack assessment using the MERN stack.
It supports authentication, project and task management, admin/member permissions, and a simple dashboard for progress tracking.

## Tech Stack

### Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT for authentication
- bcryptjs for password hashing
- express-validator for request validation

### Frontend

- React
- Vite
- React Router
- axios

## Core Features

- User signup and login
- JWT-based authentication
- Automatic Admin role for the first registered user
- Member role for later users
- Project creation and listing
- Task creation, assignment, update, and deletion
- Task status tracking with Todo, In Progress, and Done states
- Overdue task detection
- Dashboard with task summary counts
- Protected API routes with role-based access control

## Project Structure

```text
backend/
	src/
		config/
		controllers/
		middleware/
		models/
		routes/
		utils/
		app.js
		server.js

frontend/
	src/
		components/
		context/
		pages/
		services/
		App.jsx
		main.jsx
```

## Prerequisites

- Node.js 18+
- npm
- MongoDB database, preferably MongoDB Atlas for deployment

## Environment Variables

### Backend `.env`

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
CLIENT_URL=http://localhost:5173
```

### Frontend `.env`

```env
VITE_API_URL=http://localhost:5000/api
```

## How to Run Locally

### 1. Start the Backend

```powershell
cd backend
npm install
npm run dev
```

Backend runs at:

```text
http://localhost:5000
```

Health check:

```text
http://localhost:5000/api/health
```

### 2. Start the Frontend

```powershell
cd frontend
npm install
npm run dev
```

Frontend runs at:

```text
http://localhost:5173
```

## API Endpoints

### Authentication

- `POST /api/auth/signup`
- `POST /api/auth/login`

### Users

- `GET /api/users` - Admin only

### Projects

- `GET /api/projects`
- `POST /api/projects`
- `GET /api/projects/:id`
- `PUT /api/projects/:id`
- `DELETE /api/projects/:id`
- `PATCH /api/projects/:id/members`

### Tasks

- `GET /api/tasks`
- `POST /api/tasks`
- `PATCH /api/tasks/:id`
- `DELETE /api/tasks/:id`

### Dashboard

- `GET /api/dashboard/summary`

## Authentication Flow

1. User signs up or logs in.
2. Backend returns a JWT token and user details.
3. Frontend stores the token in `localStorage`.
4. Token is sent with protected API requests.
5. Backend middleware verifies the token and checks user role.

## Role Rules

- **Admin**
	- Create and manage projects
	- Create and manage tasks
	- View user list for assignment
	- Access dashboard and protected resources

- **Member**
	- View assigned work
	- Update task status if allowed by the app flow
	- Access protected pages based on authentication

## Deployment on Railway

### Backend checklist

1. Push the backend code to GitHub.
2. Create a Railway project and connect the repository.
3. Set the start command to `npm run start`.
4. Add environment variables in Railway:

   - `PORT=5000`
   - `MONGODB_URI=your_mongodb_atlas_connection_string`
   - `JWT_SECRET=your_long_random_secret`
   - `CLIENT_URL=https://your-frontend-domain`

5. Deploy the backend and copy the Railway public URL.
6. Test the health endpoint at `https://your-backend-domain/api/health`.

### Frontend checklist

1. Deploy the frontend to Railway static hosting or another static host.
2. Set `VITE_API_URL=https://your-backend-domain/api`.
3. Rebuild and redeploy the frontend after updating the environment variable.
4. Open the live app and verify login, project creation, task creation, and dashboard summary.

### Production notes

- Keep secrets only in Railway environment variables.
- Use a MongoDB Atlas database that is reachable from Railway.
- Make sure `CLIENT_URL` exactly matches the live frontend URL.
- If you change frontend domains, update both CORS and `CLIENT_URL`.
- Rotate any credentials that were ever stored in a local `.env` file before going live.

## Demo Flow

1. Create the first account and confirm it becomes Admin.
2. Log in and create a project.
3. Create a task and assign it to a user.
4. Update task status.
5. Show dashboard summary counts, including overdue tasks.

## Notes

- The first registered user is automatically assigned the Admin role.
- The app uses MongoDB Atlas-friendly data modeling with references between users, projects, and tasks.
- If you change API or frontend ports, update the environment variables accordingly.

## License

This project is built for assessment and demo purposes.