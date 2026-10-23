# FIT AAJ frontend

FIT AAJ is a React fitness and wellbeing tracker. It includes account registration and sign-in, daily activity check-ins, exercise and meal logs, fitness goals, and progress charts based on saved records.

## Run locally

1. Start MongoDB and the Express API using [the full Windows local setup manual](../LOCAL_SETUP.md).
2. Install the frontend dependencies, set Vite's API proxy to the same port as the API (8083 on the current local setup; 8080 is the API default), and start Vite:

   ```powershell
   Set-Location D:\FIT_AAJ\fit-aaj-frontend
   npm.cmd install
   $env:VITE_API_PROXY = "http://localhost:8083"
   npm.cmd run dev -- --host 127.0.0.1
   ```

3. Open the local URL printed by Vite. If you configure the API to use a different port, point the Vite proxy at that same port before starting the dev server, for example:

   ```text
   VITE_API_PROXY=http://localhost:8080
   ```

For MongoDB Compass, alternate ports, stop/restart instructions, and troubleshooting, see [the repository local setup manual](../LOCAL_SETUP.md).

## Verify changes

```powershell
npm.cmd run lint
npm.cmd run build
```
