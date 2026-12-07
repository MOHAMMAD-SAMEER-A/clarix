'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { ThemeProvider } from 'next-themes';
import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';
import { SEED_MEETINGS } from '@/data/seed-meetings';
import { AuditResult, ChatMessage, Meeting } from '@/types/clarix';

const STORAGE_KEY = 'clarix_meetings_v1';

interface ClarixContextValue {
  meetings: Meeting[];
  isHydrated: boolean;
  getMeetingById: (id: string) => Meeting | undefined;
  addMeeting: (meeting: Meeting) => void;
  updateMeetingAudit: (meetingId: string, audit: AuditResult) => void;
  appendChatMessages: (meetingId: string, messages: ChatMessage[]) => void;
  toggleAmbiguityResolved: (meetingId: string, ambiguityId: string) => void;
  resetDemoData: () => void;
}

const ClarixContext = createContext<ClarixContextValue | null>(null);

interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant?: 'success' | 'warning' | 'info';
}

interface ToastContextValue {
  toast: (item: Omit<ToastItem, 'id'>) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function useClarixStore() {
  const ctx = useContext(ClarixContext);
  if (!ctx) {
    throw new Error('useClarixStore must be used inside Providers');
  }
  return ctx;
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used inside Providers');
  }
  return ctx;
}

function ClarixStoreProvider({ children }: { children: React.ReactNode }) {
  const [meetings, setMeetings] = useState<Meeting[]>(SEED_MEETINGS);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Meeting[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setMeetings(parsed);
        }
      } else {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_MEETINGS));
      }
    } catch {
      // ignore storage errors
    } finally {
      setIsHydrated(true);
    }
  }, []);

  const persist = useCallback((next: Meeting[]) => {
    setMeetings(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  }, []);

  const getMeetingById = useCallback(
    (id: string) => meetings.find((m) => m.id === id),
    [meetings]
  );

  const addMeeting = useCallback(
    (meeting: Meeting) => {
      persist([meeting, ...meetings]);
    },
    [meetings, persist]
  );

  const updateMeetingAudit = useCallback(
    (meetingId: string, audit: AuditResult) => {
      const next = meetings.map((m) =>
        m.id === meetingId
          ? {
              ...m,
              savedAudit: audit,
              status:
                audit.alignmentScore >= 85
                  ? ('Aligned' as const)
                  : m.brief.ambiguities.some((a) => !a.resolved)
                  ? ('Needs Clarification' as const)
                  : ('Audit Required' as const),
            }
          : m
      );
      persist(next);
    },
    [meetings, persist]
  );

  const appendChatMessages = useCallback(
    (meetingId: string, messages: ChatMessage[]) => {
      const next = meetings.map((m) =>
        m.id === meetingId
          ? {
              ...m,
              chatHistory: [...(m.chatHistory || []), ...messages],
            }
          : m
      );
      persist(next);
    },
    [meetings, persist]
  );

  const toggleAmbiguityResolved = useCallback(
    (meetingId: string, ambiguityId: string) => {
      const next = meetings.map((m) => {
        if (m.id !== meetingId) return m;
        const updatedAmbiguities = m.brief.ambiguities.map((a) =>
          a.id === ambiguityId ? { ...a, resolved: !a.resolved } : a
        );
        const unresolvedHigh = updatedAmbiguities.some((a) => !a.resolved);
        return {
          ...m,
          status: unresolvedHigh
            ? ('Needs Clarification' as const)
            : ('Aligned' as const),
          brief: {
            ...m.brief,
            ambiguities: updatedAmbiguities,
          },
        };
      });
      persist(next);
    },
    [meetings, persist]
  );

  const resetDemoData = useCallback(() => {
    persist(SEED_MEETINGS);
  }, [persist]);

  return (
    <ClarixContext.Provider
      value={{
        meetings,
        isHydrated,
        getMeetingById,
        addMeeting,
        updateMeetingAudit,
        appendChatMessages,
        toggleAmbiguityResolved,
        resetDemoData,
      }}
    >
      {children}
    </ClarixContext.Provider>
  );
}

function ToastContainer({
  toasts,
  dismiss,
}: {
  toasts: ToastItem[];
  dismiss: (id: string) => void;
}) {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="no-print pointer-events-none fixed right-4 bottom-4 z-50 flex w-full max-w-sm flex-col gap-2"
    >
      {toasts.map((item) => (
        <div
          key={item.id}
          className="pointer-events-auto flex items-start gap-3 rounded-xl border border-[#E2E8F0] bg-white/95 p-3.5 shadow-lg backdrop-blur-md transition-all dark:border-[#27272A] dark:bg-[#111113]/95"
        >
          {item.variant === 'warning' ? (
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#F59E0B]" />
          ) : item.variant === 'info' ? (
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#6366F1]" />
          ) : (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#10B981]" />
          )}
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-[#0F172A] dark:text-[#FAFAFA]">
              {item.title}
            </p>
            {item.description && (
              <p className="mt-0.5 text-xs text-slate-500 dark:text-zinc-400">
                {item.description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => dismiss(item.id)}
            aria-label="Dismiss notification"
            className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toast = useCallback(
    (item: Omit<ToastItem, 'id'>) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { ...item, id }]);
      setTimeout(() => {
        dismiss(id);
      }, 3600);
    },
    [dismiss]
  );

  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <ToastContext.Provider value={{ toast }}>
        <ClarixStoreProvider>
          {children}
          <ToastContainer toasts={toasts} dismiss={dismiss} />
        </ClarixStoreProvider>
      </ToastContext.Provider>
    </ThemeProvider>
  );
}
