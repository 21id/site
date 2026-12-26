# 21id.uz

Public website of [21ID](https://app.21id.uz). React, TypeScript and Tailwind, built to static files and served by nginx.

```sh
corepack enable && pnpm install
pnpm run dev      # local development
pnpm test         # the redirect test needs Docker and is skipped without it
pnpm run build
```

## Deploy

`docker compose up -d --build`. Variables: `SITE_HOST` (`21id.uz`), `TRAEFIK_NETWORK`, `TRAEFIK_ENTRYPOINT`, `TRAEFIK_CERT_RESOLVER`.

- Short links: `21id.uz/<nickname>` (1-8 Latin letters, optionally followed by `/about`) redirects to `app.21id.uz/@<nickname>`. Names the site keeps are listed in [nginx.conf](nginx.conf); add a new one there before using it as a path.
- The app list comes from `https://app.21id.uz/api/public/mini-apps`; set the `VITE_APPS_URL` build argument to use another portal (and update `connect-src` and `img-src` in nginx.conf).
- Languages: `?lang=en|ru|uz|uz_new|tg`.

Card images in `public/card/` are WebP renders of the sample card, with a made-up student.

Campus numbers come from `https://app.21id.uz/api/public/campuses` (`VITE_CAMPUSES_URL` to change). City emblems in `public/emblems/` are copied from the brand repository; see the attribution file there.

Colours, fonts and the logo come from the brand repository: `node ../brand/vendor.mjs src/brand`, then `node src/brand/check-brand.mjs .`. The build also renders the English page into `index.html`.
