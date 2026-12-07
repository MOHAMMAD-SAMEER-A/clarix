import { NextRequest, NextResponse } from 'next/server';
import { auditNotesWithAI } from '@/lib/ai-engine';
import { TranscriptLine } from '@/types/clarix';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const title = String(body.title || 'Meeting').trim();
    const transcript = (body.transcript || []) as TranscriptLine[];
    const teammateNotes = String(body.teammateNotes || '').trim();

    if (!teammateNotes || transcript.length === 0) {
      return NextResponse.json(
        { error: 'Both teammate notes and transcript are required for an audit.' },
        { status: 400 }
      );
    }

    const result = await auditNotesWithAI({
      title,
      transcript,
      teammateNotes,
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error('Audit API error:', error);
    return NextResponse.json(
      { error: 'Failed to run alignment audit.' },
      { status: 500 }
    );
  }
}
