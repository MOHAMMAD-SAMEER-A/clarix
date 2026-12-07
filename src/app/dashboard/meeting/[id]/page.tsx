'use client';

import React, { Suspense, use, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  Calendar,
  Clock,
  Download,
  FileText,
  MessageSquareText,
  PanelRightOpen,
  Printer,
  ScrollText,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { WorkspaceShell } from '@/components/workspace-shell';
import { useClarixStore, useToast } from '@/components/providers';
import {
  PlatformBadge,
  StatusBadge,
  SurfaceCard,
} from '@/components/ui-primitives';
import { BriefTab } from '@/components/meeting/brief-tab';
import { AuditTab } from '@/components/meeting/audit-tab';
import { CatchUpTab } from '@/components/meeting/catchup-tab';
import {
  TranscriptDrawer,
  TranscriptTab,
} from '@/components/meeting/transcript-tab';
import { Meeting } from '@/types/clarix';

type TabId = 'brief' | 'audit' | 'catchup' | 'transcript';

function buildMarkdownBrief(meeting: Meeting): string {
  const reqs = meeting.brief.confirmedRequirements
    .map(
      (r) =>
        `- **[${r.priority}] ${r.title}** (${r.timestamp}${
          r.owner ? `, Owner: ${r.owner}` : ''
        }): ${r.detail}`
    )
    .join('\n');

  const constraints = meeting.brief.hardConstraints
    .map((c) => `- ${c}`)
    .join('\n');

  const deadlines = meeting.brief.deadlinesAndOwners
    .map(
      (d) =>
        `- **${d.milestone}** — ${d.date} (${d.owner})${
          d.isHardConstraint ? ' [HARD CUTOFF]' : ''
        } [${d.timestamp}]`
    )
    .join('\n');

  const ambiguities = meeting.brief.ambiguities
    .map(
      (a) =>
        `- **"${a.quote}"** (${a.speaker}, ${a.timestamp})\n  - Risk: ${a.riskReason}\n  - Clarification Question: ${a.clarificationQuestion}`
    )
    .join('\n');

  return `# ${meeting.title}
**Client:** ${meeting.clientName} | **Platform:** ${meeting.platform} | **Date:** ${meeting.date} | **Duration:** ${meeting.duration}

## Executive Summary
${meeting.brief.executiveSummary}

## Confirmed Requirements
${reqs}

## Hard Constraints
${constraints}

## Confirmed Deadlines & Owners
${deadlines}

## Ambiguity Radar
${ambiguities || '- No ambiguities flagged.'}
`;
}

function MeetingWorkspaceContent({ id }: { id: string }) {
  const searchParams = useSearchParams();
  const initialTab = (searchParams.get('tab') as TabId) || 'brief';
  const [activeTab, setActiveTab] = useState<TabId>(
    ['brief', 'audit', 'catchup', 'transcript'].includes(initialTab)
      ? initialTab
      : 'brief'
  );
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [highlightedTs, setHighlightedTs] = useState<string | null>(null);

  const { getMeetingById, isHydrated } = useClarixStore();
  const { toast } = useToast();

  const meeting = getMeetingById(id);

  const handleJumpToTimestamp = (ts: string) => {
    setHighlightedTs(ts);
    setDrawerOpen(true);
  };

  const handleExportMarkdown = () => {
    if (!meeting) return;
    const md = buildMarkdownBrief(meeting);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${meeting.id}-brief.md`;
    a.click();
    URL.revokeObjectURL(url);
    toast({
      title: 'Exported Markdown Brief',
      description: `${meeting.id}-brief.md downloaded.`,
    });
  };

  const handlePrintPdf = () => {
    window.print();
  };

  if (isHydrated && !meeting) {
    return (
      <WorkspaceShell title="Meeting Not Found">
        <SurfaceCard className="p-8 text-center">
          <h2 className="text-base font-semibold">
            This meeting record could not be found.
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">
            It may have been cleared from local storage or the ID is invalid.
          </p>
          <Link
            href="/dashboard"
            className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#6366F1] px-4 text-xs font-semibold text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Return to Dashboard
          </Link>
        </SurfaceCard>
      </WorkspaceShell>
    );
  }

  if (!meeting) {
    return (
      <WorkspaceShell title="Loading Meeting...">
        <div className="py-12 text-center text-xs text-slate-500">
          Loading meeting workspace...
        </div>
      </WorkspaceShell>
    );
  }

  const tabs: Array<{
    id: TabId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: string;
  }> = [
    {
      id: 'brief',
      label: 'Client-to-Execution Brief',
      icon: FileText,
      badge: `${meeting.brief.ambiguities.filter((a) => !a.resolved).length} flags`,
    },
    {
      id: 'audit',
      label: 'Host Alignment Audit',
      icon: ShieldCheck,
      badge: meeting.savedAudit
        ? `${meeting.savedAudit.alignmentScore}%`
        : 'Run',
    },
    {
      id: 'catchup',
      label: '50% → 100% Catch-Up',
      icon: MessageSquareText,
    },
    {
      id: 'transcript',
      label: 'Ground-Truth Transcript',
      icon: ScrollText,
      badge: `${meeting.transcript.length}`,
    },
  ];

  return (
    <WorkspaceShell
      title={meeting.title}
      subtitle={`${meeting.clientName} • ${meeting.duration}`}
      headerRight={
        <div className="hidden items-center gap-2 md:flex">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-[#27272A] dark:bg-[#111113] dark:text-zinc-200"
          >
            <PanelRightOpen className="h-3.5 w-3.5 text-[#6366F1]" />
            Transcript Drawer
          </button>
          <button
            type="button"
            onClick={handleExportMarkdown}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-[#27272A] dark:bg-[#111113] dark:text-zinc-200"
          >
            <Download className="h-3.5 w-3.5" />
            Export .md
          </button>
          <button
            type="button"
            onClick={handlePrintPdf}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-[#27272A] dark:bg-[#111113] dark:text-zinc-200"
          >
            <Printer className="h-3.5 w-3.5" />
            Print / PDF
          </button>
        </div>
      }
    >
      {/* Meeting Metadata Strip */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E2E8F0] bg-white p-4 dark:border-[#27272A] dark:bg-[#111113]">
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/dashboard"
            className="no-print inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-[#6366F1] dark:text-zinc-400"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All Meetings
          </Link>
          <span className="text-slate-300 dark:text-zinc-700">/</span>
          <PlatformBadge platform={meeting.platform} />
          <StatusBadge status={meeting.status} />
          <span className="inline-flex items-center gap-1 font-mono text-xs text-slate-500 dark:text-zinc-400">
            <Calendar className="h-3.5 w-3.5" />
            {meeting.date}
          </span>
          <span className="inline-flex items-center gap-1 font-mono text-xs text-slate-500 dark:text-zinc-400">
            <Clock className="h-3.5 w-3.5" />
            {meeting.duration}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-zinc-400">
            <Users className="h-3.5 w-3.5" />
            {meeting.participants.map((p) => p.name.split(' ')[0]).join(', ')}
          </span>
          <div className="no-print flex items-center gap-1.5 md:hidden">
            <button
              type="button"
              onClick={handleExportMarkdown}
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#E2E8F0] px-2.5 text-xs font-medium dark:border-[#27272A]"
            >
              <Download className="h-3 w-3" />
              .md
            </button>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#E2E8F0] px-2.5 text-xs font-medium dark:border-[#27272A]"
            >
              <PanelRightOpen className="h-3 w-3 text-[#6366F1]" />
              Transcript
            </button>
          </div>
        </div>
      </div>

      {/* 4 Interactive Workspace Tabs */}
      <div className="no-print mb-6 flex gap-1.5 overflow-x-auto rounded-2xl border border-[#E2E8F0] bg-white p-1.5 dark:border-[#27272A] dark:bg-[#111113]">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all ${
                active
                  ? 'bg-[#6366F1] text-white shadow-sm shadow-[#6366F1]/25'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-[#0F172A] dark:text-zinc-400 dark:hover:bg-zinc-800/70 dark:hover:text-[#FAFAFA]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
              {tab.badge && (
                <span
                  className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] ${
                    active
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-100 text-slate-600 dark:bg-zinc-800 dark:text-zinc-300'
                  }`}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {activeTab === 'brief' && (
        <BriefTab
          meeting={meeting}
          onJumpToTimestamp={handleJumpToTimestamp}
        />
      )}
      {activeTab === 'audit' && (
        <AuditTab
          meeting={meeting}
          onJumpToTimestamp={handleJumpToTimestamp}
        />
      )}
      {activeTab === 'catchup' && (
        <CatchUpTab
          meeting={meeting}
          onJumpToTimestamp={handleJumpToTimestamp}
        />
      )}
      {activeTab === 'transcript' && (
        <TranscriptTab
          transcript={meeting.transcript}
          highlightedTimestamp={highlightedTs}
        />
      )}

      {/* Slide-out Ground-Truth Transcript Drawer */}
      <TranscriptDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        transcript={meeting.transcript}
        highlightedTimestamp={highlightedTs}
      />
    </WorkspaceShell>
  );
}

export default function MeetingWorkspacePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);

  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] text-sm text-slate-500 dark:bg-[#09090B] dark:text-zinc-400">
          Loading meeting workspace...
        </div>
      }
    >
      <MeetingWorkspaceContent id={id} />
    </Suspense>
  );
}
