# ScholarPulse — School (9–12), JKBOSE & Jammu UG Study Hub

Full-stack web application built for Class 9–12 NCERT/CBSE and JKBOSE students and University of Jammu / Cluster University of Jammu NEP 2020 FYUGP undergraduates.

## Tech Stack
- **Frontend:** React 19, Vite, Tailwind CSS v4, Lucide Icons, Recharts
- **Backend:** Node.js, Express, Mongoose (MongoDB), JWT Auth

## Features
1. **School Hub (Class 9–12 NCERT & CBSE):** General for 9–10; Science PCM, Science PCB, Commerce, Humanities for 11–12. Includes NCERT eBooks, Reference Books, 10-Year CBSE PYQs (2016–2025), Sample Papers, and Chapter/Subtopic video links with live progress tracking.
2. **JKBOSE Hub (Class 9–12):** Shares the existing study outline and tools, clearly labels NCERT materials as supplementary, and provides JKBOSE-site paper searches and third-party solved-paper walkthrough searches. These searches are not direct or verified paper downloads; JKBOSE-specific progress tracking is not enabled.
3. **College Hub (JU & CLUJ NEP 2020):** Direct links to University of Jammu and Cluster University of Jammu official FYUGP syllabus portals, open eBooks, and opt-in sample course outlines (`B.Sc.`, `B.A.`, `B.Com. / BBA`, `B.C.A.`).
4. **Personal Analytics Dashboard:** Unit-wise completion (`Completed` / `Under Completion` / `Not Started`), Today's topics & hours, Productivity Score, 7-day charts, Weekly & Monthly Target Planner, and Today's Visit Reminder Banner.
5. **Timer & Testbook-Style Mock Test Simulator:** Pomodoro/Focus timer + Exam Question Palette, Mark for Review, live countdown, and auto-saved scorecards.

## Running Locally

### 1. Configure the backend
Copy `server/.env.example` to `server/.env`. Set `MONGODB_URI` to your local MongoDB connection string. The in-memory database fallback is development-only.

### 2. Start both backend & frontend
```bash
npm start
```
Open `http://localhost:5173`.

## Deployment (Vercel + Render + MongoDB Atlas)

The app is split into a Vite frontend, Express API, and MongoDB database. Deploy each separately:

1. Push the project to a GitHub repository. The root `.gitignore` excludes environment files, dependencies, and build output. Never commit `.env` files or database/JWT secrets.
2. Create a free MongoDB Atlas cluster and database user. Copy its connection string for the Render `MONGODB_URI` secret.
3. Deploy the backend to Render using the included `render.yaml` Blueprint. It uses `server/`, `npm ci`, `npm start`, and `/api/health`. Provide the Atlas URI and set `CLIENT_URL` to the exact HTTPS origin of the Vercel site. Render generates `JWT_SECRET` for the Blueprint; if setting it manually, use at least 32 random characters.
4. Deploy the frontend to Vercel with `client/` as the Root Directory, build command `npm run build`, and output directory `dist`. Set `VITE_API_URL` to the Render API origin with `/api` appended (for example, `https://your-api.onrender.com/api`). `client/vercel.json` provides SPA route fallback.
5. Redeploy the frontend after setting `VITE_API_URL`. Confirm the Render `/api/health` endpoint responds and test registration/login on the deployed site.

**Free-tier caveat:** Render says its free instances are for testing and hobby projects, not production applications. Its API service sleeps after inactivity and can take about a minute to wake. For a real production launch, use an always-on API plan and a database plan with suitable backups/capacity. Atlas network access must permit Render to connect; use a strong unique database password and keep the connection string private.
