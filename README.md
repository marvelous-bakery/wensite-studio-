# Wensite Studio

A static portfolio site for Wensite Studio, deployed on Cloudflare Pages.

## Cloudflare Pages deployment

Connect this repository to Cloudflare Pages with:

- **Production branch:** `main`
- **Framework preset:** None
- **Build command:** `exit 0` (no build step is required)
- **Build output directory:** `.` (repository root)
- **Root directory:** leave blank (repository root)

The site is served as static files. The contact endpoint is a Pages Function at `functions/api/contact.js`. The `_routes.json` file limits Function execution to `/api/*`, so normal static asset requests remain static.

## Contact form setup

The form sends inquiries through [Resend](https://resend.com/). In Cloudflare Dashboard → Workers & Pages → your Pages project → Settings → Variables and Secrets, add these as encrypted secrets:

- `RESEND_API_KEY` — Resend API key
- `CONTACT_FROM_EMAIL` — sender address verified in Resend
- `CONTACT_TO_EMAIL` — inbox that should receive inquiries

Add the values to Production and Preview if needed, then redeploy. Until these values are configured and the sender is verified, the form reports that it is temporarily unavailable rather than falsely claiming delivery.

## Featured project

[Marvelous Bakery](https://marvelousbakery.pages.dev/)

## Interactive tools

- [Word Ladder Lab](word-ladder/) — a shortest-path word ladder solver built with length-partitioned SCOWL dictionaries, wildcard indexing, and bidirectional breadth-first search. It loads only the word-length category required by the puzzle.
