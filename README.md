# Namo Gange Trust — Admin (static demo)

A 100% static, ultra-fast replica of the reference admin panel, rebranded for
**Namo Gange Trust** and its initiatives (Ganga Rejuvenation, Namo Gange Seva,
Health & Wellness Expo, The Yogshala, Annadaan Seva, Gaushala Care,
Volunteers, Donations, Media & Press).

- **Zero API integration** — every screen is served from typed local datasets
  (`lib/api.ts` mock engine + per-module static defaults). Search, filters,
  tabs, pagination, modals and add/edit/delete previews all work in-memory.
- **No auth gate** — the dashboard and every route open immediately; login is
  a static demo that redirects straight to the dashboard.
- **Instant navigation** — client-side routing only, no loading delays.

## Run

```bash
npm install
npm run build
npm start          # serves the production build on port 3003
```

For local development use `npm run dev` (port 3003).

## Notes

- Logos and programme imagery in `public/` come from the official Namo Gange
  Trust assets (`ngt_frontend` / `ngt_admin`).
- No `.env` files, backend URLs or secrets are part of this project.
