import { NextRequest, NextResponse } from 'next/server';
import { generateHDPackagingDesign, buildDesignPrompt } from '../../../lib/gemini';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      productName,
      productNames,
      brandName,
      tagline,
      primaryColor,
      secondaryColor,
      accentColor,
      styleKeywords,
      formatType,
      weight,
      logoDataUrl,
      aiInstructions,
      stylePreviewUrl,
      approvedImageDataUrl,
    } = body;

    if (!productName || !brandName || !primaryColor) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const appBaseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

    const params = {
      productName,
      productNames: productNames || [productName],
      brandName,
      tagline: tagline || '',
      primaryColor,
      secondaryColor,
      accentColor,
      styleKeywords: styleKeywords || [],
      formatType: formatType || 'medium',
      weight: weight || '200g',
      logoDataUrl: logoDataUrl || null,
      aiInstructions: aiInstructions || null,
      stylePreviewUrl: stylePreviewUrl || null,
    };

    const imageDataUrl = await generateHDPackagingDesign(params, appBaseUrl, approvedImageDataUrl || undefined);
    const prompt = buildDesignPrompt(params);

    return NextResponse.json({ imageDataUrl, prompt });
  } catch (error: any) {
    console.error('generate-hd error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to generate HD design' },
      { status: 500 }
    );
  }
}
