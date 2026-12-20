# Orbit Social

A full-stack mini social network built for the 3W Business Private Limited Full Stack Internship assignment.

**Stack:** React + Vite, React Router, Axios, custom CSS, Lucide icons · Node.js, Express, MongoDB (Mongoose), JWT, bcryptjs, Multer + Cloudinary.

## Features
- Signup / login with validation, show-hide password, JWT, persistent session, protected routes, logout
- **Feed:** composer (text, image or both, preview, remove, 1000-char counter), newest-first public feed, like/unlike, comments, copy post link, Load more
- **Discover:** search users and posts (server-side), new members, recent posts, clear search, no-results states
- **Community:** latest, most liked and most commented posts, active discussions, recent activity and totals, all computed from real data
- **Profile:** own and public profiles, post and like totals, edit username, change avatar, delete own posts with confirmation
- Email is only returned to the account owner; password hashes are never returned

## Database (exactly two collections)
- `users`: username, email, password (bcrypt hash), profileImage, createdAt/updatedAt
- `posts`: user ref, username, text, imageUrl, `likes[{user, username}]`, `comments[{user, username, text, createdAt}]`, createdAt/updatedAt

Duplicate likes are prevented by an atomic conditional update (`likes.user: {$ne: userId}`), so concurrent requests cannot add two likes.

## Local setup
Prerequisites: Node 18+, a MongoDB Atlas (or local) database, a Cloudinary account.

```bash
# Backend
cd backend
cp .env.example .env     # fill in values
npm install
npm run dev              # http://localhost:5000

# Frontend (new terminal)
cd frontend
cp .env.example .env     # VITE_API_URL=http://localhost:5000/api
npm install
npm run dev              # http://localhost:5173
```

## Environment variables
**backend/.env**
| Name | Purpose |
|---|---|
| `PORT` | API port (Render sets this automatically) |
| `MONGO_URI` | MongoDB Atlas connection string |
| `JWT_SECRET` | Long random string used to sign tokens |
| `CLIENT_URL` | Allowed frontend origin(s), comma separated, no trailing slash |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Image hosting (server only) |

**frontend/.env**: `VITE_API_URL` = backend URL ending in `/api`.

## API reference
Base path `/api`. 🔒 = requires `Authorization: Bearer <token>`.

| Method | Route | Description |
|---|---|---|
| GET | `/health` | Health check |
| POST | `/auth/signup` | Create account → `{token, user}` |
| POST | `/auth/login` | Log in → `{token, user}` |
| GET | `/auth/me` 🔒 | Current user |
| GET | `/posts?page=` | Paginated feed, newest first |
| POST | `/posts` 🔒 | Create post (multipart: `text`, `image`) |
| GET | `/posts/:id` | Single post |
| PUT | `/posts/:id/like` 🔒 | Toggle like |
| POST | `/posts/:id/comment` 🔒 | Add comment `{text}` |
| DELETE | `/posts/:id` 🔒 | Delete own post (403 otherwise) |
| GET | `/discover/posts?q=&page=` | Search posts by text or username |
| GET | `/discover/users?q=` | Search users (newest members if empty) |
| GET | `/community?page=` | Stats, active discussions, recent activity, latest posts |
| GET | `/community/most-liked` | Top posts by likes |
| GET | `/community/most-commented` | Top posts by comments |
| GET | `/users/:id?page=` | Public profile, stats and posts (email for owner only) |
| PUT | `/users/profile` 🔒 | Update username and/or avatar (multipart) |

Errors return `{ "message": "..." }` with proper status codes (400, 401, 403, 404, 409, 5xx).

## Live Application

https://orbit-social-app-jgd4.onrender.com/login

## Deployment

1. **MongoDB Atlas:** Create a cluster, add a database user, configure network access, and add the connection string to `MONGO_URI`.
2. **Cloudinary:** Configure cloud name, API key, and API secret for image uploads.
3. **Render (Backend):** Deploy as a Web Service with Root Directory `backend`, Build Command `npm install`, and Start Command `npm start`.
4. **Render (Frontend):** Deploy as a Static Site with Root Directory `frontend`, Build Command `npm install && npm run build`, and Publish Directory `dist`.
5. Configure frontend environment variable `VITE_API_URL` with the deployed backend API URL ending in `/api`.
6. Set backend `CLIENT_URL` to the deployed frontend URL and redeploy the backend if this value changes.

Render's free tier may sleep when idle, so the first request can take some time to respond.

## Testing
With the API running, `cd backend && API_URL=http://localhost:5000/api npm run smoke` exercises signup, duplicate email, login, wrong password, session, empty-post rejection, post creation, like/unlike/concurrent likes, comments, user and post search, community endpoints, email privacy and delete permissions.

Manual checklist for the rest: image-only and text+image posts (needs Cloudinary keys), refresh persistence, logout, profile edit, and responsive layout at 375px, 768px and 1280px.

## Folder structure
```
backend/  config, controllers, middleware, models, routes, utils, tests, server.js
frontend/src/  components, pages, context, services, hooks, utils, styles
```
