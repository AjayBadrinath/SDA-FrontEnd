# Smart Drives Automation — Official Website & Platform

![React](https://img.shields.io/badge/React_18-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite_5-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)
![Sanity](https://img.shields.io/badge/Sanity_CMS-F03E2F?style=for-the-badge&logo=sanity&logoColor=white)
![Google Gemini](https://img.shields.io/badge/Google_Gemini-4285F4?style=for-the-badge&logo=googlegemini&logoColor=white)
![Resend](https://img.shields.io/badge/Resend-000000?style=for-the-badge&logo=resend&logoColor=white)
![Google Maps](https://img.shields.io/badge/Google_Maps-4285F4?style=for-the-badge&logo=googlemaps&logoColor=white)

Production web application, headless CMS, and serverless AI/automation platform for **Smart Drives Automation (SDA)** (`https://sdrives.co.in`) — an authorised distributor and sales & service partner for **nVent HOFFMAN** enclosures, **Schneider Electric**, **Siemens**, **ABB**, **Rockwell Automation**, and **Mitsubishi Electric** in Korattur, Chennai.

---

## System Architecture

```mermaid
flowchart TB
    User["👤 Visitor / Industrial Buyer (Browser)"]
    Owner["🧑‍💼 SDA Admin / Owner"]

    subgraph Vercel["▲ Vercel Project: sda-front-end1 (https://sdrives.co.in)"]
        Firewall["🛡️ Vercel Firewall & 📊 Analytics"]
        SPA["⚛️ React 18 + ⚡ Vite 5 SPA (sda-frontend/src)"]
        subgraph API["⚙️ Vercel Serverless Functions (sda-frontend/api)"]
            Guard["🔒 Shared Security Guard (_guard.js: Origin, IP Rate Limit)"]
            ChatAPI["💬 POST /api/chat"]
            BomAPI["📋 POST /api/parse-bom"]
            SubAPI["📬 POST /api/subscribe"]
            HookAPI["🔔 POST /api/webhooks/sanity"]
        end
    end

    subgraph Sanity["🟥 Sanity CMS (Project: lyp82evs)"]
        Studio["✍️ Sanity Studio (https://sdrives.sanity.studio)"]
        Dataset["🗄️ Production Dataset & 🖼️ Asset CDN (Blogs, Products, Brands, Panels, Hero, Certificates, PDFs)"]
        Webhook["⚡ Sanity Webhook (on Create: post / product)"]
    end

    Gemini["✨ Google Gemini API (gemini-3.5-flash-lite)"]
    Resend["📧 Resend (Contacts Audience & Batch Email)"]
    Web3Forms["📨 Web3Forms (Contact, AI BOM & Calculator RFQs)"]
    Maps["📍 Google Maps Embed & 🔍 Search Console"]

    User --> Firewall --> SPA
    SPA -- "GROQ Read Queries" --> Dataset
    SPA -- "Chat + History" --> ChatAPI
    SPA -- "Messy BOM Text" --> BomAPI
    SPA -- "Newsletter Email" --> SubAPI
    SPA -- "Enquiries & RFQs" --> Web3Forms
    SPA -- "Map & SEO" --> Maps

    ChatAPI --> Guard
    BomAPI --> Guard
    SubAPI --> Guard

    ChatAPI -- "Live Catalogue Context" --> Dataset
    ChatAPI -- "SDA Assistant Replies" --> Gemini
    BomAPI -- "Structured JSON Extraction" --> Gemini
    SubAPI -- "Add Contact" --> Resend

    Owner -- "Publish / Edit Content" --> Studio --> Dataset
    Dataset --> Webhook -- "x-sanity-webhook-secret" --> HookAPI
    HookAPI -- "Fetch Contacts & Send Batch Alert" --> Resend
    Resend -- "New Blog / Product Emails" --> User
    Web3Forms -- "RFQ Emails" --> Owner
```

---

## Services & Tech Stack

| Layer | Technology / Service | Purpose |
| :--- | :--- | :--- |
| **Frontend** | React 18, Vite 5, Tailwind CSS, MUI, Framer Motion, React Router v6 | Responsive dark-navy/teal SPA with route-level lazy loading |
| **Hosting & Functions** | Vercel (`sda-front-end1`) | Hosts static SPA, Serverless Functions (`sda-frontend/api/`), Firewall, and `@vercel/analytics` |
| **Headless CMS** | Sanity v3 (`lyp82evs` / `sdrives.sanity.studio`) | Live content management for Blogs, Products (+ PDF datasheets), Partner Brands, Solution Panels, Hero Slides, and Partner Certificates |
| **AI Engine** | Google Gemini API (`gemini-3.5-flash-lite`) | Powers the live Sanity-aware **SDA Assistant** chatbot and the **AI Paste-Your-BOM** instant RFQ parser |
| **Newsletter & Alerts** | Resend (`api.resend.com`) | Private global Contacts storage + automated HTML email broadcasts whenever a new Blog or Product is published in Sanity |
| **RFQ & Contact Forms** | Web3Forms | Delivers General Enquiries, AI BOM RFQs, and Calculator Quick Quotes straight to the SDA inbox |
| **SEO & Local Discovery** | JSON-LD (`WebSite` + `LocalBusiness`), `sitemap.xml`, `robots.txt`, Google Maps | Chennai/Korattur local SEO, brand landing pages, and embedded office map |

---

## Repository Structure

```text
SDA-FrontEnd/
├── sda-frontend/               # Production React + Vite app & Vercel Serverless Functions
│   ├── api/                    # Server-side Vercel Functions (never bundled to browser)
│   │   ├── _guard.js           # Origin check, per-IP rate limiter, optional reCAPTCHA helper
│   │   ├── chat.js             # Live Sanity-aware SDA Assistant (Gemini API)
│   │   ├── parse-bom.js        # AI BOM / part-list parser (Gemini structured JSON)
│   │   ├── subscribe.js        # Saves newsletter subscribers privately in Resend Contacts
│   │   └── webhooks/sanity.js  # Triggered by Sanity on publish -> emails subscribers via Resend
│   ├── public/                 # Static root assets (favicon.svg, sitemap.xml, robots.txt, certificate PDF)
│   ├── src/                    # React pages, components, Sanity client, styles
│   ├── index.html              # SEO meta tags, Open Graph, canonical URL, LocalBusiness JSON-LD
│   ├── vercel.json             # SPA rewrites (excluding /api/*)
│   └── vite.config.js          # Vite config (base: "/")
├── studio/                     # Sanity Studio v3 admin dashboard (deployed to sdrives.sanity.studio)
│   ├── schemaTypes/            # post, product, brand, solutionPanel, heroSlide, certificate
│   ├── sanity.config.js        # Studio config (projectId: lyp82evs, dataset: production)
│   └── seed.mjs                # One-time idempotent import script for initial assets
├── backend/                    # Legacy local Express server (kept for optional local dev)
└── Website/                    # Source vendor brochures, logos, and reference PDFs
```

---

## Key Features

### Customer-Facing
- **Live CMS-Driven Catalogues**: *LV Switchgear*, *Enclosures*, and *Automation & Control* with Products/Brands tabs, 1-click **Request a Quote**, and downloadable **Datasheet (PDF)** links.
- **Official Partner Trust Showcase**: Upright **nVent HOFFMAN Certified Business Partner** certificate with click-to-enlarge lightbox and PDF download across Home, Company Profile, Enclosures, and the nVent Chennai page.
- **Live Sanity-Aware SDA Assistant**: Available globally on every page; pulls live products, datasheets, brands, panels, and blogs from Sanity, remembers multi-turn context, and replies with clickable in-app navigation links.
- **AI "Paste Your BOM" Instant RFQ (`/contact-us?mode=bom`)**: Engineers paste messy WhatsApp/email/Excel part lists → Gemini extracts an editable `Brand | Item | Part No. | Specs | Qty` table → submits a structured RFQ via Web3Forms.
- **Free Industrial Engineer's Toolkit (`/tools`)**:
  - **Motor kW/HP → Full Load Current (Amps)** + VFD, AC-3 contactor, and overload relay sizing
  - **Interactive IP Rating Decoder (IEC 60529)** with nVent HOFFMAN enclosure recommendations
  - **Enclosure Heat-Load & Cooling Estimator (IEC 60890)**
  - Inline **Instant Specification Quote** modal on all 3 calculators
- **Chennai Local SEO Landing Pages**: `/nvent-hoffman-chennai`, `/lv-switchgear-distributor-chennai`, and `/industrial-automation-vfd-chennai`.
- **Newsletter & Auto-Notifications**: Banner above the footer subscribes users privately into Resend Contacts and notifies them automatically whenever a new Blog Post or Product is published in Sanity.

---

## Routes & API Endpoints

### Frontend Routes
| Path | Description |
| :--- | :--- |
| `/` | Home (Brand Marquee, Hero Video & Carousel, Values, Partner Certificate, Industries, Latest Insights) |
| `/lvswitchgear`, `/enclosures`, `/automationcontrol` | Product Catalogues (Sanity-backed with static fallbacks) |
| `/controlpanel`, `/drivepanel`, `/lvpanel` | Solution Panel showcase pages (Sanity-backed) |
| `/tools` | Industrial Engineer's Toolkit (3 calculators + inline Quick Quote modal) |
| `/blogs`, `/blogs/:slug` | SDA Insights blog listing and Portable Text article view |
| `/companyprofile` | Company Profile PDF viewer/download + Partner Certificate |
| `/contact-us`, `/contact-us?mode=bom` | General Enquiry, AI Paste-Your-BOM RFQ, and embedded Google Map |
| `/nvent-hoffman-chennai`, `/lv-switchgear-distributor-chennai`, `/industrial-automation-vfd-chennai` | Chennai & Tamil Nadu local SEO distributor landing pages |
| `/blog-admin` | Owner shortcut linking to Sanity Studio |

### Serverless API Endpoints (`sda-frontend/api/`)
| Endpoint | Method | Protection | Purpose |
| :--- | :--- | :--- | :--- |
| `/api/chat` | `POST` | Origin check, 12 req/min IP limit, 500-char / 450-token caps | Live Sanity-aware Gemini SDA Assistant |
| `/api/parse-bom` | `POST` | Origin check, 8 req/min IP limit, 3,000-char cap | Extracts structured BOM JSON via Gemini |
| `/api/subscribe` | `POST` | Origin check, 5 req/10min IP limit, honeypot | Adds subscriber email to Resend Contacts |
| `/api/webhooks/sanity` | `POST` | `x-sanity-webhook-secret` header verification | Emails all active Resend Contacts on new Blog/Product |

---

## Environment Variables (Vercel — `sda-front-end1`)

| Variable | Type | Required | Purpose |
| :--- | :--- | :--- | :--- |
| `GEMINI_API_KEY` | **Secret** | Yes | Google AI Studio API key for `/api/chat` and `/api/parse-bom` |
| `RESEND_API_KEY` | **Secret** | Yes | Resend Full-Access key for Contacts & batch email notifications |
| `SANITY_WEBHOOK_SECRET` | **Secret** | Yes | Shared secret matching the `x-sanity-webhook-secret` header in Sanity Webhooks |
| `RESEND_FROM_EMAIL` | **Config** | Yes | Verified sender, e.g. `Smart Drives Automation <updates@sdrives.co.in>` |
| `VITE_WEB3FORMS_ACCESS_KEY` | **Config** | Yes | Public Web3Forms access key for Contact, BOM, and Calculator RFQs |
| `VITE_SANITY_STUDIO_URL` | **Config** | Optional | Studio link shown on `/blog-admin` (`https://sdrives.sanity.studio`) |
| `VITE_WHATSAPP_NUMBER` | **Config** | Optional | Public business WhatsApp number (hides WhatsApp button when unset) |
| `GEMINI_MODEL` | **Config** | Optional | Overrides default model (`gemini-3.5-flash-lite`) |

---

## Local Development & Deployment

### Frontend (`sda-frontend/`)
```bash
cd sda-frontend
npm install
npm run dev       # Local Vite dev server (http://localhost:5173)
npm run build     # Production build -> dist/
```
*(Pushing to `main` automatically deploys both the SPA and `sda-frontend/api/*` on Vercel with Root Directory set to `sda-frontend`.)*

### Sanity Studio (`studio/`)
```bash
cd studio
npm install
npm run dev       # Local Studio (http://localhost:3333)
npx sanity deploy # Deploy updated schemas to https://sdrives.sanity.studio
```
