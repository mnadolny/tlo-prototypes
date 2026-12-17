// Franchise stamps: circular badges with text set on a circle.
// Usage: <span data-stamp="TLO Restaurant Review" data-bg="#FBD837" data-fg="#191914" data-center="TLO"></span>
(function () {
  let n = 0;
  document.querySelectorAll('[data-stamp]').forEach((el) => {
    const label = el.dataset.stamp.toUpperCase();
    const bg = el.dataset.bg || '#FBD837';
    const fg = el.dataset.fg || '#191914';
    const center = el.dataset.center || 'TLO';
    const dots = el.dataset.dots === 'true';
    const id = 'stamp-path-' + n++;
    const ring = `${label} • ${label} • `;
    el.innerHTML = `
      <svg class="stamp" viewBox="0 0 200 200" role="img" aria-label="${el.dataset.stamp}">
        <defs>
          <path id="${id}" d="M100,100 m-72,0 a72,72 0 1,1 144,0 a72,72 0 1,1 -144,0"/>
          ${dots ? `<pattern id="${id}-dots" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="3.5" cy="3.5" r="1.6" fill="${fg}" opacity=".28"/></pattern>` : ''}
        </defs>
        <circle cx="100" cy="100" r="96" fill="${bg}" stroke="${fg}" stroke-width="5"/>
        ${dots ? `<circle cx="100" cy="100" r="96" fill="url(#${id}-dots)"/>` : ''}
        <circle cx="100" cy="100" r="54" fill="none" stroke="${fg}" stroke-width="3"/>
        <text font-family="canada-type-gibson, Figtree, sans-serif" font-weight="900" font-size="17" letter-spacing="2.2" fill="${fg}">
          <textPath href="#${id}" textLength="448" lengthAdjust="spacingAndGlyphs">${ring}</textPath>
        </text>
        <text x="100" y="114" text-anchor="middle" font-family="canada-type-gibson, Figtree, sans-serif" font-weight="900" font-style="italic" font-size="38" letter-spacing="-1" fill="${fg}">${center}</text>
      </svg>`;
  });
})();
