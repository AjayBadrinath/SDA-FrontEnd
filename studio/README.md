# Smart Drives Automation — Sanity Studio

Admin dashboard for managing live **Blog Posts**, **Products**, **Partner Brands**, **Solution Panels**, and **Home Hero Slides** on `sdrives.co.in`.

## Run locally

```bash
cd studio
npm install
npm run dev
```

Open `http://localhost:3333` and sign in with your Sanity account.

## Import existing products, brands, panels & hero slides (one-time)

```bash
cd studio
npx sanity exec seed.mjs --with-user-token
```

## Deploy / update your hosted admin dashboard

```bash
cd studio
npx sanity deploy
```

Your live admin dashboard is hosted at `https://sdrives.sanity.studio`. Any changes you publish there appear immediately on `https://sdrives.co.in`.
