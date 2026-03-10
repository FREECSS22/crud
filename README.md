# CRUD UI/UX Demo (Static)

A static, front-end only CRUD showcase with a clean UI/UX and localStorage-backed data. Built for deployment on Vercel or any static host.

## What this is
- A **UI/UX demo** with basic CRUD flows
- Data persistence via **localStorage** only
- No backend, no real authentication

## Demo pages
- `index.html` – Sign in / sign up UI (localStorage mock users + dummy account)
- `dashboard.html` – Dashboard overview + charts
- `admin.html` – Admin management (localStorage CRUD)
- `scholarshipapplication.html` – Applications table (localStorage CRUD)
- `profile.html` – Profile editor (localStorage)

## Dummy account
- **Email:** `demo@local.test`
- **Password:** `demo1234`

You can also create your own account on the sign up tab.

## LocalStorage keys
- `demo_users_v1` – Sign up users
- `crud_admins_v1` – Admin records
- `crud_scholarship_apps_v1` – Scholarship applications
- `demo_profile_v1` – Profile data
- `demo_disclaimer_seen` – Disclaimer state

## Run locally
Just open `index.html` in your browser.

## Deploy
This project is static. Upload to any static host (Vercel, Netlify, GitHub Pages).

## Notes
- Data is stored per browser via localStorage.
- Clearing browser storage resets demo data.
