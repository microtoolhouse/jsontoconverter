# Google AdSense Monetization Setup & Compliance Guide

**Application:** JSON to Converter (`jsontoconverter.com`)  
**Status:** Disabled by default (`ADSENSE_ENABLED=false`)  

---

## 1. Compliance Architecture & Policy Rules

To comply with Google AdSense Publisher Policies and maintain high user trust, this application implements strict ad separation rules:

1. **Zero Interference with Core Tool Controls:**
   - Ad slots are strictly forbidden adjacent to interactive buttons: **Copy**, **Download**, **Upload**, **Clear**, or code editors.
   - Ads are placed exclusively **below** the interactive workspaces or between explanatory guide sections.
   - No sticky or floating advertisements that occlude inputs or buttons on mobile devices.
2. **Zero Script Loading While Disabled:**
   - When `ADSENSE_ENABLED=false` or `ADSENSE_CLIENT_ID` is empty, the Google AdSense script tag (`adsbygoogle.js`) is **never fetched or loaded**.
   - Zero tracking cookies, zero third-party requests, and zero performance impact on initial site audits.
3. **UK / EEA Consent Management (GDPR/ePrivacy):**
   - Before serving personalized advertising to visitors from the United Kingdom, European Economic Area, and California, an IAB TCF v2.2 compliant Consent Management Platform (CMP)—such as Google Funding Choices—must be enabled in your Google AdSense console.

---

## 2. Configuration Parameters

In `src/lib/config/site.ts`:

```typescript
adsense: {
  enabled: process.env.ADSENSE_ENABLED === "true",
  clientId: process.env.ADSENSE_CLIENT_ID || "",
}
```

### Environment Variables

| Variable | Default Value | Production Setup Value | Description |
| :--- | :--- | :--- | :--- |
| `ADSENSE_ENABLED` | `false` | `true` | Enables rendering of `<ins class="adsbygoogle">` tags |
| `ADSENSE_CLIENT_ID` | `""` | `ca-pub-XXXXXXXXXXXXXXXX` | Your approved AdSense publisher account ID |

---

## 3. Step-by-Step Approval Checklist

1. **Deploy Without Ads First:**
   - Deploy `jsontoconverter.com` with `ADSENSE_ENABLED=false`.
   - Ensure the site is indexed in Google Search Console with working tools and rich educational guides.
2. **Apply in Google AdSense:**
   - Add `https://jsontoconverter.com` to your Google AdSense account.
   - Place the site verification meta tag in `BaseLayout.astro` if requested.
3. **Enable After Approval:**
   - Once Google approves the domain, update the Cloudflare Pages environment variables:
     - Set `ADSENSE_ENABLED` = `true`
     - Set `ADSENSE_CLIENT_ID` = your publisher ID
   - Trigger a redeployment.
4. **Inspect Live Ad Rendering:**
   - Verify that ads appear cleanly below the tool workspace without shifting layout or covering navigation.
