(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./schema'));
  } else {
    root.GuCodexSigil = factory(root.GuCodexSchema);
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (Schema) {
  'use strict';

  function getSigilSpec(pathId, rank) {
    const pathMeta = Schema.getPathMeta(pathId);
    const rankMeta = Schema.getRankMeta(rank);
    const numRank = Number(rank) || 1;
    return {
      sigil: pathMeta.sigil || 'orb',
      color: pathMeta.color,
      glow: pathMeta.glow,
      accent: numRank >= 9 ? '#F7DF94' : numRank >= 6 ? '#D9B66B' : '#9B8E7A',
      rings: numRank >= 9 ? 3 : numRank >= 6 ? 2 : 1,
      short: pathMeta.short,
      rankLabel: rankMeta.label
    };
  }

  function buildInnerSvg(sigil, color, accent) {
    switch (sigil) {
      case 'hourglass':
        return `<path d="M22 18 H42 L32 32 L42 46 H22 L32 32 Z" fill="none" stroke="${color}" stroke-width="2.1" stroke-linejoin="round"/><circle cx="32" cy="32" r="2.6" fill="${accent}"/>`;
      case 'portal':
        return `<ellipse cx="32" cy="32" rx="14" ry="8" transform="rotate(-32 32 32)" fill="none" stroke="${color}" stroke-width="2"/><ellipse cx="32" cy="32" rx="14" ry="8" transform="rotate(32 32 32)" fill="none" stroke="${accent}" stroke-width="1.5" stroke-dasharray="3 2"/><circle cx="32" cy="32" r="3" fill="${color}"/>`;
      case 'crucible':
        return `<path d="M21 24 H43 L40 40 C38 45 26 45 24 40 Z" fill="none" stroke="${color}" stroke-width="2"/><path d="M26 20 C29 14 35 14 38 20" fill="none" stroke="${accent}" stroke-width="1.8"/><path d="M26 44 L23 49 M38 44 L41 49" stroke="${color}" stroke-width="2" stroke-linecap="round"/>`;
      case 'eye':
        return `<path d="M15 32 Q32 17 49 32 Q32 47 15 32 Z" fill="none" stroke="${color}" stroke-width="2"/><circle cx="32" cy="32" r="6" fill="none" stroke="${accent}" stroke-width="1.8"/><circle cx="32" cy="32" r="2.5" fill="${color}"/>`;
      case 'fist':
        return `<polygon points="32,16 46,24 46,40 32,48 18,40 18,24" fill="none" stroke="${color}" stroke-width="2"/><polygon points="32,22 40,27 40,37 32,42 24,37 24,27" fill="none" stroke="${accent}" stroke-width="1.4"/>`;
      case 'drop':
        return `<path d="M32 15 C39 26 43 32 43 38 A11 11 0 0 1 21 38 C21 32 25 26 32 15 Z" fill="none" stroke="${color}" stroke-width="2.1"/><path d="M28 38 A4 4 0 0 0 32 42" fill="none" stroke="${accent}" stroke-width="1.6" stroke-linecap="round"/>`;
      case 'wisp':
        return `<path d="M32 15 C41 22 42 35 32 48 C22 35 23 22 32 15 Z" fill="none" stroke="${color}" stroke-width="2"/><path d="M32 22 C36 27 36 34 32 41 C28 34 28 27 32 22 Z" fill="${accent}" fill-opacity="0.32" stroke="${accent}" stroke-width="1.2"/>`;
      case 'crown':
        return `<path d="M18 42 L21 24 L28 31 L32 19 L36 31 L43 24 L46 42 Z" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round"/><line x1="18" y1="46" x2="46" y2="46" stroke="${accent}" stroke-width="1.8"/>`;
      case 'halo':
        return `<circle cx="32" cy="32" r="14" fill="none" stroke="${color}" stroke-width="2"/><circle cx="32" cy="32" r="7" fill="none" stroke="${accent}" stroke-width="1.6" stroke-dasharray="3 2"/><path d="M32 12 V18 M32 46 V52 M12 32 H18 M46 32 H52" stroke="${color}" stroke-width="1.8" stroke-linecap="round"/>`;
      case 'crescent':
        return `<path d="M37 17 A15 15 0 1 0 37 47 A11 11 0 1 1 37 17 Z" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round"/><circle cx="40" cy="28" r="2.2" fill="${accent}"/>`;
      case 'wheel':
        return `<circle cx="32" cy="32" r="13" fill="none" stroke="${color}" stroke-width="2"/><circle cx="32" cy="32" r="4" fill="none" stroke="${accent}" stroke-width="1.8"/><path d="M32 19 V28 M32 36 V45 M19 32 H28 M36 32 H45 M23 23 L29 29 M35 35 L41 41 M41 23 L35 29 M29 35 L23 41" stroke="${color}" stroke-width="1.3"/>`;
      case 'key':
        return `<circle cx="25" cy="27" r="7" fill="none" stroke="${color}" stroke-width="2"/><path d="M30 32 L45 47 M39 41 L43 37 M42 44 L46 40" stroke="${accent}" stroke-width="2" stroke-linecap="round"/>`;
      case 'blade':
        return `<path d="M32 14 L36 38 L32 42 L28 38 Z" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round"/><line x1="23" y1="39" x2="41" y2="39" stroke="${accent}" stroke-width="2" stroke-linecap="round"/><line x1="32" y1="42" x2="32" y2="50" stroke="${accent}" stroke-width="2.2" stroke-linecap="round"/>`;
      case 'chain':
        return `<rect x="19" y="25" width="14" height="14" rx="6" fill="none" stroke="${color}" stroke-width="2"/><rect x="31" y="25" width="14" height="14" rx="6" fill="none" stroke="${accent}" stroke-width="2"/>`;
      case 'spiral':
        return `<path d="M32 32 m-2 0 a2 2 0 1 0 4 0 a5 5 0 1 0 -10 0 a9 9 0 1 0 18 0 a13 13 0 1 0 -26 0" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round"/>`;
      case 'scale':
        return `<line x1="32" y1="16" x2="32" y2="47" stroke="${color}" stroke-width="2"/><line x1="18" y1="23" x2="46" y2="23" stroke="${accent}" stroke-width="2"/><path d="M18 23 L14 35 H22 Z M46 23 L42 35 H50 Z" fill="none" stroke="${color}" stroke-width="1.5" stroke-linejoin="round"/><line x1="24" y1="47" x2="40" y2="47" stroke="${accent}" stroke-width="2"/>`;
      case 'cloud':
        return `<path d="M20 40 H44 A7 7 0 0 0 43 26 A10 10 0 0 0 24 25 A7 7 0 0 0 20 40 Z" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round"/><path d="M24 45 H40" stroke="${accent}" stroke-width="1.6" stroke-linecap="round"/>`;
      case 'crystal':
        return `<polygon points="32,14 44,32 32,50 20,32" fill="none" stroke="${color}" stroke-width="2"/><line x1="32" y1="14" x2="32" y2="50" stroke="${accent}" stroke-width="1.3"/><line x1="20" y1="32" x2="44" y2="32" stroke="${accent}" stroke-width="1.3"/>`;
      case 'leaf':
        return `<path d="M20 44 C20 26 30 17 45 17 C45 33 36 44 20 44 Z" fill="none" stroke="${color}" stroke-width="2"/><path d="M20 44 L40 22" stroke="${accent}" stroke-width="1.5"/>`;
      case 'wave':
        return `<path d="M15 26 Q23 19 32 26 T49 26" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round"/><path d="M15 34 Q23 27 32 34 T49 34" fill="none" stroke="${accent}" stroke-width="1.8" stroke-linecap="round"/><path d="M19 42 Q26 37 32 42 T45 42" fill="none" stroke="${color}" stroke-width="1.5" stroke-linecap="round"/>`;
      case 'hex':
        return `<polygon points="32,15 47,23.5 47,40.5 32,49 17,40.5 17,23.5" fill="none" stroke="${color}" stroke-width="2"/><polygon points="32,15 47,40.5 17,40.5" fill="none" stroke="${accent}" stroke-width="1.3"/><polygon points="32,49 47,23.5 17,23.5" fill="none" stroke="${accent}" stroke-width="1.3"/>`;
      case 'sun':
        return `<circle cx="32" cy="32" r="8" fill="none" stroke="${color}" stroke-width="2"/><path d="M32 14 V20 M32 44 V50 M14 32 H20 M44 32 H50 M20 20 L24 24 M40 40 L44 44 M44 20 L40 24 M24 40 L20 44" stroke="${accent}" stroke-width="1.8" stroke-linecap="round"/>`;
      case 'eclipse':
        return `<circle cx="32" cy="32" r="13" fill="none" stroke="${color}" stroke-width="2"/><circle cx="35" cy="32" r="9" fill="#141210" stroke="${accent}" stroke-width="1.4"/>`;
      case 'flame':
        return `<path d="M32 14 C39 22 44 29 42 38 C40 45 35 48 32 48 C25 48 21 42 22 34 C23 28 28 24 32 14 Z" fill="none" stroke="${color}" stroke-width="2"/><path d="M32 27 C36 31 37 36 35 41 C34 43 32 44 31 44 C28 44 27 40 28 36 C28 33 30 30 32 27 Z" fill="none" stroke="${accent}" stroke-width="1.4"/>`;
      case 'mountain':
        return `<path d="M14 45 L26 22 L34 35 L39 28 L50 45 Z" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round"/><line x1="14" y1="48" x2="50" y2="48" stroke="${accent}" stroke-width="1.5"/>`;
      case 'brush':
        return `<path d="M21 45 L40 19 L45 23 L26 48 Z" fill="none" stroke="${color}" stroke-width="1.8"/><path d="M17 48 C18 43 22 43 24 46 C22 49 18 50 17 48 Z" fill="${accent}"/>`;
      default:
        return `<circle cx="32" cy="32" r="11" fill="none" stroke="${color}" stroke-width="2"/><circle cx="32" cy="32" r="4" fill="${accent}"/>`;
    }
  }

  function renderSigilSvg(pathId, rank, size) {
    const dim = Number(size) || 64;
    const spec = getSigilSpec(pathId, rank);
    const outerRings =
      spec.rings === 3
        ? `<circle cx="32" cy="32" r="29" fill="none" stroke="${spec.accent}" stroke-width="1.3" stroke-dasharray="4 3" opacity="0.85"/><circle cx="32" cy="32" r="25" fill="none" stroke="${spec.color}" stroke-width="1" opacity="0.55"/>`
        : spec.rings === 2
        ? `<circle cx="32" cy="32" r="28" fill="none" stroke="${spec.accent}" stroke-width="1.2" opacity="0.7"/>`
        : `<circle cx="32" cy="32" r="27" fill="none" stroke="${spec.color}" stroke-width="1" opacity="0.35"/>`;

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="${dim}" height="${dim}">
      <circle cx="32" cy="32" r="24" fill="${spec.glow}"/>
      ${outerRings}
      ${buildInnerSvg(spec.sigil, spec.color, spec.accent)}
    </svg>`;
  }

  function renderSigilDataUri(pathId, rank, size) {
    const svg = renderSigilSvg(pathId, rank, size);
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  }

  return {
    getSigilSpec,
    renderSigilSvg,
    renderSigilDataUri
  };
});
