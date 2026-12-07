import { NextRequest, NextResponse } from 'next/server';
import { answerChatWithAI } from '@/lib/ai-engine';
import { TranscriptLine } from '@/types/clarix';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const meetingTitle = String(body.meetingTitle || 'Meeting').trim();
    const transcript = (body.transcript || []) as TranscriptLine[];
    const question = String(body.question || '').trim();

    if (!question || transcript.length === 0) {
      return NextResponse.json(
        { error: 'Question and transcript context are required.' },
        { status: 400 }
      );
    }

    const result = await answerChatWithAI({
      meetingTitle,
      transcript,
      question,
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error('Chat API error:', error);
    return NextResponse.json(
      { error: 'Failed to generate transcript-grounded answer.' },
      { status: 500 }
    );
  }
}
