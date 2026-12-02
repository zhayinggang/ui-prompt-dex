const paths = {
  layers: '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/>',
  scan: '<path d="M8 3H5a2 2 0 0 0-2 2v3m13-5h3a2 2 0 0 1 2 2v3m0 8v3a2 2 0 0 1-2 2h-3m-8 0H5a2 2 0 0 1-2-2v-3"/><circle cx="12" cy="12" r="4"/>',
  orbit: '<circle cx="12" cy="12" r="3"/><ellipse cx="12" cy="12" rx="11" ry="5.5" transform="rotate(-34 12 12)"/>',
  pointer: '<path d="m5 4 14 8-6 1.5-2.5 5.5L5 4Z"/><path d="m14 16 3 4M14 4v2m5 0-2 2m4 2-2 .5"/>',
  droplet: '<path d="M12 3c-2.5 4-7 7.7-7 12a7 7 0 1 0 14 0c0-4.3-4.5-8-7-12Z"/><path d="M8 15a4 4 0 0 0 4 4"/>',
  audio: '<path d="M3 10v4m4-7v10m5-14v18m5-14v10m4-7v4"/>',
  component: '<path d="m12 3 3 3-3 3-3-3 3-3Zm0 12 3 3-3 3-3-3 3-3ZM3 12l3-3 3 3-3 3-3-3Zm12 0 3-3 3 3-3 3-3-3Z"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  workbench: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M14 4v16M17 8h1m-1 4h1"/>',
  star: '<path d="m12 3 2.8 5.7 6.3.9-4.6 4.4 1.1 6.3-5.6-3-5.6 3 1.1-6.3L3 9.6l6.2-.9L12 3Z"/>',
  expand: '<path d="m7 9 5-5 5 5M7 15l5 5 5-5"/>',
  collapse: '<path d="m7 5 5 5 5-5M7 19l5-5 5 5"/>',
  right: '<path d="m9 6 6 6-6 6"/>',
  left: '<path d="m15 6-6 6 6 6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  replay: '<path d="M3 11a9 9 0 1 1 2.6 7.4M3 5v6h6"/>',
  play: '<path d="M8 5v14l11-7L8 5Z"/>',
  pause: '<path d="M9 5v14m6-14v14"/>',
  code: '<path d="m8 6-6 6 6 6m8-12 6 6-6 6m-2-15-4 18"/>',
  book: '<path d="M4 5h7l1 1 1-1h7v14h-7l-1 1-1-1H4V5Zm8 1v14"/>',
  edit: '<path d="m14 6 4 4M5 19l4-.8L20 7l-4-4L5 14l-1 5Z"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13m-8 4v5m4-5v5"/>',
  arrow: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
  'arrow-up-right': '<path d="M7 17 17 7M7 7h10v10"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9" r="1.5"/><path d="m3 17 4-4 4 4 5-6 5 6"/>',
} as const;

export type IconName = keyof typeof paths;

export function icon(name: IconName): SVGSVGElement {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', '24');
  svg.setAttribute('height', '24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.7');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  svg.classList.add('ui-icon');
  svg.innerHTML = paths[name];
  return svg;
}
