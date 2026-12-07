'use client';

import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Loader2,
  ShieldCheck,
  Sparkles,
  Upload,
  XCircle,
} from 'lucide-react';
import { AuditResult, Meeting } from '@/types/clarix';
import { SurfaceCard } from '@/components/ui-primitives';
import { useClarixStore, useToast } from '@/components/providers';

interface AuditTabProps {
  meeting: Meeting;
  onJumpToTimestamp: (timestamp: string) => void;
}

function AlignmentGauge({ score }: { score: number }) {
  const radius = 46;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  const color =
    score >= 85 ? '#10B981' : score >= 65 ? '#F59E0B' : '#F43F5E';

  return (
    <div className="relative flex h-32 w-32 shrink-0 items-center justify-center">
      <svg className="h-32 w-32 -rotate-90" viewBox="0 0 112 112">
        <circle
          cx="56"
          cy="56"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="10"
          className="text-slate-200 dark:text-zinc-800"
        />
        <circle
          cx="56"
          cy="56"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-700 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span
          className="font-mono text-2xl font-bold tracking-tight"
          style={{ color }}
        >
          {score}%
        </span>
        <span className="text-[10px] font-semibold tracking-wider text-slate-500 uppercase dark:text-zinc-400">
          Aligned
        </span>
      </div>
    </div>
  );
}

export function AuditTab({ meeting, onJumpToTimestamp }: AuditTabProps) {
  const { updateMeetingAudit } = useClarixStore();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [notes, setNotes] = useState(meeting.sampleTeammateNotes);
  const [isAuditing, setIsAuditing] = useState(false);

  const audit: AuditResult | undefined = meeting.savedAudit;

  const handleUploadNotes = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setNotes(text);
    toast({ title: `Imported notes from ${file.name}` });
  };

  const handleLoadFlawedSample = () => {
    setNotes(meeting.sampleTeammateNotes);
    toast({
      title: 'Loaded sample teammate notes',
      description: 'Click "Run Ground-Truth Audit" to inspect differences.',
      variant: 'info',
    });
  };

  const handleRunAudit = async () => {
    if (!notes.trim()) {
      toast({
        title: 'Paste or upload teammate notes first',
        variant: 'warning',
      });
      return;
    }

    setIsAuditing(true);
    try {
      const response = await fetch('/api/audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          meetingId: meeting.id,
          title: meeting.title,
          transcript: meeting.transcript,
          teammateNotes: notes,
        }),
      });
      const data = (await response.json()) as {
        audit?: AuditResult;
        sourceEngine?: string;
        error?: string;
      };
      if (!response.ok || !data.audit) {
        throw new Error(data.error || 'Audit failed');
      }
      updateMeetingAudit(meeting.id, data.audit);
      toast({
        title: `Audit Complete — ${data.audit.alignmentScore}% Aligned`,
        description: `Found ${data.audit.missedRequirements.length} missed & ${data.audit.misheardConflicts.length} conflicting item(s).`,
      });
    } catch (err) {
      toast({
        title: 'Audit failed',
        description: err instanceof Error ? err.message : 'Please try again.',
        variant: 'warning',
      });
    } finally {
      setIsAuditing(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Left 5 cols: Teammate Notes Input */}
      <SurfaceCard className="flex flex-col p-5 lg:col-span-5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold">
              Team Member&apos;s Manual Notes
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-zinc-400">
              Cross-check human notes against the ground-truth transcript.
            </p>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept=".txt,.md"
            onChange={handleUploadNotes}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-[#27272A] dark:bg-[#09090B] dark:text-zinc-300"
          >
            <Upload className="h-3.5 w-3.5 text-[#6366F1]" />
            Upload .txt
          </button>
        </div>

        <textarea
          rows={13}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Paste teammate meeting notes here..."
          className="mt-4 w-full flex-1 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 font-mono text-xs leading-relaxed focus:border-[#6366F1] focus:outline-none dark:border-[#27272A] dark:bg-[#09090B]"
        />

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleLoadFlawedSample}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-[#27272A] dark:bg-[#09090B] dark:text-zinc-300"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#F59E0B]" />
            Load Sample Flawed Notes
          </button>

          <button
            type="button"
            onClick={handleRunAudit}
            disabled={isAuditing}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#6366F1] px-4 text-xs font-semibold text-white shadow-sm shadow-[#6366F1]/25 hover:bg-[#5558E6] disabled:opacity-60"
          >
            {isAuditing ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Auditing Notes...
              </>
            ) : (
              <>
                <ShieldCheck className="h-3.5 w-3.5" />
                Run Ground-Truth Audit
              </>
            )}
          </button>
        </div>
      </SurfaceCard>

      {/* Right 7 cols: Audit Results */}
      <div className="space-y-4 lg:col-span-7">
        {!audit ? (
          <SurfaceCard className="flex min-h-[360px] flex-col items-center justify-center p-8 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#6366F1]/10 text-[#6366F1]">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-base font-semibold">
              No Audit Run Yet for This Call
            </h3>
            <p className="mt-1.5 max-w-md text-xs leading-relaxed text-slate-500 dark:text-zinc-400">
              Click &ldquo;Run Ground-Truth Audit&rdquo; on the left to
              automatically score alignment, verify captured facts, and flag
              missed or misheard client details.
            </p>
          </SurfaceCard>
        ) : (
          <>
            {/* Score Summary Card */}
            <SurfaceCard className="p-5">
              <div className="flex flex-col items-center gap-5 sm:flex-row">
                <AlignmentGauge score={audit.alignmentScore} />
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold tracking-wider text-[#6366F1] uppercase">
                      Ground-Truth Alignment Report
                    </span>
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[10px] text-slate-600 dark:bg-zinc-800 dark:text-zinc-300">
                      {audit.verifiedPoints.length} Verified •{' '}
                      {audit.missedRequirements.length} Missed •{' '}
                      {audit.misheardConflicts.length} Conflicts
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-zinc-300">
                    {audit.summary}
                  </p>
                </div>
              </div>
            </SurfaceCard>

            {/* Misheard / Conflicting Details (Amber) */}
            <SurfaceCard className="border-[#F59E0B]/30 p-5">
              <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#D97706] uppercase dark:text-[#FBBF24]">
                <AlertTriangle className="h-4 w-4" />
                Misheard / Conflicting Facts ({audit.misheardConflicts.length})
              </div>
              {audit.misheardConflicts.length === 0 ? (
                <p className="mt-2.5 text-xs text-slate-500 dark:text-zinc-400">
                  No contradicting dates, budgets, or requirements detected in
                  notes.
                </p>
              ) : (
                <div className="mt-3 space-y-3">
                  {audit.misheardConflicts.map((c) => (
                    <div
                      key={c.id}
                      className="rounded-xl border border-[#F59E0B]/30 bg-amber-50/50 p-3.5 dark:bg-[#F59E0B]/10"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold text-[#D97706] dark:text-[#FBBF24]">
                          Silent Contradiction Detected
                        </span>
                        <button
                          type="button"
                          onClick={() => onJumpToTimestamp(c.timestamp)}
                          className="rounded bg-white px-2 py-0.5 font-mono text-[11px] text-[#6366F1] ring-1 ring-[#E2E8F0] dark:bg-zinc-900 dark:ring-[#27272A]"
                        >
                          [{c.timestamp}]
                        </button>
                      </div>
                      <div className="mt-2 grid gap-2 sm:grid-cols-2">
                        <div className="rounded-lg bg-white/80 p-2.5 dark:bg-[#09090B]/80">
                          <p className="text-[10px] font-semibold text-[#F43F5E] uppercase">
                            Teammate Wrote
                          </p>
                          <p className="mt-1 text-xs">{c.teammateWrote}</p>
                        </div>
                        <div className="rounded-lg bg-white/80 p-2.5 dark:bg-[#09090B]/80">
                          <p className="text-[10px] font-semibold text-[#10B981] uppercase">
                            Client Actually Said
                          </p>
                          <p className="mt-1 text-xs">{c.clientActuallySaid}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </SurfaceCard>

            {/* Missed Critical Details (Rose) */}
            <SurfaceCard className="border-[#F43F5E]/30 p-5">
              <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#E11D48] uppercase dark:text-[#FB7185]">
                <XCircle className="h-4 w-4" />
                Missed Critical Details ({audit.missedRequirements.length})
              </div>
              {audit.missedRequirements.length === 0 ? (
                <p className="mt-2.5 text-xs text-slate-500 dark:text-zinc-400">
                  Teammate captured all major client requirements.
                </p>
              ) : (
                <div className="mt-3 space-y-2.5">
                  {audit.missedRequirements.map((m) => (
                    <div
                      key={m.id}
                      className="rounded-xl border border-[#F43F5E]/25 bg-rose-50/50 p-3.5 dark:bg-[#F43F5E]/10"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-1.5 text-xs font-semibold">
                          <AlertCircle className="h-3.5 w-3.5 text-[#F43F5E]" />
                          {m.title}
                        </span>
                        <button
                          type="button"
                          onClick={() => onJumpToTimestamp(m.timestamp)}
                          className="rounded bg-white px-2 py-0.5 font-mono text-[11px] text-[#6366F1] ring-1 ring-[#E2E8F0] dark:bg-zinc-900 dark:ring-[#27272A]"
                        >
                          [{m.timestamp}]
                        </button>
                      </div>
                      <p className="mt-1.5 text-xs text-slate-600 dark:text-zinc-300">
                        &ldquo;{m.clientQuote}&rdquo;
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </SurfaceCard>

            {/* Verified Items (Emerald) */}
            <SurfaceCard className="border-[#10B981]/30 p-5">
              <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#059669] uppercase dark:text-[#34D399]">
                <CheckCircle2 className="h-4 w-4" />
                Verified Against Transcript ({audit.verifiedPoints.length})
              </div>
              <div className="mt-3 space-y-2.5">
                {audit.verifiedPoints.map((v) => (
                  <div
                    key={v.id}
                    className="rounded-xl border border-[#10B981]/25 bg-emerald-50/40 p-3.5 dark:bg-[#10B981]/10"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold">{v.noteExcerpt}</p>
                      <button
                        type="button"
                        onClick={() => onJumpToTimestamp(v.timestamp)}
                        className="rounded bg-white px-2 py-0.5 font-mono text-[11px] text-[#6366F1] ring-1 ring-[#E2E8F0] dark:bg-zinc-900 dark:ring-[#27272A]"
                      >
                        [{v.timestamp}]
                      </button>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-600 dark:text-zinc-400">
                      Transcript match: &ldquo;{v.transcriptEvidence}&rdquo;
                    </p>
                  </div>
                ))}
              </div>
            </SurfaceCard>
          </>
        )}
      </div>
    </div>
  );
}
