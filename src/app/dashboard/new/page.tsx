'use client';

import React, { Suspense, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  CheckCircle2,
  FileText,
  Link2,
  Loader2,
  Radar,
  Sparkles,
  Upload,
  Video,
} from 'lucide-react';
import { WorkspaceShell } from '@/components/workspace-shell';
import { useClarixStore, useToast } from '@/components/providers';
import { SurfaceCard } from '@/components/ui-primitives';
import { SAMPLE_NEW_TRANSCRIPT } from '@/data/seed-meetings';
import { Meeting, MeetingPlatform } from '@/types/clarix';

type IngestionMode = 'paste' | 'connector';

const BOT_PIPELINE_STEPS = [
  'Joining Call & Verifying Diarization',
  'Transcribing Ground-Truth Audio Stream',
  'Extracting Requirements & Hard Deadlines',
  'Scanning Ambiguities & Building Catch-Up',
];

function NewMeetingContent() {
  const router = useRouter();
  const { addMeeting } = useClarixStore();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [mode, setMode] = useState<IngestionMode>('paste');
  const [title, setTitle] = useState('');
  const [clientName, setClientName] = useState('');
  const [platform, setPlatform] = useState<MeetingPlatform>('Google Meet');
  const [meetingUrl, setMeetingUrl] = useState(
    'https://meet.google.com/clx-helios-sync'
  );
  const [rawTranscript, setRawTranscript] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [pipelineStep, setPipelineStep] = useState<number>(-1);

  const loadSampleCall = () => {
    setTitle('HIPAA Patient Intake Portal — Architecture Discovery');
    setClientName('Helios Health');
    setPlatform('Google Meet');
    setRawTranscript(SAMPLE_NEW_TRANSCRIPT);
    toast({
      title: 'Sample B2B call loaded',
      description: 'Helios Health discovery transcript ready for AI extraction.',
      variant: 'info',
    });
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setRawTranscript(text);
    if (!title) {
      setTitle(file.name.replace(/\.(txt|vtt)$/i, '').replace(/[_-]+/g, ' '));
    }
    toast({
      title: `Loaded ${file.name}`,
      description: `${text.split('\n').length} lines imported for analysis.`,
    });
  };

  const runAnalysis = async (transcriptToAnalyze: string, callTitle: string, client: string) => {
    setIsAnalyzing(true);
    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: callTitle,
          clientName: client || 'Client Team',
          platform,
          rawTranscript: transcriptToAnalyze,
        }),
      });

      const data = (await response.json()) as {
        meeting?: Meeting;
        sourceEngine?: 'gemini' | 'deterministic';
        error?: string;
      };

      if (!response.ok || !data.meeting) {
        throw new Error(data.error || 'Analysis failed.');
      }

      addMeeting(data.meeting);
      toast({
        title: 'Client-to-Execution Brief Ready',
        description:
          data.sourceEngine === 'gemini'
            ? 'Analyzed with Gemini 2.5 Flash.'
            : 'Analyzed with Clarix Smart Deterministic Engine.',
      });
      router.push(`/dashboard/meeting/${data.meeting.id}`);
    } catch (err) {
      toast({
        title: 'Could not analyze transcript',
        description:
          err instanceof Error ? err.message : 'Please check your input.',
        variant: 'warning',
      });
      setIsAnalyzing(false);
      setPipelineStep(-1);
    }
  };

  const handleSubmitPaste = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !rawTranscript.trim()) {
      toast({
        title: 'Missing fields',
        description: 'Provide a meeting title and transcript text (or load the sample).',
        variant: 'warning',
      });
      return;
    }
    await runAnalysis(rawTranscript, title.trim(), clientName.trim());
  };

  const handleSimulatedBotCapture = async (e: React.FormEvent) => {
    e.preventDefault();
    const effectiveTitle =
      title.trim() || 'Live Connector Sync — Helios Health Discovery';
    const effectiveClient = clientName.trim() || 'Helios Health';
    const effectiveTranscript = rawTranscript.trim() || SAMPLE_NEW_TRANSCRIPT;

    setIsAnalyzing(true);
    for (let i = 0; i < BOT_PIPELINE_STEPS.length; i++) {
      setPipelineStep(i);
      await new Promise((res) => setTimeout(res, 650));
    }

    await runAnalysis(effectiveTranscript, effectiveTitle, effectiveClient);
  };

  return (
    <WorkspaceShell
      title="New Meeting Capture"
      subtitle="Ingest transcripts from Google Meet, Zoom, or Microsoft Teams"
      headerRight={
        <Link
          href="/dashboard"
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-[#27272A] dark:bg-[#111113] dark:text-zinc-200"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back
        </Link>
      }
    >
      <div className="mx-auto max-w-4xl space-y-6">
        {/* Workflow Selector + One-Click Sample Loader */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-xl border border-[#E2E8F0] bg-white p-1 dark:border-[#27272A] dark:bg-[#111113]">
            <button
              type="button"
              onClick={() => setMode('paste')}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-all ${
                mode === 'paste'
                  ? 'bg-[#6366F1] text-white shadow-xs'
                  : 'text-slate-600 hover:text-[#0F172A] dark:text-zinc-400 dark:hover:text-[#FAFAFA]'
              }`}
            >
              <FileText className="h-3.5 w-3.5" />
              Paste / Upload .txt or .vtt
            </button>
            <button
              type="button"
              onClick={() => setMode('connector')}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-all ${
                mode === 'connector'
                  ? 'bg-[#6366F1] text-white shadow-xs'
                  : 'text-slate-600 hover:text-[#0F172A] dark:text-zinc-400 dark:hover:text-[#FAFAFA]'
              }`}
            >
              <Link2 className="h-3.5 w-3.5" />
              Live Meeting Connector
            </button>
          </div>

          <button
            type="button"
            onClick={loadSampleCall}
            disabled={isAnalyzing}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#6366F1]/30 bg-[#6366F1]/10 px-3.5 text-xs font-semibold text-[#6366F1] transition-colors hover:bg-[#6366F1]/20"
          >
            <Sparkles className="h-3.5 w-3.5" />
            One-Click Sample Call Loader
          </button>
        </div>

        {/* WORKFLOW 1: PASTE OR UPLOAD TRANSCRIPT */}
        {mode === 'paste' && (
          <SurfaceCard className="p-6">
            <form onSubmit={handleSubmitPaste} className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300">
                    Meeting Title
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. HIPAA Patient Intake Portal — Discovery"
                    className="mt-1.5 h-10 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm focus:border-[#6366F1] focus:outline-none dark:border-[#27272A] dark:bg-[#09090B]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300">
                    Platform
                  </label>
                  <select
                    value={platform}
                    onChange={(e) =>
                      setPlatform(e.target.value as MeetingPlatform)
                    }
                    className="mt-1.5 h-10 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-sm focus:border-[#6366F1] focus:outline-none dark:border-[#27272A] dark:bg-[#09090B]"
                  >
                    <option value="Google Meet">Google Meet</option>
                    <option value="Zoom">Zoom</option>
                    <option value="Microsoft Teams">Microsoft Teams</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300">
                  Client Organization
                </label>
                <input
                  type="text"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="e.g. Helios Health"
                  className="mt-1.5 h-10 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm focus:border-[#6366F1] focus:outline-none dark:border-[#27272A] dark:bg-[#09090B]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300">
                    Transcript (.txt, .vtt, or speaker-diarized paste)
                  </label>
                  <div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".txt,.vtt"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-[#27272A] dark:bg-[#09090B] dark:text-zinc-300"
                    >
                      <Upload className="h-3.5 w-3.5 text-[#6366F1]" />
                      Upload .txt / .vtt
                    </button>
                  </div>
                </div>
                <textarea
                  rows={10}
                  value={rawTranscript}
                  onChange={(e) => setRawTranscript(e.target.value)}
                  placeholder="[00:42] Client VP: We need the intake portal live before Q2 onboarding..."
                  className="mt-2 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 font-mono text-xs leading-relaxed focus:border-[#6366F1] focus:outline-none dark:border-[#27272A] dark:bg-[#09090B]"
                />
              </div>

              <div className="flex items-center justify-between border-t border-[#E2E8F0] pt-4 dark:border-[#27272A]">
                <p className="text-xs text-slate-500 dark:text-zinc-400">
                  Extracts Client Brief, Ambiguity Radar flags, and Q&A index.
                </p>
                <button
                  type="submit"
                  disabled={isAnalyzing}
                  className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#6366F1] px-5 text-sm font-semibold text-white shadow-sm shadow-[#6366F1]/25 transition-all hover:bg-[#5558E6] disabled:opacity-60"
                >
                  {isAnalyzing ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Analyzing Transcript...
                    </>
                  ) : (
                    <>
                      <Radar className="h-4 w-4" />
                      Generate Alignment Brief
                    </>
                  )}
                </button>
              </div>
            </form>
          </SurfaceCard>
        )}

        {/* WORKFLOW 2: PLATFORM CONNECTOR & SIMULATED BOT CAPTURE */}
        {mode === 'connector' && (
          <SurfaceCard className="p-6">
            <form onSubmit={handleSimulatedBotCapture} className="space-y-5">
              <div>
                <p className="text-sm font-semibold">
                  Dispatch Clarix Capture Bot to Live Call
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">
                  Connect Google Meet, Zoom, or Microsoft Teams to transcribe in
                  real time and run the Ambiguity Radar before the call ends.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                {(['Google Meet', 'Zoom', 'Microsoft Teams'] as const).map(
                  (plat) => {
                    const active = platform === plat;
                    return (
                      <button
                        key={plat}
                        type="button"
                        onClick={() => {
                          setPlatform(plat);
                          setMeetingUrl(
                            plat === 'Google Meet'
                              ? 'https://meet.google.com/clx-helios-sync'
                              : plat === 'Zoom'
                              ? 'https://us06web.zoom.us/j/89420148211'
                              : 'https://teams.microsoft.com/l/meetup-join/clarix-sync'
                          );
                        }}
                        className={`flex items-center gap-2.5 rounded-xl border p-3 text-left transition-all ${
                          active
                            ? 'border-[#6366F1] bg-[#6366F1]/10 text-[#6366F1]'
                            : 'border-[#E2E8F0] bg-[#F8FAFC] text-slate-700 hover:border-slate-300 dark:border-[#27272A] dark:bg-[#09090B] dark:text-zinc-300'
                        }`}
                      >
                        <Video className="h-4 w-4 shrink-0" />
                        <span className="text-xs font-semibold">{plat}</span>
                      </button>
                    );
                  }
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300">
                    Meeting Invite URL
                  </label>
                  <input
                    type="url"
                    required
                    value={meetingUrl}
                    onChange={(e) => setMeetingUrl(e.target.value)}
                    className="mt-1.5 h-10 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 font-mono text-xs focus:border-[#6366F1] focus:outline-none dark:border-[#27272A] dark:bg-[#09090B]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300">
                    Call Title (Optional)
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Helios Health Discovery Call"
                    className="mt-1.5 h-10 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm focus:border-[#6366F1] focus:outline-none dark:border-[#27272A] dark:bg-[#09090B]"
                  />
                </div>
              </div>

              {/* Pipeline Progress */}
              {pipelineStep >= 0 && (
                <div className="space-y-2.5 rounded-xl border border-[#6366F1]/30 bg-[#6366F1]/5 p-4">
                  <p className="text-xs font-semibold text-[#6366F1]">
                    Live Bot Capture Pipeline Active
                  </p>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {BOT_PIPELINE_STEPS.map((stepLabel, idx) => {
                      const done = idx < pipelineStep;
                      const current = idx === pipelineStep;
                      return (
                        <div
                          key={stepLabel}
                          className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs ${
                            done
                              ? 'bg-[#10B981]/10 text-[#10B981]'
                              : current
                              ? 'bg-[#6366F1]/15 font-semibold text-[#6366F1]'
                              : 'bg-white/60 text-slate-400 dark:bg-zinc-900/60 dark:text-zinc-500'
                          }`}
                        >
                          {done ? (
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                          ) : current ? (
                            <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin" />
                          ) : (
                            <span className="h-2 w-2 rounded-full bg-current" />
                          )}
                          <span>{stepLabel}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="flex justify-end border-t border-[#E2E8F0] pt-4 dark:border-[#27272A]">
                <button
                  type="submit"
                  disabled={isAnalyzing}
                  className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#6366F1] px-5 text-sm font-semibold text-white shadow-sm shadow-[#6366F1]/25 hover:bg-[#5558E6] disabled:opacity-60"
                >
                  {isAnalyzing ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Capturing & Analyzing...
                    </>
                  ) : (
                    <>
                      <Video className="h-4 w-4" />
                      Connect Bot & Capture Call
                    </>
                  )}
                </button>
              </div>
            </form>
          </SurfaceCard>
        )}
      </div>
    </WorkspaceShell>
  );
}

export default function NewMeetingPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] text-sm text-slate-500 dark:bg-[#09090B] dark:text-zinc-400">
          Loading meeting ingestion...
        </div>
      }
    >
      <NewMeetingContent />
    </Suspense>
  );
}
