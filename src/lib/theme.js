// The fixed navigation and cursor take their colour from whichever section is
// underneath them. Sections declare data-theme="light" or "dark".
export function syncTheme() {
  let theme = 'light';
  for (const el of document.querySelectorAll('[data-theme]')) {
    if (el.getBoundingClientRect().top <= 44) theme = el.dataset.theme;
  }
  const root = document.documentElement;
  if (root.dataset.ground !== theme) root.dataset.ground = theme;
  root.classList.toggle('is-scrolled', window.scrollY > window.innerHeight * 0.35);
}
