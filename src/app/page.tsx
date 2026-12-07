'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  FileText,
  Layers,
  MessageSquareText,
  Radar,
  ShieldCheck,
  Sparkles,
  Users,
  Video,
  XCircle,
} from 'lucide-react';
import { BrandMark } from '@/components/ui-primitives';
import { ThemeToggle } from '@/components/theme-toggle';

const LIVE_RADAR_SAMPLES = [
  {
    id: 'fast',
    speaker: 'Marcus Vance • VP Product, VeloPay',
    timestamp: '05:44',
    platform: 'Google Meet',
    quote: '"We need to make the onboarding super fast—under a minute if possible."',
    trigger: 'super fast',
    risk: '"Super fast" is unmeasurable. External KYC & OFAC sanctions checks add 8–22s API latency.',
    question:
      'Does "under a minute" refer strictly to user form input time, or end-to-end verification including third-party KYC/OFAC API callbacks?',
  },
  {
    id: 'lean',
    speaker: 'Claire Moreau • VP Marketing, Lumina',
    timestamp: '14:05',
    platform: 'Zoom',
    quote: '"Keep creative testing affordable while still refreshing hooks every week."',
    trigger: 'affordable',
    risk: 'Weekly creative refreshes conflict with fixed retainer hours unless modular UGC templates are scoped.',
    question:
      'To refresh hooks weekly inside the flat $18.5k retainer, should we run 1 core shoot/month and cut 4 modular variations per week?',
  },
  {
    id: 'competitor',
    speaker: 'Henrik Lindqvist • CTO, NordStar',
    timestamp: '28:05',
    platform: 'Microsoft Teams',
    quote: '"We want observability to be comprehensive without blowing up our Datadog bill."',
    trigger: 'comprehensive',
    risk: 'Lacks log retention window, sampling rates, and monthly observability spend cap.',
    question:
      'What is your target monthly Datadog spend cap, and should debug logs archive to S3 Glacier after 7 days?',
  },
];

const PLATFORMS = [
  { name: 'Google Meet', detail: 'Native Bot & VTT' },
  { name: 'Zoom', detail: 'Cloud Transcript Sync' },
  { name: 'Microsoft Teams', detail: 'Enterprise Graph' },
  { name: 'Webex', detail: 'Call Recording Import' },
  { name: 'Slack Huddles', detail: 'Thread & Audio Capture' },
];

type PillarId = 'brief' | 'audit' | 'catchup';

export default function LandingPage() {
  const [selectedSample, setSelectedSample] = useState(LIVE_RADAR_SAMPLES[0]);
  const [copied, setCopied] = useState(false);
  const [activePillar, setActivePillar] = useState<PillarId>('brief');

  const handleCopyQuestion = async () => {
    try {
      await navigator.clipboard.writeText(selectedSample.question);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] dark:bg-[#09090B] dark:text-[#FAFAFA]">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-[#E2E8F0]/80 bg-white/85 backdrop-blur-md dark:border-[#27272A]/80 dark:bg-[#09090B]/85">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="focus-visible:outline-none">
            <BrandMark />
          </Link>

          <nav className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex dark:text-zinc-400">
            <a
              href="#ambiguity-radar"
              className="transition-colors hover:text-[#0F172A] dark:hover:text-[#FAFAFA]"
            >
              Ambiguity Radar
            </a>
            <a
              href="#pillars"
              className="transition-colors hover:text-[#0F172A] dark:hover:text-[#FAFAFA]"
            >
              3 Role-Based Views
            </a>
            <Link
              href="/dashboard"
              className="transition-colors hover:text-[#0F172A] dark:hover:text-[#FAFAFA]"
            >
              Workspace
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            <Link
              href="/dashboard"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#6366F1] px-3.5 text-xs font-semibold text-white shadow-sm shadow-[#6366F1]/25 transition-all hover:bg-[#5558E6] sm:text-sm"
            >
              <span>Launch Live Workspace</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-[#E2E8F0] bg-white pt-14 pb-20 dark:border-[#27272A] dark:bg-[#09090B]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-96 bg-[radial-gradient(ellipse_at_top,rgba(99,102,241,0.12),transparent_65%)] dark:bg-[radial-gradient(ellipse_at_top,rgba(99,102,241,0.18),transparent_65%)]"
        />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#6366F1]/25 bg-[#6366F1]/10 px-3 py-1 text-xs font-medium text-[#6366F1]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Client-to-Team Alignment Intelligence</span>
            </div>

            <h1 className="mt-5 text-4xl font-bold tracking-tight text-[#0F172A] sm:text-5xl lg:text-[54px] lg:leading-[1.06] dark:text-[#FAFAFA]">
              Never Disturb a Client Twice.
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-zinc-400">
              Clarix turns messy Google Meet, Zoom, and Microsoft Teams calls into
              one crystal-clear source of truth—catching vague requirements in real
              time, auditing teammate notes against ground truth, and giving late
              attendees a 2-minute catch-up.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/dashboard"
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#6366F1] px-5 text-sm font-semibold text-white shadow-md shadow-[#6366F1]/25 transition-all hover:bg-[#5558E6]"
              >
                <span>Launch Live Workspace</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/dashboard/meeting/fintech-mobile-redesign"
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-5 text-sm font-semibold text-[#0F172A] shadow-xs transition-all hover:border-slate-300 hover:bg-slate-50 dark:border-[#27272A] dark:bg-[#111113] dark:text-[#FAFAFA] dark:hover:border-zinc-700 dark:hover:bg-zinc-900"
              >
                <Radar className="h-4 w-4 text-[#6366F1]" />
                <span>Try Interactive Demo</span>
              </Link>
            </div>

            <div className="mt-8 grid grid-cols-3 gap-4 border-t border-[#E2E8F0] pt-6 dark:border-[#27272A]">
              <div>
                <p className="font-mono text-2xl font-bold text-[#0F172A] dark:text-[#FAFAFA]">
                  100%
                </p>
                <p className="text-xs text-slate-500 dark:text-zinc-400">
                  Transcript-grounded answers
                </p>
              </div>
              <div>
                <p className="font-mono text-2xl font-bold text-[#10B981]">
                  3.4x
                </p>
                <p className="text-xs text-slate-500 dark:text-zinc-400">
                  Fewer follow-up emails
                </p>
              </div>
              <div>
                <p className="font-mono text-2xl font-bold text-[#6366F1]">
                  2 min
                </p>
                <p className="text-xs text-slate-500 dark:text-zinc-400">
                  50% → 100% catch-up
                </p>
              </div>
            </div>
          </div>

          {/* Interactive Live Ambiguity Preview Card */}
          <div id="ambiguity-radar" className="lg:col-span-6">
            <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 shadow-xl shadow-slate-900/5 sm:p-5 dark:border-[#27272A] dark:bg-[#111113] dark:shadow-black/40">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-3.5 dark:border-[#27272A]">
                <div className="flex items-center gap-2">
                  <span className="flex h-2.5 w-2.5 rounded-full bg-[#F59E0B] ring-4 ring-[#F59E0B]/20" />
                  <span className="text-xs font-semibold tracking-wide text-[#0F172A] uppercase dark:text-[#FAFAFA]">
                    Live Ambiguity Radar Preview
                  </span>
                </div>
                <span className="rounded-md bg-white px-2 py-0.5 font-mono text-[11px] text-slate-500 ring-1 ring-[#E2E8F0] dark:bg-zinc-900 dark:text-zinc-400 dark:ring-[#27272A]">
                  {selectedSample.platform} • [{selectedSample.timestamp}]
                </span>
              </div>

              {/* Sample Quote Selector */}
              <div className="mt-3.5 flex flex-wrap gap-1.5">
                {LIVE_RADAR_SAMPLES.map((sample) => {
                  const active = sample.id === selectedSample.id;
                  return (
                    <button
                      key={sample.id}
                      type="button"
                      onClick={() => setSelectedSample(sample)}
                      className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-all ${
                        active
                          ? 'bg-[#6366F1] text-white shadow-xs'
                          : 'bg-white text-slate-600 ring-1 ring-[#E2E8F0] hover:bg-slate-50 dark:bg-zinc-900 dark:text-zinc-400 dark:ring-[#27272A] dark:hover:text-zinc-200'
                      }`}
                    >
                      Flag: &ldquo;{sample.trigger}&rdquo;
                    </button>
                  );
                })}
              </div>

              {/* Detected Quote */}
              <div className="mt-4 rounded-xl border border-[#F59E0B]/30 bg-amber-50/70 p-4 dark:border-[#F59E0B]/25 dark:bg-[#F59E0B]/10">
                <div className="flex items-center justify-between text-xs text-amber-800 dark:text-amber-300">
                  <span className="font-medium">{selectedSample.speaker}</span>
                  <span className="inline-flex items-center gap-1 font-mono font-semibold">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    Vague Scope Signal
                  </span>
                </div>
                <p className="mt-2 text-sm font-medium text-[#0F172A] dark:text-[#FAFAFA]">
                  {selectedSample.quote}
                </p>
              </div>

              {/* Risk + Suggested Clarification */}
              <div className="mt-3.5 space-y-3 rounded-xl border border-[#E2E8F0] bg-white p-4 dark:border-[#27272A] dark:bg-[#09090B]">
                <div>
                  <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase dark:text-zinc-400">
                    Why This Causes Rework
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-zinc-300">
                    {selectedSample.risk}
                  </p>
                </div>

                <div className="border-t border-[#E2E8F0] pt-3 dark:border-[#27272A]">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[11px] font-semibold tracking-wider text-[#6366F1] uppercase">
                      Ask Before Hanging Up
                    </p>
                    <button
                      type="button"
                      onClick={handleCopyQuestion}
                      className="inline-flex items-center gap-1 rounded-md bg-[#6366F1]/10 px-2.5 py-1 text-[11px] font-semibold text-[#6366F1] transition-colors hover:bg-[#6366F1]/20"
                    >
                      {copied ? (
                        <>
                          <Check className="h-3 w-3" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          Copy Question
                        </>
                      )}
                    </button>
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed font-medium text-[#0F172A] dark:text-[#FAFAFA]">
                    &ldquo;{selectedSample.question}&rdquo;
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Platform Compatibility Bar */}
      <section className="border-b border-[#E2E8F0] bg-[#F8FAFC] py-7 dark:border-[#27272A] dark:bg-[#09090B]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-center text-xs font-semibold tracking-widest text-slate-500 uppercase dark:text-zinc-500">
            Zero-Friction Capture Across Every Client Call Stack
          </p>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {PLATFORMS.map((platform) => (
              <div
                key={platform.name}
                className="flex items-center justify-center gap-2.5 rounded-xl border border-[#E2E8F0] bg-white px-4 py-3 text-slate-700 dark:border-[#27272A] dark:bg-[#111113] dark:text-zinc-300"
              >
                <Video className="h-4 w-4 text-slate-400 dark:text-zinc-500" />
                <div className="text-left">
                  <p className="text-xs font-semibold">{platform.name}</p>
                  <p className="text-[10px] text-slate-500 dark:text-zinc-500">
                    {platform.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive 3-Pillar Showcase */}
      <section id="pillars" className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="font-mono text-xs font-semibold tracking-widest text-[#6366F1] uppercase">
              One Intelligence Engine • Three Role-Based Views
            </span>
            <h2 className="mt-2.5 text-3xl font-bold tracking-tight sm:text-4xl">
              Built for Every Seat in the Client Call
            </h2>
            <p className="mt-3 text-sm text-slate-600 sm:text-base dark:text-zinc-400">
              Account Leads get a crisp brief. Hosts verify teammate notes.
              Multitasking engineers catch up in 120 seconds flat.
            </p>
          </div>

          {/* Pillar Switcher */}
          <div className="mt-10 flex flex-wrap justify-center gap-2">
            {[
              {
                id: 'brief' as const,
                label: '1. Client-to-Execution Brief',
                icon: FileText,
              },
              {
                id: 'audit' as const,
                label: '2. Host Alignment Audit',
                icon: ShieldCheck,
              },
              {
                id: 'catchup' as const,
                label: '3. 50% → 100% Instant Catch-Up',
                icon: MessageSquareText,
              },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activePillar === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActivePillar(tab.id)}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-[#6366F1] text-white shadow-md shadow-[#6366F1]/20'
                      : 'border border-[#E2E8F0] bg-white text-slate-600 hover:bg-slate-50 dark:border-[#27272A] dark:bg-[#111113] dark:text-zinc-300 dark:hover:bg-zinc-900'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Pillar Visual Preview */}
          <div className="mt-8 rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm sm:p-8 dark:border-[#27272A] dark:bg-[#111113]">
            {activePillar === 'brief' && (
              <div className="grid items-center gap-8 lg:grid-cols-12">
                <div className="lg:col-span-5">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#6366F1]/10 px-2.5 py-1 text-xs font-semibold text-[#6366F1]">
                    <Layers className="h-3.5 w-3.5" /> Core Engine
                  </span>
                  <h3 className="mt-3 text-2xl font-bold tracking-tight">
                    1-Page Source of Truth + Ambiguity Radar
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-zinc-400">
                    Stop digging through 54-minute transcripts. Clarix extracts
                    P0 requirements, immovable compliance deadlines, budget
                    caps, and flags subjective client phrases with ready-to-send
                    clarification questions.
                  </p>
                  <div className="mt-6">
                    <Link
                      href="/dashboard/meeting/fintech-mobile-redesign"
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6366F1] hover:underline"
                    >
                      Explore VeloPay Brief in Live Workspace
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-2 lg:col-span-7">
                  <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 dark:border-[#27272A] dark:bg-[#09090B]">
                    <p className="text-xs font-semibold text-[#10B981]">
                      CONFIRMED P0 REQUIREMENT
                    </p>
                    <p className="mt-1.5 text-sm font-semibold">
                      Apple Pay & Google Pay Tokenization
                    </p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">
                      Promoted to Phase 1 before May 12 compliance freeze.
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#F59E0B]/30 bg-amber-50/60 p-4 dark:border-[#F59E0B]/25 dark:bg-[#F59E0B]/10">
                    <p className="text-xs font-semibold text-[#D97706] dark:text-[#FBBF24]">
                      AMBIGUITY CAUGHT [12:09]
                    </p>
                    <p className="mt-1.5 text-sm font-semibold">
                      &ldquo;Keep Phase 1 lean&rdquo;
                    </p>
                    <p className="mt-1 text-xs text-slate-600 dark:text-zinc-300">
                      Conflicts with Apple Pay bridge scope under $145K cap.
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 sm:col-span-2 dark:border-[#27272A] dark:bg-[#09090B]">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-500 uppercase dark:text-zinc-400">
                        Hard Compliance Deadline
                      </span>
                      <span className="rounded bg-[#F43F5E]/10 px-2 py-0.5 font-mono text-xs font-semibold text-[#F43F5E]">
                        May 12, 2027
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs text-slate-600 dark:text-zinc-300">
                      Sponsor bank KYC & SOC 2 code freeze locked by Elena
                      Rostova [26:50].
                    </p>
                  </div>
                </div>
              </div>
            )}

            {activePillar === 'audit' && (
              <div className="grid items-center gap-8 lg:grid-cols-12">
                <div className="lg:col-span-5">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F43F5E]/10 px-2.5 py-1 text-xs font-semibold text-[#F43F5E]">
                    <ShieldCheck className="h-3.5 w-3.5" /> Host / PM View
                  </span>
                  <h3 className="mt-3 text-2xl font-bold tracking-tight">
                    Cross-Check Teammate Notes Against Ground Truth
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-zinc-400">
                    When you are leading a high-stakes client call, you cannot
                    verify whether a junior PM captured dates and budgets
                    accurately. Paste their notes to expose missed items and
                    silent contradictions immediately.
                  </p>
                  <div className="mt-6">
                    <Link
                      href="/dashboard/meeting/fintech-mobile-redesign?tab=audit"
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6366F1] hover:underline"
                    >
                      Run Host Alignment Audit Demo
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
                <div className="space-y-3 lg:col-span-7">
                  <div className="flex items-center justify-between rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 dark:border-[#27272A] dark:bg-[#09090B]">
                    <div>
                      <p className="text-xs text-slate-500 dark:text-zinc-400">
                        Alignment Audit Score
                      </p>
                      <p className="mt-0.5 text-sm font-semibold">
                        Liam Chen’s Kickoff Notes vs. Transcript
                      </p>
                    </div>
                    <span className="rounded-xl bg-[#F59E0B]/15 px-3.5 py-2 font-mono text-lg font-bold text-[#D97706] dark:text-[#FBBF24]">
                      62% Aligned
                    </span>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-xl border border-[#10B981]/30 bg-emerald-50/50 p-3.5 dark:bg-[#10B981]/10">
                      <p className="flex items-center gap-1.5 text-xs font-semibold text-[#059669] dark:text-[#34D399]">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Verified Fact
                      </p>
                      <p className="mt-1 text-xs text-slate-700 dark:text-zinc-300">
                        Virtual debit card freeze & spending limits match [14:42].
                      </p>
                    </div>
                    <div className="rounded-xl border border-[#F43F5E]/30 bg-rose-50/50 p-3.5 dark:bg-[#F43F5E]/10">
                      <p className="flex items-center gap-1.5 text-xs font-semibold text-[#E11D48] dark:text-[#FB7185]">
                        <XCircle className="h-3.5 w-3.5" /> Misheard Conflict
                      </p>
                      <p className="mt-1 text-xs text-slate-700 dark:text-zinc-300">
                        Notes say May 20 & $165K. Client said May 12 & $145K.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activePillar === 'catchup' && (
              <div className="grid items-center gap-8 lg:grid-cols-12">
                <div className="lg:col-span-5">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#10B981]/10 px-2.5 py-1 text-xs font-semibold text-[#10B981]">
                    <Users className="h-3.5 w-3.5" /> Attendee View
                  </span>
                  <h3 className="mt-3 text-2xl font-bold tracking-tight">
                    50% to 100% Catch-Up With Exact Citations
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-zinc-400">
                    Joined late, fatigued, or multitasking? Read the 2-minute
                    executive breakdown and interrogate the call via
                    Transcript-Grounded Q&A—with clickable `[MM:SS]` citations.
                  </p>
                  <div className="mt-6">
                    <Link
                      href="/dashboard/meeting/fintech-mobile-redesign?tab=catchup"
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6366F1] hover:underline"
                    >
                      Open 2-Minute Catch-Up Assistant
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
                <div className="space-y-3 lg:col-span-7">
                  <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 dark:border-[#27272A] dark:bg-[#09090B]">
                    <p className="text-xs font-semibold text-[#6366F1]">
                      PROMPT: &ldquo;Were there any red flags on analytics?&rdquo;
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-slate-700 dark:text-zinc-300">
                      Elena Rostova explicitly prohibited Mixpanel and session
                      replay SDKs from logging PII or partial card numbers.
                    </p>
                    <span className="mt-2.5 inline-flex items-center gap-1 rounded-md bg-[#6366F1]/10 px-2 py-0.5 font-mono text-[11px] font-medium text-[#6366F1]">
                      <Clock className="h-3 w-3" /> [29:40] Elena Rostova
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Footer CTA */}
      <footer className="border-t border-[#E2E8F0] bg-white py-10 dark:border-[#27272A] dark:bg-[#111113]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6 lg:px-8">
          <BrandMark />
          <p className="text-xs text-slate-500 dark:text-zinc-400">
            Clarix — Client-to-Team Alignment Platform across Meet, Zoom & Teams.
          </p>
          <div className="flex items-center gap-4 text-xs font-medium">
            <Link
              href="/dashboard"
              className="text-slate-600 hover:text-[#6366F1] dark:text-zinc-400"
            >
              Dashboard
            </Link>
            <Link
              href="/dashboard/new"
              className="text-slate-600 hover:text-[#6366F1] dark:text-zinc-400"
            >
              New Capture
            </Link>
            <Link
              href="/dashboard/meeting/fintech-mobile-redesign"
              className="text-[#6366F1] hover:underline"
            >
              Live Demo
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
