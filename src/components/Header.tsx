"use client";

import { MessageSquare, FileText, Gamepad2, Plus, Users } from "lucide-react";
import { PRESENTATION_INFO } from "@/data/presentationData";
import { TabId } from "@/types";

interface HeaderProps {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
  onOpenAskModal: () => void;
  pendingCount: number;
}

const TABS: { id: TabId; label: string; icon: typeof MessageSquare }[] = [
  { id: "forum", label: "Forum Tanya Jawab", icon: MessageSquare },
  { id: "materi", label: "Materi PPT", icon: FileText },
  { id: "games", label: "Mini Games", icon: Gamepad2 },
];

export default function Header({
  activeTab,
  onTabChange,
  onOpenAskModal,
  pendingCount,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#0F172A]/90 backdrop-blur-xl">
      <div className="mx-auto max-w-6xl px-4 pt-4 pb-3 sm:px-6 lg:px-8">
        {/* Top Row: Title + Primary CTA */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-500/30 bg-sky-500/10 px-2.5 py-0.5 text-xs font-medium text-sky-300">
                <Users className="h-3.5 w-3.5" />
                {PRESENTATION_INFO.groupLabel}: {PRESENTATION_INFO.presenters}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Live Q&amp;A
              </span>
            </div>

            <h1 className="text-xl font-bold tracking-tight text-white sm:text-2xl lg:text-[26px]">
              {PRESENTATION_INFO.title}
            </h1>
            <p className="text-xs leading-relaxed text-slate-400 sm:text-sm">
              {PRESENTATION_INFO.subtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenAskModal}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-500 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-sky-500/20 transition-all hover:from-sky-400 hover:to-indigo-400 hover:shadow-sky-500/30 active:scale-[0.98] cursor-pointer"
          >
            <Plus className="h-4 w-4 stroke-[2.5]" />
            <span>Ajukan Pertanyaan</span>
          </button>
        </div>

        {/* Bottom Row: 3 Navigation Tabs */}
        <nav
          aria-label="Navigasi Utama"
          className="mt-4 flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar"
        >
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange(tab.id)}
                className={`relative inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition-all cursor-pointer ${
                  isActive
                    ? "bg-[#1E293B] text-sky-300 border border-sky-500/30 shadow-sm"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 border border-transparent"
                }`}
              >
                <Icon
                  className={`h-4 w-4 ${
                    isActive ? "text-sky-400" : "text-slate-400"
                  }`}
                />
                <span>{tab.label}</span>
                {tab.id === "forum" && pendingCount > 0 && (
                  <span
                    className={`ml-0.5 rounded-full px-1.5 py-0.5 text-[11px] font-semibold leading-none ${
                      isActive
                        ? "bg-amber-500/20 text-amber-300"
                        : "bg-slate-800 text-slate-300"
                    }`}
                  >
                    {pendingCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
