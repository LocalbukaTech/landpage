# LocalBuka website preview

Standalone React + TypeScript + Vite implementation based on the provided Figma PNG exports. No existing repository was supplied. The site uses real markup and responsive CSS; individual visual assets were cropped from the exports and optimized as WebP.

```sh
npm ci
npm run dev
npm run lint
npm run build
```

Public routes: `/`, `/blog`, `/blog/food-story-1` through `/blog/food-story-9`, `/team`, `/terms-of-service`, `/privacy-policy`, `/community-guidelines`. Local CMS demo: `/cms`, `/cms/posts`, `/cms/editor`. Enter a fictional email and password to use the demo. It does not implement authentication or send/store credentials. Post edits are browser-local and do not publish to the public site.

Before launch: add approved policy text, real editorial content and team profiles, verified store/contact/social destinations, a newsletter provider, and server-backed CMS authentication and persistence if needed. No deployment was performed. `vercel.json` configures static SPA route handling if deploying to Vercel.

QA: TypeScript check, production build, and Chromium route/viewport checks at 375, 390, 430, 768, 1024 and 1440 pixels. The browser smoke test checked image decoding, horizontal overflow, navigation, and local CMS editing.
