"use client";

import { useState, useCallback } from "react";
import Header from "@/components/Header";
import ForumTab from "@/components/ForumTab";
import SlideViewerTab from "@/components/SlideViewerTab";
import MiniGamesTab from "@/components/MiniGamesTab";
import AskQuestionModal from "@/components/AskQuestionModal";
import { PRESENTATION_INFO } from "@/data/presentationData";
import { TabId } from "@/types";

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<TabId>("forum");
  const [isAskModalOpen, setIsAskModalOpen] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(1);
  const [pendingCount, setPendingCount] = useState(0);

  const handleJumpToSlide = useCallback((slideNumber: number) => {
    setCurrentSlide(slideNumber);
    setActiveTab("materi");
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-[#0F172A] text-slate-100">
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onOpenAskModal={() => setIsAskModalOpen(true)}
        pendingCount={pendingCount}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
        {activeTab === "forum" && (
          <ForumTab
            onOpenAskModal={() => setIsAskModalOpen(true)}
            onJumpToSlide={handleJumpToSlide}
            onPendingCountChange={setPendingCount}
          />
        )}

        {activeTab === "materi" && (
          <SlideViewerTab
            currentSlide={currentSlide}
            onSlideChange={setCurrentSlide}
          />
        )}

        {activeTab === "games" && <MiniGamesTab />}
      </main>

      <footer className="border-t border-slate-800/80 bg-[#0F172A] py-5 text-center text-xs text-slate-500">
        <div className="mx-auto max-w-6xl px-4">
          <p>
            Ilmu Sosial Dasar • {PRESENTATION_INFO.groupLabel} (
            {PRESENTATION_INFO.presenters})
          </p>
          <p className="mt-1 text-slate-600">
            Materi: Pertentangan Sosial &amp; Integrasi Masyarakat
          </p>
        </div>
      </footer>

      <AskQuestionModal
        isOpen={isAskModalOpen}
        onClose={() => setIsAskModalOpen(false)}
        onSuccess={() => setActiveTab("forum")}
      />
    </div>
  );
}
