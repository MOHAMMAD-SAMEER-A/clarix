'use client';

import React, { useState } from 'react';
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  Clock,
  ListChecks,
  Loader2,
  Send,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { ChatMessage, Meeting } from '@/types/clarix';
import { SurfaceCard } from '@/components/ui-primitives';
import { useClarixStore, useToast } from '@/components/providers';

interface CatchUpTabProps {
  meeting: Meeting;
  onJumpToTimestamp: (timestamp: string) => void;
}

const QUICK_PROMPTS = [
  'What did the client say about budget?',
  'What are my action items?',
  'Were there any red flags?',
  'What are the hard deadlines?',
];

export function CatchUpTab({ meeting, onJumpToTimestamp }: CatchUpTabProps) {
  const { appendChatMessages } = useClarixStore();
  const { toast } = useToast();
  const [question, setQuestion] = useState('');
  const [isSending, setIsSending] = useState(false);

  const chatHistory: ChatMessage[] = meeting.chatHistory || [
    {
      id: 'welcome',
      role: 'assistant',
      content: `Ask me anything about "${meeting.title}". Every answer is grounded strictly in the speaker-diarized transcript with exact [MM:SS] citations.`,
      createdAt: meeting.date,
    },
  ];

  const askQuestion = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || isSending) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: trimmed,
      createdAt: new Date().toISOString(),
    };

    setQuestion('');
    setIsSending(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          meetingTitle: meeting.title,
          transcript: meeting.transcript,
          question: trimmed,
        }),
      });
      const data = (await response.json()) as {
        message?: ChatMessage;
        error?: string;
      };

      if (!response.ok || !data.message) {
        throw new Error(data.error || 'Chat failed');
      }

      appendChatMessages(meeting.id, [userMsg, data.message]);
    } catch (err) {
      toast({
        title: 'Q&A request failed',
        description: err instanceof Error ? err.message : 'Please try again.',
        variant: 'warning',
      });
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Left 7 cols: 2-Minute Catch-Up Brief & Key Decisions Timeline */}
      <div className="space-y-5 lg:col-span-7">
        <SurfaceCard className="p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[#10B981] uppercase">
              <Sparkles className="h-3.5 w-3.5" />
              What Did I Miss? — 2-Minute Brief
            </span>
            <span className="font-mono text-[11px] text-slate-400">
              50% → 100% Catch-Up
            </span>
          </div>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-700 dark:text-zinc-200">
            {meeting.catchUp.twoMinuteSummary}
          </p>
        </SurfaceCard>

        {/* Decisions Made */}
        <SurfaceCard className="p-5">
          <h3 className="flex items-center gap-2 text-sm font-semibold">
            <CheckCircle2 className="h-4 w-4 text-[#10B981]" />
            Decisions Made
          </h3>
          <div className="mt-3 space-y-2.5">
            {meeting.catchUp.decisionsMade.map((dec) => (
              <div
                key={dec.id}
                className="flex items-start justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 dark:border-[#27272A] dark:bg-[#09090B]"
              >
                <div>
                  <p className="text-xs leading-relaxed font-medium">
                    {dec.text}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500 dark:text-zinc-400">
                    Confirmed by {dec.speaker}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onJumpToTimestamp(dec.timestamp)}
                  className="shrink-0 rounded-md bg-[#6366F1]/10 px-2 py-0.5 font-mono text-[11px] text-[#6366F1] hover:bg-[#6366F1]/20"
                >
                  [{dec.timestamp}]
                </button>
              </div>
            ))}
          </div>
        </SurfaceCard>

        {/* Things Assigned to You / Team */}
        <SurfaceCard className="p-5">
          <h3 className="flex items-center gap-2 text-sm font-semibold">
            <UserCheck className="h-4 w-4 text-[#6366F1]" />
            Things Assigned to You & Team
          </h3>
          <div className="mt-3 space-y-2.5">
            {meeting.catchUp.assignedToYou.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 dark:border-[#27272A] dark:bg-[#09090B]"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold">{item.task}</p>
                  <p className="mt-0.5 text-[11px] text-slate-500 dark:text-zinc-400">
                    {item.owner} • Due {item.due}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onJumpToTimestamp(item.timestamp)}
                  className="rounded-md bg-[#6366F1]/10 px-2 py-0.5 font-mono text-[11px] text-[#6366F1] hover:bg-[#6366F1]/20"
                >
                  [{item.timestamp}]
                </button>
              </div>
            ))}
          </div>
        </SurfaceCard>

        {/* Tension / Risk Moments + Timeline */}
        <div className="grid gap-4 sm:grid-cols-2">
          <SurfaceCard className="p-5">
            <h3 className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#F59E0B] uppercase">
              <AlertTriangle className="h-3.5 w-3.5" />
              Tension & Risk Moments
            </h3>
            <div className="mt-3 space-y-3">
              {meeting.catchUp.tensionRiskMoments.map((t) => (
                <div
                  key={t.id}
                  className="rounded-xl border border-[#F59E0B]/25 bg-amber-50/40 p-3 dark:bg-[#F59E0B]/10"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold">{t.title}</p>
                    <button
                      type="button"
                      onClick={() => onJumpToTimestamp(t.timestamp)}
                      className="font-mono text-[11px] text-[#6366F1] hover:underline"
                    >
                      [{t.timestamp}]
                    </button>
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-600 dark:text-zinc-300">
                    {t.detail}
                  </p>
                </div>
              ))}
            </div>
          </SurfaceCard>

          <SurfaceCard className="p-5">
            <h3 className="flex items-center gap-2 text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-zinc-400">
              <ListChecks className="h-3.5 w-3.5 text-[#6366F1]" />
              Key Decisions Timeline
            </h3>
            <div className="mt-3 space-y-3 border-l border-[#E2E8F0] pl-3.5 dark:border-[#27272A]">
              {meeting.catchUp.keyDecisionsTimeline.map((ev) => (
                <div key={ev.id} className="relative">
                  <span className="absolute top-1.5 -left-[19px] h-2 w-2 rounded-full bg-[#6366F1]" />
                  <button
                    type="button"
                    onClick={() => onJumpToTimestamp(ev.timestamp)}
                    className="font-mono text-[11px] font-semibold text-[#6366F1] hover:underline"
                  >
                    [{ev.timestamp}] {ev.label}
                  </button>
                  <p className="mt-0.5 text-[11px] text-slate-600 dark:text-zinc-400">
                    {ev.detail}
                  </p>
                </div>
              ))}
            </div>
          </SurfaceCard>
        </div>
      </div>

      {/* Right 5 cols: Transcript-Grounded Q&A Assistant */}
      <div className="lg:col-span-5">
        <SurfaceCard className="sticky top-22 flex h-[640px] flex-col overflow-hidden">
          <div className="border-b border-[#E2E8F0] p-4 dark:border-[#27272A]">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#6366F1]/15 text-[#6366F1]">
                <Bot className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-sm font-semibold">
                  Transcript-Grounded Q&A
                </h2>
                <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                  Answers strictly from call audio with clickable citations
                </p>
              </div>
            </div>

            {/* Quick Prompt Chips */}
            <div className="mt-3 flex flex-wrap gap-1.5">
              {QUICK_PROMPTS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  disabled={isSending}
                  onClick={() => askQuestion(chip)}
                  className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-[11px] font-medium text-slate-700 transition-colors hover:border-[#6366F1]/50 hover:text-[#6366F1] dark:border-[#27272A] dark:bg-[#09090B] dark:text-zinc-300"
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-3 overflow-y-auto p-4">
            {chatHistory.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.role === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[92%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-line ${
                    msg.role === 'user'
                      ? 'bg-[#6366F1] text-white'
                      : 'border border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A] dark:border-[#27272A] dark:bg-[#09090B] dark:text-zinc-200'
                  }`}
                >
                  {msg.content}

                  {msg.citations && msg.citations.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-slate-200/80 pt-2 dark:border-zinc-800">
                      {msg.citations.map((cit, idx) => (
                        <button
                          key={`${cit.timestamp}-${idx}`}
                          type="button"
                          onClick={() => onJumpToTimestamp(cit.timestamp)}
                          title={`Jump to "${cit.quote}"`}
                          className="inline-flex items-center gap-1 rounded-md bg-[#6366F1]/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#6366F1] transition-colors hover:bg-[#6366F1]/20"
                        >
                          <Clock className="h-2.5 w-2.5" />
                          [{cit.timestamp}] {cit.speaker}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {isSending && (
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-zinc-400">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[#6366F1]" />
                Searching ground-truth transcript...
              </div>
            )}
          </div>

          {/* Input Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              askQuestion(question);
            }}
            className="flex items-center gap-2 border-t border-[#E2E8F0] p-3 dark:border-[#27272A]"
          >
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask strictly from this meeting..."
              className="h-9 flex-1 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-xs focus:border-[#6366F1] focus:outline-none dark:border-[#27272A] dark:bg-[#09090B]"
            />
            <button
              type="submit"
              disabled={isSending || !question.trim()}
              aria-label="Send question"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#6366F1] text-white transition-colors hover:bg-[#5558E6] disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </SurfaceCard>
      </div>
    </div>
  );
}
