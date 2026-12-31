# Development

React, TypeScript and Tailwind, built to static files and served by nginx.

```sh
corepack enable && pnpm install
pnpm run dev
pnpm test         # the redirect test needs Docker and is skipped without it
pnpm run build    # also renders the English page into index.html
```

## Data

- Apps: `https://app.21id.uz/api/public/mini-apps`. For another portal set the `VITE_APPS_URL` build argument and update `connect-src` and `img-src` in [nginx.conf](../nginx.conf).
- Campus numbers: `https://app.21id.uz/api/public/campuses` (`VITE_CAMPUSES_URL`).
- Languages: `?lang=en|ru|uz|uz_new|tg`.

## Copied files

- Colours, fonts and logo come from the brand repository: `node ../brand/vendor.mjs src/brand`, then `node src/brand/check-brand.mjs .`.
- City emblems in `public/emblems/` come from there too; see [their attribution](../public/emblems/ATTRIBUTION.md).
- `public/card/` holds WebP renders of the sample card of a made-up student.
- `src/signin/` is the official "Sign in with 21ID" button, copied unchanged from `auth-api/app/api/static/`.

## Deploy

`docker compose up -d --build`. Variables: `SITE_HOST` (`21id.uz`), `TRAEFIK_NETWORK`, `TRAEFIK_ENTRYPOINT`, `TRAEFIK_CERT_RESOLVER`.

`21id.uz/<nickname>` (1-8 Latin letters, optionally `/about`) redirects to `app.21id.uz/@<nickname>`. Names the site keeps are listed in [nginx.conf](../nginx.conf); add a new one there before using it as a path.
