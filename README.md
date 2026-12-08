# Fitside – Home + Collection + Product Details (Next.js + TypeScript)

    npm install
    npm run dev          # http://localhost:3002
    npm run build && npm start
    npm run typecheck

For local checkout, run the dashboard on port 3001 alongside the store. From their shared parent directory, `npm run dev` starts both apps. When deploying the store, set its server-side `CHECKOUT_ADMIN_ORIGIN` to the dashboard origin. Set `BACKEND_URL` or `NEXT_PUBLIC_API_URL` only if using the optional cart and delivery service.

Converted from React + Vite (react-router) to **Next.js (App Router) + TypeScript**. UI, CSS, data and behaviour are unchanged.

## Routes (`src/app`)
- `/` Home · `/collection` · `/product/[id]` · `/checkout` (own header/footer)
- `/account` (mobile menu) · `/account/profile` · `/account/orders` · `/account/orders/[key]` · `/account/wishlist` · `/account/addresses`
- any unknown address shows Home (`(site)/[...slug]`), like the old `*` route.
- The page components live in `src/views` (not `src/pages`, which Next.js reserves); route files in `src/app` just render them.

## Notes
- **Client rendering:** the shop reads localStorage / `matchMedia` while rendering (cart, login, phone vs desktop layout), so
  `components/ClientOnly.tsx` draws pages in the browser – identical to the old SPA. Client-side navigation is instant.
- **Icons:** `npm run icons` (runs automatically before `dev`/`build`) turns `src/assets/icons/*.svg` into
  `icon-sources.ts` – replaces Vite's `import.meta.glob`.
- **API:** `/api/*` is proxied to `BACKEND_URL` when configured by `next.config.ts`; or set `NEXT_PUBLIC_API_URL`.
  (Replaces `VITE_API_URL` / the Vite proxy.) Cache/security headers moved from `vercel.json` / `_headers` into `next.config.ts`.
- Routing helpers: `components/AppLink.tsx`, `hooks/useNavigate.ts`, `components/Redirect.tsx` mirror the react-router APIs.

## Images
All images are local WebP files in `public/assets/images/` (`<id>.webp` and `<id>-640.webp`).
`npm run images` recreates them (converts `assets-source/<id>.png`, downloads missing ones from Figma, writes `src/data/image-manifest.json`).
