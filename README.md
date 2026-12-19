# Samip Khatri, portfolio

React, Vite, GSAP, Lenis and Three.js, with hand-written CSS.

The hero is a working sundial: the shadows under the lettering are computed from the
real position of the sun over Kathmandu. After sunset, the pointer carries the light.

```bash
npm install
npm run dev       # local development
npm run build     # production build in dist/
npm run preview   # serve the build
```

`dist/` is static. Upload it to any host, at a domain root or in a subfolder.

## Updating content

| To change | Edit |
| --- | --- |
| Email, social links, about text, principles, clocks | `src/data/profile.js` |
| Project text, links, screenshots | `src/data/projects.js` (images in `public/work/`) |
| Skills, and which project uses what | `src/data/skills.js` |
| Colours and type | the variables at the top of `src/styles/global.css` |
| Hero colours through the day | `src/lib/palette.js` |

Social links with an empty `url` are hidden. Projects with an empty `live` or
`repo` show a marked placeholder.

`src/data/glyphs.json` is generated from the display font by
`scripts/bake-glyphs.py`. To change the hero words, edit `ROWS` in that script and run it.
