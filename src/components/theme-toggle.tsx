'use client';

import React, { useEffect, useState } from 'react';
import { useTheme } from 'next-themes';
import { Moon, Sun } from 'lucide-react';

export function ThemeToggle({ className = '' }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = mounted && resolvedTheme === 'dark';

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className={`inline-flex h-9 items-center gap-2 rounded-lg border border-[#E2E8F0] bg-white px-2.5 text-xs font-medium text-slate-700 shadow-xs transition-all hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6366F1] dark:border-[#27272A] dark:bg-[#111113] dark:text-zinc-200 dark:hover:border-zinc-700 dark:hover:bg-zinc-900 ${className}`}
    >
      {mounted ? (
        isDark ? (
          <>
            <Sun className="h-3.5 w-3.5 text-amber-400" />
            <span className="hidden sm:inline">Light</span>
          </>
        ) : (
          <>
            <Moon className="h-3.5 w-3.5 text-[#6366F1]" />
            <span className="hidden sm:inline">Dark</span>
          </>
        )
      ) : (
        <span className="h-3.5 w-3.5" />
      )}
    </button>
  );
}
