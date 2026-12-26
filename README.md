# FixFlow

React campus maintenance frontend. Use Node.js 22 or 24.

```powershell
npm install
npm run dev
```

Open the localhost address printed by Parcel. Use npm run build for static hosting. Deploy the project root on Vercel or Netlify. Other hosts need an SPA fallback to index.html.

## Walk through a ticket

1. Choose Try demo → Student and submit a report.
2. Log out and choose Admin. Open the report and assign it to Amit Yadav.
3. Log out and choose Staff. Start work, attach a proof photo and mark the ticket resolved.
4. Switch back to Student to rate the repair or reopen it.

The local demo uses IndexedDB for records and photos, and localStorage for the active profile. Use sample information. Profiles simulate permissions on one device. Anyone with access to the browser can access or change its data. Use one profile at a time. Clearing site data removes changes. New rooms, QR destinations and tickets are local to this browser and origin. Use localhost or HTTPS for registration and new records.

Additional demo staff logins are neha@fixflow.com and rohit@fixflow.com with Staff@123.
