# FIT AAJ manual local setup (Windows)

This guide starts the app without Docker. FIT AAJ uses a React/Vite frontend, an Express/Node API, and a local MongoDB database. You will keep MongoDB, the API, and the frontend running in three separate PowerShell windows.

## 1. Install and check prerequisites

Install:

- Node.js 20 or newer (npm is included)
- MongoDB Community Server 7 or newer
- MongoDB Compass (optional, for browsing saved data)

In PowerShell, check Node and npm:

```powershell
node --version
npm.cmd --version
```

If MongoDB and Compass are not installed, the Windows package manager can install them:

```powershell
winget install --id MongoDB.Server --exact
winget install --id MongoDB.Compass.Isolated --exact
```

Restart PowerShell after installing Node.js if `node` or `npm` is not recognized.

## 2. Start MongoDB

MongoDB normally runs as a Windows service. Check its status:

```powershell
Get-Service MongoDB
```

If its status is `Stopped`, start it from an elevated PowerShell window:

```powershell
Start-Service MongoDB
```

The local connection address is `mongodb://127.0.0.1:27017`; FIT AAJ stores its data in the `fitaaj` database.

## 3. Configure and start the API

Open **PowerShell window 1** and go to the project API folder:

```powershell
Set-Location D:\FIT_AAJ\api
```

Install dependencies once:

```powershell
npm.cmd install
```

Create the local environment file the first time only:

```powershell
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
notepad .env
```

In `api\.env`, set a private random `JWT_SECRET` of at least 32 characters and confirm these local settings. **This project is currently configured on this computer to use API port 8083** because port 8080 was occupied. Keep 8083 below unless you have deliberately changed the API port.

```text
PORT=8083
MONGODB_URI=mongodb://127.0.0.1:27017/fitaaj
JWT_SECRET=paste-a-private-random-value-of-at-least-32-characters-here
CORS_ORIGIN=http://localhost:5173,http://127.0.0.1:5173,http://localhost:3000
```

You can generate a random secret in PowerShell, then paste its output into `.env`:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Save `.env`, close Notepad, and start the development API:

```powershell
npm.cmd run dev
```

Keep this window open. The API should report that it is listening on port 8083. Check it in a browser at <http://127.0.0.1:8083/health>; a healthy response includes `"status":"ok"`.

### If the selected API port is already in use

Do not stop an unrelated application just to free the port. Choose another available port in `api\.env`, restart the API, and set `VITE_API_PROXY` to that exact same port in the frontend step below. The API's default is 8080; this computer currently uses 8083.

## 4. Install and start the frontend

Open **PowerShell window 2**:

```powershell
Set-Location D:\FIT_AAJ\fit-aaj-frontend
npm.cmd install
```

Tell Vite which local API port to proxy to, then start the frontend:

```powershell
$env:VITE_API_PROXY = "http://localhost:8083"
npm.cmd run dev -- --host 127.0.0.1
```

If your `api\.env` uses port 8080 instead, set the matching proxy:

```powershell
$env:VITE_API_PROXY = "http://localhost:8080"
npm.cmd run dev -- --host 127.0.0.1
```

Keep this window open too. Open the local URL Vite prints, normally <http://127.0.0.1:5173>. If Vite chooses a different port because 5173 is occupied, use the URL it prints.

## 5. Create an account and use the app

1. In the browser, choose **Get started** and register a new account.
2. Open the dashboard and log a daily check-in.
3. Use **Movement**, **Nutrition**, and **Goals** in the navigation to add workouts, meals, and personal goals.
4. Use the **Progress** page to review saved activity.
5. Use **Log out** when finished on a shared computer.

Your records are saved by the API in MongoDB; they remain on this computer when you stop the app.

## 6. Inspect records in MongoDB Compass

1. Start MongoDB Compass.
2. Connect using `mongodb://127.0.0.1:27017`.
3. Open the `fitaaj` database.
4. Browse the collections, such as `users`, `exercises`, `dietentries`, `goals`, and `dashboardentries`.

The database and collections may not be visible until you have registered an account or saved records. Compass shows your locally stored records; it does not replace the app's login or tracker screens.

## Stop and restart

- In each PowerShell window running `npm run dev`, press **Ctrl+C** to stop that process.
- MongoDB normally remains running as a Windows service. Stop it only if you want to:

  ```powershell
  Stop-Service MongoDB
  ```

- For the next run, start MongoDB if needed, then start the API window and frontend window again. You do not need to repeat `npm install` unless dependencies have changed.

## Troubleshooting

- **`node` or `npm` is not recognized:** install Node.js 20 or newer and open a fresh PowerShell window.
- **The API cannot connect to MongoDB:** check `Get-Service MongoDB`, the `MONGODB_URI` in `api\.env`, and that port 27017 is available.
- **The API reports a missing/invalid signing key:** set a private `JWT_SECRET` with at least 32 characters in `api\.env`, then restart the API.
- **The browser says connection refused:** check that both npm processes are still running. Open the exact frontend URL Vite printed.
- **The frontend cannot reach the API:** confirm `VITE_API_PROXY` points at the same port shown in `api\.env`, then restart Vite.
- **The API reports `EADDRINUSE`:** its port is occupied. Use another available port in `api\.env` and point Vite at it.
- **Changes were made to `.env` while the API was running:** stop and restart the API for the new values to load.

## Optional developer checks

Run the API tests:

```powershell
Set-Location D:\FIT_AAJ\api
npm.cmd test
```

Check the frontend:

```powershell
Set-Location D:\FIT_AAJ\fit-aaj-frontend
npm.cmd run lint
npm.cmd run build
```

Never commit `api\.env`; it contains local secrets and is ignored by Git.
