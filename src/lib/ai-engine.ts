import { GoogleGenerativeAI } from '@google/generative-ai';
import {
  AmbiguityItem,
  AuditResult,
  CatchUpBrief,
  ChatMessage,
  Citation,
  ClientBrief,
  DeadlineItem,
  Meeting,
  MeetingPlatform,
  MisheardConflict,
  MissedRequirement,
  RequirementItem,
  TranscriptLine,
  TranscriptTag,
  VerifiedPoint,
} from '@/types/clarix';

const GEMINI_MODEL = 'gemini-2.5-flash';

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'your_api_key_here') return null;
  return new GoogleGenerativeAI(apiKey);
}

function extractJsonPayload<T>(rawText: string): T | null {
  try {
    const cleaned = rawText
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/```$/i, '')
      .trim();
    return JSON.parse(cleaned) as T;
  } catch {
    const match = rawText.match(/\{[\s\S]*\}/);
    if (!match) return null;
    try {
      return JSON.parse(match[0]) as T;
    } catch {
      return null;
    }
  }
}

export function formatSeconds(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = Math.floor(totalSeconds % 60);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function parseTimestampToSeconds(ts: string): number {
  const parts = ts.split(':').map((n) => parseInt(n, 10));
  if (parts.some((n) => Number.isNaN(n))) return 0;
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return 0;
}

const AMBIGUITY_RULES: Array<{
  pattern: RegExp;
  risk: string;
  question: (quote: string) => string;
  severity: 'high' | 'medium';
}> = [
  {
    pattern: /\b(as soon as possible|asap|soon|quickly|right away)\b/i,
    risk: 'Temporal vagueness creates misaligned delivery expectations without an explicit calendar SLA.',
    question: () =>
      'Could you confirm the exact target date or sprint window expected for this deliverable so we can lock milestone capacity?',
    severity: 'high',
  },
  {
    pattern: /\b(affordable|cost[- ]?effective|cheap|lean|budget[- ]?friendly)\b/i,
    risk: 'Subjective cost language leaves scope boundaries undefined against fixed-bid or retainer ceilings.',
    question: () =>
      'What exact dollar ceiling or effort allocation should guide trade-offs if we need to trim features for Phase 1?',
    severity: 'high',
  },
  {
    pattern: /\b(similar to|like|feel like|inspired by|competitor)\b/i,
    risk: 'Competitor analogies mask which specific workflows, interactions, or edge cases are actually required.',
    question: () =>
      'Which 2–3 concrete capabilities from that reference product are must-haves in V1 versus nice-to-have polish?',
    severity: 'medium',
  },
  {
    pattern: /\b(super fast|fast|effortless|seamless|modern|clean|intuitive|user[- ]?friendly)\b/i,
    risk: 'Qualitative UX/performance phrasing lacks measurable latency, completion-time, or WCAG acceptance criteria.',
    question: () =>
      'How will we measure success objectively here (e.g. target p95 latency, onboarding completion seconds, or conversion rate)?',
    severity: 'medium',
  },
  {
    pattern: /\b(if time permits|flexible|nice to have|maybe|roughly|around)\b/i,
    risk: 'Tentative scope commitments frequently turn into unbilled change requests during UAT sign-off.',
    question: () =>
      'Should we formally classify this item as Phase 2 backlog or define an explicit contingency threshold for Phase 1?',
    severity: 'medium',
  },
];

function classifyTranscriptLine(text: string): TranscriptTag | undefined {
  if (AMBIGUITY_RULES.some((r) => r.pattern.test(text))) return 'ambiguity';
  if (
    /\b(deadline|cutoff|freeze|launch|before|by\s+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)|q[1-4])\b/i.test(
      text
    )
  ) {
    return 'deadline';
  }
  if (/(\$\d+|\bbudget\b|\bcap\b|\bretainer\b|\bceiling\b)/i.test(text)) {
    return 'budget';
  }
  if (
    /\b(must|need|require|p0|hipaa|soc\s*2|iso|encrypt|integration|api|sync|support)\b/i.test(
      text
    )
  ) {
    return 'requirement';
  }
  if (/\b(agreed|decided|locked|selected|standardize|approved|defer)\b/i.test(text)) {
    return 'decision';
  }
  return undefined;
}

/**
 * Parses .vtt, [MM:SS] Speaker: Text, Speaker (MM:SS): Text, or plain line transcripts.
 */
export function parseRawTranscript(raw: string): TranscriptLine[] {
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(
      (l) =>
        l.length > 0 &&
        l !== 'WEBVTT' &&
        !/^\d+$/.test(l)
    );

  const result: TranscriptLine[] = [];
  let pendingVttTimestamp: number | null = null;

  for (const line of lines) {
    // WebVTT cue timing: 00:03:15.000 --> 00:03:20.000
    const vttTimeMatch = line.match(
      /^(\d{1,2}:\d{2}(?::\d{2})?)(?:\.\d+)?\s*-->\s*\d{1,2}:\d{2}/
    );
    if (vttTimeMatch) {
      pendingVttTimestamp = parseTimestampToSeconds(vttTimeMatch[1]);
      continue;
    }

    // Format: [03:15] Speaker (Role): Text  OR [03:15] Speaker: Text
    const bracketMatch = line.match(
      /^\[?(\d{1,2}:\d{2}(?::\d{2})?)\]?\s+([^:()]+?)(?:\s*\(([^)]+)\))?\s*:\s*(.+)$/
    );
    if (bracketMatch) {
      const seconds = parseTimestampToSeconds(bracketMatch[1]);
      const text = bracketMatch[4].trim();
      result.push({
        id: `t-${result.length + 1}`,
        timestamp: formatSeconds(seconds),
        seconds,
        speaker: bracketMatch[2].trim(),
        role: bracketMatch[3]?.trim(),
        text,
        tag: classifyTranscriptLine(text),
      });
      pendingVttTimestamp = null;
      continue;
    }

    // Format: <v Speaker>Text  OR  Speaker: Text
    const vTagMatch = line.match(/^<v\s+([^>]+)>(.+)$/);
    const speakerMatch = vTagMatch
      ? [line, vTagMatch[1], vTagMatch[2].replace(/<\/v>/g, '')]
      : line.match(/^([A-Z][A-Za-z0-9 .'-]{1,40})(?:\s*\(([^)]+)\))?\s*:\s*(.+)$/);

    if (speakerMatch) {
      const seconds =
        pendingVttTimestamp !== null
          ? pendingVttTimestamp
          : (result.length + 1) * 140;
      const speaker = speakerMatch[1].trim();
      const role = vTagMatch ? undefined : speakerMatch[2]?.trim();
      const text = (vTagMatch ? speakerMatch[2] : speakerMatch[3]).trim();
      result.push({
        id: `t-${result.length + 1}`,
        timestamp: formatSeconds(seconds),
        seconds,
        speaker,
        role,
        text,
        tag: classifyTranscriptLine(text),
      });
      pendingVttTimestamp = null;
      continue;
    }

    // Plain sentence line
    const seconds =
      pendingVttTimestamp !== null
        ? pendingVttTimestamp
        : (result.length + 1) * 135;
    result.push({
      id: `t-${result.length + 1}`,
      timestamp: formatSeconds(seconds),
      seconds,
      speaker: result.length % 2 === 0 ? 'Client Stakeholder' : 'Delivery Lead',
      text: line,
      tag: classifyTranscriptLine(line),
    });
    pendingVttTimestamp = null;
  }

  return result;
}

function buildDeterministicAnalysis(params: {
  title: string;
  clientName: string;
  platform: MeetingPlatform;
  transcript: TranscriptLine[];
}): {
  brief: ClientBrief;
  catchUp: CatchUpBrief;
  status: Meeting['status'];
} {
  const { title, clientName, transcript } = params;

  const requirements: RequirementItem[] = [];
  const hardConstraints: string[] = [];
  const budgetAndScopeSignals: string[] = [];
  const deadlines: DeadlineItem[] = [];
  const ambiguities: AmbiguityItem[] = [];

  for (const line of transcript) {
    // Ambiguities
    for (const rule of AMBIGUITY_RULES) {
      if (rule.pattern.test(line.text)) {
        ambiguities.push({
          id: `amb-${ambiguities.length + 1}`,
          quote: line.text,
          speaker: line.speaker,
          timestamp: line.timestamp,
          riskReason: rule.risk,
          clarificationQuestion: rule.question(line.text),
          severity: rule.severity,
          resolved: false,
        });
        break;
      }
    }

    // Deadlines
    const dateMatch = line.text.match(
      /\b((?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+\d{1,2}(?:,?\s*\d{4})?|Q[1-4](?:\s+\d{4})?)\b/i
    );
    if (
      dateMatch &&
      /\b(by|before|deadline|freeze|launch|finish|start|target|not)\b/i.test(
        line.text
      )
    ) {
      const isHard =
        /\b(must|hard|non-negotiable|freeze|cannot|not)\b/i.test(line.text);
      deadlines.push({
        id: `dl-${deadlines.length + 1}`,
        milestone:
          line.text.length > 78 ? `${line.text.slice(0, 75)}...` : line.text,
        date: dateMatch[1],
        owner: line.speaker,
        isHardConstraint: isHard,
        timestamp: line.timestamp,
      });
    }

    // Budget & Scope
    if (/(\$\d+|\bbudget\b|\bcap\b|\bretainer\b|\bphase\s*[12]\b)/i.test(line.text)) {
      budgetAndScopeSignals.push(`${line.text} (${line.timestamp})`);
    }

    // Hard constraints
    if (
      /\b(no\s+third[- ]?party|must\s+stay|encrypted|hipaa|soc\s*2|iso|baa|cannot\s+exceed|prohibited|never)\b/i.test(
        line.text
      )
    ) {
      hardConstraints.push(`${line.text} [${line.timestamp}]`);
    }

    // Confirmed requirements
    if (
      /\b(need|must|require|p0|sync|support|integrate|portal|flow|api|encrypt)\b/i.test(
        line.text
      ) &&
      requirements.length < 6
    ) {
      const isP0 = /\b(must|p0|non-negotiable|hipaa|before launch|required)\b/i.test(
        line.text
      );
      const shortTitle =
        line.text.split(/[.,;—-]/)[0].trim().slice(0, 56) || 'Core Requirement';
      requirements.push({
        id: `req-${requirements.length + 1}`,
        title: shortTitle,
        detail: line.text,
        priority: isP0 ? 'P0' : 'P1',
        owner: line.speaker,
        timestamp: line.timestamp,
      });
    }
  }

  if (requirements.length === 0 && transcript.length > 0) {
    requirements.push({
      id: 'req-1',
      title: 'Primary Project Deliverable Alignment',
      detail: transcript[0].text,
      priority: 'P0',
      owner: transcript[0].speaker,
      timestamp: transcript[0].timestamp,
    });
  }

  if (hardConstraints.length === 0) {
    hardConstraints.push(
      'All delivery milestones require written stakeholder sign-off prior to production deployment.'
    );
  }
  if (budgetAndScopeSignals.length === 0) {
    budgetAndScopeSignals.push(
      'No explicit budget cap changed during the call; verify against baseline SOW.'
    );
  }

  const speakers = Array.from(new Set(transcript.map((t) => t.speaker))).slice(
    0,
    4
  );

  const brief: ClientBrief = {
    executiveSummary: `${clientName} alignment summary for "${title}". Key stakeholders (${speakers.join(', ')}) outlined ${requirements.length} core requirements, ${deadlines.length} milestone date(s), and ${ambiguities.length} ambiguous statement(s) flagged for pre-sign-off clarification.`,
    confirmedRequirements: requirements,
    hardConstraints,
    budgetAndScopeSignals,
    deadlinesAndOwners: deadlines,
    ambiguities,
  };

  const catchUp: CatchUpBrief = {
    twoMinuteSummary: `In "${title}" with ${clientName}, the team aligned on ${requirements.length} core deliverables and surfaced ${ambiguities.length} open ambiguity flag(s) that require clarification before sprint commitment.`,
    decisionsMade: transcript
      .filter((t) => t.tag === 'decision' || t.tag === 'requirement')
      .slice(0, 4)
      .map((t, idx) => ({
        id: `dec-${idx + 1}`,
        text: t.text,
        timestamp: t.timestamp,
        speaker: t.speaker,
      })),
    assignedToYou: (deadlines.length > 0
      ? deadlines
      : requirements.slice(0, 2).map((r) => ({
          id: r.id,
          milestone: r.title,
          date: 'Next Sprint',
          owner: r.owner || 'Delivery Team',
          isHardConstraint: false,
          timestamp: r.timestamp,
        }))
    )
      .slice(0, 3)
      .map((d, idx) => ({
        id: `asg-${idx + 1}`,
        task: d.milestone,
        owner: d.owner,
        due: d.date,
        timestamp: d.timestamp,
      })),
    tensionRiskMoments: ambiguities.slice(0, 3).map((a, idx) => ({
      id: `ten-${idx + 1}`,
      title: `Scope / SLA Risk at ${a.timestamp}`,
      detail: `${a.speaker} stated: "${a.quote}" — ${a.riskReason}`,
      timestamp: a.timestamp,
      speaker: a.speaker,
    })),
    keyDecisionsTimeline: transcript
      .filter((t) => Boolean(t.tag))
      .slice(0, 5)
      .map((t, idx) => ({
        id: `tl-${idx + 1}`,
        timestamp: t.timestamp,
        label: t.tag ? t.tag.toUpperCase() : 'UPDATE',
        detail: t.text,
      })),
  };

  return {
    brief,
    catchUp,
    status: ambiguities.some((a) => a.severity === 'high')
      ? 'Needs Clarification'
      : 'Aligned',
  };
}

export async function analyzeTranscriptWithAI(params: {
  title: string;
  clientName: string;
  platform: MeetingPlatform;
  rawTranscript: string;
}): Promise<{
  transcript: TranscriptLine[];
  brief: ClientBrief;
  catchUp: CatchUpBrief;
  status: Meeting['status'];
  sourceEngine: 'gemini' | 'deterministic';
}> {
  const transcript = parseRawTranscript(params.rawTranscript);
  const client = getGeminiClient();

  if (client && transcript.length > 0) {
    try {
      const model = client.getGenerativeModel({ model: GEMINI_MODEL });
      const formattedLines = transcript
        .map((l) => `[${l.timestamp}] ${l.speaker}: ${l.text}`)
        .join('\n');

      const prompt = `You are Clarix, an elite B2B Client-to-Team Alignment AI.
Analyze this meeting transcript for "${params.title}" (Client: ${params.clientName}, Platform: ${params.platform}).
Return STRICT VALID JSON ONLY (no markdown fences) matching this exact shape:
{
  "executiveSummary": "2-3 sentence crisp summary",
  "confirmedRequirements": [
    { "id": "req-1", "title": "short title", "detail": "specific requirement", "priority": "P0"|"P1"|"P2", "owner": "speaker name", "timestamp": "MM:SS" }
  ],
  "hardConstraints": ["constraint string"],
  "budgetAndScopeSignals": ["budget or scope signal string"],
  "deadlinesAndOwners": [
    { "id": "dl-1", "milestone": "name", "date": "date string", "owner": "name", "isHardConstraint": true|false, "timestamp": "MM:SS" }
  ],
  "ambiguities": [
    { "id": "amb-1", "quote": "exact vague client quote", "speaker": "name", "timestamp": "MM:SS", "riskReason": "why vague/risky", "clarificationQuestion": "ready-to-send question", "severity": "high"|"medium" }
  ],
  "catchUp": {
    "twoMinuteSummary": "executive catchup",
    "decisionsMade": [{ "id": "d-1", "text": "decision", "timestamp": "MM:SS", "speaker": "name" }],
    "assignedToYou": [{ "id": "a-1", "task": "action", "owner": "name", "due": "due date", "timestamp": "MM:SS" }],
    "tensionRiskMoments": [{ "id": "tr-1", "title": "risk title", "detail": "detail", "timestamp": "MM:SS", "speaker": "name" }],
    "keyDecisionsTimeline": [{ "id": "tl-1", "timestamp": "MM:SS", "label": "short label", "detail": "detail" }]
  }
}

Transcript:
${formattedLines}`;

      const result = await model.generateContent(prompt);
      const parsed = extractJsonPayload<{
        executiveSummary: string;
        confirmedRequirements: RequirementItem[];
        hardConstraints: string[];
        budgetAndScopeSignals: string[];
        deadlinesAndOwners: DeadlineItem[];
        ambiguities: AmbiguityItem[];
        catchUp: CatchUpBrief;
      }>(result.response.text());

      if (parsed && parsed.executiveSummary && parsed.catchUp) {
        const brief: ClientBrief = {
          executiveSummary: parsed.executiveSummary,
          confirmedRequirements: parsed.confirmedRequirements || [],
          hardConstraints: parsed.hardConstraints || [],
          budgetAndScopeSignals: parsed.budgetAndScopeSignals || [],
          deadlinesAndOwners: parsed.deadlinesAndOwners || [],
          ambiguities: (parsed.ambiguities || []).map((a) => ({
            ...a,
            resolved: false,
          })),
        };
        return {
          transcript,
          brief,
          catchUp: parsed.catchUp,
          status: brief.ambiguities.some((a) => a.severity === 'high')
            ? 'Needs Clarification'
            : 'Aligned',
          sourceEngine: 'gemini',
        };
      }
    } catch (error) {
      console.warn('Gemini analyze fallback triggered:', error);
    }
  }

  const fallback = buildDeterministicAnalysis({
    title: params.title,
    clientName: params.clientName,
    platform: params.platform,
    transcript,
  });
  return {
    transcript,
    ...fallback,
    sourceEngine: 'deterministic',
  };
}

const STOP_WORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'but', 'for', 'with', 'to', 'of', 'in', 'on',
  'at', 'is', 'are', 'was', 'were', 'be', 'been', 'will', 'can', 'could', 'we',
  'our', 'us', 'they', 'their', 'this', 'that', 'it', 'as', 'by', 'from', 'so',
  'not', 'no', 'if', 'about', 'what', 'when', 'how', 'did', 'do', 'does', 'client',
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9$%.-]+/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOP_WORDS.has(w));
}

function extractDatesAndNumbers(text: string): string[] {
  const matches = text.match(
    /(?:\$\d[\d,]*k?|\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+\d{1,2}\b|\b\d+%\b|\b\d+\s*(?:days?|weeks?|months?|seconds?|minutes?)\b)/gi
  );
  return matches ? matches.map((m) => m.toLowerCase().trim()) : [];
}

function auditNotesDeterministic(
  transcript: TranscriptLine[],
  teammateNotes: string
): AuditResult {
  const noteLines = teammateNotes
    .split(/\r?\n/)
    .map((l) => l.replace(/^[-*•\d.)\s]+/, '').trim())
    .filter((l) => l.length > 4);

  const verifiedPoints: VerifiedPoint[] = [];
  const misheardConflicts: MisheardConflict[] = [];
  const matchedTranscriptIds = new Set<string>();

  for (const note of noteLines) {
    const noteTokens = tokenize(note);
    const noteNumbers = extractDatesAndNumbers(note);

    let bestLine: TranscriptLine | null = null;
    let bestScore = 0;

    for (const tLine of transcript) {
      const tTokens = new Set(tokenize(tLine.text));
      const overlap = noteTokens.filter((tok) => tTokens.has(tok)).length;
      const score =
        overlap / Math.max(2, Math.min(noteTokens.length, tTokens.size));
      if (score > bestScore) {
        bestScore = score;
        bestLine = tLine;
      }
    }

    if (bestLine && bestScore >= 0.22) {
      matchedTranscriptIds.add(bestLine.id);
      const tNumbers = extractDatesAndNumbers(bestLine.text);

      // Check for numeric/date/negation conflict
      const hasConflictNumbers =
        noteNumbers.length > 0 &&
        tNumbers.length > 0 &&
        noteNumbers.some((nn) => !tNumbers.includes(nn));

      const notePositiveAnalytics =
        /\b(install|add|use)\s+(mixpanel|amplitude|typeform|cdk)\b/i.test(note) &&
        /\b(no|never|not|prohibit)\b/i.test(bestLine.text);

      if (hasConflictNumbers || notePositiveAnalytics) {
        misheardConflicts.push({
          id: `con-${misheardConflicts.length + 1}`,
          teammateWrote: note,
          clientActuallySaid: bestLine.text,
          timestamp: bestLine.timestamp,
          severity: 'high',
        });
      } else {
        verifiedPoints.push({
          id: `ver-${verifiedPoints.length + 1}`,
          noteExcerpt: note,
          transcriptEvidence: bestLine.text,
          timestamp: bestLine.timestamp,
        });
      }
    }
  }

  // Missed critical requirements/deadlines from transcript
  const missedRequirements: MissedRequirement[] = [];
  for (const tLine of transcript) {
    if (matchedTranscriptIds.has(tLine.id)) continue;
    if (
      tLine.tag === 'requirement' ||
      tLine.tag === 'deadline' ||
      tLine.tag === 'budget'
    ) {
      const title =
        tLine.text.split(/[.,;—-]/)[0].trim().slice(0, 62) ||
        'Missed Client Detail';
      missedRequirements.push({
        id: `mis-${missedRequirements.length + 1}`,
        title,
        clientQuote: tLine.text,
        timestamp: tLine.timestamp,
        impact: tLine.tag === 'deadline' || /\bmust|non-negotiable|p0|hipaa|soc/i.test(tLine.text)
          ? 'critical'
          : 'moderate',
      });
    }
  }

  const totalSignalPoints =
    verifiedPoints.length +
    missedRequirements.length +
    misheardConflicts.length * 1.5;

  const rawScore =
    totalSignalPoints === 0
      ? 50
      : Math.round((verifiedPoints.length / totalSignalPoints) * 100);
  const alignmentScore = Math.max(12, Math.min(98, rawScore));

  return {
    alignmentScore,
    summary: `Cross-checked ${noteLines.length} note item(s) against ${transcript.length} ground-truth transcript statements: ${verifiedPoints.length} verified, ${missedRequirements.length} missed detail(s), and ${misheardConflicts.length} conflicting fact(s).`,
    verifiedPoints,
    missedRequirements: missedRequirements.slice(0, 6),
    misheardConflicts,
    auditedAt: new Date().toISOString(),
  };
}

export async function auditNotesWithAI(params: {
  title: string;
  transcript: TranscriptLine[];
  teammateNotes: string;
}): Promise<{ audit: AuditResult; sourceEngine: 'gemini' | 'deterministic' }> {
  const client = getGeminiClient();
  if (client && params.transcript.length > 0 && params.teammateNotes.trim()) {
    try {
      const model = client.getGenerativeModel({ model: GEMINI_MODEL });
      const formattedLines = params.transcript
        .map((l) => `[${l.timestamp}] ${l.speaker}: ${l.text}`)
        .join('\n');

      const prompt = `You are Clarix Host Alignment Auditor.
Compare the teammate's manual notes against the ground-truth transcript for "${params.title}".
Return STRICT VALID JSON ONLY (no markdown fences):
{
  "alignmentScore": 0-100 integer,
  "summary": "2 sentence audit summary",
  "verifiedPoints": [
    { "id": "v-1", "noteExcerpt": "from notes", "transcriptEvidence": "from transcript", "timestamp": "MM:SS" }
  ],
  "missedRequirements": [
    { "id": "m-1", "title": "short title", "clientQuote": "exact quote from transcript", "timestamp": "MM:SS", "impact": "critical"|"moderate" }
  ],
  "misheardConflicts": [
    { "id": "c-1", "teammateWrote": "what teammate wrote", "clientActuallySaid": "exact transcript quote", "timestamp": "MM:SS", "severity": "high"|"medium" }
  ]
}

Ground-Truth Transcript:
${formattedLines}

Teammate Manual Notes:
${params.teammateNotes}`;

      const result = await model.generateContent(prompt);
      const parsed = extractJsonPayload<Omit<AuditResult, 'auditedAt'>>(
        result.response.text()
      );
      if (parsed && typeof parsed.alignmentScore === 'number') {
        return {
          audit: {
            alignmentScore: Math.max(0, Math.min(100, Math.round(parsed.alignmentScore))),
            summary: parsed.summary || 'Alignment audit complete.',
            verifiedPoints: parsed.verifiedPoints || [],
            missedRequirements: parsed.missedRequirements || [],
            misheardConflicts: parsed.misheardConflicts || [],
            auditedAt: new Date().toISOString(),
          },
          sourceEngine: 'gemini',
        };
      }
    } catch (error) {
      console.warn('Gemini audit fallback triggered:', error);
    }
  }

  return {
    audit: auditNotesDeterministic(params.transcript, params.teammateNotes),
    sourceEngine: 'deterministic',
  };
}

function answerQuestionDeterministic(
  transcript: TranscriptLine[],
  question: string
): { content: string; citations: Citation[] } {
  const qLower = question.toLowerCase();
  const qTokens = tokenize(question);

  // Boost keywords for common quick prompts
  const boostTerms: string[] = [];
  if (qLower.includes('budget') || qLower.includes('cost') || qLower.includes('price')) {
    boostTerms.push('budget', 'cap', 'retainer', 'phase', '$', 'affordable');
  }
  if (qLower.includes('action') || qLower.includes('assign') || qLower.includes('next')) {
    boostTerms.push('deliver', 'will', 'share', 'send', 'pull', 'draft', 'spike', 'coordinate');
  }
  if (qLower.includes('red flag') || qLower.includes('risk') || qLower.includes('ambigu')) {
    boostTerms.push('not', 'never', 'freeze', 'super', 'lean', 'affordable', 'similar', 'cannot');
  }
  if (qLower.includes('deadline') || qLower.includes('date') || qLower.includes('launch')) {
    boostTerms.push('may', 'june', 'july', 'april', 'freeze', 'launch', 'deadline', 'cutover');
  }

  const scored = transcript
    .map((line) => {
      const lText = line.text.toLowerCase();
      const lTokens = new Set(tokenize(line.text));
      let score = 0;

      for (const tok of qTokens) {
        if (lTokens.has(tok) || lText.includes(tok)) score += 3;
      }
      for (const boost of boostTerms) {
        if (lText.includes(boost)) score += 2;
      }
      if (line.tag === 'ambiguity' && qLower.includes('red flag')) score += 2;
      if (line.tag === 'budget' && qLower.includes('budget')) score += 2;
      if (line.tag === 'deadline' && qLower.includes('deadline')) score += 2;

      return { line, score };
    })
    .sort((a, b) => b.score - a.score);

  const topMatches = scored.filter((s) => s.score > 0).slice(0, 3);

  if (topMatches.length === 0) {
    const fallbackLine = transcript[0];
    return {
      content:
        'I could not find a direct statement addressing that exact question in the meeting transcript. Try asking about budget caps, deadlines, compliance constraints, or action items.',
      citations: fallbackLine
        ? [
            {
              timestamp: fallbackLine.timestamp,
              speaker: fallbackLine.speaker,
              quote: fallbackLine.text,
            },
          ]
        : [],
    };
  }

  const citations: Citation[] = topMatches.map((m) => ({
    timestamp: m.line.timestamp,
    speaker: m.line.speaker,
    quote: m.line.text,
  }));

  const bulletSummary = topMatches
    .map(
      (m) =>
        `• [${m.line.timestamp}] **${m.line.speaker}**: "${m.line.text}"`
    )
    .join('\n');

  return {
    content: `Based strictly on the meeting transcript, here is what was stated:\n\n${bulletSummary}`,
    citations,
  };
}

export async function answerChatWithAI(params: {
  meetingTitle: string;
  transcript: TranscriptLine[];
  question: string;
}): Promise<{ message: ChatMessage; sourceEngine: 'gemini' | 'deterministic' }> {
  const client = getGeminiClient();

  if (client && params.transcript.length > 0) {
    try {
      const model = client.getGenerativeModel({ model: GEMINI_MODEL });
      const formattedLines = params.transcript
        .map((l) => `[${l.timestamp}] ${l.speaker}: ${l.text}`)
        .join('\n');

      const prompt = `You are Clarix Transcript-Grounded Q&A Assistant for "${params.meetingTitle}".
Answer the user's question STRICTLY from the transcript below. Never invent facts.
Include exact [MM:SS] timestamps in your answer and return STRICT VALID JSON ONLY:
{
  "content": "clear concise answer with [MM:SS] references",
  "citations": [
    { "timestamp": "MM:SS", "speaker": "Speaker Name", "quote": "exact supporting quote" }
  ]
}

Transcript:
${formattedLines}

Question: ${params.question}`;

      const result = await model.generateContent(prompt);
      const parsed = extractJsonPayload<{
        content: string;
        citations: Citation[];
      }>(result.response.text());

      if (parsed && parsed.content) {
        return {
          message: {
            id: `msg-${Date.now()}`,
            role: 'assistant',
            content: parsed.content,
            citations: parsed.citations || [],
            createdAt: new Date().toISOString(),
          },
          sourceEngine: 'gemini',
        };
      }
    } catch (error) {
      console.warn('Gemini chat fallback triggered:', error);
    }
  }

  const deterministic = answerQuestionDeterministic(
    params.transcript,
    params.question
  );
  return {
    message: {
      id: `msg-${Date.now()}`,
      role: 'assistant',
      content: deterministic.content,
      citations: deterministic.citations,
      createdAt: new Date().toISOString(),
    },
    sourceEngine: 'deterministic',
  };
}
