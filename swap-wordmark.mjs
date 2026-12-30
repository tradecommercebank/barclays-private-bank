// swap-wordmark.mjs - run from repo root:  node swap-wordmark.mjs
// light header instead of dark?  node swap-wordmark.mjs "#00395D"
import { readFileSync, writeFileSync } from 'node:fs';

const WM   = 'frontend/public/barclays-wordmark.svg';
const LOGO = 'frontend/public/logo.svg';
const FILL = process.argv[2] || '#FFFFFF';

const SLOT_X0  = 205;   // wordmark starts here in the 540-wide lockup
const SLOT_W   = 335;   // wordmark width
const CENTRE_Y = 53;    // vertical centre of the eagle artwork

/* ---------- matrix helpers ---------- */
const mul = (m, n) => [
  m[0]*n[0]+m[2]*n[1], m[1]*n[0]+m[3]*n[1],
  m[0]*n[2]+m[2]*n[3], m[1]*n[2]+m[3]*n[3],
  m[0]*n[4]+m[2]*n[5]+m[4], m[1]*n[4]+m[3]*n[5]+m[5]
];
const apply = (m, x, y) => [m[0]*x + m[2]*y + m[4], m[1]*x + m[3]*y + m[5]];

function parseTransform(str) {
  let m = [1,0,0,1,0,0];
  for (const t of String(str).matchAll(/(\w+)\s*\(([^)]*)\)/g)) {
    const n = t[2].split(/[\s,]+/).filter(Boolean).map(Number);
    let k = [1,0,0,1,0,0];
    if (t[1] === 'translate') k = [1,0,0,1, n[0]||0, n[1]||0];
    else if (t[1] === 'scale') k = [n[0],0,0, n.length>1?n[1]:n[0], 0,0];
    else if (t[1] === 'matrix') k = n.slice(0,6);
    else if (t[1] === 'rotate') {
      const a = (n[0]||0)*Math.PI/180, c = Math.cos(a), s = Math.sin(a);
      k = [c,s,-s,c,0,0];
      if (n.length > 2) k = mul(mul([1,0,0,1,n[1],n[2]], k), [1,0,0,1,-n[1],-n[2]]);
    }
    m = mul(m, k);
  }
  return m;
}

/* ---------- collect <path> with ancestor transforms ---------- */
function collect(svg) {
  const re = /<(\/?)(g|path)\b([^>]*)>/gi;
  const stack = [], out = [];
  let m;
  while ((m = re.exec(svg))) {
    const closing = m[1] === '/', tag = m[2].toLowerCase(), attrs = m[3];
    if (tag === 'g') {
      if (closing) stack.pop();
      else {
        const t = /\btransform\s*=\s*"([^"]*)"/i.exec(attrs);
        stack.push(t ? t[1] : null);
      }
      continue;
    }
    if (closing) continue;
    const d = /\bd\s*=\s*"([^"]*)"/i.exec(attrs);
    if (!d) continue;
    const t = /\btransform\s*=\s*"([^"]*)"/i.exec(attrs);
    const chain = stack.filter(Boolean).concat(t ? [t[1]] : []);
    out.push({ d: d[1], transform: chain.join(' ') });
  }
  return out;
}

/* ---------- bbox points from path data (control points, slight overestimate) ---------- */
function pathPoints(d) {
  const toks = d.match(/-?\d*\.?\d+(?:[eE][-+]?\d+)?|[a-zA-Z]/g) || [];
  let i = 0, cmd = '', x = 0, y = 0, sx = 0, sy = 0;
  const pts = [], num = () => parseFloat(toks[i++]);
  while (i < toks.length) {
    if (/^[a-zA-Z]$/.test(toks[i])) cmd = toks[i++];
    if (!cmd) break;
    const rel = cmd === cmd.toLowerCase(), C = cmd.toUpperCase();
    if (C === 'Z') { x = sx; y = sy; continue; }
    const P = (px, py) => rel ? [x + px, y + py] : [px, py];
    if (C === 'M') {
      const [px, py] = P(num(), num()); x = px; y = py; sx = px; sy = py;
      pts.push([x, y]); cmd = rel ? 'l' : 'L';
    } else if (C === 'L' || C === 'T') {
      const [px, py] = P(num(), num()); x = px; y = py; pts.push([x, y]);
    } else if (C === 'H') { const px = num(); x = rel ? x + px : px; pts.push([x, y]); }
    else if (C === 'V') { const py = num(); y = rel ? y + py : py; pts.push([x, y]); }
    else if (C === 'C') {
      for (let k = 0; k < 3; k++) { const [px, py] = P(num(), num()); pts.push([px, py]); if (k === 2) { x = px; y = py; } }
    } else if (C === 'S' || C === 'Q') {
      for (let k = 0; k < 2; k++) { const [px, py] = P(num(), num()); pts.push([px, py]); if (k === 1) { x = px; y = py; } }
    } else if (C === 'A') {
      const rx = num(), ry = num(); num(); num(); num();
      const [px, py] = P(num(), num());
      pts.push([px - rx, py - ry], [px + rx, py + ry], [px, py]); x = px; y = py;
    } else break;
  }
  return pts;
}

/* ---------- run ---------- */
const wm = readFileSync(WM, 'utf8');
const paths = collect(wm);
if (!paths.length) throw new Error('no <path> elements found in wordmark SVG');

for (const t of ['rect','polygon','polyline','circle','ellipse']) {
  const n = (wm.match(new RegExp('<' + t + '\\b', 'gi')) || []).length;
  if (n) console.log(`note       : ${n} <${t}> element(s) ignored (paths only)`);
}

let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
for (const p of paths) {
  const m = parseTransform(p.transform);
  for (const [px, py] of pathPoints(p.d)) {
    const [ax, ay] = apply(m, px, py);
    if (ax < minX) minX = ax; if (ax > maxX) maxX = ax;
    if (ay < minY) minY = ay; if (ay > maxY) maxY = ay;
  }
}

const bw = maxX - minX, bh = maxY - minY;
const aspect = bw / bh;

console.log(`paths      : ${paths.length}`);
console.log(`bbox       : x ${minX.toFixed(1)}..${maxX.toFixed(1)}  y ${minY.toFixed(1)}..${maxY.toFixed(1)}`);
console.log(`aspect     : ${aspect.toFixed(2)}  (expect ~5-7 for a wordmark)`);

if (!(aspect > 3 && aspect < 12)) {
  console.log('WARN: aspect outside 3..12 - bbox probably caught a stray element. logo.svg NOT modified.');
  process.exit(1);
}

const s  = SLOT_W / bw;
const h  = bh * s;
const tx = SLOT_X0 - minX * s;
const ty = CENTRE_Y - h / 2 - minY * s;
console.log(`scale      : ${s.toFixed(4)}  -> ${SLOT_W} x ${h.toFixed(1)} at y ${(CENTRE_Y - h/2).toFixed(1)}..${(CENTRE_Y + h/2).toFixed(1)}`);

const inner = paths.map(p => `<path ${p.transform ? `transform="${p.transform}" ` : ''}d="${p.d}"/>`).join('');
const group = `<g transform="translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${s.toFixed(4)})" fill="${FILL}">${inner}</g>`;

let logo = readFileSync(LOGO, 'utf8');
if (!/<text[\s\S]*?BARCLAYS[\s\S]*?<\/text>/.test(logo))
  throw new Error('BARCLAYS <text> node not found - already swapped? run: git checkout frontend/public/logo.svg');
logo = logo.replace(/<text[\s\S]*?BARCLAYS[\s\S]*?<\/text>/, () => group);
writeFileSync(LOGO, logo, 'utf8');
console.log(`logo.svg   : ${logo.length} bytes, fill ${FILL}`);
