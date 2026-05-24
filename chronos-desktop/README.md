# Chronos Desktop App — Build via GitHub Actions

Build a standalone Windows `.exe` using GitHub (free, nothing installed on your PC).

---

## What You Need
- A free GitHub account: https://github.com
- Your Chronos PHP app files (from the ZIP you already have)
- A browser — that's it

---

## Step 1 — Create a GitHub Repository

1. Go to https://github.com → click **+** → **New repository**
2. Name it `chronos-desktop`
3. Set to **Private** (your personal data app)
4. Check **Add a README file**
5. Click **Create repository**

---

## Step 2 — Upload Files

You have two ways to upload. The easiest is the GitHub web interface.

### Method A — GitHub Web (No Git needed)

1. Open your new repository on GitHub
2. Click **Add file → Upload files**
3. Upload these files/folders from this ZIP:
   ```
   main.js
   preload.js
   loading.html
   package.json
   .gitignore
   .github/          ← entire folder
   app/              ← entire folder (your PHP app goes here)
   build/            ← folder (leave empty for now, icon auto-generated)
   ```
4. Click **Commit changes**

### Method B — GitHub Desktop (Easier for folders)

1. Download GitHub Desktop: https://desktop.github.com (free)
2. Clone your repo to your PC
3. Copy all files into the cloned folder
4. Commit and Push via the GitHub Desktop app

---

## Step 3 — Add Your PHP App Files

Inside the `app/` folder, the structure must be:

```
app/
├── public/
│   ├── router.php        ← already included
│   ├── index.php         ← from your Chronos PHP app
│   ├── api.php           ← from your Chronos PHP app
│   └── assets/
│       ├── css/app.css   ← from your Chronos PHP app
│       └── js/app.js     ← from your Chronos PHP app
├── src/
│   ├── bootstrap.php     ← use the one from this package (SQLite version)
│   ├── Database.php      ← use the one from this package (SQLite version)
│   ├── Router.php        ← from your Chronos PHP app
│   ├── Models/
│   │   ├── BaseModel.php
│   │   ├── TaskModel.php
│   │   ├── EventModel.php
│   │   └── Models.php
│   └── Controllers/
│       ├── BaseController.php
│       └── Controllers.php
├── config/
│   └── app.php
└── database/
    └── schema.sql        ← already included (SQLite version)
```

> **Important:** Use the `Database.php` and `bootstrap.php` from THIS package
> (not from the XAMPP version) — they connect to SQLite instead of MySQL.

---

## Step 4 — Trigger the Build

The build runs automatically when you push to GitHub. To check it:

1. Go to your repository on GitHub
2. Click the **Actions** tab
3. You'll see **"Build Chronos Desktop App"** running
4. Click on it to watch the live build log
5. Wait ~8–12 minutes for it to complete

---

## Step 5 — Download Your .exe

When the build finishes (green checkmark):

1. Click on the completed workflow run
2. Scroll down to **Artifacts**
3. Click **ChronosSetup-Windows** to download a ZIP
4. Extract the ZIP → inside is `ChronosSetup.exe`
5. Run it on any Windows PC — no other software needed

---

## Step 6 — Create a Release (Optional)

To get a permanent download link:

1. Go to your repo → click **Releases → Create a new release**
2. Click **Choose a tag** → type `v1.0.0` → click **Create new tag**
3. Click **Publish release**
4. GitHub Actions will automatically attach the `.exe` to the release
5. Share the release page URL with anyone

---

## How Data Works in the Desktop App

| Item | Location |
|---|---|
| Database | `C:\Users\YourName\AppData\Roaming\Chronos\data\chronos.db` |
| Auto-created | Yes — on first launch |
| Backup | Right-click tray icon → **Open Data Folder** |
| Restore | Right-click tray icon → will have restore option |
| Survives updates | Yes — data folder is separate from app |
| Offline | 100% — no internet ever needed |

---

## Rebuilding After Changes

Any time you update files and push to GitHub:
1. GitHub Actions automatically rebuilds
2. Go to Actions tab → download new artifact
3. Run the new installer — it upgrades without deleting your data

---

## Troubleshooting

**Build fails at "Download PHP" step**
- PHP download URL may have changed. Check latest PHP 8.x Windows zip at:
  https://windows.php.net/download#php-8.2
- Update the URL in `.github/workflows/build.yml` line with `$phpUrl`

**App opens but shows blank white screen**
- Enable debug mode: in `app/.env` set `APP_DEBUG=true`
- Check Windows Event Viewer or the Electron log

**"PHP not found" error on launch**
- The php/ folder wasn't bundled correctly
- Check the `extraResources` section in `package.json`

**SQLite extension not loaded**
- Check the PHP configure step in the workflow log
- Make sure `php.ini` has `extension=pdo_sqlite` uncommented
