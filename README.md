# elah.one

The Elah website. Built with [Astro](https://astro.build) as a static site and deployed on Vercel.

## Run locally

```
npm install
npm run dev
```

## Pages

`src/pages/`: home, node, progress, pilots, company, careers, quest, access, privacy, 404.
Shared layout, header and footer live in `src/layouts` and `src/components`. Styles are in `src/styles/site.css`. The moving parts are plain scripts in `public/js`: `field.js` (points of light), `motion.js` (the stone and page motion), `scenes.js` (one scene per inner page), `home.js` and `node.js` (the small demos).

`/business` forwards to `/pilots` (see `vercel.json`).

## Forms

All forms send through `src/scripts/forms.js`. To deliver leads by email, get a free access key at web3forms.com and paste it into `src/scripts/config.js`. Until a key is set, forms fall back to WhatsApp.

## Status strip

Update `src/components/Status.astro` monthly, and the “Updated” lines on the home, Company, Node and Progress pages. Keep every line true.
