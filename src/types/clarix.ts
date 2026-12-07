export type MeetingPlatform = 'Google Meet' | 'Zoom' | 'Microsoft Teams';

export type TranscriptTag =
  | 'requirement'
  | 'deadline'
  | 'ambiguity'
  | 'decision'
  | 'budget';

export interface TranscriptLine {
  id: string;
  timestamp: string; // e.g. "04:12"
  seconds: number;
  speaker: string;
  role?: string;
  text: string;
  tag?: TranscriptTag;
}

export interface RequirementItem {
  id: string;
  title: string;
  detail: string;
  priority: 'P0' | 'P1' | 'P2';
  owner?: string;
  timestamp: string;
}

export interface AmbiguityItem {
  id: string;
  quote: string;
  speaker: string;
  timestamp: string;
  riskReason: string;
  clarificationQuestion: string;
  severity: 'high' | 'medium';
  resolved?: boolean;
}

export interface DeadlineItem {
  id: string;
  milestone: string;
  date: string;
  owner: string;
  isHardConstraint: boolean;
  timestamp: string;
}

export interface ClientBrief {
  executiveSummary: string;
  confirmedRequirements: RequirementItem[];
  hardConstraints: string[];
  budgetAndScopeSignals: string[];
  deadlinesAndOwners: DeadlineItem[];
  ambiguities: AmbiguityItem[];
}

export interface VerifiedPoint {
  id: string;
  noteExcerpt: string;
  transcriptEvidence: string;
  timestamp: string;
}

export interface MissedRequirement {
  id: string;
  title: string;
  clientQuote: string;
  timestamp: string;
  impact: 'critical' | 'moderate';
}

export interface MisheardConflict {
  id: string;
  teammateWrote: string;
  clientActuallySaid: string;
  timestamp: string;
  severity: 'high' | 'medium';
}

export interface AuditResult {
  alignmentScore: number;
  summary: string;
  verifiedPoints: VerifiedPoint[];
  missedRequirements: MissedRequirement[];
  misheardConflicts: MisheardConflict[];
  auditedAt: string;
}

export interface CatchUpDecision {
  id: string;
  text: string;
  timestamp: string;
  speaker: string;
}

export interface CatchUpAssignment {
  id: string;
  task: string;
  owner: string;
  due: string;
  timestamp: string;
}

export interface TensionMoment {
  id: string;
  title: string;
  detail: string;
  timestamp: string;
  speaker: string;
}

export interface TimelineEvent {
  id: string;
  timestamp: string;
  label: string;
  detail: string;
}

export interface CatchUpBrief {
  twoMinuteSummary: string;
  decisionsMade: CatchUpDecision[];
  assignedToYou: CatchUpAssignment[];
  tensionRiskMoments: TensionMoment[];
  keyDecisionsTimeline: TimelineEvent[];
}

export interface Citation {
  timestamp: string;
  speaker: string;
  quote: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  citations?: Citation[];
  createdAt: string;
}

export interface Participant {
  name: string;
  role: string;
  side: 'client' | 'internal';
}

export type MeetingStatus =
  | 'Aligned'
  | 'Needs Clarification'
  | 'Audit Required';

export interface Meeting {
  id: string;
  title: string;
  clientName: string;
  platform: MeetingPlatform;
  date: string;
  duration: string;
  durationMinutes: number;
  participants: Participant[];
  status: MeetingStatus;
  brief: ClientBrief;
  catchUp: CatchUpBrief;
  transcript: TranscriptLine[];
  sampleTeammateNotes: string;
  savedAudit?: AuditResult;
  chatHistory?: ChatMessage[];
  sourceEngine?: 'gemini' | 'deterministic';
}
