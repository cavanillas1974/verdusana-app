// Run: node scripts/generate-style-previews.mjs
// Generates 10 packaging style preview images via Gemini and saves to public/style-previews/

import { GoogleGenerativeAI } from '@google/generative-ai';
import { writeFileSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = join(__dirname, '../public/style-previews');
mkdirSync(OUT_DIR, { recursive: true });

const API_KEY = process.env.GEMINI_API_KEY || 'AIzaSyBD0wRnMJssEA2u4MZjrZz65gb1tn9rJEE';
const genAI = new GoogleGenerativeAI(API_KEY);
const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-exp-image-generation' });

const STYLES = [
  {
    id: 'premium-oscuro',
    prompt: `Ultra-realistic Mexican snack chip bag, PREMIUM DARK style. Very small bag format. Background: pure white studio. The bag is dark navy/black matte with gold foil typography. Brand name "PREMIUM" in gold metallic letters. Gold geometric lines and patterns. Luxury high-end packaging. Front view, centered, 2:3 aspect ratio. Photorealistic product shot, clean studio lighting.`,
  },
  {
    id: 'natural-organico',
    prompt: `Ultra-realistic Mexican snack chip bag, NATURAL ORGANIC style. Very small bag format. Background: pure white studio. The bag has kraft brown paper texture with watercolor botanical leaf illustrations in sage green and terracotta. Brand name "NATURAL" in a hand-lettered serif font. Earthy, organic, eco-friendly design. Front view, centered, 2:3 aspect ratio. Photorealistic product shot.`,
  },
  {
    id: 'vibrante-fun',
    prompt: `Ultra-realistic Mexican snack chip bag, VIBRANT FUN style. Very small bag format. Background: pure white studio. The bag has bold bright gradient from orange to yellow. Large playful typography, geometric confetti patterns, energetic and fun. Brand name "FUEGO" in thick bold letters. Young, energetic packaging. Front view, centered, 2:3 aspect ratio. Photorealistic product shot.`,
  },
  {
    id: 'saludable-clean',
    prompt: `Ultra-realistic Mexican snack chip bag, HEALTHY CLEAN style. Very small bag format. Background: pure white studio. The bag is clean white with minimal green accents. Modern sans-serif typography. Nutrition facts prominently displayed. "100% Natural" badge. Minimalist, lots of white space, clinical clean design. Front view, centered, 2:3 aspect ratio. Photorealistic product shot.`,
  },
  {
    id: 'artesanal-mexicano',
    prompt: `Ultra-realistic Mexican snack chip bag, ARTISAN MEXICAN style. Very small bag format. Background: pure white studio. The bag features vibrant Mexican folk art patterns — Oaxacan flowers, papel picado motifs, warm terracotta and turquoise colors. Brand name "ARTESANAL" in decorative script. Authentic Mexican pride, handcrafted feel. Front view, centered, 2:3 aspect ratio. Photorealistic product shot.`,
  },
  {
    id: 'corporativo',
    prompt: `Ultra-realistic Mexican snack chip bag, CORPORATE PROFESSIONAL style. Very small bag format. Background: pure white studio. The bag has a structured clean design with solid color blocks in deep blue and white. Professional serif typography, trust-inspiring layout. Brand name "ÉLITE" in clean bold font. Suitable for retail chains. Front view, centered, 2:3 aspect ratio. Photorealistic product shot.`,
  },
  {
    id: 'geometrico-moderno',
    prompt: `Ultra-realistic Mexican snack chip bag, MODERN GEOMETRIC style. Very small bag format. Background: pure white studio. The bag features bold geometric shapes — triangles, hexagons, diagonal cuts — in teal and coral colors. Brand name "GEO" in ultra-bold modern font. Trendy, contemporary, Instagram-worthy design. Front view, centered, 2:3 aspect ratio. Photorealistic product shot.`,
  },
  {
    id: 'tropical-fresco',
    prompt: `Ultra-realistic Mexican snack chip bag, TROPICAL FRESH style. Very small bag format. Background: pure white studio. The bag is vibrant green with tropical palm leaves, exotic flowers, lime and mango color palette. Brand name "TROPICAL" in fresh script. Energetic, summer vibes, refreshing feeling. Front view, centered, 2:3 aspect ratio. Photorealistic product shot.`,
  },
  {
    id: 'vintage-retro',
    prompt: `Ultra-realistic Mexican snack chip bag, VINTAGE RETRO style. Very small bag format. Background: pure white studio. The bag has a vintage 1950s diner aesthetic — cream background, red and navy badge design, retro serif typography, old-school label look. Brand name "CLÁSICO" in vintage lettering. Nostalgic, authentic, charming. Front view, centered, 2:3 aspect ratio. Photorealistic product shot.`,
  },
  {
    id: 'gourmet-boutique',
    prompt: `Ultra-realistic Mexican snack chip bag, GOURMET BOUTIQUE style. Very small bag format. Background: pure white studio. The bag has a sophisticated pastel palette — dusty rose and champagne with gold foil details. Brand name "MAISON" in elegant thin-weight serif. Artisanal, curated, premium boutique feel. Perfect for specialty stores. Front view, centered, 2:3 aspect ratio. Photorealistic product shot.`,
  },
];

async function generate(style) {
  console.log(`Generating: ${style.id}...`);
  try {
    const response = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: style.prompt }] }],
      generationConfig: { responseModalities: ['image', 'text'] },
    });

    const parts = response.response.candidates?.[0]?.content?.parts;
    if (!parts) throw new Error('No parts in response');

    for (const part of parts) {
      if (part.inlineData?.mimeType?.startsWith('image/')) {
        const buffer = Buffer.from(part.inlineData.data, 'base64');
        const outPath = join(OUT_DIR, `${style.id}.png`);
        writeFileSync(outPath, buffer);
        console.log(`  ✓ Saved: ${outPath}`);
        return true;
      }
    }
    console.log(`  ✗ No image in response for ${style.id}`);
    return false;
  } catch (err) {
    console.error(`  ✗ Error generating ${style.id}:`, err.message);
    return false;
  }
}

async function main() {
  console.log(`Generating ${STYLES.length} style preview images...\n`);
  let success = 0;
  for (const style of STYLES) {
    const ok = await generate(style);
    if (ok) success++;
    // Small delay to avoid rate limiting
    await new Promise(r => setTimeout(r, 3000));
  }
  console.log(`\nDone: ${success}/${STYLES.length} images generated`);
}

main().catch(console.error);
