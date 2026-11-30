"use client";

import { useState, FormEvent } from "react";
import {
  ThumbsUp,
  MessageSquareReply,
  CheckCircle2,
  Clock,
  Presentation,
  Lock,
  Send,
  AlertCircle,
} from "lucide-react";
import {
  doc,
  updateDoc,
  increment,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { PRESENTATION_INFO } from "@/data/presentationData";
import { Question } from "@/types";

interface QuestionCardProps {
  question: Question;
  hasUpvoted: boolean;
  onToggleUpvoteLocal: (id: string, nextVoted: boolean) => void;
  onJumpToSlide?: (slideNumber: number) => void;
}

const PRESENTER_PIN =
  process.env.NEXT_PUBLIC_PRESENTER_PIN || PRESENTATION_INFO.defaultPin;

function formatRelativeTime(timestampMs: number | null): string {
  if (!timestampMs) return "Baru saja";
  const diffSec = Math.floor((Date.now() - timestampMs) / 1000);
  if (diffSec < 60) return "Baru saja";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} menit lalu`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours} jam lalu`;
  return new Date(timestampMs).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function QuestionCard({
  question,
  hasUpvoted,
  onToggleUpvoteLocal,
  onJumpToSlide,
}: QuestionCardProps) {
  const [isAnswering, setIsAnswering] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [isPinUnlocked, setIsPinUnlocked] = useState(() => {
    if (typeof window === "undefined") return false;
    return sessionStorage.getItem("isd_presenter_unlocked") === "true";
  });
  const [answerText, setAnswerText] = useState(question.answer || "");
  const [pinError, setPinError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUpvoting, setIsUpvoting] = useState(false);

  const isAnswered = question.status === "answered" && Boolean(question.answer);

  const handleUpvote = async () => {
    if (!db || isUpvoting) return;
    setIsUpvoting(true);
    const nextVoted = !hasUpvoted;
    onToggleUpvoteLocal(question.id, nextVoted);

    try {
      await updateDoc(doc(db, "questions", question.id), {
        upvotes: increment(nextVoted ? 1 : -1),
      });
    } catch (err) {
      console.error("Gagal memperbarui upvote:", err);
      onToggleUpvoteLocal(question.id, hasUpvoted);
    } finally {
      setIsUpvoting(false);
    }
  };

  const handleVerifyPin = (e: FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === PRESENTER_PIN) {
      setIsPinUnlocked(true);
      setPinError(null);
      if (typeof window !== "undefined") {
        sessionStorage.setItem("isd_presenter_unlocked", "true");
      }
    } else {
      setPinError("PIN presenter salah. Gunakan PIN Kelompok 10 (default: 1010).");
    }
  };

  const handleSubmitAnswer = async (e: FormEvent) => {
    e.preventDefault();
    if (!db) return;
    const trimmed = answerText.trim();
    if (!trimmed) return;

    setIsSubmitting(true);
    try {
      await updateDoc(doc(db, "questions", question.id), {
        answer: trimmed,
        answeredBy: `Dijawab oleh ${PRESENTATION_INFO.groupLabel}`,
        status: "answered",
        answeredAt: serverTimestamp(),
      });
      setIsAnswering(false);
    } catch (err) {
      console.error("Gagal menyimpan jawaban:", err);
      setPinError("Gagal menyimpan jawaban ke Firestore.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <article className="group rounded-2xl border border-slate-700/60 bg-[#1E293B] p-4 sm:p-5 transition-all hover:border-slate-600/80 animate-fade-slide-up">
      {/* Header Kartu */}
      <div className="flex flex-wrap items-start justify-between gap-2.5">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500/20 to-indigo-500/20 border border-sky-500/25 text-sm font-bold text-sky-300">
            {question.authorName.charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <h3 className="text-sm font-semibold text-white sm:text-base">
                {question.authorName}
              </h3>
              <span className="text-xs font-medium text-sky-400">
                • {question.authorGroup}
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              {formatRelativeTime(question.createdAt)}
            </p>
          </div>
        </div>

        {/* Badges: Slide & Status */}
        <div className="flex flex-wrap items-center gap-2">
          {question.slideRef && (
            <button
              type="button"
              onClick={() => onJumpToSlide?.(question.slideRef!)}
              title="Lihat slide terkait di tab Materi PPT"
              className="inline-flex items-center gap-1 rounded-lg border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-1 text-xs font-medium text-indigo-300 transition hover:bg-indigo-500/20 cursor-pointer"
            >
              <Presentation className="h-3.5 w-3.5" />
              <span>Slide {question.slideRef}</span>
            </button>
          )}

          {isAnswered ? (
            <span className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Terjawab</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-300">
              <Clock className="h-3.5 w-3.5" />
              <span>Menunggu Jawaban</span>
            </span>
          )}
        </div>
      </div>

      {/* Isi Pertanyaan */}
      <p className="mt-3.5 whitespace-pre-line text-sm leading-relaxed text-slate-100 sm:text-[15px]">
        {question.content}
      </p>

      {/* Blok Jawaban Presenter */}
      {isAnswered && (
        <div className="mt-4 rounded-xl border border-emerald-500/25 bg-[#0F172A]/70 p-3.5 sm:p-4">
          <div className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>{question.answeredBy || "Dijawab oleh Kelompok 10"}</span>
          </div>
          <p className="whitespace-pre-line text-sm leading-relaxed text-slate-200">
            {question.answer}
          </p>
        </div>
      )}

      {/* Action Footer */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-700/50 pt-3">
        <button
          type="button"
          onClick={handleUpvote}
          disabled={isUpvoting}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
            hasUpvoted
              ? "border-sky-500/50 bg-sky-500/15 text-sky-300"
              : "border-slate-700 bg-slate-800/60 text-slate-300 hover:border-slate-600 hover:text-white"
          }`}
        >
          <ThumbsUp
            className={`h-3.5 w-3.5 ${hasUpvoted ? "fill-sky-400 text-sky-400" : ""}`}
          />
          <span>Dukung</span>
          <span className="ml-0.5 font-mono text-xs font-semibold">
            {Math.max(0, question.upvotes)}
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            setIsAnswering((prev) => !prev);
            setPinError(null);
          }}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/60 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-indigo-500/40 hover:bg-indigo-500/10 hover:text-indigo-300 cursor-pointer"
        >
          <MessageSquareReply className="h-3.5 w-3.5" />
          <span>{isAnswered ? "Edit Jawaban" : "Jawab Pertanyaan"}</span>
        </button>
      </div>

      {/* Inline Answer Box (dengan verifikasi PIN presenter) */}
      {isAnswering && (
        <div className="mt-3 rounded-xl border border-indigo-500/30 bg-[#0F172A]/85 p-4 animate-fade-slide-up">
          {!isPinUnlocked ? (
            <form onSubmit={handleVerifyPin} className="space-y-3">
              <div className="flex items-center gap-2 text-xs font-medium text-indigo-300">
                <Lock className="h-3.5 w-3.5" />
                <span>Verifikasi Presenter Kelompok 10</span>
              </div>
              <p className="text-xs text-slate-400">
                Masukkan PIN presenter untuk menjawab pertanyaan (default:{" "}
                <code className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-sky-300">
                  1010
                </code>
                ).
              </p>
              {pinError && (
                <div className="flex items-center gap-2 text-xs text-rose-400">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{pinError}</span>
                </div>
              )}
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="password"
                  inputMode="numeric"
                  placeholder="Masukkan PIN..."
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  className="w-40 rounded-lg border border-slate-700 bg-[#1E293B] px-3 py-1.5 text-sm text-white outline-none focus:border-indigo-500"
                  autoFocus
                />
                <button
                  type="submit"
                  className="rounded-lg bg-indigo-500 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-400 cursor-pointer"
                >
                  Buka Akses
                </button>
                <button
                  type="button"
                  onClick={() => setIsAnswering(false)}
                  className="rounded-lg px-2.5 py-1.5 text-xs text-slate-400 hover:text-slate-200 cursor-pointer"
                >
                  Batal
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleSubmitAnswer} className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-indigo-300">
                  Tulis Jawaban Resmi (Kelompok 10)
                </span>
                <button
                  type="button"
                  onClick={() => setIsAnswering(false)}
                  className="text-xs text-slate-400 hover:text-slate-200 cursor-pointer"
                >
                  Tutup
                </button>
              </div>
              {pinError && (
                <div className="text-xs text-rose-400">{pinError}</div>
              )}
              <textarea
                rows={3}
                required
                placeholder="Tuliskan jawaban dari Kelompok 10..."
                value={answerText}
                onChange={(e) => setAnswerText(e.target.value)}
                className="w-full resize-none rounded-xl border border-slate-700 bg-[#1E293B] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-indigo-500"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-60 cursor-pointer"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>
                    {isSubmitting ? "Menyimpan..." : "Simpan Jawaban"}
                  </span>
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </article>
  );
}
