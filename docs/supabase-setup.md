# Supabase Setup

Skillfolio uses Supabase for authentication, profile storage, realtime-ready data access, and file storage.

## What Supabase Does Here

- Auth handles sign up, login, password reset, OAuth, and session persistence.
- The database stores profiles, posts, projects, messages, notifications, and related social graph data.
- Storage serves uploaded media through a configured bucket.
- The backend uses the service role key for privileged operations such as provisioning the demo account.

## Required Environment Variables

Frontend:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `VITE_API_URL`
- `VITE_APP_URL`
- `VITE_DEMO_EMAIL`
- `VITE_DEMO_PASSWORD`

Backend:

- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `SUPABASE_STORAGE_BUCKET`
- `FRONTEND_URL`
- `SOCKET_CORS_ORIGIN`
- `DEMO_EMAIL`
- `DEMO_PASSWORD`
- `DEMO_FULL_NAME`
- `DEMO_USERNAME`
- `DEMO_BIO`

## Setup Steps

1. Create a Supabase project.
2. Copy the project URL, anon key, and service role key into your local environment.
3. Set up the database schema by running `sql/schema.sql` in the Supabase SQL editor.
4. Make sure the auth trigger in the schema is enabled so new auth users automatically get a `profiles` row.
5. Create a storage bucket that matches `SUPABASE_STORAGE_BUCKET`.
6. Update Auth settings in Supabase so your site URLs match `VITE_APP_URL` and `FRONTEND_URL`.
7. Run the backend demo provisioning script to create the demo auth user and profile.

## Demo Account

The project now includes a demo sign-in shortcut on the auth page. It uses the credentials from your environment, defaulting to:

- Email: `demo@skillfolio.dev`
- Password: `Demo1234!`

Provision it by running:

```bash
npm run demo:setup -w @skillfolio/backend
```

The script uses the service role key to create or update the Supabase auth user and then upserts the matching profile row.

## How Auth Works

- The frontend signs in directly with the Supabase client.
- The backend also exposes auth routes for login, registration, password reset, and session refresh.
- On successful auth, the app loads the matching `profiles` row by `auth.users.id`.
- The schema trigger `on_auth_user_created` keeps auth and profile data in sync for newly created users.

## Security Notes

- Keep the service role key on the backend only.
- Never expose `SUPABASE_SERVICE_ROLE_KEY` to the frontend.
- Use the anon key in the browser only.
- Treat the demo password as non-secret and rotate it if you ever publish the project publicly.
