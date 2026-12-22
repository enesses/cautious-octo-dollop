// SVG çizimleri: kulüp armaları, yüzler, bayraklar, simgeler.
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hash = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const lum = h => { const n = parseInt(h.slice(1),16); return (.299*(n>>16) + .587*(n>>8&255) + .114*(n&255))/255; };
const cdist = (a,b) => { const x=parseInt(a.slice(1),16), y=parseInt(b.slice(1),16); return Math.hypot((x>>16)-(y>>16),(x>>8&255)-(y>>8&255),(x&255)-(y&255)); };
const shade = (h,k) => { const n=parseInt(h.slice(1),16); const f=v=>Math.max(0,Math.min(255,Math.round(k<0?v*(1+k):v+(255-v)*k))); return '#'+[n>>16,n>>8&255,n&255].map(v=>f(v).toString(16).padStart(2,'0')).join(''); };

// Amblemler 40x40 kutuda, tek renk (currentColor).
const EMB = {
  dalga:'<path d="M2 16q6-9 12 0t12 0 12 0v6q-6 8-12 0t-12 0-12 0zM2 28q6-9 12 0t12 0 12 0v6q-6 8-12 0t-12 0-12 0z"/>',
  kanat:'<path d="M20 34l-4-9C8 25 3 19 1 8c6 4 11 5 15 5l4-6 4 6c4 0 9-1 15-5-2 11-7 17-15 17z"/><path d="M17 9l3-6 3 6-3 3z"/>',
  gunes:'<circle cx="20" cy="20" r="8"/><path d="M18 1h4l-1 8h-2zM18 39h4l-1-8h-2zM1 18v4l8-1v-2zM39 18v4l-8-1v-2zM5 8l3-3 5 7-1 1zM35 8l-3-3-5 7 1 1zM5 32l3 3 5-7-1-1zM35 32l-3 3-5-7 1-1z"/>',
  capa:'<path d="M20 2a5 5 0 0 1 2.5 9.300V15H29v4h-6.500v14C28 32 32 29 33 25l-3 1 5-7 3 8-2-.5C34 34 27 38 20 38S6 34 4 26.500L2 27l3-8 5 7-3-1c1 4 5 7 10.5 8V19H11v-4h6.500v-3.700A5 5 0 0 1 20 2zm0 3a2 2 0 1 0 0 4 2 2 0 0 0 0-4z"/>',
  dag:'<path d="M1 34L15 8l6 11 4-6 14 21zM15 14l-4 8 4-2 3 3 1-2z" fill-rule="evenodd"/>',
  yelken:'<path d="M19 3v24H5zM22 8c8 5 11 12 11 19H22zM3 30h34c-2 5-6 8-10 8H13c-4 0-8-3-10-8z"/>',
  agac:'<path d="M20 2l10 12h-5l8 9h-6l8 9H23v7h-6v-7H5l8-9H7l8-9h-5z"/>',
  palmiye:'<path d="M20 13c-2-7-9-9-15-6 5 0 8 2 10 5-6-1-11 3-11 9 4-5 9-6 14-5 1 7 0 14-3 21h7c2-7 2-14 0-21 5-1 10 0 14 5 0-6-5-10-11-9 2-3 5-5 10-5-6-3-13-1-15 6z"/>',
  nal:'<path d="M8 5h7l-1 4c-4 11-1 20 6 20s10-9 6-20l-1-4h7c8 17 1 32-12 32S0 22 8 5z"/>',
  cark:'<path fill-rule="evenodd" d="M17 1h6l1 5 4 2 4-3 4 4-3 4 2 4 5 1v5l-5 1-2 4 3 4-4 4-4-3-4 2-1 5h-6l-1-5-4-2-4 3-4-4 3-4-2-4-5-1v-5l5-1 2-4-3-4 4-4 4 3 4-2zm3 12a7 7 0 1 0 0 14 7 7 0 0 0 0-14z"/>',
  kule:'<path fill-rule="evenodd" d="M8 3h5v4h4V3h6v4h4V3h5v11l-3 3v14l3 7H8l3-7V17l-3-3zm12 16a4 4 0 0 0-4 4v9h8v-9a4 4 0 0 0-4-4z"/>',
  bugday:'<path d="M18 39V18h4v21zM20 1c5 5 5 10 0 15-5-5-5-10 0-15zM17 22C9 22 6 18 6 12c7 0 11 4 11 10zM23 22c8 0 11-4 11-10-7 0-11 4-11 10zM17 33C9 33 6 29 6 23c7 0 11 4 11 10zM23 33c8 0 11-4 11-10-7 0-11 4-11 10z"/>',
  yildiz:'<path d="M20 2l5.3 12 13 1.2-9.8 8.600L31.4 37 20 30 8.6 37l2.9-13.200L1.7 15.200l13-1.200z"/>',
  cekic:'<path d="M5 9l9-7 5 5-3 3 4 4 4-4-3-3 5-5 9 7-6 7-3-3-5 5 14 15-5 5-10-15L10 38l-5-5 14-15-5-5-3 3z"/>',
  tac:'<path d="M3 10l9 9 8-15 8 15 9-9-4 20H7zM7 32h26v5H7z"/>',
  alev:'<path d="M21 1c2 8 13 13 13 24 0 8-6 14-14 14S6 33 6 25c0-6 3-9 6-13 0 4 1 6 3 7 0-7 2-13 6-18zm-1 22c-4 4-5 6-5 9a5 5 0 0 0 10 0c0-3-1-5-5-9z" fill-rule="evenodd"/>',
  simsek:'<path d="M24 1L6 23h11l-4 16 21-24H22z"/>',
  boynuz:'<path d="M3 4c-3 11 1 18 9 19l3 13c2 3 8 3 10 0l3-13c8-1 12-8 9-19-2 6-6 9-12 9H15C9 13 5 10 3 4z"/>',
  ok:'<path d="M20 1l9 12h-6v11l5 5v9l-8-7-8 7v-9l5-5V13h-6z"/>'
};
const SHAPES = [
  'M10 8Q50 -2 90 8V58Q88 92 50 112Q12 92 10 58Z',
  'M50 4A50 50 0 0 1 98 56A50 54 0 0 1 50 112A50 54 0 0 1 2 56A50 50 0 0 1 50 4Z',
  'M6 14L28 4L50 12L72 4L94 14V66L50 112L6 66Z',
  'M8 6H92V74Q92 90 72 96L50 112L28 96Q8 90 8 74Z',
  'M50 2L96 26V84L50 112L4 84V26Z'
];
const STRIPES = [
  c=>`<path d="M22 0h14v120H22zM50 0h14v120H50zM78 0h14v120H78z" fill="${c}"/>`,
  c=>`<path d="M50 0h60v120H50z" fill="${c}"/>`,
  c=>`<path d="M-10 78L110 18v26L-10 104z" fill="${c}"/>`,
  c=>`<path d="M0 84h100v36H0z" fill="${c}"/>`,
  ()=>'',
  c=>`<path d="M0 0L50 44L100 0V30L50 74L0 30Z" fill="${c}"/>`
];
let uid = 0;
function crest(t, size = 40) {
  if (t.logo) return `<img class="crest" src="${esc(t.logo)}" width="${size}" height="${size}" alt="" style="object-fit:contain">`;
  if (t.nat) return flag(t.id.slice(2), size);
  const h = hash(t.id + (t.e||'')), sh = SHAPES[h % 5], id = 'k' + (++uid), { c1, c2 } = t;
  const disc = lum(c1) > .55 ? shade(c1, -.72) : c1, ink = lum(disc) > .5 ? '#17181c' : (cdist(disc, c2) > 150 && lum(c2) > .4 ? c2 : '#fff');
  return `<svg class="crest" width="${size}" height="${size*1.16}" viewBox="-3 -2 106 119" aria-hidden="true"><defs><clipPath id="${id}"><path d="${sh}"/></clipPath></defs>
<g clip-path="url(#${id})"><path d="M0 0h100v120H0z" fill="${c1}"/>${STRIPES[(h>>>4)%6](c2)}<path d="M50 0h60v120H50z" fill="#000" opacity=".1"/></g>
<path d="${sh}" fill="none" stroke="#fff" stroke-width="7"/><path d="${sh}" fill="none" stroke="${disc}" stroke-width="3.5"/>
<circle cx="50" cy="49" r="29" fill="${disc}" stroke="#fff" stroke-width="2.5"/><g transform="translate(29 28) scale(1.050)" fill="${ink}">${EMB[t.e] || EMB.yildiz}</g>
<g><path d="M20 82h60v17H20z" fill="${disc}" stroke="#fff" stroke-width="1.5"/><text x="50" y="95.5" text-anchor="middle" font-family="Barlow Condensed,Arial Narrow,sans-serif" font-weight="700" font-size="15" fill="#fff">${esc(t.s)}</text></g></svg>`;
}

const rects = (dir, cs) => cs.map((c,i) => dir === 'v' ? `<path d="M${i*30/cs.length} 0h${30/cs.length+.2}v20H${i*30/cs.length}z" fill="${c}"/>` : `<path d="M0 ${i*20/cs.length}h30v${20/cs.length+.2}H0z" fill="${c}"/>`).join('');
const FLAGS = {
  TR:'<path d="M0 0h30v20H0z" fill="#e30a17"/><circle cx="11" cy="10" r="5" fill="#fff"/><circle cx="12.3" cy="10" r="4" fill="#e30a17"/><path d="M15 10l4.5-1.5-2.8 3.900V7.600l2.8 3.900z" fill="#fff"/>',
  EN:'<path d="M0 0h30v20H0z" fill="#fff"/><path d="M13 0h4v20h-4zM0 8h30v4H0z" fill="#ce1124"/>',
  ES:'<path d="M0 0h30v20H0z" fill="#aa151b"/><path d="M0 5h30v10H0z" fill="#f1bf00"/>',
  DE:rects('h',['#111','#d00','#ffce00']), IT:rects('v',['#009246','#fff','#ce2b37']), FR:rects('v',['#0055a4','#fff','#ef4135']),
  BR:'<path d="M0 0h30v20H0z" fill="#009b3a"/><path d="M15 2l12 8-12 8L3 10z" fill="#fedf00"/><circle cx="15" cy="10" r="4" fill="#002776"/>',
  AR:rects('h',['#74acdf','#fff','#74acdf'])+'<circle cx="15" cy="10" r="2" fill="#f6b40e"/>',
  PT:'<path d="M0 0h30v20H0z" fill="#f00"/><path d="M0 0h12v20H0z" fill="#060"/><circle cx="12" cy="10" r="4" fill="#ff0"/>',
  NL:rects('h',['#ae1c28','#fff','#21468b']), HR:rects('h',['#f00','#fff','#171796'])+'<path d="M11.5 5h7v8h-7z" fill="#fff"/><path d="M11.5 5H15v4h-3.500zM15 9h3.500v4H15z" fill="#f00"/>',
  NG:rects('v',['#008751','#fff','#008751']), SN:rects('v',['#00853f','#fdef42','#e31b23'])+'<circle cx="15" cy="10" r="2.5" fill="#00853f"/>',
  JP:'<path d="M0 0h30v20H0z" fill="#fff"/><circle cx="15" cy="10" r="6" fill="#bc002d"/>',
  MA:'<path d="M0 0h30v20H0z" fill="#c1272d"/><path d="M15 4l3.5 11L9 8h12l-9.5 7z" fill="none" stroke="#006233" stroke-width="1.3"/>',
  US:rects('h',['#b22234','#fff','#b22234','#fff','#b22234','#fff','#b22234'])+'<path d="M0 0h13v11.400H0z" fill="#3c3b6e"/>'
};
const flag = (c, w = 20) => `<svg class="flag" width="${w}" height="${w*2/3}" viewBox="0 0 30 20" role="img" aria-label="${esc(NATS[c].n)}">${FLAGS[c]}</svg>`;

const SKIN = ['#f4cfb0','#e8b98f','#d49a6a','#b97a4b','#8a5532','#5f3a24'];
const HAIR = ['#1b1512','#2f1f16','#5a3821','#8f5f2e','#d1a35a','#9b3f1c'];
function faceSpec(seed, nat) {
  const h = hash(seed), [a,b] = NATS[nat].ten, sk = a + h % (b-a+1);
  return { sk, skin: SKIN[sk], hair: HAIR[(h>>>5) % (sk > 3 ? 2 : sk > 1 ? 3 : 6)], st: (h>>>9)%7, br: (h>>>13)%5, ey: (h>>>17)%3 };
}
function face(seed, nat, c1 = '#777', size = 44, coach) {
  const f = faceSpec(seed, nat), d = shade(f.skin,-.18), H = f.hair;
  const tops = ['M13 24Q11 7 30 7T47 24Q44 15 38 15Q28 18 20 15Q15 16 13 24Z','M13 26Q8 4 30 5T47 26L44 17Q30 11 16 17Z','M13 22Q14 9 30 9T47 22Q40 14 30 14T13 22Z',
    'M12 27Q7 13 16 9Q20 2 30 4Q42 1 46 11Q52 16 48 27Q46 15 38 16Q26 14 18 17Q14 19 12 27Z','','M13 24Q12 8 26 8L46 5Q50 14 47 24Q45 16 40 14Q30 19 18 15Q14 17 13 24Z','M22 13Q22 3 30 2T38 13Q30 10 22 13Z'];
  const beard = f.br===1 ? `<path d="M15 32Q16 49 30 50T45 32Q42 38 36 37H24Q18 38 15 32Z" fill="${H}"/>` : f.br===2 ? `<path d="M24 38q6-4 12 0l-1 2q-5-2-10 0z" fill="${H}"/>` : f.br===3 ? `<path d="M15 32Q16 48 30 49T45 32Q42 40 36 38H24Q18 40 15 32Z" fill="${H}" opacity=".35"/>` : '';
  const body = coach ? `<path d="M6 62Q8 49 24 47L30 56L36 47Q52 49 54 62Z" fill="#1d2530"/><path d="M24 47l6 9 6-9-2-1h-8z" fill="#fff"/><path d="M28.5 53h3l1.5 9h-6z" fill="${c1}"/>`
    : `<path d="M6 62Q8 49 24 47Q30 52 36 47Q52 49 54 62Z" fill="${c1}"/><path d="M23 47Q30 54 37 47" fill="none" stroke="#fff" stroke-width="2.5"/>`;
  return `<svg class="face" width="${size}" height="${size}" viewBox="0 0 60 60" aria-hidden="true"><path d="M0 0h60v60H0z" fill="${lum(c1) > .5 ? shade(c1,-.6) : shade(c1,.55)}"/>${body}
<path d="M24 38h12v10q-6 6-12 0z" fill="${d}"/><ellipse cx="13.5" cy="28" rx="3" ry="4.5" fill="${d}"/><ellipse cx="46.5" cy="28" rx="3" ry="4.5" fill="${d}"/>
<path d="M14 24Q14 10 30 10T46 24Q47 46 30 47T14 24Z" fill="${f.skin}"/>${beard}<path d="${tops[f.st]}" fill="${H}"/>
<path d="M20 ${23+f.ey%2}h7M33 ${23+f.ey%2}h7" stroke="${H}" stroke-width="2" stroke-linecap="round"/><circle cx="23.5" cy="28" r="1.8" fill="#1a1412"/><circle cx="36.5" cy="28" r="1.8" fill="#1a1412"/>
<path d="M30 28l-2 6h3" fill="none" stroke="${d}" stroke-width="1.6"/><path d="M25 40q5 3 10 0" fill="none" stroke="#7b3b30" stroke-width="1.8" stroke-linecap="round"/></svg>`;
}
const ICON = {
  home:'<path d="M3 11l9-8 9 8v10h-6v-6H9v6H3z"/>', squad:'<path d="M8 2l4 3 4-3 6 4-2 6-3-1v11H7V11l-3 1-2-6z"/>', swap:'<path d="M7 3v4h13v4H7v4L1 9zM17 21v-4H4v-4h13V9l6 6z"/>',
  cup:'<path d="M6 2h12v2h4v4c0 3-2 5-5 5-1 2-2 3-4 3v3h4v3H7v-3h4v-3c-2 0-3-1-4-3-3 0-5-2-5-5V4h4zm0 4H4v2c0 1 1 2 2 2.500zm12 0v4.500c1-.5 2-1.5 2-2.500V6z"/>', coach:'<path d="M12 2a5 5 0 1 1 0 10 5 5 0 0 1 0-10zM3 22c0-6 4-8 9-8s9 2 9 8z"/>',
  pause:'<path d="M6 4h4v16H6zM14 4h4v16h-4z"/>', fast:'<path d="M2 5l10 7-10 7zM12 5l10 7-10 7z"/>', skip:'<path d="M2 5l8 7-8 7zM10 5l8 7-8 7zM19 5h3v14h-3z"/>', snd:'<path d="M3 9h4l6-5v16l-6-5H3zM16 8q4 4 0 8M18 5q7 7 0 14" stroke="currentColor" stroke-width="2" fill-rule="evenodd"/>', x:'<path d="M5 3l7 7 7-7 2 2-7 7 7 7-2 2-7-7-7 7-2-2 7-7-7-7z"/>', back:'<path d="M15 3l3 3-6 6 6 6-3 3-9-9z"/>'
};
const icon = (n, s = 22) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${ICON[n]}</svg>`;
