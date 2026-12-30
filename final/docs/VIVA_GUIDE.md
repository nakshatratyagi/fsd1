# CampusConnect: project overview and viva guide (MERN version)

## 1. What is in the project
**Idea.** Campus opportunities (internships, hackathons, workshops, competitions, scholarships) are scattered over chats and notices. CampusConnect puts them in one site, shows how well each matches a student's skills, tracks applications, and ranks students through a points system.

**Stack (MERN).** MongoDB (database), Express (server), React (screens), Node.js (runs the server). Extra tools: Mongoose (talks to MongoDB), JWT and bcrypt (login and passwords), Vite (builds React), Vercel and Render (free hosting).

**Roles.** Student, Organization, Admin. A new signup is always a student; the one email in `ADMIN_EMAIL` becomes admin; admins can change roles.

**Student features.** Sign up and login; profile with skills, interests, GitHub; search, filter, sort; skill-match percentage with matched and missing skills; save and apply (blocked after the deadline and for duplicates); dashboard with stats, recommendations and profile completion; application tracking with status timeline; competitions page with campus rank, branch rank, points, level, points history, joining competitions.

**Admin features.** Overview with counts and an audit log; approve or reject opportunities; publish opportunities; change application status (this records history and gives points); manage users (role, suspend); create competitions and award points.

**Points.** 5 for applying, 20 when shortlisted, 50 when selected, plus points the admin awards. Levels: Member, Contributor (100+), Leader (250+).

**Match score.** Matched skills out of required, scaled to 70, plus 20 for a matching interest, plus 10 for a GitHub link. Rule-based, not AI.

**7 collections.** users, opportunities, applications (the status history is stored inside each application), bookmarks, competitions (the list of students who joined is stored inside), pointentries (every point earned), auditlogs.

**Not built.** Organization screens (the role and rules exist), email notifications, automated tests.

## 2. How a request flows (say this in the viva)
Example: a student clicks Apply. React calls `api('/applications','POST')`, which sends the request with the login token to the Express server. Middleware checks the token and that the user is a student. The route checks the opportunity is approved and the deadline has not passed, saves the application in MongoDB, adds 5 points, and answers. React then reloads the data.

## 3. Where the code is
| File | What it does |
|---|---|
| `server/index.js` | Starts Express and connects to MongoDB |
| `server/models.js` | Defines the 7 collections |
| `server/middleware.js` | `requireLogin` (token check) and `requireRole` (role check) |
| `server/routes/auth.js` | Register, login, my profile |
| `server/routes/student.js` | Opportunities, save, apply, leaderboard, competitions |
| `server/routes/admin.js` | Everything only admins may do |
| `server/seed.js` | Adds sample data |
| `src/api.js` | One function that calls the server and attaches the token |
| `src/AuthContext.jsx` | Remembers who is logged in |
| `src/pages/*` | One file per screen |

## 4. Viva questions and answers
**1. What problem does it solve?** Students miss opportunities because they are spread over many channels and nobody tells them which fit. CampusConnect centralizes, matches and tracks.

**2. What is the MERN stack and why use it?** MongoDB, Express, React, Node.js. One language, JavaScript, is used everywhere, and the tools are free and widely used.

**3. Why MongoDB?** Data like an application with its status history, or a competition with its list of entrants, fits naturally as one document with nested data. It is flexible and has a free hosted tier (Atlas).

**4. What is the difference between SQL and MongoDB?** SQL stores rows in tables with fixed columns and joins them. MongoDB stores JSON-like documents in collections and can nest data, so it needs fewer joins.

**5. Explain your backend.** An Express server with REST routes. Each route receives a request, checks who is allowed, reads or writes MongoDB through Mongoose models, and returns JSON. Routes are grouped into auth, student and admin files.

**6. How does login work?** On sign up the password is hashed with bcrypt and only the hash is saved. On login the server compares the password with the hash and returns a JWT, a signed token that expires in 7 days. React stores it and sends it with every request; the server checks the signature.

**7. Authentication vs authorization?** Authentication proves who you are (the token). Authorization decides what you may do (the role check). `requireLogin` is the first, `requireRole('admin')` is the second.

**8. How do you stop a student acting as admin?** Admin routes use `requireRole('admin')` on the server, so calling them directly fails with 403. Hiding buttons in React is not security. Also the profile update route only accepts a fixed list of fields, and `role` is not on it.

**9. How are passwords kept safe?** Never stored as text: bcrypt hashes with a salt. The hash is also removed before any user is sent to the browser.

**10. How did you prevent duplicate applications?** A unique index on student plus opportunity in MongoDB. A second attempt fails with error 11000 and the server answers "already applied".

**11. How does the ranking work?** Every point earned is one `PointEntry`. The server adds them per student with an aggregation (`$group` and `$sum`), sorts high to low, and gives the same rank to equal points.

**12. Why store points as entries and not one number?** It keeps history and reasons, so every change can be traced and the total is always the sum.

**13. How is application history stored?** Each application document has a `history` array. Creating it adds "Applied"; every admin status change pushes a new item, so nothing is overwritten.

**14. Explain the skill match score.** Matched required skills divided by required skills times 70, plus 20 for a matching interest, plus 10 for a GitHub link. It is simple and explainable, but exact text matching means "React" and "ReactJS" differ, and it ignores skill levels.

**15. What are React hooks you used?** `useState` for changing data, `useEffect` to load data when a page opens, `useContext` (through `AuthContext`) so every page knows the logged-in user, and React Router for page addresses.

**16. What is CORS?** A browser rule that blocks a site from calling a server on a different address. The server uses the `cors` package to allow only our frontend address (`CLIENT_ORIGIN`).

**17. What are environment variables and why use them?** Secrets and addresses (database link, JWT secret) live in `.env` or the hosting dashboard, not in the code or on GitHub.

**18. How is it deployed?** The React app on Vercel, the Express server on Render, the database on MongoDB Atlas, all on free plans.

**19. Limitations?** Free servers can sleep when idle so the first request is slow; skill matching uses exact text; admin stats load whole lists, which should become database aggregations at larger scale; the organization screens, email notifications and automated tests are not built.

**20. How did you decide the points rules?** Small points for effort (applying), bigger for results (shortlisted, selected), and admin-awarded points for competition results, so the ranking rewards both activity and outcomes.
