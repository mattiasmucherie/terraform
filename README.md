# Terraform

Terraforming Mars game tracker. Log games, track ELO, view corp and player stats.

## Dev

```sh
npm install
npm run dev
```

## Deploying

### First deploy

```sh
git clone <repo> terraform
cd terraform
npm ci
cp .env.example .env   # fill in DATABASE_URL, COOKIE_SECRET, ORIGIN
npm run build
npm run db:migrate
pm2 start ecosystem.config.js
pm2 startup            # register PM2 with the system init (follow the printed command)
pm2 save               # persist process list across reboots
```

### Updating

```sh
./deploy.sh
```

This backs up the DB, pulls latest, installs, builds, migrates, and reloads PM2. Stops on any failure.

### .env vars

| Var             | Required | Notes                                                      |
| --------------- | -------- | ---------------------------------------------------------- |
| `DATABASE_URL`  | yes      | Path to SQLite file, e.g. `local.db`                       |
| `COOKIE_SECRET` | yes      | Random string, min 32 chars                                |
| `ORIGIN`        | yes      | Public URL, e.g. `https://example.com` — required for CSRF |
| `PORT`          | no       | Defaults to `3000`                                         |

### Backups

Schedule a nightly backup by adding a cron entry on the server:

```sh
crontab -e
# add this line (replace /path/to/app):
0 2 * * * cd /path/to/app && node --env-file=.env scripts/backup.js >> backups/backup.log 2>&1
```

Run manually: `npm run db:backup`

Backups are stored in `backups/` as timestamped `.db` files and pruned after 7 days.

### Log rotation

Run once on the server to prevent logs filling the disk:

```sh
pm2 install pm2-logrotate
pm2 set pm2-logrotate:max_size 10M
pm2 set pm2-logrotate:retain 7
```

### PM2 commands

```sh
pm2 status                        # check process status
pm2 logs terraform                # tail logs
pm2 reload ecosystem.config.js    # zero-downtime restart (use on deploys)
pm2 restart ecosystem.config.js   # hard restart (use if reload hangs)
```
