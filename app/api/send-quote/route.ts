import { NextRequest, NextResponse } from 'next/server';
import { sendQuoteEmails } from '../../../lib/email';
import { QuoteRequest } from '../../../lib/types';

export async function POST(req: NextRequest) {
  try {
    const body: QuoteRequest = await req.json();
    const { contactName, contactEmail, productName, formatName, brandName, weight } = body;

    if (!contactName || !contactEmail || !productName || !formatName || !brandName) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    await sendQuoteEmails(body);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('send-quote error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to send quote' },
      { status: 500 }
    );
  }
}
