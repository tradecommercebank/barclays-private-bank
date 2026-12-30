// cleanup.mjs — run once from the repo root: node cleanup.mjs
import { readFileSync, writeFileSync, existsSync, unlinkSync } from 'node:fs';

const LANDING = 'frontend/src/features/landing/Landing.tsx';
const CHROME  = 'frontend/src/features/landing/SiteChrome.tsx';
const HEROART = 'frontend/src/features/landing/HeroArt.tsx';

let landing = readFileSync(LANDING, 'utf8');
let chrome  = readFileSync(CHROME,  'utf8');
const log = [];

const apply = (label, str, re, repl) => {
  const out = str.replace(re, repl);
  log.push(`${out === str ? 'MISS' : 'ok  '}  ${label}`);
  return out;
};

// ---- Landing.tsx ----
landing = apply('unicode escapes -> real characters',
  landing, /\\u([0-9a-fA-F]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16)));
landing = apply('drop "Secure by design" card',
  landing, /\s*\{\s*icon: 'lock',[\s\S]*?\},/, '');
landing = apply('drop FAQ data array',
  landing, /\nconst FAQ[^\n]*= \[[\s\S]*?\n\];\n/, '\n');
landing = apply('drop FAQ section',
  landing, /\n\s*<section[^>]*id="faq"[\s\S]*?<\/section>\n/, '\n');
landing = apply('drop HeroArt import',
  landing, /\nimport \{ HeroArt \} from '\.\/HeroArt';/, '');
landing = apply('drop <HeroArt /> element',
  landing, /\s*<HeroArt\s*\/>/, '');

// ---- SiteChrome.tsx ----
chrome = apply('real Swiss branch address',
  chrome, /'Bahnhofstrasse 00'/, "'Beethovenstrasse 19'");
chrome = apply('Zurich postcode',
  chrome, /8001 Z(?:\\u00fc|ü)rich/, '8002 Zürich');
chrome = apply('drop FAQ nav link',
  chrome, /\n\s*\['FAQ', 'faq'\],/, '');
chrome = apply('drop Questions footer link',
  chrome, /\n\s*\['Questions', '\/#faq'\],/, '');
let next = apply('drop duplicate footnote (footer bar)',
  chrome, /\s*<span>\s*Minimum balance requirements[^<]*<\/span>/, '');
if (next === chrome) {
  next = apply('drop duplicate footnote (text only)',
    chrome, /\s*Minimum balance requirements may vary by region, product and service\./, '');
}
chrome = next;

writeFileSync(LANDING, landing, 'utf8');
writeFileSync(CHROME, chrome, 'utf8');
if (existsSync(HEROART)) { unlinkSync(HEROART); log.push('ok    deleted HeroArt.tsx'); }

console.log(log.join('\n'));
