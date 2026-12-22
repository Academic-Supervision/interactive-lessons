/**
 * Places in Nature — small drawings of the twelve places, made for this lesson (PLAN.md §6).
 * PlaceArt.svg(id, { sky })   a finished picture · used on the map, the memory game, the chant and My place
 * PlaceArt.lines[id]          the same kind of place as a line drawing in steps · used by Draw and guess
 * No people, no words, no borders (G.8).
 */
(function (global) {
  'use strict';
  var sky = '<rect width="160" height="120" fill="#cfe8fb"/><g fill="#fff"><ellipse cx="34" cy="22" rx="16" ry="6"/><ellipse cx="124" cy="16" rx="13" ry="5"/></g>';
  var pine = function (x, y, s, c) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><rect x="-2" y="26" width="4" height="8" fill="#7a5230"/><path d="M0 0l11 16h-6l9 12h-28l9-12h-6z" fill="' + (c || '#2f7d4a') + '"/></g>'; };
  var art = {
    earth: '<rect width="160" height="120" fill="#0f1b3d"/><g fill="#fff"><circle cx="20" cy="22" r="1.6"/><circle cx="140" cy="30" r="1.6"/><circle cx="128" cy="98" r="1.6"/><circle cx="26" cy="92" r="1.6"/></g><circle cx="80" cy="60" r="44" fill="#2f86d6"/><path d="M58 30c12-8 26-6 30 0s-6 10-4 16 12 4 10 14-12 18-18 26-10-6-10-16-14-10-16-20 2-16 8-20z" fill="#5aa84f"/><path d="M104 44c8 2 14 8 16 16-6 6-14 2-18-4s-4-12 2-12z" fill="#5aa84f"/>',
    land: '<rect width="160" height="120" fill="#2f86d6"/><g stroke="#8cc4f2" stroke-width="3" stroke-linecap="round"><path d="M10 26h18M22 58h16M8 92h20M44 14h14"/></g><path d="M74 0q-22 22-6 42t-10 40 6 38h96V0z" fill="#f3e3bd"/><path d="M84 0q-22 22-6 42t-10 40 6 38h86V0z" fill="#b98a52"/><g stroke="#8f6535" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M104 20l14 12-6 14 16 10M134 74l-14 10 10 14M100 84l10 12"/></g>',
    mountain: 'SKY<path d="M10 112L72 14l30 44 14-16 38 70z" fill="#8a8f9c"/><path d="M72 14l30 44-16-6-10 12-14-10-12 6z" fill="#fff"/><path d="M72 14l8 42-6 56H10z" fill="#737887" opacity=".55"/><rect y="108" width="160" height="12" fill="#7fbf63"/>',
    hill: 'SKY<path d="M0 92h160v28H0z" fill="#9ad07a"/><path d="M22 104q58-74 116 0z" fill="#5fae4d"/><g transform="translate(80 40)"><rect x="-2.5" y="12" width="5" height="14" fill="#7a5230"/><circle cy="6" r="12" fill="#2f7d4a"/></g>',
    waterfall: 'SKY<path d="M0 26h62v66H0zM98 26h62v66H98z" fill="#a9814b"/><path d="M0 26h62l-6 14H0zM98 26h62v14h-56z" fill="#6cb353"/><path d="M60 24h40v72H60z" fill="#8ed0f7"/><g stroke="#fff" stroke-width="4" stroke-linecap="round"><path d="M68 30v58M80 28v62M92 32v54"/></g><path d="M0 92h160v28H0z" fill="#3d9be0"/><g fill="#fff"><ellipse cx="66" cy="94" rx="12" ry="5"/><ellipse cx="94" cy="94" rx="12" ry="5"/><ellipse cx="80" cy="97" rx="14" ry="5"/></g>',
    lake: 'SKY<path d="M0 56h160v64H0z" fill="#8cc665"/>' + pine(20, 28, 1) + pine(42, 34, .8) + pine(138, 30, 1) + '<ellipse cx="80" cy="88" rx="66" ry="24" fill="#3d9be0"/><g stroke="#bfe3fb" stroke-width="3" stroke-linecap="round"><path d="M40 86h18M96 98h22M74 78h14"/></g><path d="M84 82h34l-7 10H91z" fill="#f2b632"/>',
    island: '<rect width="160" height="120" fill="#3d9be0"/><rect width="160" height="44" fill="#cfe8fb"/><path d="M34 82q46-40 92 0z" fill="#f0d592"/><path d="M50 74q30-26 60 0z" fill="#5fae4d"/><g transform="translate(80 26)"><path d="M0 34q-4-18 2-30" stroke="#7a5230" stroke-width="5" fill="none"/><path d="M2 4q-16-8-24 6 14-6 24-6zM2 4q16-8 24 6-14-6-24-6zM2 4q-6-16-18-14 12 4 18 14zM2 4q8-14 18-10-12 2-18 10z" fill="#2f7d4a"/></g><g stroke="#bfe3fb" stroke-width="3" stroke-linecap="round"><path d="M14 66h16M128 66h18M20 100h22M70 104h24M118 98h20"/></g>',
    forest: 'SKY<rect y="84" width="160" height="36" fill="#6cb353"/>' + pine(14, 34, 1.3, '#3b8b55') + pine(46, 28, 1.4, '#3b8b55') + pine(80, 32, 1.3, '#3b8b55') + pine(114, 28, 1.4, '#3b8b55') + pine(146, 34, 1.3, '#3b8b55') + pine(30, 54, 1.4) + pine(64, 58, 1.4) + pine(98, 56, 1.4) + pine(132, 58, 1.4),
    cave: 'SKY<path d="M0 112V46q30-34 74-28t86 30v64z" fill="#a08058"/><path d="M0 60q26-20 50-14M100 34q30 6 50 26" stroke="#80623e" stroke-width="4" fill="none"/><path d="M50 112q-4-54 32-54t34 54z" fill="#1d1a22"/><path d="M50 112q-4-54 32-54" stroke="#80623e" stroke-width="5" fill="none"/><rect y="108" width="160" height="12" fill="#8cc665"/>',
    desert: '<rect width="160" height="120" fill="#fde7b8"/><circle cx="126" cy="26" r="13" fill="#f6b73c"/><path d="M0 70q40-26 84-4t76-10v64H0z" fill="#e9b765"/><path d="M0 92q54-22 100-2t60-4v34H0z" fill="#d99c45"/><g stroke="#c4862f" stroke-width="3" fill="none" stroke-linecap="round"><path d="M18 104q20-8 40 0M92 108q20-8 40 0"/></g>',
    field: 'SKY<path d="M0 54h160v66H0z" fill="#8fd06e"/><g stroke="#6cb353" stroke-width="4" fill="none"><path d="M80 54L20 120M80 54L60 120M80 54l22 66M80 54l64 66"/></g><g transform="translate(108 78)"><rect x="-16" y="-10" width="30" height="16" rx="7" fill="#fff"/><path d="M-8-9q6 8 10 2M4-10q2 8 9 5" fill="#8a5a34"/><rect x="-13" y="4" width="4" height="10" fill="#fff"/><rect x="7" y="4" width="4" height="10" fill="#fff"/><rect x="-26" y="-4" width="13" height="10" rx="4" fill="#8a5a34"/></g>',
    countryside: 'SKY<path d="M0 60q40-20 84-4t76-8v72H0z" fill="#a5d98a"/><path d="M0 82q50-20 100-2t60-6v46H0z" fill="#7cc261"/><path d="M16 84l34-9 14 12-38 12z" fill="#e8cf6b"/><path d="M70 90l34-6 14 12-36 10z" fill="#5fae4d"/>' + pine(24, 36, .8) + pine(120, 40, .8) + pine(136, 44, .8)
  };
  function svg(id, opts) {
    var body = (art[id] || '').replace('SKY', sky);
    return '<svg class="pa-svg" viewBox="0 0 160 120" role="img" aria-label="' + ((opts && opts.label) || '') + '"' + (opts && opts.label ? '' : ' aria-hidden="true"') + ' preserveAspectRatio="xMidYMid ' + (opts && opts.whole ? 'meet' : 'slice') + '">' + body + '</svg>';
  }
  // Each step adds strokes. The first step fits more than one place; the last one fits only its own.
  var lines = {
    mountain: ['M30 178L130 50L230 178', 'M96 94l14 12 16-10 18 12 20-12M16 178h270', 'M60 60q8-14 22-8 10-14 24 0M190 52q10-14 24-4 12-8 20 6M210 152l40-46 44 72'],
    island: ['M20 150q14-12 28 0t28 0 28 0 28 0 28 0 28 0 28 0 28 0', 'M84 136q66-60 132 0', 'M150 92q-6-28 4-50M154 42q-24-14-38 8M154 42q24-14 38 8M154 42q-8-20-26-18M154 42q12-18 28-12M30 176q14-12 28 0t28 0 28 0 28 0 28 0 28 0'],
    cave: ['M20 176q10-120 130-124t132 124', 'M104 176q-6-78 48-80t52 80', 'M116 176q0-60 36-62M128 176q2-40 26-46M140 176q6-24 18-28M60 110l16 12M232 104l-14 16M20 176h264']
  };
  global.PlaceArt = { svg: svg, lines: lines, has: function (id) { return Boolean(art[id]); } };
})(typeof window !== 'undefined' ? window : this);
