import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const geminiConfigured = Boolean(apiKey && apiKey !== 'your_api_key_here');

  return NextResponse.json(
    {
      status: 'ok',
      service: 'clarix',
      engine: geminiConfigured ? 'gemini-2.5-flash' : 'deterministic-fallback',
      timestamp: new Date().toISOString(),
    },
    { status: 200 }
  );
}
