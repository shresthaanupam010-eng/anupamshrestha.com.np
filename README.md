# Anupam Shrestha · Personal website

A static site (HTML, CSS and a little JavaScript), so no build step is needed.

```
index.html     page content
styles.css     design (Inter headings, Outfit body, banner blues)
main.js        smooth scroll (Lenis), reveals, hover and scroll effects
favicon.ico    browser-tab icon (your photo); sized PNG icons are in assets/
assets/        photo and avatar
```

## Preview locally
```
python -m http.server 5173
```
Then open http://localhost:5173

## Put it online (free)
- **Netlify Drop:** go to https://app.netlify.com/drop and drag in a folder containing only
  `index.html`, `styles.css`, `main.js`, `favicon.ico` and `assets/`.
- **GitHub Pages:** push those files to a repo, then Settings → Pages → deploy from `main`.
- **Vercel:** run `npx vercel` in the folder.

## After it's live
1. In `index.html`, change `og:image` (and the `image` in the JSON-LD block) to the full URL,
   e.g. `https://your-site.netlify.app/assets/anupam.jpg`, so LinkedIn and WhatsApp show your photo
   when the link is shared.
2. Add the site link to your LinkedIn profile (Contact info → Website).

## Updating content
- New certification: copy one `<article class="cert">` block in `index.html`.
- After editing `styles.css` or `main.js`, bump the `?v=` number on its link in `index.html`
  (e.g. `main.js?v=3`) so visitors' browsers fetch the new version.

## Security notes
- A Content Security Policy in `index.html` only allows scripts from this site. If you ever add an
  inline `<script>` or a script from another website, it will be blocked until the policy is updated.
- The email address is assembled by `main.js` so it doesn't appear in the page source for spam bots.
