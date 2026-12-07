'use client';

import React, { useEffect, useRef } from 'react';
import { Video, X } from 'lucide-react';
import { MeetingPlatform, MeetingStatus } from '@/types/clarix';

export function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <div className="inline-flex items-center gap-2.5">
      <div className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-[#6366F1] text-white shadow-sm shadow-[#6366F1]/25">
        <svg
          viewBox="0 0 24 24"
          className="h-4 w-4"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 3v18" />
          <path d="M5 8l7-5 7 5" />
          <path d="M5 16l7 5 7-5" />
          <circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none" />
        </svg>
      </div>
      {!compact && (
        <div className="flex items-baseline gap-1.5">
          <span className="text-[15px] font-semibold tracking-tight text-[#0F172A] dark:text-[#FAFAFA]">
            Clarix
          </span>
          <span className="rounded bg-[#6366F1]/10 px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#6366F1]">
            AI
          </span>
        </div>
      )}
    </div>
  );
}

export function PlatformBadge({ platform }: { platform: MeetingPlatform }) {
  const styles: Record<MeetingPlatform, string> = {
    'Google Meet':
      'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-300',
    Zoom: 'border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-900/60 dark:bg-sky-950/50 dark:text-sky-300',
    'Microsoft Teams':
      'border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-900/60 dark:bg-indigo-950/50 dark:text-indigo-300',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${styles[platform]}`}
    >
      <Video className="h-3 w-3" />
      {platform}
    </span>
  );
}

export function StatusBadge({ status }: { status: MeetingStatus }) {
  const styles: Record<MeetingStatus, string> = {
    Aligned:
      'border-[#10B981]/30 bg-[#10B981]/10 text-[#059669] dark:text-[#34D399]',
    'Needs Clarification':
      'border-[#F59E0B]/30 bg-[#F59E0B]/10 text-[#D97706] dark:text-[#FBBF24]',
    'Audit Required':
      'border-[#F43F5E]/30 bg-[#F43F5E]/10 text-[#E11D48] dark:text-[#FB7185]',
  };

  const dotColor: Record<MeetingStatus, string> = {
    Aligned: 'bg-[#10B981]',
    'Needs Clarification': 'bg-[#F59E0B]',
    'Audit Required': 'bg-[#F43F5E]',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${styles[status]}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dotColor[status]}`} />
      {status}
    </span>
  );
}

export function SurfaceCard({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-2xl border border-[#E2E8F0] bg-white shadow-xs dark:border-[#27272A] dark:bg-[#111113] ${className}`}
    >
      {children}
    </div>
  );
}

/**
 * Accessible native <dialog> modal following modern HTML dialog guidelines.
 */
export function NativeModal({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="native-modal-title"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      className="m-auto w-[min(92vw,34rem)] rounded-2xl border border-[#E2E8F0] bg-white p-0 text-[#0F172A] shadow-2xl dark:border-[#27272A] dark:bg-[#111113] dark:text-[#FAFAFA]"
    >
      <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-4 dark:border-[#27272A]">
        <h2
          id="native-modal-title"
          className="text-base font-semibold tracking-tight"
        >
          {title}
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      <div className="p-5">{children}</div>
    </dialog>
  );
}
