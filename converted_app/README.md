# BabyCare Converted App

This folder contains the converted stack:
- Frontend: `HTML + CSS + Vanilla JS`
- Backend: `PHP (PDO) + MySQL`

## Setup

1. Create a MySQL database and run `database.sql`.
2. Put `converted_app` under your web root (for example: `htdocs/converted_app` in XAMPP).
3. Update DB credentials in `backend/config.php`.
4. Open `http://localhost/converted_app/frontend/index.html`.

## API Contract

All requests go to:
- `http://localhost/converted_app/backend/api.php?action=<action_name>`

Implemented actions:
- `register`, `login`, `me`, `update_profile`
- `courses`, `enroll_course`, `complete_course`
- `course_reviews` (GET/POST)
- `community_posts` (GET/POST)
- `community_replies` (GET/POST)
- `bookmarks` (GET/POST/DELETE)
- `notifications` (GET/PUT)
- `dashboard_stats`
- `newsletter_subscribe`
- `create_checkout`, `payment_status`
- `certificate` (`mode=pdf` for download)

## Converted Features

- Auth flow (register/login) with token auth
- User profile and pregnancy details update
- Dashboard stats
- Course list and enrollment
- Course completion + reviews
- Community post creation/listing
- Community replies with threaded nesting
- Bookmark add/remove/list
- Notification list + mark all read
- Newsletter subscription
- Stripe-ready checkout (with demo fallback)
- Real PDF certificate download from PHP

## Notes

- The PHP JWT implementation in `config.php` is lightweight and intended for local/dev use.
- If you use a different local URL, update `API_BASE` in `frontend/script.js`.
- To enable Stripe, set `$stripe_secret_key` in `backend/config.php`.
- If Stripe keys are empty, checkout automatically runs in demo mode.

## XAMPP Quick Start

1. Install XAMPP and start **Apache** and **MySQL**.
2. Copy this folder to: `C:\xampp\htdocs\converted_app`
3. Import `database.sql` via `http://localhost/phpmyadmin`.
4. Ensure `backend/config.php` matches your MySQL user/password.
5. Open `http://localhost/converted_app/frontend/index.html`