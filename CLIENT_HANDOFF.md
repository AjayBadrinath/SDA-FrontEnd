# Smart Drives Automation — Client Handoff & Operations Guide

> **Live Website:** https://sdrives.co.in  
> **Content Management Studio (CMS):** https://sdrives.sanity.studio  
> **Hosting & Serverless API:** Vercel (`sda-front-end1`, Root Directory: `sda-frontend`)

---

## 1. Platform Overview & Monthly Cost

This website runs on a modern **Jamstack + Serverless AI** architecture with zero dedicated servers to maintain.

| Service | Purpose | Dashboard URL | Current Plan & Free-Tier Limits |
| :--- | :--- | :--- | :--- |
| **Vercel** | Website hosting, `/api/*` serverless backend, Web Analytics | https://vercel.com/dashboard | **Hobby (₹0/mo)** — 100 GB bandwidth, 100k function invocations/mo |
| **Sanity.io** | Headless CMS (`lyp82evs` / `production`) & Studio UI | https://sdrives.sanity.studio | **Free (₹0/mo)** — 20 users, 100k API requests/mo, CDN included |
| **Google Gemini API** | Website AI Chatbot, BOM RFQ Parser, AI Blog Writer & Coach | https://aistudio.google.com | **Free Tier (₹0/mo)** — `gemini-3.5-flash-lite` |
| **Hugging Face** | AI Blog Cover & Inline Image generation (FLUX) | https://huggingface.co/settings/tokens | **Free Inference Tier (₹0/mo)** (auto-fallback to Pollinations) |
| **Web3Forms** | Delivers Contact, BOM Quote & Tool Quote emails to inbox | https://web3forms.com | **Free (₹0/mo)** — 250 form submissions/mo |
| **Resend** | Stores newsletter subscribers & sends blog/product alerts | https://resend.com | **Free (₹0/mo)** — 3,000 emails/mo, 100/day |

---

## 2. Managing Content in Sanity Studio

Open **https://sdrives.sanity.studio** and sign in with your authorised Google/Sanity account.

### A. Publishing a Blog Post with AI (2-Minute Workflow)
1. Click **AI Blog Writer** in the top bar of Sanity Studio.
2. Type a topic/notes **and/or** attach a vendor product PDF brochure (under 3 MB).
3. Keep **Auto-generate 16:9 Cover Image** checked and click **Generate Blog + Cover Image ✨**.
4. Review the generated article, cover image, **LinkedIn Post**, and **WhatsApp Broadcast**.
5. Click **Create Draft in Sanity →**, then click **Open Draft in Editor →**.
6. Inside the Blog Post editor, click **Open AI Coach ✨** above *Article content* anytime to:
   - **Guide & Outline** — get editorial feedback and insert suggested sections.
   - **Write Next Section** — continue writing or follow a custom instruction.
   - **Auto-Fill Title & Summary** — generate SEO title, slug, category, and excerpt.
   - **Generate Cover Image** — regenerate a cover or click **Insert into Article ↓** to place images anywhere in the middle of the article (Substack-style).
   - **LinkedIn & WhatsApp** — regenerate copyable social posts after your final edits.
7. Click **Publish** (bottom-right) when ready.

> **Important:** Clicking **Publish** on a new Blog Post or Product automatically triggers the Sanity → Vercel → Resend webhook, which emails all your newsletter subscribers. Keep test articles as **Drafts** until you are ready to notify subscribers.

### B. Updating Products, Brands, Slides & Certificates
In **Structure** (left sidebar):
- **Product** — Add/edit LV Switchgear, Automation & Control, or Enclosures items, upload product images, and attach downloadable PDF datasheets.
- **Partner Brand** — Manage partner logos shown on the homepage.
- **Solution Panel** — Manage Control Panel, Drive Panel, and LV Panel solution pages.
- **Home Hero Slide** — Manage homepage hero carousel slides.
- **Partner Certificate** — Manage authorised channel partner certificates (e.g., nVent HOFFMAN).

---

## 3. Where Customer Leads & Subscribers Go

| Lead Source on `sdrives.co.in` | Where It Goes |
| :--- | :--- |
| **Contact Us form** (`/contact-us`) | Delivered directly to the configured sales email via **Web3Forms** |
| **AI Paste-Your-BOM RFQ** (`/contact-us?mode=bom`) | Structured into an itemized table by Gemini, then emailed via **Web3Forms** |
| **Engineering Tools Quick Quote** (`/tools`) | Pre-filled with calculated motor/IP/cooling specs and emailed via **Web3Forms** |
| **Footer Newsletter Signup** | Saved to **Resend → Contacts** (view or export CSV anytime in Resend) |

---

## 4. Built-In Abuse Protection

All AI and email endpoints under `sda-frontend/api/` are protected by `sda-frontend/api/_guard.js`:
- **Origin Verification:** Requests are only accepted from `https://sdrives.co.in` (and `https://sdrives.sanity.studio` for Studio AI tools).
- **Per-IP Rate Limiting:** Caps burst traffic per IP address on `/api/chat`, `/api/parse-bom`, `/api/subscribe`, `/api/generate-blog`, and `/api/generate-image`.
- **Payload Caps:** Restricts message lengths and PDF upload sizes (< 3 MB).

---

## 5. Developer Maintenance & Deployment Runbook

### Environment Variables
See [`sda-frontend/.env.example`](./sda-frontend/.env.example) for the complete list of keys configured in **Vercel → Settings → Environment Variables**.

### Deploying Website & API Changes
Every push to the `main` branch on GitHub automatically builds and deploys `sda-frontend/` and `sda-frontend/api/*` to Vercel:
```bash
git add .
git commit -m "describe your change"
git push
```

### Deploying Sanity Studio Changes
Whenever files inside `studio/` are modified (schemas or Studio AI tools):
```bash
cd studio && npx sanity deploy
```
*(Select existing hostname `sdrives` if prompted.)*

### 1-Click Rollback (Emergency Recovery)
If a new deployment ever introduces an issue:
1. Open **Vercel → `sda-front-end1` → Deployments**.
2. Click the `•••` menu next to the previous **Ready** deployment.
3. Click **Promote to Production** — the live site rolls back in ~5 seconds.

---

## 6. Post-Handoff Checklist for the Owner
- [ ] Confirm client email has **Admin/Owner** access to Vercel, Sanity, Resend, Web3Forms, and GitHub.
- [ ] Verify `sdrives.co.in` domain (SPF/DKIM) in **Resend → Domains** so newsletters send from `updates@sdrives.co.in`.
- [ ] In **Vercel → Settings → Domains**, ensure `www.sdrives.co.in` redirects (`301`) to `sdrives.co.in`.
- [ ] Submit `https://sdrives.co.in/sitemap.xml` in **Google Search Console**.
- [ ] Set up free uptime alerts at https://uptimerobot.com for `https://sdrives.co.in`.
