#!/usr/bin/env node
/**
 * Generates lightweight WebP variants for homepage (`/`) assets (Performance First Wave 1).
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
  { src: 'images/home/cc-portrait-lossless-20261024.webp', dst: 'images/home/cc-portrait-hero-opt.webp', w: 940, h: 788, q: 82, fit: 'inside' },
  { src: 'tlo_tv_live2.png', dst: 'images/home/tlo_tv_live2-opt.webp', w: 960, h: 540, q: 78, fit: 'cover' },
  { src: 'tlo_tv_worship_bw.png', dst: 'images/home/tlo_tv_worship_bw-opt.webp', w: 960, h: 540, q: 78, fit: 'cover' },
  { src: 'tlo_tv_dzj.jpg', dst: 'images/home/tlo_tv_dzj-opt.webp', w: 960, h: 540, q: 78, fit: 'cover' },
  { src: 'tlo_tv_polska.jpg', dst: 'images/home/tlo_tv_polska-opt.webp', w: 960, h: 540, q: 78, fit: 'cover' },
  { src: 'tlo_tv_biblia.jpg', dst: 'images/home/tlo_tv_biblia-opt.webp', w: 960, h: 540, q: 78, fit: 'cover' },
  { src: 'promo_dzj.jpg', dst: 'images/home/promo_dzj-opt.webp', w: 960, h: 540, q: 78, fit: 'cover' },
  { src: 'images/tlo_menu_cc.jpg', dst: 'images/home/tlo_menu_cc-opt.webp', w: 1280, h: null, q: 76, fit: 'inside' },
  { src: 'sklep/assets/sklep-promo-grudzien-2026.jpg', dst: 'images/home/sklep-promo-grudzien-2026-opt.webp', w: 480, h: 270, q: 80, fit: 'cover' },
  { src: 'kubek_filipian.png', dst: 'images/home/kubek_filipian-opt.webp', w: 400, h: 400, q: 80, fit: 'cover' },
  { src: 'wsparcie_cc_qr.png', dst: 'images/home/wsparcie_cc_qr-opt.webp', w: 400, h: 400, q: 84, fit: 'contain' },
  { src: 'kubek_cc_2026.jpg', dst: 'images/home/kubek_cc_2026-opt.webp', w: 400, h: 400, q: 80, fit: 'cover' },
  { src: 'koszulka_faith_2026.jpg', dst: 'images/home/koszulka_faith_2026-opt.webp', w: 400, h: 400, q: 80, fit: 'cover' },
  { src: 'wspieramto/assets/wsparcie-zrzutka-poster.jpg', dst: 'wspieramto/assets/wsparcie-zrzutka-poster.webp', w: 480, h: null, q: 78, fit: 'inside' },
  { src: 'tlo_tv_nocna.jpg', dst: 'images/home/tlo_tv_nocna-opt.webp', w: 960, h: 540, q: 78, fit: 'cover' },
  { src: 'tlo_tv_radiocc.jpg', dst: 'images/home/tlo_tv_radiocc-opt.webp', w: 960, h: 540, q: 78, fit: 'cover' },
  { src: 'tlo_tv_koszulki.jpg', dst: 'images/home/tlo_tv_koszulki-opt.webp', w: 960, h: 540, q: 78, fit: 'cover' },
  { src: 'Aplikacja Christian Culture.png', dst: 'images/home/aplikacja-cc-logo-opt.webp', w: 192, h: 192, q: 84, fit: 'inside' },
  { src: 'sklep/assets/naklejka-prezent-misja.png', dst: 'images/home/naklejka-prezent-misja-opt.webp', w: 224, h: 224, q: 84, fit: 'inside' },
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
  let pipeline = sharp(srcPath).resize(job.w, job.h || undefined, { fit: job.fit, withoutEnlargement: true });
  if (job.dst.includes('wsparcie_cc_qr')) {
    pipeline = pipeline.flatten({ background: { r: 0, g: 0, b: 0 } });
  }
  const out = await pipeline.webp({ quality: job.q, effort: 6 }).toBuffer();
  fs.writeFileSync(dstPath, out);
  totalBefore += beforeBytes;
  totalAfter += out.length;
  console.log(`✅ ${job.dst}: ${Math.round(beforeBytes / 1024)} KB → ${Math.round(out.length / 1024)} KB (-${Math.round((1 - out.length / beforeBytes) * 100)}%)`);
}

console.log(`\nŁącznie: ${Math.round(totalBefore / 1024)} KB → ${Math.round(totalAfter / 1024)} KB (-${Math.round((1 - totalAfter / totalBefore) * 100)}%)`);
