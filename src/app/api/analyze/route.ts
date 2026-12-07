import { NextRequest, NextResponse } from 'next/server';
import { analyzeTranscriptWithAI } from '@/lib/ai-engine';
import { Meeting, MeetingPlatform } from '@/types/clarix';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const title = String(body.title || '').trim();
    const clientName = String(body.clientName || 'Client Team').trim();
    const platform = (body.platform || 'Google Meet') as MeetingPlatform;
    const rawTranscript = String(body.rawTranscript || '').trim();

    if (!title || !rawTranscript) {
      return NextResponse.json(
        { error: 'Meeting title and transcript content are required.' },
        { status: 400 }
      );
    }

    const analysis = await analyzeTranscriptWithAI({
      title,
      clientName,
      platform,
      rawTranscript,
    });

    const uniqueSpeakers = Array.from(
      new Set(analysis.transcript.map((l) => l.speaker))
    );

    const lastSeconds =
      analysis.transcript[analysis.transcript.length - 1]?.seconds ?? 1800;
    const durationMinutes = Math.max(15, Math.round(lastSeconds / 60) + 4);

    const id = `${title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
      .slice(0, 36)}-${Date.now().toString(36)}`;

    const meeting: Meeting = {
      id,
      title,
      clientName,
      platform,
      date: new Date().toISOString().slice(0, 10),
      duration: `${durationMinutes} mins`,
      durationMinutes,
      participants: uniqueSpeakers.map((name, idx) => ({
        name,
        role: idx === 0 ? 'Client Stakeholder' : 'Meeting Participant',
        side: idx % 2 === 0 ? 'client' : 'internal',
      })),
      status: analysis.status,
      brief: analysis.brief,
      catchUp: analysis.catchUp,
      transcript: analysis.transcript,
      sampleTeammateNotes: `${title} Notes\n- ${analysis.brief.confirmedRequirements
        .slice(0, 2)
        .map((r) => r.title)
        .join('\n- ')}\n- Target timeline needs confirmation.`,
      sourceEngine: analysis.sourceEngine,
    };

    return NextResponse.json({ meeting, sourceEngine: analysis.sourceEngine });
  } catch (error) {
    console.error('Analyze API error:', error);
    return NextResponse.json(
      { error: 'Failed to analyze meeting transcript.' },
      { status: 500 }
    );
  }
}
