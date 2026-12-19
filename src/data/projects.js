// Screenshots are real captures of each project. A project with an empty
// `live` or `repo` shows a plainly marked placeholder instead of a link.
export const projects = {
  motohub: {
    name: 'Motohub',
    summary:
      'A motorcycle rental and multi-services website for a shop in Kathmandu. Riders check what’s free for their dates and send a request. The shop runs everything from its own admin area.',
    tech: ['PHP', 'MySQL', 'HTML', 'CSS'],
    live: '',
    repo: 'https://github.com/khatri-samip/motohub',
    frames: [
      { src: 'motohub-home.webp', w: 1600, h: 874, size: 'l', alt: 'Motohub home page with the headline The city is yours, take the long way', caption: 'The storefront. Pick dates, see which bikes are free.' },
      { src: 'motohub-fleet.webp', w: 1600, h: 1000, size: 'm', alt: 'Motohub admin page for adding a vehicle', caption: 'Fleet management: specs, photos and maintenance days for every vehicle.' },
      { src: 'motohub-mobile.webp', w: 640, h: 1385, size: 's', alt: 'Motohub home page on a phone', caption: 'The same storefront on a phone.' },
      { src: 'motohub-bookings.webp', w: 1600, h: 1000, size: 'l', alt: 'Motohub bookings dashboard with no bookings yet', caption: 'The bookings desk, from request to return. Shown on a fresh install, so the counters are at zero.' },
    ],
  },
  peacock: {
    name: 'Peacock Cafe',
    summary:
      'A restaurant website built around its menu. Guests search dishes or jump between categories, and the page folds down neatly to a phone held at the table.',
    tech: ['HTML', 'CSS', 'JavaScript'],
    live: '',
    repo: 'https://github.com/khatri-samip/Restaurant-menu',
  },
};
