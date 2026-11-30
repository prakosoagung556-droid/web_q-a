"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Search,
  MessageSquarePlus,
  Database,
  AlertTriangle,
  Inbox,
} from "lucide-react";
import {
  collection,
  onSnapshot,
  orderBy,
  query,
  Timestamp,
} from "firebase/firestore";
import { db, isFirebaseConfigured } from "@/lib/firebase";
import { Question, QuestionFilter } from "@/types";
import QuestionCard from "./QuestionCard";

interface ForumTabProps {
  onOpenAskModal: () => void;
  onJumpToSlide: (slideNumber: number) => void;
  onPendingCountChange: (count: number) => void;
}

const UPVOTE_STORAGE_KEY = "isd_k10_upvoted_ids";

export default function ForumTab({
  onOpenAskModal,
  onJumpToSlide,
  onPendingCountChange,
}: ForumTabProps) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(isFirebaseConfigured);
  const [firestoreError, setFirestoreError] = useState<string | null>(null);
  const [filter, setFilter] = useState<QuestionFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [upvotedIds, setUpvotedIds] = useState<Record<string, boolean>>(() => {
    if (typeof window === "undefined") return {};
    try {
      const raw = localStorage.getItem(UPVOTE_STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    if (!isFirebaseConfigured || !db) {
      return;
    }

    const q = query(collection(db, "questions"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const items: Question[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          const createdTs = data.createdAt as Timestamp | null | undefined;
          const answeredTs = data.answeredAt as Timestamp | null | undefined;

          return {
            id: docSnap.id,
            authorName: String(data.authorName ?? "Anonim"),
            authorGroup: String(data.authorGroup ?? "-"),
            slideRef:
              typeof data.slideRef === "number" ? data.slideRef : null,
            content: String(data.content ?? ""),
            status: data.status === "answered" ? "answered" : "pending",
            upvotes: typeof data.upvotes === "number" ? data.upvotes : 0,
            answer: String(data.answer ?? ""),
            answeredBy: String(data.answeredBy ?? ""),
            createdAt: createdTs ? createdTs.toMillis() : null,
            answeredAt: answeredTs ? answeredTs.toMillis() : null,
          };
        });

        setQuestions(items);
        setFirestoreError(null);
        setIsLoading(false);

        const pending = items.filter((item) => item.status === "pending").length;
        onPendingCountChange(pending);
      },
      (err) => {
        console.error("Firestore onSnapshot error:", err);
        setFirestoreError(
          "Tidak dapat memuat data real-time dari Firestore. Pastikan Security Rules mengizinkan akses baca."
        );
        setIsLoading(false);
      }
    );

    return () => unsubscribe();
  }, [onPendingCountChange]);

  const handleToggleUpvoteLocal = (id: string, nextVoted: boolean) => {
    setUpvotedIds((prev) => {
      const updated = { ...prev, [id]: nextVoted };
      if (!nextVoted) delete updated[id];
      try {
        localStorage.setItem(UPVOTE_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // ignore storage quota errors
      }
      return updated;
    });
  };

  const counts = useMemo(() => {
    const total = questions.length;
    const pending = questions.filter((q) => q.status === "pending").length;
    const answered = questions.filter((q) => q.status === "answered").length;
    return { total, pending, answered };
  }, [questions]);

  const filteredQuestions = useMemo(() => {
    const term = searchQuery.trim().toLowerCase();
    return questions.filter((q) => {
      if (filter === "pending" && q.status !== "pending") return false;
      if (filter === "answered" && q.status !== "answered") return false;
      if (!term) return true;
      return (
        q.content.toLowerCase().includes(term) ||
        q.authorName.toLowerCase().includes(term) ||
        q.authorGroup.toLowerCase().includes(term) ||
        q.answer.toLowerCase().includes(term)
      );
    });
  }, [questions, filter, searchQuery]);

  return (
    <section className="space-y-5 animate-fade-in">
      {/* Banner jika Firebase belum dikonfigurasi */}
      {!isFirebaseConfigured && (
        <div className="rounded-2xl border border-amber-500/35 bg-amber-500/10 p-4 text-sm text-amber-100">
          <div className="flex items-start gap-3">
            <Database className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
            <div className="space-y-1">
              <p className="font-semibold text-amber-200">
                Firebase Firestore Belum Terhubung
              </p>
              <p className="text-xs leading-relaxed text-amber-200/80 sm:text-sm">
                Salin file{" "}
                <code className="rounded bg-amber-950/60 px-1.5 py-0.5 font-mono text-amber-200">
                  .env.example
                </code>{" "}
                menjadi{" "}
                <code className="rounded bg-amber-950/60 px-1.5 py-0.5 font-mono text-amber-200">
                  .env.local
                </code>{" "}
                dan isi kredensial Firebase Anda (atau atur Environment Variables
                di Vercel) agar sesi tanya jawab real-time aktif.
              </p>
            </div>
          </div>
        </div>
      )}

      {firestoreError && (
        <div className="flex items-start gap-3 rounded-2xl border border-rose-500/35 bg-rose-500/10 p-4 text-sm text-rose-200">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
          <span>{firestoreError}</span>
        </div>
      )}

      {/* Search & Filter Controls */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-700/60 bg-[#1E293B] p-4 sm:flex-row sm:items-center sm:justify-between">
        {/* Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: "all", label: "Semua", count: counts.total },
              { id: "pending", label: "Belum Dijawab", count: counts.pending },
              { id: "answered", label: "Sudah Dijawab", count: counts.answered },
            ] as const
          ).map((item) => {
            const active = filter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setFilter(item.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                  active
                    ? "bg-sky-500/20 text-sky-300 border border-sky-500/40"
                    : "bg-[#0F172A]/60 text-slate-400 border border-slate-700/60 hover:text-slate-200"
                }`}
              >
                <span>{item.label}</span>
                <span
                  className={`rounded-md px-1.5 py-0.5 font-mono text-[11px] ${
                    active ? "bg-sky-500/20 text-sky-200" : "bg-slate-800 text-slate-400"
                  }`}
                >
                  {item.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Quick Search */}
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari pertanyaan, nama, kelompok..."
            className="w-full rounded-xl border border-slate-700 bg-[#0F172A] py-2 pl-9 pr-3 text-sm text-white placeholder-slate-500 outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20"
          />
        </div>
      </div>

      {/* Questions List */}
      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="h-36 animate-pulse rounded-2xl border border-slate-800 bg-[#1E293B]/60"
            />
          ))}
        </div>
      ) : filteredQuestions.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-700 bg-[#1E293B]/40 px-6 py-14 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-800 text-sky-400">
            <Inbox className="h-6 w-6" />
          </div>
          <h3 className="mt-4 text-base font-semibold text-white">
            {questions.length === 0
              ? "Belum ada pertanyaan masuk"
              : "Tidak ada pertanyaan yang cocok"}
          </h3>
          <p className="mt-1 max-w-md text-xs leading-relaxed text-slate-400 sm:text-sm">
            {questions.length === 0
              ? "Jadilah penanya pertama! Klik tombol di bawah untuk mengajukan pertanyaan kepada Kelompok 10."
              : "Coba ubah filter status atau kata kunci pencarian Anda."}
          </p>
          {questions.length === 0 && (
            <button
              type="button"
              onClick={onOpenAskModal}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-sky-500/15 border border-sky-500/30 px-4 py-2 text-sm font-medium text-sky-300 transition hover:bg-sky-500/25 cursor-pointer"
            >
              <MessageSquarePlus className="h-4 w-4" />
              <span>Ajukan Pertanyaan Pertama</span>
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-3.5">
          {filteredQuestions.map((question) => (
            <QuestionCard
              key={question.id}
              question={question}
              hasUpvoted={Boolean(upvotedIds[question.id])}
              onToggleUpvoteLocal={handleToggleUpvoteLocal}
              onJumpToSlide={onJumpToSlide}
            />
          ))}
        </div>
      )}
    </section>
  );
}
