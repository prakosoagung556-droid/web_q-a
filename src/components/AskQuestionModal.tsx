"use client";

import { useState, FormEvent } from "react";
import { X, Send, Sparkles, AlertCircle } from "lucide-react";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db, isFirebaseConfigured } from "@/lib/firebase";
import { PRESENTATION_INFO } from "@/data/presentationData";

interface AskQuestionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export default function AskQuestionModal({
  isOpen,
  onClose,
  onSuccess,
}: AskQuestionModalProps) {
  const [authorName, setAuthorName] = useState("");
  const [authorGroup, setAuthorGroup] = useState("");
  const [slideRef, setSlideRef] = useState<string>("");
  const [content, setContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const trimmedName = authorName.trim();
    const trimmedGroup = authorGroup.trim();
    const trimmedContent = content.trim();

    if (!trimmedName || !trimmedGroup || !trimmedContent) {
      setErrorMsg("Mohon lengkapi nama, kelompok/kelas, dan isi pertanyaan.");
      return;
    }

    if (!isFirebaseConfigured || !db) {
      setErrorMsg(
        "Firebase belum dikonfigurasi. Tambahkan variabel NEXT_PUBLIC_FIREBASE_* pada .env.local atau Vercel."
      );
      return;
    }

    const parsedSlide =
      slideRef !== "" ? Number.parseInt(slideRef, 10) : null;

    setIsSubmitting(true);
    try {
      await addDoc(collection(db, "questions"), {
        authorName: trimmedName,
        authorGroup: trimmedGroup,
        slideRef:
          parsedSlide && parsedSlide >= 1 && parsedSlide <= PRESENTATION_INFO.totalSlides
            ? parsedSlide
            : null,
        content: trimmedContent,
        status: "pending",
        upvotes: 0,
        answer: "",
        answeredBy: "",
        createdAt: serverTimestamp(),
        answeredAt: null,
      });

      setAuthorName("");
      setAuthorGroup("");
      setSlideRef("");
      setContent("");
      onSuccess?.();
      onClose();
    } catch (err) {
      console.error("Gagal mengirim pertanyaan:", err);
      setErrorMsg(
        "Gagal mengirim pertanyaan ke server. Periksa koneksi atau Firestore Security Rules."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-ask-title"
    >
      <div className="relative w-full max-w-lg rounded-2xl border border-slate-700/70 bg-[#1E293B] p-5 shadow-2xl sm:p-6 animate-fade-slide-up">
        {/* Header Modal */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-700/60 pb-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-400">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Sesi Diskusi Kelas ISD</span>
            </div>
            <h2
              id="modal-ask-title"
              className="mt-1 text-lg font-bold text-white sm:text-xl"
            >
              Ajukan Pertanyaan
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-700/60 hover:text-white cursor-pointer"
            aria-label="Tutup modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {errorMsg && (
            <div className="flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200 sm:text-sm">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="ask-name"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Nama Penanya <span className="text-rose-400">*</span>
              </label>
              <input
                id="ask-name"
                type="text"
                maxLength={80}
                required
                placeholder="Contoh: Budi Santoso"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-[#0F172A] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20"
              />
            </div>

            <div>
              <label
                htmlFor="ask-group"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Kelompok / Kelas <span className="text-rose-400">*</span>
              </label>
              <input
                id="ask-group"
                type="text"
                maxLength={60}
                required
                placeholder="Contoh: Kelompok 4 / Kelas A"
                value={authorGroup}
                onChange={(e) => setAuthorGroup(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-[#0F172A] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="ask-slide"
              className="mb-1.5 block text-xs font-medium text-slate-300"
            >
              Referensi Slide ke-{" "}
              <span className="text-slate-500">(1–28, Opsional)</span>
            </label>
            <select
              id="ask-slide"
              value={slideRef}
              onChange={(e) => setSlideRef(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-[#0F172A] px-3.5 py-2.5 text-sm text-white outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20"
            >
              <option value="">Umum / Tidak merujuk slide tertentu</option>
              {Array.from(
                { length: PRESENTATION_INFO.totalSlides },
                (_, idx) => idx + 1
              ).map((num) => (
                <option key={num} value={String(num)}>
                  Slide {num}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="ask-content"
              className="mb-1.5 block text-xs font-medium text-slate-300"
            >
              Isi Pertanyaan <span className="text-rose-400">*</span>
            </label>
            <textarea
              id="ask-content"
              rows={4}
              maxLength={1000}
              required
              placeholder="Tuliskan pertanyaan atau tanggapan Anda mengenai Pertentangan Sosial & Integrasi Masyarakat..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full resize-none rounded-xl border border-slate-700 bg-[#0F172A] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20"
            />
            <div className="mt-1 text-right text-[11px] text-slate-500">
              {content.length}/1000
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-700 bg-transparent px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-slate-800 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-sky-500/20 transition hover:from-sky-400 hover:to-indigo-400 disabled:opacity-60 cursor-pointer"
            >
              <Send className="h-4 w-4" />
              <span>{isSubmitting ? "Mengirim..." : "Kirim Pertanyaan"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
