'use client';

import React, { Suspense, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import {
  AlertTriangle,
  ArrowUpRight,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  FileSearch,
  MailCheck,
  Plus,
  Radar,
  Search,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { WorkspaceShell } from '@/components/workspace-shell';
import { useClarixStore, useToast } from '@/components/providers';
import {
  PlatformBadge,
  StatusBadge,
  SurfaceCard,
} from '@/components/ui-primitives';
import { MeetingPlatform } from '@/types/clarix';

function DashboardContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const activeView = searchParams.get('view') || 'meetings';
  const { meetings, toggleAmbiguityResolved } = useClarixStore();
  const { toast } = useToast();

  const [searchQuery, setSearchQuery] = useState('');
  const [platformFilter, setPlatformFilter] = useState<
    'All' | MeetingPlatform
  >('All');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const metrics = useMemo(() => {
    const totalMeetings = meetings.length;
    const audited = meetings.filter((m) => Boolean(m.savedAudit));
    const avgAlignment =
      audited.length > 0
        ? Math.round(
            audited.reduce(
              (acc, m) => acc + (m.savedAudit?.alignmentScore || 0),
              0
            ) / audited.length
          )
        : 0;
    const totalAmbiguities = meetings.reduce(
      (acc, m) => acc + m.brief.ambiguities.length,
      0
    );
    const emailsSaved = meetings.reduce(
      (acc, m) => acc + Math.max(1, m.brief.ambiguities.length * 2),
      0
    );
    return { totalMeetings, avgAlignment, totalAmbiguities, emailsSaved };
  }, [meetings]);

  const filteredMeetings = useMemo(() => {
    return meetings.filter((m) => {
      const matchesPlatform =
        platformFilter === 'All' || m.platform === platformFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        m.title.toLowerCase().includes(q) ||
        m.clientName.toLowerCase().includes(q) ||
        m.brief.executiveSummary.toLowerCase().includes(q);
      return matchesPlatform && matchesSearch;
    });
  }, [meetings, platformFilter, searchQuery]);

  const allAmbiguities = useMemo(() => {
    return meetings.flatMap((m) =>
      m.brief.ambiguities.map((amb) => ({
        ...amb,
        meetingId: m.id,
        meetingTitle: m.title,
        clientName: m.clientName,
        platform: m.platform,
      }))
    );
  }, [meetings]);

  const analyticsData = useMemo(() => {
    return meetings.map((m) => ({
      name: m.clientName.split(' ')[0],
      fullName: m.title,
      alignmentScore: m.savedAudit?.alignmentScore ?? 74,
      verified: m.savedAudit?.verifiedPoints.length ?? 3,
      missed: m.savedAudit?.missedRequirements.length ?? 1,
      conflicts: m.savedAudit?.misheardConflicts.length ?? 0,
      ambiguities: m.brief.ambiguities.length,
    }));
  }, [meetings]);

  const handleCopyQuestion = async (id: string, question: string) => {
    try {
      await navigator.clipboard.writeText(question);
      setCopiedId(id);
      toast({
        title: 'Clarification question copied',
        description: 'Ready to paste into Slack, email, or live chat.',
      });
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      toast({
        title: 'Copy unavailable',
        description: 'Please copy the question text manually.',
        variant: 'warning',
      });
    }
  };

  return (
    <WorkspaceShell
      title={
        activeView === 'ambiguities'
          ? 'Ambiguity Radar Tracker'
          : activeView === 'analytics'
          ? 'Team Alignment Analytics'
          : 'Client Alignment Workspace'
      }
      subtitle="One AI intelligence engine across Google Meet, Zoom, and Microsoft Teams"
    >
      {/* Top KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SurfaceCard className="p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-zinc-400">
              Total Meetings Analyzed
            </span>
            <FileSearch className="h-4 w-4 text-[#6366F1]" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold tracking-tight">
            {metrics.totalMeetings}
          </p>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-zinc-400">
            100% indexed for Q&A & audits
          </p>
        </SurfaceCard>

        <SurfaceCard className="p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-zinc-400">
              Avg. Team Alignment Score
            </span>
            <ShieldCheck className="h-4 w-4 text-[#10B981]" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold tracking-tight text-[#10B981]">
            {metrics.avgAlignment}%
          </p>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-zinc-400">
            Host notes vs. ground truth
          </p>
        </SurfaceCard>

        <SurfaceCard className="p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-zinc-400">
              Ambiguities Caught Pre-Sign-Off
            </span>
            <Radar className="h-4 w-4 text-[#F59E0B]" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold tracking-tight text-[#F59E0B]">
            {metrics.totalAmbiguities}
          </p>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-zinc-400">
            Flagged with clarification prompts
          </p>
        </SurfaceCard>

        <SurfaceCard className="p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-zinc-400">
              Follow-Up Emails Saved
            </span>
            <MailCheck className="h-4 w-4 text-[#6366F1]" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold tracking-tight">
            {metrics.emailsSaved}
          </p>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-zinc-400">
            Zero repeat client clarifications
          </p>
        </SurfaceCard>
      </div>

      {/* View Switcher Pills */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-[#E2E8F0] bg-white p-1 dark:border-[#27272A] dark:bg-[#111113]">
          {[
            { id: 'meetings', label: 'All Meetings' },
            { id: 'ambiguities', label: `Ambiguity Tracker (${allAmbiguities.length})` },
            { id: 'analytics', label: 'Team Alignment Analytics' },
          ].map((tab) => {
            const isActive = activeView === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() =>
                  router.push(
                    tab.id === 'meetings'
                      ? '/dashboard'
                      : `/dashboard?view=${tab.id}`
                  )
                }
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-[#6366F1] text-white shadow-xs'
                    : 'text-slate-600 hover:text-[#0F172A] dark:text-zinc-400 dark:hover:text-[#FAFAFA]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {activeView === 'meetings' && (
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search client or topic..."
                className="h-9 w-56 rounded-lg border border-[#E2E8F0] bg-white pr-3 pl-8 text-xs text-[#0F172A] placeholder:text-slate-400 focus:border-[#6366F1] focus:outline-none dark:border-[#27272A] dark:bg-[#111113] dark:text-[#FAFAFA]"
              />
            </div>

            <div className="flex items-center gap-1 rounded-lg border border-[#E2E8F0] bg-white p-1 dark:border-[#27272A] dark:bg-[#111113]">
              {(['All', 'Google Meet', 'Zoom', 'Microsoft Teams'] as const).map(
                (plat) => (
                  <button
                    key={plat}
                    type="button"
                    onClick={() => setPlatformFilter(plat)}
                    className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                      platformFilter === plat
                        ? 'bg-slate-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                        : 'text-slate-500 hover:text-slate-800 dark:text-zinc-400 dark:hover:text-zinc-200'
                    }`}
                  >
                    {plat === 'Microsoft Teams' ? 'MS Teams' : plat}
                  </button>
                )
              )}
            </div>
          </div>
        )}
      </div>

      {/* VIEW 1: ALL MEETINGS */}
      {activeView === 'meetings' && (
        <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredMeetings.map((meeting) => {
            const unresolvedAmbiguities = meeting.brief.ambiguities.filter(
              (a) => !a.resolved
            ).length;
            const auditScore = meeting.savedAudit?.alignmentScore;

            return (
              <Link
                key={meeting.id}
                href={`/dashboard/meeting/${meeting.id}`}
                className="group block focus-visible:outline-none"
              >
                <SurfaceCard className="flex h-full flex-col justify-between p-5 transition-all hover:-translate-y-0.5 hover:border-[#6366F1]/50 hover:shadow-md">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <PlatformBadge platform={meeting.platform} />
                      <StatusBadge status={meeting.status} />
                    </div>

                    <h2 className="mt-3.5 text-base font-semibold tracking-tight text-[#0F172A] group-hover:text-[#6366F1] dark:text-[#FAFAFA]">
                      {meeting.title}
                    </h2>
                    <p className="mt-1 text-xs font-medium text-slate-500 dark:text-zinc-400">
                      {meeting.clientName}
                    </p>

                    <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-zinc-400">
                      {meeting.brief.executiveSummary}
                    </p>
                  </div>

                  <div className="mt-5 border-t border-[#E2E8F0] pt-3.5 dark:border-[#27272A]">
                    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-zinc-400">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5" />
                        {meeting.date}
                      </span>
                      <span className="inline-flex items-center gap-1.5 font-mono">
                        <Clock className="h-3.5 w-3.5" />
                        {meeting.duration}
                      </span>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        {typeof auditScore === 'number' ? (
                          <span
                            className={`rounded-md px-2 py-0.5 font-mono text-[11px] font-semibold ${
                              auditScore >= 80
                                ? 'bg-[#10B981]/10 text-[#059669] dark:text-[#34D399]'
                                : 'bg-[#F59E0B]/10 text-[#D97706] dark:text-[#FBBF24]'
                            }`}
                          >
                            {auditScore}% Aligned
                          </span>
                        ) : (
                          <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-medium text-slate-600 dark:bg-zinc-800 dark:text-zinc-300">
                            Pending Audit
                          </span>
                        )}

                        {unresolvedAmbiguities > 0 && (
                          <span className="inline-flex items-center gap-1 rounded-md bg-[#F59E0B]/10 px-2 py-0.5 font-mono text-[11px] font-medium text-[#D97706] dark:text-[#FBBF24]">
                            <AlertTriangle className="h-3 w-3" />
                            {unresolvedAmbiguities} Flag
                            {unresolvedAmbiguities > 1 ? 's' : ''}
                          </span>
                        )}
                      </div>

                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#6366F1]">
                        Open
                        <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </span>
                    </div>
                  </div>
                </SurfaceCard>
              </Link>
            );
          })}

          {/* Capture New Meeting CTA Card */}
          <Link href="/dashboard/new" className="group block">
            <div className="flex h-full min-h-[240px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white/50 p-6 text-center transition-all hover:border-[#6366F1] hover:bg-[#6366F1]/5 dark:border-zinc-700 dark:bg-[#111113]/40 dark:hover:border-[#6366F1]">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#6366F1]/10 text-[#6366F1] transition-transform group-hover:scale-105">
                <Plus className="h-5 w-5" />
              </div>
              <p className="mt-3 text-sm font-semibold">
                Capture New Client Call
              </p>
              <p className="mt-1 max-w-xs text-xs text-slate-500 dark:text-zinc-400">
                Paste a transcript, upload a .vtt/.txt file, or connect a live
                Meet, Zoom, or Teams link.
              </p>
            </div>
          </Link>
        </div>
      )}

      {/* VIEW 2: AMBIGUITY TRACKER */}
      {activeView === 'ambiguities' && (
        <div className="mt-5 space-y-3">
          {allAmbiguities.map((amb) => (
            <SurfaceCard key={`${amb.meetingId}-${amb.id}`} className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase ${
                        amb.resolved
                          ? 'bg-[#10B981]/10 text-[#10B981]'
                          : amb.severity === 'high'
                          ? 'bg-[#F43F5E]/10 text-[#F43F5E]'
                          : 'bg-[#F59E0B]/10 text-[#F59E0B]'
                      }`}
                    >
                      {amb.resolved
                        ? 'Resolved'
                        : `${amb.severity} risk ambiguity`}
                    </span>
                    <PlatformBadge platform={amb.platform} />
                    <Link
                      href={`/dashboard/meeting/${amb.meetingId}`}
                      className="text-xs font-semibold text-[#6366F1] hover:underline"
                    >
                      {amb.meetingTitle}
                    </Link>
                    <span className="font-mono text-xs text-slate-400">
                      [{amb.timestamp}] {amb.speaker}
                    </span>
                  </div>

                  <p className="mt-3 text-sm font-semibold text-[#0F172A] dark:text-[#FAFAFA]">
                    &ldquo;{amb.quote}&rdquo;
                  </p>
                  <p className="mt-1.5 text-xs text-slate-600 dark:text-zinc-400">
                    <strong className="text-slate-700 dark:text-zinc-300">
                      Risk:
                    </strong>{' '}
                    {amb.riskReason}
                  </p>

                  <div className="mt-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 dark:border-[#27272A] dark:bg-[#09090B]">
                    <p className="text-[11px] font-semibold tracking-wider text-[#6366F1] uppercase">
                      Suggested Clarification Question
                    </p>
                    <p className="mt-1 text-xs leading-relaxed font-medium">
                      {amb.clarificationQuestion}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 flex-col gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      handleCopyQuestion(
                        `${amb.meetingId}-${amb.id}`,
                        amb.clarificationQuestion
                      )
                    }
                    className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-[#6366F1] px-3 text-xs font-semibold text-white hover:bg-[#5558E6]"
                  >
                    {copiedId === `${amb.meetingId}-${amb.id}` ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copy Question
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      toggleAmbiguityResolved(amb.meetingId, amb.id);
                      toast({
                        title: amb.resolved
                          ? 'Ambiguity reopened'
                          : 'Marked as resolved',
                      });
                    }}
                    className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors ${
                      amb.resolved
                        ? 'border-[#10B981]/40 bg-[#10B981]/10 text-[#10B981]'
                        : 'border-[#E2E8F0] bg-white text-slate-700 hover:bg-slate-50 dark:border-[#27272A] dark:bg-[#09090B] dark:text-zinc-300'
                    }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {amb.resolved ? 'Resolved' : 'Mark Resolved'}
                  </button>
                </div>
              </div>
            </SurfaceCard>
          ))}
        </div>
      )}

      {/* VIEW 3: TEAM ALIGNMENT ANALYTICS */}
      {activeView === 'analytics' && (
        <div className="mt-5 grid gap-6 lg:grid-cols-2">
          <SurfaceCard className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold">
                  Host Alignment Score by Client Call
                </h2>
                <p className="text-xs text-slate-500 dark:text-zinc-400">
                  Teammate notes accuracy vs. ground-truth transcript (%)
                </p>
              </div>
              <Sparkles className="h-4 w-4 text-[#6366F1]" />
            </div>

            <div className="mt-5 h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analyticsData}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="rgba(148,163,184,0.2)"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 12, fill: '#94A3B8' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[0, 100]}
                    tick={{ fontSize: 12, fill: '#94A3B8' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid #27272A',
                      backgroundColor: '#111113',
                      color: '#FAFAFA',
                      fontSize: '12px',
                    }}
                  />
                  <Bar
                    dataKey="alignmentScore"
                    name="Alignment %"
                    radius={[8, 8, 0, 0]}
                  >
                    {analyticsData.map((entry, idx) => (
                      <Cell
                        key={`cell-${idx}`}
                        fill={
                          entry.alignmentScore >= 85
                            ? '#10B981'
                            : entry.alignmentScore >= 70
                            ? '#6366F1'
                            : '#F59E0B'
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </SurfaceCard>

          <SurfaceCard className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold">
                  Audit Findings Breakdown
                </h2>
                <p className="text-xs text-slate-500 dark:text-zinc-400">
                  Verified items vs. missed details & misheard conflicts
                </p>
              </div>
              <ShieldCheck className="h-4 w-4 text-[#10B981]" />
            </div>

            <div className="mt-5 h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analyticsData}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="rgba(148,163,184,0.2)"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 12, fill: '#94A3B8' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 12, fill: '#94A3B8' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid #27272A',
                      backgroundColor: '#111113',
                      color: '#FAFAFA',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar
                    dataKey="verified"
                    name="Verified"
                    fill="#10B981"
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="missed"
                    name="Missed"
                    fill="#F43F5E"
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="conflicts"
                    name="Misheard"
                    fill="#F59E0B"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </SurfaceCard>
        </div>
      )}
    </WorkspaceShell>
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] text-sm text-slate-500 dark:bg-[#09090B] dark:text-zinc-400">
          Loading Clarix workspace...
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
