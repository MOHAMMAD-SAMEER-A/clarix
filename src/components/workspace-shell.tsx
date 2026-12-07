'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import {
  BarChart3,
  ChevronLeft,
  ChevronRight,
  FolderKanban,
  Menu,
  Plus,
  Radar,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react';
import { BrandMark } from '@/components/ui-primitives';
import { ThemeToggle } from '@/components/theme-toggle';
import { useClarixStore, useToast } from '@/components/providers';

interface WorkspaceShellProps {
  title: string;
  subtitle?: string;
  headerRight?: React.ReactNode;
  children: React.ReactNode;
}

export function WorkspaceShell({
  title,
  subtitle,
  headerRight,
  children,
}: WorkspaceShellProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const view = searchParams.get('view') || 'meetings';
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { resetDemoData } = useClarixStore();
  const { toast } = useToast();

  const navItems = [
    {
      label: 'All Meetings',
      href: '/dashboard',
      icon: FolderKanban,
      active: pathname === '/dashboard' && view === 'meetings',
    },
    {
      label: 'New Meeting Capture',
      href: '/dashboard/new',
      icon: Plus,
      active: pathname === '/dashboard/new',
    },
    {
      label: 'Ambiguity Tracker',
      href: '/dashboard?view=ambiguities',
      icon: Radar,
      active: pathname === '/dashboard' && view === 'ambiguities',
    },
    {
      label: 'Team Alignment Analytics',
      href: '/dashboard?view=analytics',
      icon: BarChart3,
      active: pathname === '/dashboard' && view === 'analytics',
    },
  ];

  const handleReset = () => {
    resetDemoData();
    toast({
      title: 'Demo workspace restored',
      description: 'Seeded meetings, audits, and transcripts have been reset.',
      variant: 'info',
    });
  };

  return (
    <div className="flex min-h-screen bg-[#F8FAFC] text-[#0F172A] dark:bg-[#09090B] dark:text-[#FAFAFA]">
      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* Collapsible Sidebar */}
      <aside
        className={`no-print fixed inset-y-0 left-0 z-50 flex flex-col border-r border-[#E2E8F0] bg-white transition-all duration-200 lg:static dark:border-[#27272A] dark:bg-[#111113] ${
          collapsed ? 'lg:w-[74px]' : 'lg:w-64'
        } ${mobileOpen ? 'w-64 translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        <div className="flex h-16 items-center justify-between border-b border-[#E2E8F0] px-4 dark:border-[#27272A]">
          <Link href="/" className="focus-visible:outline-none">
            <BrandMark compact={collapsed} />
          </Link>
          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 lg:inline-flex dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation"
            className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 lg:hidden dark:hover:bg-zinc-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                title={collapsed ? item.label : undefined}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                  item.active
                    ? 'bg-[#6366F1]/10 text-[#6366F1] ring-1 ring-[#6366F1]/25'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-[#0F172A] dark:text-zinc-400 dark:hover:bg-zinc-800/70 dark:hover:text-[#FAFAFA]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="space-y-2 border-t border-[#E2E8F0] p-3 dark:border-[#27272A]">
          {!collapsed && (
            <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 dark:border-[#27272A] dark:bg-[#09090B]">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#6366F1]">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Dual-Mode AI Engine</span>
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-500 dark:text-zinc-400">
                Gemini 2.5 Flash + deterministic analyzer fallback active.
              </p>
            </div>
          )}

          <div
            className={`flex items-center ${
              collapsed ? 'flex-col gap-2' : 'justify-between gap-2'
            }`}
          >
            <button
              type="button"
              onClick={handleReset}
              title="Reset demo meetings"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-2.5 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-[#27272A] dark:bg-[#09090B] dark:text-zinc-400 dark:hover:bg-zinc-900"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {!collapsed && <span>Reset Demo</span>}
            </button>
            <ThemeToggle />
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="no-print sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[#E2E8F0] bg-white/85 px-4 backdrop-blur-md sm:px-6 dark:border-[#27272A] dark:bg-[#111113]/85">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F0] text-slate-600 lg:hidden dark:border-[#27272A] dark:text-zinc-300"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate text-base font-semibold tracking-tight sm:text-lg">
                {title}
              </h1>
              {subtitle && (
                <p className="truncate text-xs text-slate-500 dark:text-zinc-400">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            {headerRight}
            <ThemeToggle />
            <Link
              href="/dashboard/new"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#6366F1] px-3 text-xs font-semibold text-white shadow-sm shadow-[#6366F1]/25 transition-all hover:bg-[#5558E6]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">New Capture</span>
            </Link>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
