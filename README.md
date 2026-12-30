# Folio • personal notes

## 1. Run locally on Windows

Start PostgreSQL and confirm that the database called `shubhu` exists in pgAdmin. Double-click **Start Notes.cmd**. The launcher expects Java 17, Maven, Node and npm on PATH. Press Enter for the default postgres role or type the role that owns the database. Enter its password at the hidden prompt. The API creates only the pocket_notes table and its index if missing. It never copies your database to the cloud.

Open http://localhost:5173 if the tab doesn't open. Save a note, reload, search for it, edit and delete it. Use Ctrl+C in the terminal to stop. To rebuild after Java changes, run `mvn package` inside backend first.

## 2. Learn the pieces

- frontend/src.jsx sends JSON to /api/notes. Vite reads VITE_API_URL at build time.
- backend/src/main/java/notes/Notes.java validates inputs and runs parameterized SQL through Spring JDBC. Spring Boot uses the environment variables in application.properties.
- backend/src/main/resources/schema.sql defines the PostgreSQL table.
- Run `node smoke.mjs` from this folder while the API runs. It creates and deletes a test note in a separate notebook. Set API_URL to test the hosted backend.

Each browser origin stores a random notebook key in local storage. Anyone with the key can access that notebook. Clearing site data loses access. There is no login, sync across devices, recovery or rate limiting. Use demo content only. Anyone can create a notebook on a public server, so monitor usage and stop the service after practice.

## 3. Deploy the backend to Railway

Check plan costs before provisioning. In Railway create an empty project, add PostgreSQL (service name Postgres) and an empty service named notes-api. On notes-api add these variables using Railway reference variables. Adjust Postgres if the database service name differs.

```text
PGHOST=${{Postgres.PGHOST}}
PGPORT=${{Postgres.PGPORT}}
PGUSER=${{Postgres.PGUSER}}
PGPASSWORD=${{Postgres.PGPASSWORD}}
PGDATABASE=${{Postgres.PGDATABASE}}
```

From this folder in PowerShell, sign in, link to that project and upload just the API. Select the correct workspace and environment.

```powershell
npx.cmd @railway/cli login
npx.cmd @railway/cli link
npx.cmd @railway/cli up backend --path-as-root --service notes-api
```

Railway builds backend/Dockerfile. In notes-api settings generate a public domain for the HTTP service. Verify https://YOUR-API-DOMAIN/api/health returns ok. Keep database credentials on Railway.

## 4. Deploy the React UI to Vercel

Run these in PowerShell, replacing the example API origin with your Railway HTTPS origin without /api or a trailing slash.

```powershell
cd frontend
npx.cmd vercel login
npx.cmd vercel --prod --build-env VITE_API_URL=https://YOUR-API-DOMAIN
```

Choose a new Vite project in the current directory. Save VITE_API_URL in Vercel project environment settings for future builds too. Copy the stable production URL. On Railway set FRONTEND_ORIGIN on notes-api to that exact URL (including https:// and no trailing slash). Deploy the change. Reload the production URL and repeat the save, refresh, edit and delete checks. Preview URLs have a different origin.

If using GitHub instead, push the source in this folder to a new private repository. Import backend as the Railway root and frontend as the Vercel root. Use the same variables. Never commit passwords or .env files.

