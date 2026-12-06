# Cloudflare Pages Deployment Guide

**Application:** JSON to Converter  
**Domain:** `https://jsontoconverter.com`  
**Hosting Platform:** Cloudflare Pages (Static JAMstack)  
**Operating Cost:** $0.00 / month (Cloudflare Free Tier)  

---

## 1. Overview & Cloudflare Settings

Because `jsontoconverter.com` uses Astro's static site generation (`output: 'static'`) and processes all user data in-browser via Web Workers, it requires **zero server infrastructure, zero databases, and zero serverless compute fees**.

### Project Configuration Summary

| Setting | Value |
| :--- | :--- |
| **Project Type** | Cloudflare Pages |
| **Framework Preset** | `Astro` |
| **Build Command** | `npm run build` |
| **Build Output Directory** | `dist` |
| **Root Directory** | `/` (Project Root) |
| **Node.js Version** | `22.x` (or `22.13.0`+) |

---

## 2. Step-by-Step Deployment Instructions

### Step 1: Connect Git Repository to Cloudflare Pages
1. Log into your [Cloudflare Dashboard](https://dash.cloudflare.com/).
2. In the left sidebar, navigate to **Compute (Workers & Pages)** > **Pages**.
3. Click **Create a project** > **Connect to Git**.
4. Select your GitHub / GitLab repository (`jsontoconverter`).

### Step 2: Configure Build Settings
Fill in the configuration fields:
- **Framework preset:** `Astro`
- **Build command:** `npm run build`
- **Build output directory:** `dist`

### Step 3: Configure Environment Variables
Under **Settings** > **Environment variables**, set:

| Variable | Recommended Initial Value | Description |
| :--- | :--- | :--- |
| `NODE_VERSION` | `22.13.0` | Node.js runtime for building Astro |
| `PUBLIC_SITE_URL` | `https://jsontoconverter.com` | Canonical production domain for SEO |
| `ADSENSE_ENABLED` | `false` | Keeps ad scripts disabled until AdSense approval |
| `ADSENSE_CLIENT_ID`| *(Leave Empty initially)* | Google AdSense publisher ID (e.g. `ca-pub-XXXXXXXXXXXXXXXX`) |

### Step 4: Deploy
Click **Save and Deploy**. Cloudflare Pages will run `npm run build` and distribute the static assets across Cloudflare's global edge network in ~30 seconds.

---

## 3. Custom Domain Configuration (`jsontoconverter.com`)

1. In the Cloudflare Pages project, click **Custom domains** > **Set up a custom domain**.
2. Enter `jsontoconverter.com`.
3. If your domain is already managed on Cloudflare DNS, Cloudflare will automatically configure the CNAME and Apex records.
4. If registered externally (Namecheap, GoDaddy, Google Domains), add the provided CNAME record pointing to your `*.pages.dev` subdomain.
5. In **SSL/TLS Settings**, ensure encryption mode is set to **Full (Strict)**.

---

## 4. Edge Caching & Performance Verification

- Static HTML files are served with edge caching.
- Hashed CSS and JS chunks in `dist/_astro/` are automatically cached with immutable headers (`max-age=31536000, immutable`).
- `robots.txt` and `sitemap.xml` are served directly at the root.
