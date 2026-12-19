// Generates the winter variants of the images (docs/assets.md §6) with sharp, deterministic. The originals
// (assets/, public/) are only read. Outputs are committed in public/winter/; run `npm run winter` after
// changing this script.
//   public/winter/cards/<CJ|SJ|HJ|DJ>.webp   the four Jacks with a Santa hat on both crowns
//   public/winter/backs/0,1,3.webp            the card backs with frost, a snowflake and a white edge
//   public/winter/backs/2.webp                NOT generated: committed artwork (mistral-winter branch, 512 x 712)
//   public/winter/logo.png                    the club logo with a Santa hat and falling snow
//   public/winter/felt-stamp.webp             the felt stamp with the hat pressed in as well
//   public/winter/oak-frost.webp              the oak table top, cooled down, with frost

import { mkdir, readFile } from 'node:fs/promises';
import sharp from 'sharp';

const SPRITE = 'assets/PlayingCards 128x178.png';
const BACKS = 'assets/Card Backs 128x178.png';
const LOGO = 'public/skatastisches-logo.png';
const STAMP = 'public/felt-stamp.webp';
const OAK = 'public/textures/oak-old.webp';
const OUT = 'public/winter';
const CARD_W = 128;
const CARD_H = 178;
/** The default back (index 2) is the Christmas artwork of the mistral-winter branch, committed as it is. */
const WINTER_BACK_ART = 2;
const JACK_COLUMN = 10;
const JACK_ROWS = { C: 0, H: 1, S: 2, D: 3 };

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const f = (n) => n.toFixed(1);

/** A Santa hat, 100 units wide, its brim on y = 0 and its tip up (negative y), pompom on the right. */
function hat({ red = '#c8262e', shade = '#8f1a21', fur = '#fdfdfd', furShade = '#d4dde8' } = {}) {
  return `
  <path d="M-46 -2 C-44 -38 -10 -68 28 -54 C44 -48 52 -36 53 -22 L46 -2 Z" fill="${red}"/>
  <path d="M-46 -2 C-44 -22 -34 -40 -22 -50 C-26 -34 -24 -16 -20 -2 Z" fill="${shade}" opacity="0.55"/>
  <circle cx="53" cy="-20" r="11" fill="${fur}"/>
  <circle cx="50" cy="-23" r="5" fill="${furShade}" opacity="0.5"/>
  <rect x="-52" y="-12" width="104" height="17" rx="8.5" fill="${fur}"/>
  <rect x="-52" y="-1" width="104" height="6" rx="3" fill="${furShade}" opacity="0.7"/>`;
}

/** A six-armed snowflake of the given radius around (0,0). */
function flake(r, stroke) {
  const arm = `<path d="M0 0 L0 ${f(-r)} M0 ${f(-r * 0.55)} L${f(r * 0.22)} ${f(-r * 0.78)} M0 ${f(-r * 0.55)} L${f(-r * 0.22)} ${f(-r * 0.78)}"/>`;
  const arms = [0, 60, 120, 180, 240, 300].map((a) => `<g transform="rotate(${String(a)})">${arm}</g>`).join('');
  return `<g fill="none" stroke="${stroke}" stroke-width="${f(Math.max(1, r / 7))}" stroke-linecap="round">${arms}</g>`;
}

const webp = (s) => s.webp({ quality: 90, alphaQuality: 100 });

// ---------------------------------------------------------------- jacks

async function makeJacks() {
  await mkdir(`${OUT}/cards`, { recursive: true });
  // The crown sits at about x 42..92, y 20..37 (top) and mirrored at the bottom.
  const one = `<g transform="translate(66 38) scale(0.48) rotate(-5)">${hat()}</g>`;
  const overlay = `<svg xmlns="http://www.w3.org/2000/svg" width="${CARD_W}" height="${CARD_H}">
    ${one}
    <g transform="rotate(180 ${CARD_W / 2} ${CARD_H / 2})">${one}</g>
  </svg>`;
  for (const [suit, row] of Object.entries(JACK_ROWS)) {
    const face = await sharp(SPRITE)
      .extract({ left: JACK_COLUMN * CARD_W, top: row * CARD_H, width: CARD_W, height: CARD_H })
      .png()
      .toBuffer();
    await webp(sharp(face).composite([{ input: Buffer.from(overlay) }])).toFile(`${OUT}/cards/${suit}J.webp`);
  }
}

// ---------------------------------------------------------------- backs

async function makeBacks() {
  await mkdir(`${OUT}/backs`, { recursive: true });
  const rand = rng(21);
  const dots = Array.from({ length: 26 }, () => {
    const x = 6 + rand() * (CARD_W - 12);
    const y = 6 + rand() * (CARD_H - 12);
    return `<circle cx="${f(x)}" cy="${f(y)}" r="${f(0.8 + rand() * 1.4)}" fill="#fff" opacity="${f(0.5 + rand() * 0.4)}"/>`;
  }).join('');
  const overlay = `<svg xmlns="http://www.w3.org/2000/svg" width="${CARD_W}" height="${CARD_H}">
    <defs>
      <radialGradient id="frost" cx="50%" cy="50%" r="75%">
        <stop offset="55%" stop-color="#dff1ff" stop-opacity="0"/>
        <stop offset="100%" stop-color="#e8f6ff" stop-opacity="0.6"/>
      </radialGradient>
      <radialGradient id="glow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#0b2540" stop-opacity="0.75"/>
        <stop offset="100%" stop-color="#0b2540" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="${CARD_W}" height="${CARD_H}" fill="url(#frost)"/>
    <circle cx="64" cy="89" r="34" fill="url(#glow)"/>
    ${dots}
    <g transform="translate(64 89)">${flake(26, '#ffffff')}</g>
    <g transform="translate(64 89) scale(0.34) translate(-8 -60)">${hat()}</g>
    <rect x="1.5" y="1.5" width="${CARD_W - 3}" height="${CARD_H - 3}" rx="9" fill="none" stroke="#f4fbff" stroke-width="3" opacity="0.85"/>
  </svg>`;
  for (let i = 0; i < 4; i++) {
    if (i === WINTER_BACK_ART) continue; // the committed artwork, never overwritten
    const back = await sharp(BACKS)
      .extract({ left: i * CARD_W, top: 0, width: CARD_W, height: CARD_H })
      .png()
      .toBuffer();
    await webp(sharp(back).composite([{ input: Buffer.from(overlay) }])).toFile(`${OUT}/backs/${String(i)}.webp`);
  }
}

// ---------------------------------------------------------------- logo and stamp

/** The hat on the deer's head, in the coordinates of an 844 x 643 logo. */
const LOGO_HAT = 'translate(470 268) rotate(-14) scale(2.1)';

async function makeLogo() {
  const { width, height } = await sharp(LOGO).metadata();
  const rand = rng(5);
  const flakes = Array.from({ length: 22 }, () => {
    const x = rand() * width;
    const y = rand() * height;
    const r = 5 + rand() * 9;
    return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rand() * 60)})" opacity="${f(0.55 + rand() * 0.4)}">${flake(r, '#cfe6fb')}${flake(r, '#ffffff').replace('stroke-width', 'stroke-width')}</g>`;
  }).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${String(width)}" height="${String(height)}">
    ${flakes}
    <g transform="${LOGO_HAT}" filter="url(#sh)">${hat()}</g>
    <defs><filter id="sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="1" dy="2" stdDeviation="2" flood-color="#000" flood-opacity="0.45"/></filter></defs>
  </svg>`;
  await sharp(LOGO).composite([{ input: Buffer.from(svg) }]).png({ compressionLevel: 9 }).toFile(`${OUT}/logo.png`);
}

async function makeStamp() {
  const { width, height } = await sharp(STAMP).metadata();
  // The stamp has the proportions of the monochrome logo (800 x 566); the hat is placed in that space.
  const sx = width / 800;
  const sy = height / 566;
  const white = hat({ red: '#fff', shade: '#fff', fur: '#fff', furShade: '#fff' });
  const lines = `
    <path d="M-52 -12 H52 M-46 -2 C-44 -38 -10 -68 28 -54" fill="none" stroke="#000" stroke-width="1.6"/>`;
  const place = `translate(${f(415 * sx)} ${f(232 * sy)}) rotate(-14) scale(${f(1.95 * sx)})`;
  const add = `<svg xmlns="http://www.w3.org/2000/svg" width="${String(width)}" height="${String(height)}"><g transform="${place}">${white}</g></svg>`;
  const cut = `<svg xmlns="http://www.w3.org/2000/svg" width="${String(width)}" height="${String(height)}"><g transform="${place}">${lines}</g></svg>`;
  const withHat = await sharp(STAMP)
    .composite([{ input: Buffer.from(add) }])
    .png()
    .toBuffer();
  await webp(sharp(withHat).composite([{ input: Buffer.from(cut), blend: 'dest-out' }])).toFile(`${OUT}/felt-stamp.webp`);
}

// ---------------------------------------------------------------- oak

async function makeOak() {
  const { width, height } = await sharp(OAK).metadata();
  const rand = rng(33);
  const specks = Array.from({ length: 170 }, () => {
    const x = rand() * width;
    const y = rand() * height;
    return `<circle cx="${f(x)}" cy="${f(y)}" r="${f(0.8 + rand() * 2.2)}" fill="#fff" opacity="${f(0.12 + rand() * 0.28)}"/>`;
  }).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${String(width)}" height="${String(height)}">
    <defs>
      <filter id="frost" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.012 0.02" numOctaves="4" seed="9"/>
        <feColorMatrix values="0 0 0 0 0.85  0 0 0 0 0.93  0 0 0 0 1  0 0 0 2.2 -1.05"/>
      </filter>
      <linearGradient id="night" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#0d2038" stop-opacity="0.42"/>
        <stop offset="1" stop-color="#16283a" stop-opacity="0.3"/>
      </linearGradient>
    </defs>
    <rect width="100%" height="100%" fill="url(#night)"/>
    <rect width="100%" height="100%" filter="url(#frost)" opacity="0.16"/>
    ${specks}
  </svg>`;
  await webp(
    sharp(OAK)
      .modulate({ saturation: 0.65, brightness: 0.95 })
      .composite([{ input: Buffer.from(svg) }]),
  ).toFile(`${OUT}/oak-frost.webp`);
}

await mkdir(OUT, { recursive: true });
await readFile(LOGO); // fail early with a clear error when the originals are missing
await makeJacks();
await makeBacks();
await makeLogo();
await makeStamp();
await makeOak();
console.log('winter: images written to public/winter/');
