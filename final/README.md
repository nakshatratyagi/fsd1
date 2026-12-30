# CampusConnect (React + Express + MongoDB)

Campus opportunity and skill-matching platform.
- **Frontend:** React (Vite) in the main folder
- **Backend:** Node.js + Express API in `server/`
- **Database:** MongoDB (Atlas free cluster), accessed with Mongoose

## Quick start (this zip is already set up)
The database, its user and `server/.env` are already created for you, so skip step 1 and the `.env` part of step 2 below. Just run:
```
cd server
npm install
npm run seed
npm run dev
```
Then in a second terminal, in the main folder: `npm install` and `npm run dev`, and open http://localhost:5173. Sign up with tyaginakshatra3@gmail.com to be the admin. Never upload `server/.env` anywhere public; it holds your database password.

## Run on your laptop (from scratch)
1. **Database.** On mongodb.com/atlas create a free (M0) cluster. Add a database user (use a simple password with letters and numbers only). Under Network Access allow access from anywhere. Click Connect, then Drivers, and copy the connection string.
2. **Server.** In `server/`, copy `.env.example` to `.env` and fill in `MONGODB_URI` (put your password in place of PASSWORD), `JWT_SECRET` (any long random text) and `ADMIN_EMAIL` (the email that becomes admin when it signs up).
   ```
   cd server
   npm install
   npm run seed     (adds sample opportunities and competitions, once)
   npm run dev      (leave this window open; it says "API running on port 4000")
   ```
3. **Frontend.** In a second terminal, in the main folder:
   ```
   npm install
   npm run dev      (open http://localhost:5173)
   ```
4. Sign up with your `ADMIN_EMAIL` address to get the Admin tab. Any other email becomes a student.

## Deploy (free)
1. **Server on Render.** New Web Service, connect your GitHub repo. Root Directory `server`, Build Command `npm install`, Start Command `npm start`. Add environment variables `MONGODB_URI`, `JWT_SECRET`, `ADMIN_EMAIL`, and `CLIENT_ORIGIN` (your Vercel address, no slash at the end). Free services may sleep when idle, so the first request can be slow. Run `npm run seed` once on your laptop with the same `MONGODB_URI`.
2. **Frontend on Vercel.** Import the repo, keep the Vite preset, add `VITE_API_URL` = your Render address (for example `https://campusconnect-api.onrender.com`), deploy. Redeploy after changing any environment variable.

## Folders
- `server/models.js`: the 7 MongoDB collections
- `server/routes/`: `auth.js` (sign up, login, profile), `student.js` (browse, apply, rankings, competitions), `admin.js` (admin tools)
- `server/middleware.js`: login check and role check
- `src/pages/`, `src/components/`: screens and reusable pieces
- `src/api.js`: the one function the screens use to call the server
- `docs/VIVA_GUIDE.md`: overview and viva questions
