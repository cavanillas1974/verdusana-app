import { GoogleGenerativeAI } from '@google/generative-ai';
import { GoogleGenAI } from '@google/genai';

export interface DesignPromptParams {
  productName: string;
  productNames: string[];
  brandName: string;
  tagline?: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  styleKeywords: string[];
  formatType: string;
  weight: string;
  logoDataUrl?: string | null;
  aiInstructions?: string | null;
  stylePreviewUrl?: string | null;
}

// ─── Cinematic scenes ───────────────────────────────────────────────────────
const SCENES = [
  'Outdoor picnic at golden hour with warm backlight and soft sun flare. Bag floating above a red-and-white checkered tablecloth, tilted 20° clockwise, shot at low angle. Background: sunlit park, creamy bokeh.',
  'Rustic Mexican kitchen counter, terracotta tiles, dramatic natural side-lighting from a window. Bag standing upright, slight tilt. Background: blurred clay pots and dried chiles.',
  'Modern minimalist marble countertop, cool studio lighting, soft shadows. Bag centered, straight on. Background: clean white with subtle grey gradients.',
  'Vibrant Mexican mercado stall, colorful papel picado in background, warm yellow overhead light. Bag tilted 15° counterclockwise, shot slightly above. Background: blurred fruit stands.',
  'Rooftop terrace at dusk, Mexico City skyline, warm city lights bokeh. Bag floating, slight rotation. Ambient light: warm orange-pink gradient sky.',
  'Lush tropical garden, green foliage background, dappled sunlight through leaves. Bag on a mossy stone surface, natural diffused light. Background: deep green bokeh.',
  'Contemporary restaurant table, elegant plating, candlelight ambiance. Bag as centerpiece. Background: warm amber bokeh of candles and glassware.',
];

const PROP_MAP: Record<string, string> = {
  camote:    'sweet potato halves cut to show orange flesh, dry cinnamon sticks',
  betabel:   'fresh beetroots with green tops, scattered crimson petals',
  taro:      'whole taro roots with earthy texture, tropical leaves',
  jicama:    'sliced jicama rounds showing white flesh, fresh lime wedges',
  zanahoria: 'baby carrots with green tops, scattered orange zest',
  platano:   'green plantain and ripe yellow plantain, tropical banana leaves',
  papa:      'russet potatoes, coarse sea salt crystals, fresh rosemary sprigs',
};

const COLOR_STYLE_MAP: Record<string, string> = {
  premium:    'deep dark background with gold foil accents and embossed patterns',
  natural:    'kraft paper texture with botanical watercolor illustrations, earthy tones',
  vibrant:    'bold saturated gradient with geometric pop-art patterns and neon accents',
  healthy:    'clean white base with fresh green accents, minimal typography, lots of white space',
  artisanal:  'hand-painted Mexican folk art patterns, bright fiesta colors, Oaxacan textile motifs',
  corporate:  'structured grid layout, professional serif typography, solid color blocks',
  geometrico: 'bold geometric shapes, triangles and hexagons, trendy contemporary design',
  tropical:   'vibrant tropical leaves, exotic flowers, lime and mango color palette',
  vintage:    'vintage 1950s diner aesthetic, cream background, red and navy badge design',
  gourmet:    'sophisticated pastel palette, dusty rose and champagne with gold foil details',
};

// ─── Prompt builder ──────────────────────────────────────────────────────────
export function buildDesignPrompt(params: DesignPromptParams): string {
  const { productName, productNames, brandName, tagline, primaryColor, secondaryColor, accentColor, styleKeywords, weight, logoDataUrl, aiInstructions } = params;

  const scene = SCENES[Math.floor(Math.random() * SCENES.length)];
  const styleId = styleKeywords[0]?.toLowerCase() || 'vibrant';
  const colorStyle = COLOR_STYLE_MAP[styleId] || COLOR_STYLE_MAP['vibrant'];

  const props = productNames
    .map(n => PROP_MAP[n.toLowerCase()] || '')
    .filter(Boolean)
    .join('; ');

  const isMix = productNames.length > 1;
  const productDisplay = isMix
    ? `MIX de ${productNames.join(' + ')}`
    : productName;

  const hasLogo = !!logoDataUrl;

  const instructionsBlock = aiInstructions?.trim()
    ? `\nAdditional design instructions from the client (apply these creatively): ${aiInstructions.trim()}\n`
    : '';

  return `MAXIMUM QUALITY — Ultra-realistic commercial product photography, 8K resolution, print-ready. 4:3 aspect ratio. ${scene} ${props ? `Foreground props: ${props}.` : ''}${instructionsBlock}

The bag is a Mexican snack chip bag — matte plastic with realistic crinkles, micro-contrast texture, perfectly sharp print.

Packaging design concept: ${colorStyle}. Primary color: ${primaryColor}, secondary: ${secondaryColor}, accent: ${accentColor}. The design fills the entire bag surface edge-to-edge.

${hasLogo
  ? `CRITICAL — Logo integration: The brand logo provided in the reference image MUST appear at the top-center of the bag, reproduced faithfully with exact same shape, proportions and colors. Minimum 35% of bag width. This is the most important element.`
  : `Brand name: "${brandName}" in large, premium typography — dominant, unmissable, top-center of bag. The text must be PERFECTLY LEGIBLE and correctly spelled.`
}

Text printed clearly and legibly on the bag (all text must be sharp and correctly spelled):
- ${hasLogo ? `Logo at top, then` : `"${brandName}" very large and bold at top, then`} "chips de" small text, "${productDisplay}" large bold uppercase, ${tagline ? `"${tagline}" in elegant script below` : 'flavor descriptor in script font below'}
- Top-right corner: two black octagonal warning seals reading "EXCESO CALORÍAS" and "EXCESO SODIO"
- Bottom-right badge: black badge with flame icon "SABOR NATURAL"
- Bottom-right small: "Contenido Neto: ${weight}"
- Bottom-left: circular badges "VEGANO" and "GLUTEN FREE"
${isMix ? `- Prominent "MIX ESPECIAL" badge` : ''}

Camera: 85mm lens, f/2.0, ISO 100, 1/500s. Ultra-sharp focus on bag. Cinematic bokeh background. Warm rim lighting, realistic reflections, HDR natural look. Photoreal, 8K resolution, maximum detail, print-ready quality, no stylization, no illustration style.`;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────
function dataUrlToBase64Parts(dataUrl: string): { mimeType: string; data: string } {
  const [meta, data] = dataUrl.split(',');
  const mimeType = meta.split(':')[1].split(';')[0];
  return { mimeType, data };
}

async function fetchImageAsBase64(url: string, baseUrl: string): Promise<{ mimeType: string; data: string } | null> {
  try {
    const fullUrl = url.startsWith('/') ? `${baseUrl}${url}` : url;
    const res = await fetch(fullUrl);
    if (!res.ok) return null;
    const arrayBuffer = await res.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const mimeType = res.headers.get('content-type') || 'image/png';
    return { mimeType: mimeType.split(';')[0], data: buffer.toString('base64') };
  } catch {
    return null;
  }
}

// ─── Imagen 4 Ultra (best quality + perfect text rendering) ──────────────────
async function generateWithImagen4(prompt: string, apiKey: string): Promise<string> {
  const ai = new GoogleGenAI({ apiKey });

  // Try Ultra first, fall back to standard Imagen 4
  const modelsToTry = ['imagen-4.0-ultra-generate-001', 'imagen-4.0-generate-001'];

  for (const model of modelsToTry) {
    try {
      const response = await ai.models.generateImages({
        model,
        prompt,
        config: {
          numberOfImages: 1,
          aspectRatio: '3:4',
          outputMimeType: 'image/png',
        },
      });

      const imageBytes = response.generatedImages?.[0]?.image?.imageBytes;
      if (!imageBytes) throw new Error(`No image bytes from ${model}`);
      console.log(`✅ Generated with ${model}`);
      return `data:image/png;base64,${imageBytes}`;
    } catch (err: any) {
      console.warn(`${model} failed: ${err.message}`);
      if (model === modelsToTry[modelsToTry.length - 1]) throw err;
    }
  }

  throw new Error('All Imagen 4 models failed');
}

// ─── Gemini 2.5 Flash Image (multimodal: logo + style reference) ─────────────
async function generateWithGemini25Flash(
  params: DesignPromptParams,
  appBaseUrl?: string,
): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY!;
  const ai = new GoogleGenAI({ apiKey });

  const prompt = buildDesignPrompt(params);
  const parts: any[] = [{ text: prompt }];

  if (params.stylePreviewUrl && appBaseUrl) {
    const styleImg = await fetchImageAsBase64(params.stylePreviewUrl, appBaseUrl);
    if (styleImg) {
      parts.push({ inlineData: { mimeType: styleImg.mimeType, data: styleImg.data } });
      parts.push({ text: `Above is the VISUAL STYLE REFERENCE. Replicate the overall aesthetic, color palette, typography style, and visual composition of this reference image, adapting it for the "${params.brandName}" brand and "${params.productName}" product.` });
    }
  }

  if (params.logoDataUrl) {
    const { mimeType, data } = dataUrlToBase64Parts(params.logoDataUrl);
    parts.push({ inlineData: { mimeType, data } });
    parts.push({ text: `Above is the official brand logo for "${params.brandName}". Place it prominently at the top-center of the packaging. Reproduce it with exact fidelity — same shape, colors, and proportions.` });
  }

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: [{ role: 'user', parts }],
    config: { responseModalities: ['IMAGE', 'TEXT'] } as any,
  });

  const responseParts = response.candidates?.[0]?.content?.parts;
  if (!responseParts) throw new Error('No response parts from Gemini 2.5 Flash');

  for (const part of responseParts) {
    if ((part as any).inlineData?.mimeType?.startsWith('image/')) {
      return `data:${(part as any).inlineData.mimeType};base64,${(part as any).inlineData.data}`;
    }
  }
  throw new Error('No image generated by Gemini 2.5 Flash');
}

// ─── Legacy Gemini 2.0 Flash fallback ────────────────────────────────────────
async function generateWithGeminiFlash(
  params: DesignPromptParams,
  appBaseUrl?: string,
): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY!;
  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-exp-image-generation' });

  const prompt = buildDesignPrompt(params);
  const parts: any[] = [{ text: prompt }];

  if (params.stylePreviewUrl && appBaseUrl) {
    const styleImg = await fetchImageAsBase64(params.stylePreviewUrl, appBaseUrl);
    if (styleImg) {
      parts.push({ inlineData: { mimeType: styleImg.mimeType, data: styleImg.data } });
      parts.push({ text: `Above is the VISUAL STYLE REFERENCE. Replicate the overall aesthetic, color palette, typography style, and visual composition of this reference image, adapting it for the "${params.brandName}" brand and "${params.productName}" product.` });
    }
  }

  if (params.logoDataUrl) {
    const { mimeType, data } = dataUrlToBase64Parts(params.logoDataUrl);
    parts.push({ inlineData: { mimeType, data } });
    parts.push({ text: `Above is the official brand logo for "${params.brandName}". Place it prominently at the top-center of the packaging. Reproduce it with exact fidelity — same shape, colors, and proportions.` });
  }

  const response = await model.generateContent({
    contents: [{ role: 'user', parts }],
    generationConfig: { responseModalities: ['image', 'text'] } as any,
  });

  const responseParts = response.response.candidates?.[0]?.content?.parts;
  if (!responseParts) throw new Error('No response parts from Gemini 2.0 Flash');

  for (const part of responseParts) {
    if ((part as any).inlineData?.mimeType?.startsWith('image/')) {
      return `data:${(part as any).inlineData.mimeType};base64,${(part as any).inlineData.data}`;
    }
  }
  throw new Error('No image generated by Gemini 2.0 Flash');
}

// ─── Main: Imagen 4 Ultra for text-only, Gemini 2.5 Flash for multimodal ─────
export async function generatePackagingDesign(
  params: DesignPromptParams,
  appBaseUrl?: string,
): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error('GEMINI_API_KEY not configured');

  const hasLogo = !!params.logoDataUrl;
  const hasStyleRef = !!(params.stylePreviewUrl && appBaseUrl);

  // Multimodal (logo or style reference) → Gemini 2.5 Flash Image
  if (hasLogo || hasStyleRef) {
    try {
      return await generateWithGemini25Flash(params, appBaseUrl);
    } catch (err: any) {
      console.warn('Gemini 2.5 Flash failed, falling back to 2.0:', err.message);
      return generateWithGeminiFlash(params, appBaseUrl);
    }
  }

  // Text-only → Imagen 4 Ultra (best text rendering)
  try {
    const prompt = buildDesignPrompt(params);
    return await generateWithImagen4(prompt, apiKey);
  } catch (err: any) {
    console.warn('Imagen 4 failed, falling back to Gemini 2.5 Flash:', err.message);
    try {
      return await generateWithGemini25Flash(params, appBaseUrl);
    } catch {
      return generateWithGeminiFlash(params, appBaseUrl);
    }
  }
}

// ─── HD: same logic, best model always ───────────────────────────────────────
export async function generateHDPackagingDesign(
  params: DesignPromptParams,
  appBaseUrl?: string,
  approvedImageDataUrl?: string,
): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error('GEMINI_API_KEY not configured');

  const hasLogo = !!params.logoDataUrl;
  const hasStyleRef = !!(params.stylePreviewUrl && appBaseUrl);

  if (hasLogo || hasStyleRef || approvedImageDataUrl) {
    // Gemini 2.5 Flash Image for multimodal (logo, style ref, or img2img)
    const ai = new GoogleGenAI({ apiKey });
    const basePrompt = buildDesignPrompt(params);
    const parts: any[] = [];

    if (approvedImageDataUrl) {
      const { mimeType, data } = dataUrlToBase64Parts(approvedImageDataUrl);
      parts.push({ inlineData: { mimeType, data } });
      parts.push({ text: `This is the APPROVED packaging design. Generate an ultra-high-quality, print-ready HD version of EXACTLY this design. Preserve every element: same brand name, typography, color palette, layout, product illustration. Only enhance: sharpness, lighting quality, material texture, photorealism.\n\n${basePrompt}` });
    } else {
      parts.push({ text: `MAXIMUM QUALITY HD VERSION — print-ready.\n\n${basePrompt}` });
      if (hasStyleRef) {
        const styleImg = await fetchImageAsBase64(params.stylePreviewUrl!, appBaseUrl!);
        if (styleImg) {
          parts.push({ inlineData: { mimeType: styleImg.mimeType, data: styleImg.data } });
          parts.push({ text: `Replicate this aesthetic at maximum HD quality.` });
        }
      }
    }

    if (params.logoDataUrl) {
      const { mimeType, data } = dataUrlToBase64Parts(params.logoDataUrl);
      parts.push({ inlineData: { mimeType, data } });
      parts.push({ text: `Brand logo for "${params.brandName}" — place prominently at top-center.` });
    }

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: [{ role: 'user', parts }],
        config: { responseModalities: ['IMAGE', 'TEXT'] } as any,
      });

      const responseParts = response.candidates?.[0]?.content?.parts;
      if (!responseParts) throw new Error('No HD response from Gemini 2.5 Flash');

      for (const part of responseParts) {
        if ((part as any).inlineData?.mimeType?.startsWith('image/')) {
          return `data:${(part as any).inlineData.mimeType};base64,${(part as any).inlineData.data}`;
        }
      }
      throw new Error('No HD image from Gemini 2.5 Flash');
    } catch (err: any) {
      // Fallback to Gemini 2.0 Flash
      console.warn('Gemini 2.5 Flash HD failed, falling back:', err.message);
      return generateWithGeminiFlash(params, appBaseUrl);
    }
  }

  // No logo/style — use Imagen 4 Ultra for HD
  try {
    const prompt = buildDesignPrompt(params);
    return await generateWithImagen4(prompt, apiKey);
  } catch (err: any) {
    console.warn('Imagen 4 HD failed, falling back:', err.message);
    return generateWithGemini25Flash(params, appBaseUrl);
  }
}
