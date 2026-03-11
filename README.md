# Customer Database (Node.js + SQLite + PM2)

## Features
- Node.js + SQLite database (`better-sqlite3`).
- Custom UUID-style key format: `[0-9a-f]{16}-[0-9a-f]{32}`.
- Web UI for:
  - Creating records.
  - Editing and deleting records.
  - Adding new fields (columns).
  - Renaming existing fields.
- PM2 process management for persistent hosting.

## 1. Initialize the project (first time)

From the project root, run:
```bash
npm install
```

Create your environment file:
```bash
cp .env.example .env
```

If you are in **Windows PowerShell** and see `npm.ps1 cannot be loaded`, use:
```powershell
npm.cmd install
Copy-Item .env.example .env
```

Edit `.env` and set values you want:
```env
PORT=3000
DB_PATH=./data/customer.db
```

## 2. Start the server directly (without PM2)
```bash
npm run start
```

Windows PowerShell alternative:
```powershell
npm.cmd run start
```

Open: `http://localhost:3000`

## 3. Start with PM2 (stays online)
```bash
npm run pm2:start
npm run pm2:save
```

Windows PowerShell alternative:
```powershell
npm.cmd run pm2:start
npm.cmd run pm2:save
```

Common PM2 commands:
```bash
npm run pm2:restart
npm run pm2:stop
pm2 logs customer-db-app
```

## 4. Auto-start PM2 after reboot
```bash
pm2 startup
```
Run the command PM2 prints, then:
```bash
pm2 save
```

## 5. One-command automation script (Bash)

Use the script:
```bash
bash scripts/run_app.sh start
```

Other commands:
```bash
bash scripts/run_app.sh restart
bash scripts/run_app.sh stop
bash scripts/run_app.sh status
bash scripts/run_app.sh logs
bash scripts/run_app.sh delete
```

What the script does:
- Installs dependencies (`npm install`).
- Creates `.env` from `.env.example` if missing.
- Starts or restarts `customer-db-app` using PM2.
- Saves PM2 process list after start.

## Environment variables
See `.env.example`:
- `PORT` (default: `3000`)
- `DB_PATH` (default: `./data/customer.db`)
