# Liam's Gym Program (PWA)

A modern, fast gym-program tracker you can run on your Mac and install to your phone home screen as a PWA.

## What it does
- Create and name **session templates** (e.g., "Lower A", "Upper", "Sprint Strength")
- Start a workout from a template and log:
  - Sets, reps, weight, **RPE**
  - Optional **VBT (m/s)** per set (only when you toggle it on for that exercise)
- Browse history, edit past logs
- **Graphs**: toggle exercises and see trends of weight, reps, estimated tonnage, and best set
- Offline-first: saves locally in your browser (no account needed)
- Backup: export / import a JSON file

## Quick start (Mac / VS Code)
1. Install Node.js LTS (if you don’t already).
2. In Terminal, inside this folder:
   ```bash
   npm install
   npm run dev
   ```
3. Open the shown local URL in your browser.

## Install to phone home screen (PWA)
- For iPhone: open the deployed site in Safari → Share → **Add to Home Screen**
- For easiest installation, deploy once (free options: GitHub Pages, Netlify, Vercel).
  The app includes a PWA manifest and icons.

## Notes
- Data is stored locally (localStorage). If you clear site data, logs are removed—use Export regularly.
- Future upgrade path: sync via Supabase/Firebase if you want cross-device.
