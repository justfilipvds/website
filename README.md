# DVD Collection Manager

React + Tailwind CSS frontend with a Node/Express API backed by MariaDB/MySQL.

## 1) Prepare your database (MariaDB)

You said you already have a MariaDB server running. Create the `dvds` table in your database by running the SQL in [db/schema.sql](db/schema.sql) against your MariaDB database.

Example (prompts for password):

```bash
mysql -h 192.168.118.15 -P 3306 -u adminmovie -p dev_AdminMovie < db/schema.sql
```

If you prefer, you can run the contents of [db/schema.sql](db/schema.sql) from a GUI tool (DBeaver, HeidiSQL, etc.) while connected to `dev_AdminMovie`.

### Required permissions

The MariaDB user must have privileges on the `dev_AdminMovie` database. If the API returns an error like:

`Access denied for user 'adminmovie'@'%' to database 'dev_AdminMovie'`

…run the following on the MariaDB server as an admin user (adjust as needed):

```sql
CREATE DATABASE IF NOT EXISTS dev_AdminMovie;

GRANT SELECT, INSERT, UPDATE, DELETE ON dev_AdminMovie.* TO 'adminmovie'@'%';
-- If you want the same user to run schema migrations too, also grant:
-- GRANT CREATE, ALTER, INDEX, DROP ON dev_AdminMovie.* TO 'adminmovie'@'%';

FLUSH PRIVILEGES;
```

### Optional: run a local DB with Docker

If you don’t have a database server available, you can still use Docker via [docker-compose.yml](docker-compose.yml) (this uses MySQL).

## 2) Configure the API

Copy env example:

```bash
cd server
cp .env.example .env
```

Update `server/.env` with your MariaDB connection details.

For your server that means:

- `DB_HOST=192.168.118.15`
- `DB_PORT=3306`
- `DB_USER=adminmovie`
-- `DB_NAME=dev_AdminMovie`


Set `DB_PASSWORD` to your MariaDB password locally in `server/.env` (it’s ignored by git via [.gitignore](.gitignore)).

## 3) Run the API

```bash
cd server
npm run dev
```

API endpoints:

- `GET /api/health`
- `GET /api/dvds`
- `POST /api/dvds`
- `PUT /api/dvds/:id`
- `DELETE /api/dvds/:id`

## 4) Run the React client

In a second terminal:

```bash
cd client
npm run dev
```

Open `http://localhost:5173`.

## Deploy to Hetzner Web Hosting (shared webspace)

Hetzner “Web Hosting” is great for static sites, but it typically cannot run a long-lived Node/Express API process. The usual setup is:

- Frontend (React build) on your Hetzner webspace
- Backend API (this repo’s `server/`) on a VPS (e.g. Hetzner Cloud) or another Node-capable host

### A) Deploy the frontend (React) to your webspace

1) Build the client with your API URL (build-time):

```bash
cd client
VITE_API_BASE_URL=https://api.your-domain.tld npm run build
```

1) Upload the **contents** of `client/dist/` to your Hetzner webspace document root (often `htdocs/`).

Notes:

- SPA routing is handled by `client/public/.htaccess` (it gets copied into `dist/`).

### B) Run the backend API somewhere Node is supported

High-level steps on a VPS:

1) Copy the `server/` folder to the VPS
1) On the VPS:

```bash
cd server
npm ci
cp .env.example .env
```

1) Set in `server/.env`:

- `PORT=3001`
- `CORS_ORIGIN=https://your-domain.tld`
- `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`

1) Start the API with a process manager (systemd/pm2) and put it behind Nginx with HTTPS.

## Notes

- The client proxies `/api` to the backend in dev (see [client/vite.config.js](client/vite.config.js)).
- Data is stored in MariaDB/MySQL (depending on what you point the API at).

