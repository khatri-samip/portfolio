# Samip Khatri — Portfolio Website

A responsive, single-page developer portfolio built with plain HTML, CSS and JavaScript. No build step or framework is required.

## Run locally

1. Extract the project folder.
2. Open `index.html` in a browser.
3. For local development, you can also run a simple server from this folder:

   ```bash
   python3 -m http.server 8000
   ```

   Then visit `http://localhost:8000`.

## Publish on Hostinger

1. Open your hosting control panel and go to **File Manager**.
2. Open `public_html` (or the document root for your chosen domain).
3. Upload the contents of this folder: `index.html`, `styles.css`, `script.js` and the README (the README is optional on the live site).
4. Make sure `index.html` is directly inside the document root, not inside an extra nested folder.
5. Visit your domain and test the page on mobile and desktop.

You can also publish it using GitHub Pages or Netlify by uploading this folder/repository.

## Before making it public

- Confirm the email and phone details in `index.html` are the contact details you want displayed publicly.
- Review each project description and its current status.
- Add direct demo and repository links to the project cards when you have confirmed public URLs. The current cards intentionally do not link to unverified project deployments.
- Consider adding a professional headshot and a downloadable PDF CV after reviewing what personal details the CV exposes.
- The Google Fonts import is optional. The site has system-font fallbacks if Google Fonts are unavailable.

## Edit contact details

Search in `index.html` for `samip.khatri576@gmail.com` and `+9779843712865` to update the email and phone link.

## Files

- `index.html` — page content and metadata
- `styles.css` — responsive layout and visual styling
- `script.js` — mobile navigation and current-year footer

## Interaction showcase

The page includes a dedicated **Interaction Lab** section with ten independent UI demonstrations: toggle squash, hold to confirm, magnetic button, tap pill glide, skeleton handoff, button to progress, origin-aware menu, expanding search, velocity tilt and liquid heart. These are demonstrations only and do not change the behaviour of the portfolio's primary navigation or project/contact links.

The desktop mouse-wheel scroll uses a lightweight easing effect; touch scrolling remains native. Reduced-motion preferences disable the custom motion effects.
