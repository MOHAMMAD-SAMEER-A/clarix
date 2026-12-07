'use client';

import React, { useState } from 'react';
import {
  AlertTriangle,
  CalendarClock,
  Check,
  CheckCircle2,
  Copy,
  DollarSign,
  Lock,
  Radar,
  ShieldAlert,
} from 'lucide-react';
import { Meeting } from '@/types/clarix';
import { SurfaceCard } from '@/components/ui-primitives';
import { useClarixStore, useToast } from '@/components/providers';

interface BriefTabProps {
  meeting: Meeting;
  onJumpToTimestamp: (timestamp: string) => void;
}

export function BriefTab({ meeting, onJumpToTimestamp }: BriefTabProps) {
  const { toggleAmbiguityResolved } = useClarixStore();
  const { toast } = useToast();
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      toast({
        title: 'Clarification question copied',
        description: 'Ready to send to the client without re-reading the call.',
      });
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      toast({
        title: 'Copy failed',
        description: 'Please select and copy the text manually.',
        variant: 'warning',
      });
    }
  };

  const priorityStyle: Record<'P0' | 'P1' | 'P2', string> = {
    P0: 'bg-[#F43F5E]/10 text-[#E11D48] border-[#F43F5E]/25 dark:text-[#FB7185]',
    P1: 'bg-[#6366F1]/10 text-[#6366F1] border-[#6366F1]/25',
    P2: 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700',
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Left 7 cols: 1-Page Source of Truth */}
      <div className="space-y-6 lg:col-span-7">
        {/* Executive Summary */}
        <SurfaceCard className="p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xs font-semibold tracking-wider text-[#6366F1] uppercase">
              Executive Summary
            </h2>
            <span className="font-mono text-[11px] text-slate-400">
              1-Page Source of Truth
            </span>
          </div>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-700 dark:text-zinc-200">
            {meeting.brief.executiveSummary}
          </p>
        </SurfaceCard>

        {/* Confirmed Requirements */}
        <SurfaceCard className="p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">
              Confirmed Requirements ({meeting.brief.confirmedRequirements.length})
            </h2>
            <span className="text-xs text-slate-500 dark:text-zinc-400">
              Click timestamp to verify
            </span>
          </div>
          <div className="mt-4 space-y-3">
            {meeting.brief.confirmedRequirements.map((req) => (
              <div
                key={req.id}
                className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 dark:border-[#27272A] dark:bg-[#09090B]"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-md border px-1.5 py-0.5 font-mono text-[10px] font-bold ${priorityStyle[req.priority]}`}
                    >
                      {req.priority}
                    </span>
                    <h3 className="text-sm font-semibold">{req.title}</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => onJumpToTimestamp(req.timestamp)}
                    className="rounded-md bg-[#6366F1]/10 px-2 py-0.5 font-mono text-[11px] font-medium text-[#6366F1] hover:bg-[#6366F1]/20"
                  >
                    [{req.timestamp}]
                  </button>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-zinc-400">
                  {req.detail}
                </p>
                {req.owner && (
                  <p className="mt-2 text-[11px] text-slate-500 dark:text-zinc-500">
                    Owner:{' '}
                    <span className="font-medium text-slate-700 dark:text-zinc-300">
                      {req.owner}
                    </span>
                  </p>
                )}
              </div>
            ))}
          </div>
        </SurfaceCard>

        {/* Hard Constraints & Budget/Scope */}
        <div className="grid gap-4 sm:grid-cols-2">
          <SurfaceCard className="p-5">
            <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#F43F5E] uppercase">
              <Lock className="h-3.5 w-3.5" />
              Hard Constraints
            </div>
            <ul className="mt-3 space-y-2.5">
              {meeting.brief.hardConstraints.map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2 text-xs leading-relaxed text-slate-700 dark:text-zinc-300"
                >
                  <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#F43F5E]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </SurfaceCard>

          <SurfaceCard className="p-5">
            <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#10B981] uppercase">
              <DollarSign className="h-3.5 w-3.5" />
              Budget & Scope Signals
            </div>
            <ul className="mt-3 space-y-2.5">
              {meeting.brief.budgetAndScopeSignals.map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2 text-xs leading-relaxed text-slate-700 dark:text-zinc-300"
                >
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#10B981]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </SurfaceCard>
        </div>

        {/* Deadlines & Owners */}
        <SurfaceCard className="p-5">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <CalendarClock className="h-4 w-4 text-[#6366F1]" />
            Confirmed Deadlines & Owners
          </div>
          <div className="mt-3.5 divide-y divide-[#E2E8F0] dark:divide-[#27272A]">
            {meeting.brief.deadlinesAndOwners.map((dl) => (
              <div
                key={dl.id}
                className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-0 last:pb-0"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-xs font-semibold">{dl.milestone}</p>
                    {dl.isHardConstraint && (
                      <span className="rounded bg-[#F43F5E]/10 px-1.5 py-0.5 text-[10px] font-semibold text-[#F43F5E]">
                        HARD CUTOFF
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-500 dark:text-zinc-400">
                    Owner: {dl.owner}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-[#0F172A] dark:text-[#FAFAFA]">
                    {dl.date}
                  </span>
                  <button
                    type="button"
                    onClick={() => onJumpToTimestamp(dl.timestamp)}
                    className="rounded-md bg-[#6366F1]/10 px-2 py-0.5 font-mono text-[11px] text-[#6366F1] hover:bg-[#6366F1]/20"
                  >
                    [{dl.timestamp}]
                  </button>
                </div>
              </div>
            ))}
          </div>
        </SurfaceCard>
      </div>

      {/* Right 5 cols: Ambiguity Radar Panel */}
      <div className="lg:col-span-5">
        <SurfaceCard className="sticky top-22 p-5">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3.5 dark:border-[#27272A]">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F59E0B]/15 text-[#F59E0B]">
                <Radar className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-sm font-semibold">Ambiguity Radar</h2>
                <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                  Vague client asks caught before sprint sign-off
                </p>
              </div>
            </div>
            <span className="rounded-full bg-[#F59E0B]/15 px-2.5 py-0.5 font-mono text-xs font-semibold text-[#D97706] dark:text-[#FBBF24]">
              {meeting.brief.ambiguities.filter((a) => !a.resolved).length} Open
            </span>
          </div>

          <div className="mt-4 space-y-4">
            {meeting.brief.ambiguities.length === 0 ? (
              <div className="rounded-xl border border-[#10B981]/30 bg-[#10B981]/5 p-4 text-center">
                <CheckCircle2 className="mx-auto h-5 w-5 text-[#10B981]" />
                <p className="mt-2 text-xs font-semibold text-[#10B981]">
                  Zero vague requirements detected
                </p>
              </div>
            ) : (
              meeting.brief.ambiguities.map((amb) => (
                <div
                  key={amb.id}
                  className={`rounded-xl border p-4 transition-all ${
                    amb.resolved
                      ? 'border-[#10B981]/30 bg-[#10B981]/5 opacity-80'
                      : 'border-[#F59E0B]/30 bg-amber-50/40 dark:border-[#F59E0B]/25 dark:bg-[#F59E0B]/5'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#D97706] dark:text-[#FBBF24]">
                      <AlertTriangle className="h-3 w-3" />
                      {amb.speaker}
                    </span>
                    <button
                      type="button"
                      onClick={() => onJumpToTimestamp(amb.timestamp)}
                      className="rounded bg-white px-2 py-0.5 font-mono text-[11px] font-medium text-[#6366F1] ring-1 ring-[#E2E8F0] hover:bg-slate-50 dark:bg-zinc-900 dark:ring-[#27272A]"
                    >
                      [{amb.timestamp}]
                    </button>
                  </div>

                  <p className="mt-2 text-xs font-semibold text-[#0F172A] dark:text-[#FAFAFA]">
                    &ldquo;{amb.quote}&rdquo;
                  </p>
                  <p className="mt-1.5 text-[11px] leading-relaxed text-slate-600 dark:text-zinc-400">
                    {amb.riskReason}
                  </p>

                  <div className="mt-3 rounded-lg border border-[#E2E8F0] bg-white p-3 dark:border-[#27272A] dark:bg-[#09090B]">
                    <p className="text-[10px] font-semibold tracking-wider text-[#6366F1] uppercase">
                      Clarification Question
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#0F172A] dark:text-zinc-200">
                      {amb.clarificationQuestion}
                    </p>
                    <div className="mt-2.5 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          handleCopy(amb.id, amb.clarificationQuestion)
                        }
                        className="inline-flex items-center gap-1 rounded-md bg-[#6366F1] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#5558E6]"
                      >
                        {copiedId === amb.id ? (
                          <>
                            <Check className="h-3 w-3" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            Copy Clarification Question
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          toggleAmbiguityResolved(meeting.id, amb.id);
                          toast({
                            title: amb.resolved
                              ? 'Reopened ambiguity flag'
                              : 'Ambiguity marked resolved',
                          });
                        }}
                        className="text-[11px] font-medium text-slate-500 hover:text-[#10B981] dark:text-zinc-400"
                      >
                        {amb.resolved ? 'Reopen' : 'Mark Resolved'}
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </SurfaceCard>
      </div>
    </div>
  );
}
