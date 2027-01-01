# Aventric website

This branch implements the approved v35 design for review. The website is static and runs from the repository root. Keep the existing CNAME and .nojekyll files in place. Only the production branch should be served at aventric.io.

## Preview

Run `python3 -m http.server 8000 --bind 127.0.0.1` from the repository root and open http://127.0.0.1:8000/. No API keys or build step are needed. Run `node --test tests/*.test.mjs` with Node 22 or later. Delivery tests use a stub.

## Design baseline

The approved v35 source revision is `94b9d9e208968afa8d0864fd4945b3a816f9da86`. The typography, CSS, drawings, demos and interaction timings come from that revision. The regression test records Git blob IDs for the original styles, fonts, marks and unmodified interactive modules. Change these expectations only with design approval.

- The intro, Skip intro and both category choices work with mouse, touch or keyboard.
- Custom Solutions is at `#services`. The order example at `#order-desk` plays through a simulated manager approval. Intervening hands control to the visitor. The inventory example at `#stock-planning` offers a best plan or manual transfers.
- SaaS Products is at `#products`. Each Trellis capability has a direct route and Back. Convoy stays inactive. The product overview also handles the former `#systems` link.
- `#process` and `#product-process` share the step clock. The original `#approach` link opens the custom process. The text and chart must advance together when the section is visible. Check pause and resume, including when the system requests reduced motion.
- All order, profit and performance figures are simulated. The Arabic buyer exchange is part of the order example. The full Arabic site is out of scope.

## Before a public release

Keep this branch separate until approval. Verify on iOS and macOS Safari, Android Chrome and desktop browsers, including keyboard focus, reduced motion, slow connections, small screens, Back and deep links. Check the canonical URL, sitemap and social card on the intended production origin.

The private preview always prepares a draft. It cannot submit the form directly. For production the default fallback also uses a draft. The optional service in `server/enquiry.mjs` runs separately from GitHub Pages. It expects a Worker-compatible environment at the path `/enquiry`, with a trusted client IP header from the edge, an ENQUIRY_LIMITER rate limit binding, RESEND_API_KEY as a server secret and RESEND_FROM as a verified sender. Keep all secrets out of the repo. Deploy and validate the service independently, then set deliveryURL in site.js to the full HTTPS endpoint only after approval. The only allowed browser origin is https://aventric.io. No live delivery occurs in the automated tests.

Production-only event names in site.js cover path selection, example opening and completion, enquiry preparation, draft opening and successful delivery. These are in-memory dataLayer events with fixed labels. Nothing is forwarded to an analytics service. No contact fields belong in analytics. A draft opening is not proof of delivery.
