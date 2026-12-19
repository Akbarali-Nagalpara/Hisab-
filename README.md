# Hisab

Tracks my monthly income and expenses, and shows how much of one shared bank
account is mine and how much is my brother's, so nothing is counted by hand.
Everything is saved on the phone (IndexedDB). There is no server or login.

## Commands

Needs Node 22.12 or newer.

- `npm install`: install packages
- `npm run dev`: run it on this computer
- `npm test`: test the calculations and backups
- `npm run build`: type-check and build into `dist/`
- `npm run preview`: try the finished build, including offline use

## Put it online (Netlify)

Publish with build command `npm run build` and publish directory `dist`.

Always publish updates to the **same site and address**. The browser ties saved
entries to the address, so a new address starts empty (use a backup to move).

An installed app finds a new version by itself each time it is opened. Tap
**Update now** on Home or in Settings; it never needs reinstalling.

## Install on a phone

Put it online first: phones only install from an `https://` address. Then open
that address in Chrome (Android) or Safari (iPhone) and tap **Install app**.

## Where things are

- `src/lib/calculations.ts`: every balance and income calculation
- `src/lib/storage.ts`: saving and reading on the phone
- `src/lib/backup.ts`: JSON backup, import checks and CSV
- `src/screens/`: one file per screen
- `src/lib/install.svelte.ts`: the Install app button
- `src/lib/update.svelte.ts`: finding and applying a new version
- `src/app.css`: the green and white theme (option 3 in `designs/`)
- `src/components/MonthChart.svelte`, `BalanceChart.svelte`: the charts
- `public/icon.svg`, `src/components/Logo.svelte`: the logo (the PNG icons are made from it)
