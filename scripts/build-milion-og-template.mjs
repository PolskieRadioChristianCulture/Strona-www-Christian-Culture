#!/usr/bin/env node
/**
 * Generates the pre-quantized 1200x630 PNG template binary (`assets/og/milion-og-template.bin`)
 * used by Cloudflare Pages Worker (`services/og/milion-og-service.js`) to assemble
 * live community counter Open Graph PNGs in < 2 ms without re-compressing the full image.
 */
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;
export const Y_START = 290;
export const BAND_HEIGHT = 65;
export const TILE_W = 64;
export const TILE_H = 65;
export const TILE_XS = [308, 408, 488, 568, 668, 748, 828];
export const TEMPLATE_MAGIC = 'CCOG0001';
export const DEFAULT_SOURCE_IMAGE = path.join(ROOT, 'images', 'milion-og.jpg');
export const DEFAULT_OUTPUT_TEMPLATE = path.join(ROOT, 'assets', 'og', 'milion-og-template.bin');

const MOD_ADLER = 65521;

function adler32(buf) {
  let a = 1;
  let b = 0;
  for (let i = 0; i < buf.length; i += 1) {
    a = (a + buf[i]) % MOD_ADLER;
    b = (b + a) % MOD_ADLER;
  }
  return ((b << 16) | a) >>> 0;
}

function paethPredictor(a, b, c) {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  if (pb <= pc) return b;
  return c;
}

function parsePngChunks(pngBuffer) {
  const sig = pngBuffer.subarray(0, 8);
  const expected = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  if (!sig.equals(expected)) {
    throw new Error('Wygenerowany bufor nie ma nagłówka PNG.');
  }
  let pos = 8;
  let ihdr = null;
  let plte = null;
  const idatChunks = [];
  while (pos < pngBuffer.length) {
    const length = pngBuffer.readUInt32BE(pos);
    const type = pngBuffer.toString('ascii', pos + 4, pos + 8);
    const data = pngBuffer.subarray(pos + 8, pos + 8 + length);
    if (type === 'IHDR') ihdr = Buffer.from(data);
    else if (type === 'PLTE') plte = Buffer.from(data);
    else if (type === 'IDAT') idatChunks.push(data);
    else if (type === 'IEND') break;
    pos += 12 + length;
  }
  if (!ihdr || !plte || !idatChunks.length) {
    throw new Error('Brak wymaganych bloków IHDR/PLTE/IDAT w spaletowanym PNG.');
  }
  return { ihdr, plte, idat: Buffer.concat(idatChunks) };
}

function unfilterIndexedScanlines(inflated, width, height) {
  const stride = width + 1;
  if (inflated.length !== height * stride) {
    throw new Error(`Nieoczekiwany rozmiar surowych pikseli PNG: ${inflated.length} !== ${height * stride}`);
  }
  const raw0 = Buffer.alloc(height * stride);
  const prevRow = Buffer.alloc(width);
  const currRow = Buffer.alloc(width);

  for (let y = 0; y < height; y += 1) {
    const srcOffset = y * stride;
    const filterType = inflated[srcOffset];
    for (let x = 0; x < width; x += 1) {
      const val = inflated[srcOffset + 1 + x];
      const a = x > 0 ? currRow[x - 1] : 0;
      const b = y > 0 ? prevRow[x] : 0;
      const c = x > 0 && y > 0 ? prevRow[x - 1] : 0;
      let decoded = val;
      if (filterType === 1) decoded = (val + a) & 255;
      else if (filterType === 2) decoded = (val + b) & 255;
      else if (filterType === 3) decoded = (val + ((a + b) >> 1)) & 255;
      else if (filterType === 4) decoded = (val + paethPredictor(a, b, c)) & 255;
      else if (filterType !== 0) {
        throw new Error(`Nieobsługiwany filtr PNG: ${filterType}`);
      }
      currRow[x] = decoded;
    }
    raw0[srcOffset] = 0;
    currRow.copy(raw0, srcOffset + 1);
    currRow.copy(prevRow);
  }
  return raw0;
}

function deflateRawWithSyncFlush(buf) {
  return new Promise((resolve, reject) => {
    const deflater = zlib.createDeflateRaw({ level: 9 });
    const chunks = [];
    deflater.on('data', (chunk) => chunks.push(chunk));
    deflater.on('error', reject);
    deflater.write(buf);
    deflater.flush(zlib.constants.Z_SYNC_FLUSH, () => {
      resolve(Buffer.concat(chunks));
    });
  });
}

async function renderDigitSpriteRgb(label, rowBgProfile, fillColor) {
  // Base background using exact sampled vertical slate profile + horizontal hinge
  const bgRgb = Buffer.alloc(TILE_W * TILE_H * 3);
  for (let y = 0; y < TILE_H; y += 1) {
    const [r, g, b] = rowBgProfile[y];
    for (let x = 0; x < TILE_W; x += 1) {
      const idx = (y * TILE_W + x) * 3;
      bgRgb[idx] = r;
      bgRgb[idx + 1] = g;
      bgRgb[idx + 2] = b;
    }
  }

  // Crisp vector glyph matching bold mechanical split-flap typography (~50px cap height)
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${TILE_W}" height="${TILE_H}" viewBox="0 0 ${TILE_W} ${TILE_H}">
  <text x="32" y="34" text-anchor="middle" dominant-baseline="central"
    font-family="'Arial Black', 'Montserrat', 'Inter', 'DejaVu Sans', sans-serif"
    font-weight="900" font-size="60" letter-spacing="-1"
    fill="${fillColor}">${label}</text>
</svg>`;

  const composited = await sharp(bgRgb, {
    raw: { width: TILE_W, height: TILE_H, channels: 3 },
  })
    .composite([
      { input: Buffer.from(svg, 'utf8'), top: 0, left: 0 },
    ])
    .removeAlpha()
    .raw()
    .toBuffer();

  // Subtle horizontal mechanical split-flap hinge crease at y_local = 31..33 (y = 321..323)
  for (const hy of [31, 32, 33]) {
    const shade = hy === 32 ? 0.34 : 0.62;
    for (let x = 2; x < TILE_W - 2; x += 1) {
      const idx = (hy * TILE_W + x) * 3;
      composited[idx] = Math.round(composited[idx] * shade);
      composited[idx + 1] = Math.round(composited[idx + 1] * shade);
      composited[idx + 2] = Math.round(composited[idx + 2] * shade);
    }
  }

  return composited;
}

export async function buildMilionOgTemplate({
  sourceImagePath = DEFAULT_SOURCE_IMAGE,
  outputTemplatePath = DEFAULT_OUTPUT_TEMPLATE,
} = {}) {
  const baseRgb = await sharp(sourceImagePath)
    .resize(OG_WIDTH, OG_HEIGHT, { fit: 'fill' })
    .removeAlpha()
    .raw()
    .toBuffer();

  // Sample vertical background profile inside the clean left border of tile 0 (x = 312)
  const rowBgProfile = [];
  for (let dy = 0; dy < BAND_HEIGHT; dy += 1) {
    const y = Y_START + dy;
    const sampleIdx = (y * OG_WIDTH + 312) * 3;
    rowBgProfile.push([baseRgb[sampleIdx], baseRgb[sampleIdx + 1], baseRgb[sampleIdx + 2]]);
  }

  // Clear static '0' glyphs inside the 7 tile slots on the base image
  const blankedBaseRgb = Buffer.from(baseRgb);
  for (const tileX of TILE_XS) {
    for (let dy = 0; dy < BAND_HEIGHT; dy += 1) {
      const y = Y_START + dy;
      const [r, g, b] = rowBgProfile[dy];
      for (let dx = 0; dx < TILE_W; dx += 1) {
        const idx = (y * OG_WIDTH + (tileX + dx)) * 3;
        blankedBaseRgb[idx] = r;
        blankedBaseRgb[idx + 1] = g;
        blankedBaseRgb[idx + 2] = b;
      }
    }
  }

  // Build sprite strip: digits '0'..'9' (#FFFFFF) + dimmed leading '0' at index 10 (#7B859B)
  const totalHeight = OG_HEIGHT + TILE_H; // 630 + 65 = 695
  const combinedRgb = Buffer.alloc(OG_WIDTH * totalHeight * 3);
  blankedBaseRgb.copy(combinedRgb, 0);

  const spriteSpecs = [
    ...Array.from({ length: 10 }, (_, d) => ({ label: String(d), fill: '#FFFFFF' })),
    { label: '0', fill: '#7B859B' },
  ];

  for (let idx = 0; idx < spriteSpecs.length; idx += 1) {
    const spec = spriteSpecs[idx];
    const spriteRgb = await renderDigitSpriteRgb(spec.label, rowBgProfile, spec.fill);
    const destXStart = idx * TILE_W;
    for (let sy = 0; sy < TILE_H; sy += 1) {
      const srcRowOffset = sy * TILE_W * 3;
      const dstRowOffset = ((OG_HEIGHT + sy) * OG_WIDTH + destXStart) * 3;
      spriteRgb.copy(combinedRgb, dstRowOffset, srcRowOffset, srcRowOffset + TILE_W * 3);
    }
  }

  // Quantize combined image + sprites together into a single 256-color palette
  const quantizedPng = await sharp(combinedRgb, {
    raw: { width: OG_WIDTH, height: totalHeight, channels: 3 },
  })
    .png({ palette: true, colours: 256, dither: 0.25, compressionLevel: 9, effort: 10 })
    .toBuffer();

  const { ihdr, plte, idat } = parsePngChunks(quantizedPng);
  const inflated = zlib.inflateSync(idat);
  const raw0 = unfilterIndexedScanlines(inflated, OG_WIDTH, totalHeight);

  // Restore exact OG image height (630) in IHDR
  ihdr.writeUInt32BE(OG_HEIGHT, 4);

  const stride = OG_WIDTH + 1;
  const topRaw = raw0.subarray(0, Y_START * stride);
  const midBase = raw0.subarray(Y_START * stride, (Y_START + BAND_HEIGHT) * stride);
  const botRaw = raw0.subarray((Y_START + BAND_HEIGHT) * stride, OG_HEIGHT * stride);

  const topDef = await deflateRawWithSyncFlush(topRaw);
  const botDef = zlib.deflateRawSync(botRaw, { level: 9 });
  const adlerTop = adler32(topRaw);
  const adlerBot = adler32(botRaw);
  const botRawLen = botRaw.length;

  // Extract 11 indexed sprite matrices (64x65 each) from rows 630..694
  const sprites = Buffer.alloc(spriteSpecs.length * TILE_W * TILE_H);
  for (let i = 0; i < spriteSpecs.length; i += 1) {
    const srcX = i * TILE_W;
    for (let sy = 0; sy < TILE_H; sy += 1) {
      const srcOffset = (OG_HEIGHT + sy) * stride + 1 + srcX;
      const dstOffset = i * TILE_W * TILE_H + sy * TILE_W;
      raw0.copy(sprites, dstOffset, srcOffset, srcOffset + TILE_W);
    }
  }

  // Pack binary container: 8-byte magic + 13 uint32 LE header fields + payloads
  const header = Buffer.alloc(8 + 13 * 4);
  header.write(TEMPLATE_MAGIC, 0, 'ascii');
  const fields = [
    ihdr.length,
    plte.length,
    topDef.length,
    midBase.length,
    botDef.length,
    sprites.length,
    adlerTop >>> 0,
    adlerBot >>> 0,
    botRawLen >>> 0,
    Y_START,
    BAND_HEIGHT,
    TILE_W,
    TILE_H,
  ];
  fields.forEach((value, idx) => {
    header.writeUInt32LE(value >>> 0, 8 + idx * 4);
  });

  const binary = Buffer.concat([header, ihdr, plte, topDef, midBase, botDef, sprites]);
  fs.mkdirSync(path.dirname(outputTemplatePath), { recursive: true });
  fs.writeFileSync(outputTemplatePath, binary);

  return {
    outputTemplatePath,
    binaryBytes: binary.length,
    ihdrBytes: ihdr.length,
    plteColors: plte.length / 3,
    topDefBytes: topDef.length,
    midBaseBytes: midBase.length,
    botDefBytes: botDef.length,
    spritesBytes: sprites.length,
    estimatedPngBytes: 8 + (12 + ihdr.length) + (12 + plte.length) + (12 + 2 + topDef.length + 10 + midBase.length + botDef.length + 4) + 12,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  buildMilionOgTemplate()
    .then((summary) => {
      console.log('✅ Wygenerowano szablon OG /milion:', summary);
    })
    .catch((err) => {
      console.error('❌ Błąd generowania szablonu OG /milion:', err);
      process.exit(1);
    });
}
