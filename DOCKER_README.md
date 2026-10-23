# FIT AAJ Docker setup

The Docker Compose stack contains:

- **frontend** — React/Vite build served by Nginx at `http://localhost:3000`
- **backend** — Express API at `http://localhost:8081`
- **mongodb** — MongoDB 8 with persistent data in the `mongodb_data` volume
- **nginx** — optional production reverse proxy, enabled with the `production` profile

## Start the stack

Create a root `.env` file from `.env.example`, replace the placeholder with a unique random JWT secret (32 characters minimum), then run:

```powershell
docker compose up --build
```

To run services in the background:

```powershell
docker compose up --build -d
docker compose logs -f backend
```

Open `http://localhost:3000`. The frontend sends API requests through its Nginx proxy. The API is also available directly at `http://localhost:8081`.

Start the optional reverse proxy with:

```powershell
docker compose --profile production up --build -d
```

## Useful commands

```powershell
docker compose ps
docker compose logs -f mongodb
docker compose logs -f backend
docker compose down
```

MongoDB data remains in the named volume after `docker compose down`. `docker compose down -v` removes persisted data; only run it when you explicitly intend to erase the local database.

## Production configuration

Use a managed MongoDB deployment with authentication, TLS, backups, and restricted network access. Set `MONGODB_URI` to that connection string and provide a strong, independently generated `JWT_SECRET` through a secrets manager. Do not deploy the development `.env.example` values.
