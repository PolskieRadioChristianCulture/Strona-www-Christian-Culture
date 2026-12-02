// Script to generate KC Day 60 image using Gemini Imagen API
import { readFileSync, writeFileSync } from 'fs';
import { createRequire } from 'module';

// Load .env
const envContent = readFileSync('.env', 'utf8');
const envLines = envContent.split('\n');
const env = {};
for (const line of envLines) {
  const m = line.match(/^([A-Z_]+)=(.+)/);
  if (m) env[m[1]] = m[2].trim();
}

const GEMINI_API_KEY = env.GEMINI_API_KEY;
if (!GEMINI_API_KEY) {
  console.error('❌ GEMINI_API_KEY not found in .env');
  process.exit(1);
}

console.log('🎨 Generuję obraz KC Dzień 60 przez Gemini Imagen API...');

const prompt = `A reverent, cinematic biblical illustration of the ancient Hebrew Tabernacle interior Holy Place. Central focus: a rectangular golden incense altar (shittim wood overlaid with gold) with four golden horns at its corners and a golden crown molding, standing before a magnificent blue-purple-crimson embroidered veil. Blue fragrant incense smoke curls upward gracefully. To one side: a bronze laver basin filled with clear water on a bronze stand. In background: golden seven-branched lampstand (menorah) glowing warmly. Scattered on a stone surface: several silver half-shekel coins (the ransom payment). The atmosphere is sacred, warm, reverent. Light: warm golden cinematic light filtering through the veil, Champagne Gold color palette (#C4A35A). Style: oil painting realism, detailed, biblical epic, no text, no people, no modern elements. Aspect ratio 16:9, 1600x900.`;

// Use generateContent with gemini-3.1-flash-image (native image generation)
const response = await fetch(
  `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-image:generateContent?key=${GEMINI_API_KEY}`,
  {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        responseModalities: ['IMAGE', 'TEXT']
      }
    })
  }
);

if (!response.ok) {
  const err = await response.text();
  console.error('❌ API error:', response.status, err.substring(0, 400));
  process.exit(1);
}

const data = await response.json();
// Try to extract image from response
let imageB64 = null;
if (data.candidates && data.candidates[0] && data.candidates[0].content) {
  for (const part of data.candidates[0].content.parts) {
    if (part.inlineData && part.inlineData.data) {
      imageB64 = part.inlineData.data;
      break;
    }
  }
}
if (!imageB64) {
  console.error('❌ No image in response:', JSON.stringify(data).substring(0, 400));
  process.exit(1);
}

const imageBytes = Buffer.from(imageB64, 'base64');
const outputPath = 'images/academy/daily/kc_day_60_oltarz_kadzidla_okup_umywalnia.jpg';
writeFileSync(outputPath, imageBytes);
console.log('✅ Obraz zapisany:', outputPath, '(' + imageBytes.length + ' bytes)');
