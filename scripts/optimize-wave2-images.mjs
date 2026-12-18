#!/usr/bin/env node
/**
 * Generates lightweight WebP variants for /akademia and /player (Performance First Wave 2).
 * Preserves all original source images so no other page or regression test is affected.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const JOBS = [
  // Akademia
  { src: 'images/academy_hero_main.png', dst: 'images/academy/academy_hero_main-opt.webp', w: 1440, h: null, q: 80, fit: 'inside' },
  { src: 'images/academy/lumina_star_champagne_20260928.png', dst: 'images/academy/lumina_star_champagne-opt.webp', w: 160, h: 160, q: 84, fit: 'inside' },
  { src: 'images/academy/stage1_art.jpg', dst: 'images/academy/stage1_art-opt.webp', w: 640, h: 400, q: 78, fit: 'cover' },
  { src: 'images/academy/stage2_art.jpg', dst: 'images/academy/stage2_art-opt.webp', w: 640, h: 400, q: 78, fit: 'cover' },
  { src: 'images/academy/stage3_art.jpg', dst: 'images/academy/stage3_art-opt.webp', w: 640, h: 400, q: 78, fit: 'cover' },
  { src: 'images/academy/stage4_art.jpg', dst: 'images/academy/stage4_art-opt.webp', w: 640, h: 400, q: 78, fit: 'cover' },
  { src: 'images/academy/stage5_art.jpg', dst: 'images/academy/stage5_art-opt.webp', w: 640, h: 400, q: 78, fit: 'cover' },
  { src: 'images/academy/spotlight_bible_rays.jpg', dst: 'images/academy/spotlight_bible_rays-opt.webp', w: 640, h: null, q: 78, fit: 'inside' },
  { src: 'images/academy/card_odkryj_exact.jpg', dst: 'images/academy/card_odkryj_exact-opt.webp', w: 640, h: null, q: 78, fit: 'inside' },
  { src: 'images/academy/card_quiz_exact.jpg', dst: 'images/academy/card_quiz_exact-opt.webp', w: 640, h: null, q: 78, fit: 'inside' },
  { src: 'images/academy/card_dziennik_exact.jpg', dst: 'images/academy/card_dziennik_exact-opt.webp', w: 640, h: null, q: 78, fit: 'inside' },
  { src: 'images/academy/z_biblia_za_pan_brat_hero.jpg', dst: 'images/academy/z_biblia_za_pan_brat_hero-opt.webp', w: 960, h: null, q: 78, fit: 'inside' },

  // Player
  { src: 'assets/ccw-icon.png', dst: 'assets/ccw-icon-opt.webp', w: 256, h: 256, q: 84, fit: 'inside' },
  { src: 'images/player/hero-pure-art.jpg', dst: 'images/player/hero-pure-art-opt.webp', w: 960, h: null, q: 80, fit: 'inside' },
  { src: 'images/player/sidebar-verse-bg.jpg', dst: 'images/player/sidebar-verse-bg-opt.webp', w: 480, h: null, q: 78, fit: 'inside' },
  { src: 'images/player/art-chan-biblia.jpg', dst: 'images/player/art-chan-biblia-opt.webp', w: 480, h: 480, q: 78, fit: 'cover' },
  { src: 'images/player/art-chan-cc.jpg', dst: 'images/player/art-chan-cc-opt.webp', w: 480, h: 480, q: 78, fit: 'cover' },
  { src: 'images/player/art-chan-ccwomen.jpg', dst: 'images/player/art-chan-ccwomen-opt.webp', w: 480, h: 480, q: 78, fit: 'cover' },
  { src: 'images/player/art-chan-clashofminds.jpg', dst: 'images/player/art-chan-clashofminds-opt.webp', w: 480, h: 480, q: 78, fit: 'cover' },
  { src: 'images/player/art-chan-muzyka.jpg', dst: 'images/player/art-chan-muzyka-opt.webp', w: 480, h: 480, q: 78, fit: 'cover' },
  { src: 'images/player/art-chan-slowo.jpg', dst: 'images/player/art-chan-slowo-opt.webp', w: 480, h: 480, q: 78, fit: 'cover' },
  { src: 'images/player/art-chan-wyklady.jpg', dst: 'images/player/art-chan-wyklady-opt.webp', w: 480, h: 480, q: 78, fit: 'cover' },
];

let totalBefore = 0;
let totalAfter = 0;

for (const job of JOBS) {
  const srcPath = path.join(ROOT, job.src);
  const dstPath = path.join(ROOT, job.dst);
  if (!fs.existsSync(srcPath)) {
    console.warn(`⚠️ Pominięto (brak źródła): ${job.src}`);
    continue;
  }
  const beforeBytes = fs.statSync(srcPath).size;
  fs.mkdirSync(path.dirname(dstPath), { recursive: true });
  const pipeline = sharp(srcPath).resize(job.w, job.h || undefined, {
    fit: job.fit,
    withoutEnlargement: true,
  });
  const out = await pipeline.webp({ quality: job.q, effort: 6 }).toBuffer();
  fs.writeFileSync(dstPath, out);
  totalBefore += beforeBytes;
  totalAfter += out.length;
  console.log(`✅ ${job.dst}: ${Math.round(beforeBytes / 1024)} KB → ${Math.round(out.length / 1024)} KB (-${Math.round((1 - out.length / beforeBytes) * 100)}%)`);
}

console.log(`\nŁącznie Fala 2: ${Math.round(totalBefore / 1024)} KB → ${Math.round(totalAfter / 1024)} KB (-${Math.round((1 - totalAfter / totalBefore) * 100)}%)`);
