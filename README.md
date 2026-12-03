# Neelkanth Vidyapeeth – College Management System
A frontend-only college minor project (HTML5, CSS3, Vanilla JS, Chart.js, Font Awesome). Data is saved in the browser's `localStorage`. **Demo software – not the college's official system.**

**Demo login:** `admin@neelkanth.demo` / `admin123` (not real authentication).

## Structure
- `login.html`, `index.html` (dashboard), `students|faculty|attendance|courses|examinations|fees|notices.html`
- `css/style.css` – theme, layout, dark mode, responsive rules
- `js/data.js` – sample data + localStorage; `js/app.js` – layout and all modules; `js/dashboard.js` – dashboard + charts

## Run locally
Open `login.html` in a browser (or use VS Code "Live Server").

## Deploy on GitHub Pages
1. Create a new GitHub repository (e.g. `college-management-system`).
2. Upload all files (keep the `css/` and `js/` folders) to the repo root, or run `git init`, `git add .`, `git commit -m "Initial commit"`, `git remote add origin <repo-url>`, `git push -u origin main`.
3. Go to **Settings → Pages**, set Source to **Deploy from a branch**, Branch **main**, folder **/ (root)**, then Save.
4. After 1–2 minutes the site is live at `https://<your-username>.github.io/college-management-system/login.html`.

## Viva points
Sidebar SPA-style navigation, CRUD with confirmation, search/filter, attendance marking with percentages, auto grades and pass/fail, fee payments with history, dynamic dashboard stats and Chart.js charts, dark mode, responsive sidebar, localStorage persistence, demo login guard, XSS-safe output escaping.
