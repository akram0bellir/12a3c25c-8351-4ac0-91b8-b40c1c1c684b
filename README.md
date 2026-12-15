# Fjord – React rebuild

A React + Vite rebuild of the **Fjord** e-commerce template (`fjord-template.framer.website`), built to look the same
as the live site: same markup, same CSS, same overlays, same responsive layouts.

```bash
npm install
npm run dev        # http://127.0.0.1:5173
npm run build      # production build in dist/
npm run preview    # serve dist/ (SPA fallback is on)
```

## How it is built

Every page is a React component generated from the live site, so the UI matches it exactly:

| Part | Where | What it is |
| --- | --- | --- |
| Pages | `src/pages/HomePage.jsx`, `src/pages/gen/*` | one component per page (home, shop, 3 categories, 16 products, about, blog + article, FAQ, contact, terms, licensing, 404), each lazy-loaded |
| Home sections | `src/components/*` | `AnnouncementBar`, `Header`, `HeroSlideshow`, `Benefits`, `Favorites`, `Collections`, `About`, `Footer`, … |
| Overlays | `CartDrawer`, `MobileMenu`, `SearchModal`, `NavDropdown` | converted from the live DOM; behaviour added in React |
| Interactive pieces | `src/components/ui/*`, `BuyPanels.jsx` | slideshow, marquee, carousel, product material / quantity / add-to-cart |
| Behaviour | `src/lib/*` | router (history API, no dependency), cart store (localStorage), search, accordion, actions |
| Data | `src/data/products.js` | the 16 products with real names, prices, sale badges, images and collections |

Features: client-side routing, working cart (materials, quantities, persistence), search over the site index,
dropdown menus, mobile menu, light/dark theme toggle, FAQ and product accordions, form validation, hero slideshow,
product carousel.

> The shop is a template: **Checkout, the contact form and the newsletter form do not send anything**
> (they validate and show a confirmation). Connect your own backend where `act.newsletter` / the checkout
> button are used.

## Regenerating from the live site

`tools/` holds the scripts that were used. They need Microsoft Edge (path is set at the top of each capture script).

```bash
node tools/capture/capall.cjs  tmp          # saves tmp/ssr (original HTML) and tmp/hyd (running page) for every route
node tools/generate/gen5.cjs   .            # pages + home sections + product data
node tools/generate/gen6.cjs   .            # cart / search / menu / dropdown / buy panels
node tools/generate/genrt.cjs  .            # runtime CSS the live site injects for overlays
node tools/verify/e2e2.cjs                  # 48 end-to-end checks (needs `npm run preview` on :4173)
node tools/verify/cmpall.cjs out 1440       # pixel diff of every page against the live site
```
