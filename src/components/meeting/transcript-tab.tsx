'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import { TranscriptLine, TranscriptTag } from '@/types/clarix';
import { SurfaceCard } from '@/components/ui-primitives';

const TAG_META: Record<
  TranscriptTag,
  { label: string; badgeClass: string; rowClass: string }
> = {
  requirement: {
    label: 'Requirement',
    badgeClass: 'bg-[#6366F1]/10 text-[#6366F1]',
    rowClass: 'border-l-[#6366F1]',
  },
  deadline: {
    label: 'Deadline',
    badgeClass: 'bg-[#F43F5E]/10 text-[#F43F5E]',
    rowClass: 'border-l-[#F43F5E]',
  },
  ambiguity: {
    label: 'Ambiguity',
    badgeClass: 'bg-[#F59E0B]/15 text-[#D97706] dark:text-[#FBBF24]',
    rowClass: 'border-l-[#F59E0B]',
  },
  decision: {
    label: 'Decision',
    badgeClass: 'bg-[#10B981]/10 text-[#059669] dark:text-[#34D399]',
    rowClass: 'border-l-[#10B981]',
  },
  budget: {
    label: 'Budget',
    badgeClass: 'bg-sky-500/10 text-sky-600 dark:text-sky-400',
    rowClass: 'border-l-sky-500',
  },
};

export function TranscriptViewer({
  transcript,
  highlightedTimestamp,
}: {
  transcript: TranscriptLine[];
  highlightedTimestamp?: string | null;
}) {
  const [search, setSearch] = useState('');
  const [tagFilter, setTagFilter] = useState<'all' | TranscriptTag>('all');
  const lineRefs = useRef<Record<string, HTMLDivElement | null>>({});

  useEffect(() => {
    if (!highlightedTimestamp) return;
    const el = lineRefs.current[highlightedTimestamp];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [highlightedTimestamp]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return transcript.filter((line) => {
      const matchesTag = tagFilter === 'all' || line.tag === tagFilter;
      const matchesQuery =
        !q ||
        line.text.toLowerCase().includes(q) ||
        line.speaker.toLowerCase().includes(q) ||
        line.timestamp.includes(q);
      return matchesTag && matchesQuery;
    });
  }, [transcript, search, tagFilter]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search speaker, keyword, or timestamp..."
            className="h-9 w-full rounded-xl border border-[#E2E8F0] bg-white pr-3 pl-8 text-xs focus:border-[#6366F1] focus:outline-none dark:border-[#27272A] dark:bg-[#09090B]"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(
            ['all', 'requirement', 'deadline', 'ambiguity', 'decision'] as const
          ).map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setTagFilter(tag)}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-medium capitalize transition-colors ${
                tagFilter === tag
                  ? 'bg-[#6366F1] text-white'
                  : 'border border-[#E2E8F0] bg-white text-slate-600 hover:bg-slate-50 dark:border-[#27272A] dark:bg-[#09090B] dark:text-zinc-400'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2.5">
        {filtered.map((line) => {
          const isHighlighted = highlightedTimestamp === line.timestamp;
          const meta = line.tag ? TAG_META[line.tag] : null;
          return (
            <div
              key={line.id}
              ref={(el) => {
                lineRefs.current[line.timestamp] = el;
              }}
              className={`rounded-xl border border-l-4 p-3.5 transition-all ${
                isHighlighted
                  ? 'border-[#6366F1] bg-[#6366F1]/10 ring-2 ring-[#6366F1]/30'
                  : `border-[#E2E8F0] bg-white dark:border-[#27272A] dark:bg-[#111113] ${
                      meta ? meta.rowClass : 'border-l-transparent'
                    }`
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-700 dark:bg-zinc-800 dark:text-zinc-200">
                    [{line.timestamp}]
                  </span>
                  <span className="text-xs font-semibold">{line.speaker}</span>
                  {line.role && (
                    <span className="text-[11px] text-slate-500 dark:text-zinc-400">
                      • {line.role}
                    </span>
                  )}
                </div>
                {meta && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${meta.badgeClass}`}
                  >
                    {meta.label}
                  </span>
                )}
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-700 dark:text-zinc-300">
                {line.text}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function TranscriptTab({
  transcript,
  highlightedTimestamp,
}: {
  transcript: TranscriptLine[];
  highlightedTimestamp?: string | null;
}) {
  return (
    <SurfaceCard className="p-5">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold">
            Ground-Truth Speaker-Diarized Transcript
          </h2>
          <p className="text-xs text-slate-500 dark:text-zinc-400">
            Color-coded inline highlights for requirements, deadlines, and
            ambiguities.
          </p>
        </div>
        <span className="font-mono text-xs text-slate-400">
          {transcript.length} utterances
        </span>
      </div>
      <TranscriptViewer
        transcript={transcript}
        highlightedTimestamp={highlightedTimestamp}
      />
    </SurfaceCard>
  );
}

export function TranscriptDrawer({
  open,
  onClose,
  transcript,
  highlightedTimestamp,
}: {
  open: boolean;
  onClose: () => void;
  transcript: TranscriptLine[];
  highlightedTimestamp: string | null;
}) {
  if (!open) return null;

  return (
    <div className="no-print fixed inset-0 z-50 flex justify-end">
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/50 backdrop-blur-xs"
      />
      <div className="relative z-10 flex h-full w-full max-w-xl flex-col border-l border-[#E2E8F0] bg-[#F8FAFC] shadow-2xl dark:border-[#27272A] dark:bg-[#09090B]">
        <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-white px-5 py-4 dark:border-[#27272A] dark:bg-[#111113]">
          <div>
            <h2 className="text-sm font-semibold">
              Ground-Truth Transcript Drawer
            </h2>
            {highlightedTimestamp && (
              <p className="font-mono text-[11px] text-[#6366F1]">
                Focused citation: [{highlightedTimestamp}]
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close transcript drawer"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-5">
          <TranscriptViewer
            transcript={transcript}
            highlightedTimestamp={highlightedTimestamp}
          />
        </div>
      </div>
    </div>
  );
}
