"use client";

import { useState, FormEvent } from "react";
import {
  Trophy,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Sparkles,
  Plus,
  Trash2,
  Disc3,
  BrainCircuit,
  ArrowRight,
} from "lucide-react";
import { QUIZ_QUESTIONS } from "@/data/presentationData";

type GameMode = "quiz" | "wheel";

const WHEEL_COLORS = [
  "#0284C7",
  "#4F46E5",
  "#0EA5E9",
  "#6366F1",
  "#0369A1",
  "#4338CA",
  "#38BDF8",
  "#818CF8",
  "#0D9488",
  "#2563EB",
  "#7C3AED",
  "#0891B2",
];

const DEFAULT_GROUPS = Array.from(
  { length: 12 },
  (_, i) => `Kelompok ${i + 1}`
);

function polarToCartesian(
  cx: number,
  cy: number,
  radius: number,
  angleInDegrees: number
) {
  const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180.0;
  return {
    x: cx + radius * Math.cos(angleInRadians),
    y: cy + radius * Math.sin(angleInRadians),
  };
}

function describeSlice(
  cx: number,
  cy: number,
  radius: number,
  startAngle: number,
  endAngle: number
) {
  const start = polarToCartesian(cx, cy, radius, endAngle);
  const end = polarToCartesian(cx, cy, radius, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";
  return [
    "M",
    cx,
    cy,
    "L",
    start.x,
    start.y,
    "A",
    radius,
    radius,
    0,
    largeArcFlag,
    0,
    end.x,
    end.y,
    "Z",
  ].join(" ");
}

export default function MiniGamesTab() {
  const [mode, setMode] = useState<GameMode>("quiz");

  // --- QUIZ STATE ---
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<
    Record<number, number>
  >({});
  const [showQuizResult, setShowQuizResult] = useState(false);

  const currentQuestion = QUIZ_QUESTIONS[currentIdx];
  const selectedForCurrent = selectedAnswers[currentQuestion.id];
  const hasAnsweredCurrent = selectedForCurrent !== undefined;

  const handleSelectOption = (optionIdx: number) => {
    if (hasAnsweredCurrent) return;
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: optionIdx,
    }));
  };

  const handleNextQuestion = () => {
    if (currentIdx < QUIZ_QUESTIONS.length - 1) {
      setCurrentIdx((prev) => prev + 1);
    } else {
      setShowQuizResult(true);
    }
  };

  const handleResetQuiz = () => {
    setCurrentIdx(0);
    setSelectedAnswers({});
    setShowQuizResult(false);
  };

  const quizScore = QUIZ_QUESTIONS.reduce((acc, q) => {
    return acc + (selectedAnswers[q.id] === q.correctIndex ? 1 : 0);
  }, 0);

  // --- SPIN WHEEL STATE ---
  const [groups, setGroups] = useState<string[]>(DEFAULT_GROUPS);
  const [newGroupInput, setNewGroupInput] = useState("");
  const [rotation, setRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [winner, setWinner] = useState<string | null>(null);

  const handleSpin = () => {
    if (isSpinning || groups.length < 2) return;
    setIsSpinning(true);
    setWinner(null);

    const sliceAngle = 360 / groups.length;
    const winningIndex = Math.floor(Math.random() * groups.length);
    // Center of winning slice in degrees (0 deg is at 12 o'clock)
    const sliceCenter = winningIndex * sliceAngle + sliceAngle / 2;
    // Rotate clockwise so sliceCenter aligns with 0 deg (top pointer)
    const targetMod = (360 - sliceCenter) % 360;
    const currentMod = ((rotation % 360) + 360) % 360;
    let delta = targetMod - currentMod;
    if (delta < 0) delta += 360;

    // Add 5 full rotations + slight random jitter inside the slice
    const jitter = (Math.random() - 0.5) * (sliceAngle * 0.55);
    const nextRotation = rotation + 360 * 5 + delta + jitter;

    setRotation(nextRotation);

    setTimeout(() => {
      setIsSpinning(false);
      setWinner(groups[winningIndex]);
    }, 4200);
  };

  const handleAddGroup = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = newGroupInput.trim();
    if (!trimmed) return;
    if (groups.includes(trimmed)) return;
    setGroups((prev) => [...prev, trimmed]);
    setNewGroupInput("");
  };

  const handleRemoveGroup = (name: string) => {
    if (isSpinning) return;
    setGroups((prev) => prev.filter((g) => g !== name));
    if (winner === name) setWinner(null);
  };

  const handleResetGroups = () => {
    if (isSpinning) return;
    setGroups(DEFAULT_GROUPS);
    setWinner(null);
  };

  return (
    <section className="space-y-6 animate-fade-in">
      {/* Sub-navigation switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-700/60 bg-[#1E293B] p-3 sm:p-4">
        <div>
          <h2 className="text-base font-bold text-white sm:text-lg">
            Mini Games Interaktif (Anti-Bosan)
          </h2>
          <p className="text-xs text-slate-400">
            Uji pemahaman materi atau acak kelompok audiens untuk sesi tanggapan.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMode("quiz")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition sm:text-sm cursor-pointer ${
              mode === "quiz"
                ? "bg-gradient-to-r from-sky-500 to-indigo-500 text-white shadow-md shadow-sky-500/20"
                : "border border-slate-700 bg-[#0F172A] text-slate-300 hover:text-white"
            }`}
          >
            <BrainCircuit className="h-4 w-4" />
            <span>Kuis Kilat ISD</span>
          </button>

          <button
            type="button"
            onClick={() => setMode("wheel")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition sm:text-sm cursor-pointer ${
              mode === "wheel"
                ? "bg-gradient-to-r from-sky-500 to-indigo-500 text-white shadow-md shadow-sky-500/20"
                : "border border-slate-700 bg-[#0F172A] text-slate-300 hover:text-white"
            }`}
          >
            <Disc3 className="h-4 w-4" />
            <span>Spin Wheel Penanya</span>
          </button>
        </div>
      </div>

      {/* GAME 1: KUIS KILAT ISD */}
      {mode === "quiz" && (
        <div className="mx-auto max-w-3xl rounded-2xl border border-slate-700/60 bg-[#1E293B] p-5 sm:p-7 animate-fade-slide-up">
          {!showQuizResult ? (
            <div className="space-y-5">
              {/* Progress */}
              <div className="flex items-center justify-between gap-4">
                <span className="rounded-lg bg-sky-500/15 border border-sky-500/30 px-3 py-1 text-xs font-semibold text-sky-300">
                  Soal {currentIdx + 1} dari {QUIZ_QUESTIONS.length}
                </span>
                <span className="text-xs font-medium text-slate-400">
                  Referensi: {currentQuestion.slideRef}
                </span>
              </div>

              <div className="h-2 w-full overflow-hidden rounded-full bg-[#0F172A]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-sky-400 to-indigo-500 transition-all duration-300"
                  style={{
                    width: `${
                      ((currentIdx + 1) / QUIZ_QUESTIONS.length) * 100
                    }%`,
                  }}
                />
              </div>

              {/* Question */}
              <h3 className="text-base font-bold leading-relaxed text-white sm:text-xl">
                {currentQuestion.question}
              </h3>

              {/* Options */}
              <div className="space-y-2.5">
                {currentQuestion.options.map((option, idx) => {
                  const isSelected = selectedForCurrent === idx;
                  const isCorrect = idx === currentQuestion.correctIndex;

                  let styleClass =
                    "border-slate-700 bg-[#0F172A]/80 text-slate-200 hover:border-sky-500/50 hover:bg-slate-800/80";

                  if (hasAnsweredCurrent) {
                    if (isCorrect) {
                      styleClass =
                        "border-emerald-500/60 bg-emerald-500/15 text-emerald-200";
                    } else if (isSelected && !isCorrect) {
                      styleClass =
                        "border-rose-500/60 bg-rose-500/15 text-rose-200";
                    } else {
                      styleClass =
                        "border-slate-800 bg-[#0F172A]/40 text-slate-500";
                    }
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={hasAnsweredCurrent}
                      onClick={() => handleSelectOption(idx)}
                      className={`flex w-full items-center justify-between gap-3 rounded-xl border p-3.5 text-left text-sm font-medium transition sm:p-4 ${styleClass} ${
                        hasAnsweredCurrent ? "cursor-default" : "cursor-pointer"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-current/20 bg-slate-900/50 font-mono text-xs font-bold">
                          {String.fromCharCode(65 + idx)}
                        </span>
                        <span>{option}</span>
                      </div>

                      {hasAnsweredCurrent && isCorrect && (
                        <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
                      )}
                      {hasAnsweredCurrent && isSelected && !isCorrect && (
                        <XCircle className="h-5 w-5 shrink-0 text-rose-400" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Explanation */}
              {hasAnsweredCurrent && (
                <div className="rounded-xl border border-sky-500/30 bg-[#0F172A]/80 p-4 animate-fade-slide-up">
                  <p className="text-xs font-semibold text-sky-400">
                    Pembahasan Singkat ({currentQuestion.slideRef}):
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-200 sm:text-sm">
                    {currentQuestion.explanation}
                  </p>

                  <div className="mt-4 flex justify-end">
                    <button
                      type="button"
                      onClick={handleNextQuestion}
                      className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-500 px-4 py-2 text-xs font-semibold text-white shadow-md transition hover:from-sky-400 hover:to-indigo-400 sm:text-sm cursor-pointer"
                    >
                      <span>
                        {currentIdx < QUIZ_QUESTIONS.length - 1
                          ? "Soal Berikutnya"
                          : "Lihat Skor Akhir"}
                      </span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-6 text-center animate-fade-slide-up">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400/20 to-sky-500/20 border border-amber-400/30 text-amber-300">
                <Trophy className="h-8 w-8" />
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-sky-400">
                  Hasil Kuis Kilat ISD
                </p>
                <h3 className="mt-1 text-3xl font-extrabold text-white">
                  {quizScore} / {QUIZ_QUESTIONS.length} Benar
                </h3>
                <p className="mt-1 text-sm text-slate-400">
                  {quizScore === 5
                    ? "Sempurna! Anda menguasai materi Pertentangan Sosial & Integrasi Masyarakat."
                    : quizScore >= 3
                    ? "Bagus! Pemahaman Anda terhadap materi sudah sangat baik."
                    : "Tetap semangat! Yuk simak kembali ringkasan materi di tab Materi PPT."}
                </p>
              </div>

              <div className="space-y-2.5 text-left">
                {QUIZ_QUESTIONS.map((q, idx) => {
                  const isRight = selectedAnswers[q.id] === q.correctIndex;
                  return (
                    <div
                      key={q.id}
                      className="rounded-xl border border-slate-700/60 bg-[#0F172A]/70 p-3.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-semibold text-slate-200 sm:text-sm">
                          {idx + 1}. {q.question}
                        </p>
                        {isRight ? (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                        ) : (
                          <XCircle className="h-4 w-4 shrink-0 text-rose-400" />
                        )}
                      </div>
                      <p className="mt-1 text-xs text-emerald-300">
                        Jawaban benar: {q.options[q.correctIndex]}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        {q.explanation}
                      </p>
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={handleResetQuiz}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg transition hover:from-sky-400 hover:to-indigo-400 cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Mainkan Kuis Lagi</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* GAME 2: SPIN WHEEL / ACAK PENANYA */}
      {mode === "wheel" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 animate-fade-slide-up">
          {/* Wheel Canvas Area */}
          <div className="lg:col-span-7 flex flex-col items-center justify-center rounded-2xl border border-slate-700/60 bg-[#1E293B] p-5 sm:p-7">
            <div className="relative flex flex-col items-center">
              {/* Top Pointer */}
              <div className="z-10 -mb-3 flex flex-col items-center">
                <div className="h-0 w-0 border-l-[12px] border-r-[12px] border-t-[20px] border-l-transparent border-r-transparent border-t-amber-400 drop-shadow-md" />
              </div>

              {/* SVG Wheel */}
              <div className="relative h-72 w-72 sm:h-88 sm:w-88">
                <svg
                  viewBox="0 0 320 320"
                  className="h-full w-full drop-shadow-2xl"
                  style={{
                    transform: `rotate(${rotation}deg)`,
                    transition: isSpinning
                      ? "transform 4.2s cubic-bezier(0.15, 0.85, 0.2, 1)"
                      : "none",
                  }}
                >
                  <circle
                    cx="160"
                    cy="160"
                    r="154"
                    fill="#0F172A"
                    stroke="#334155"
                    strokeWidth="4"
                  />
                  {groups.length === 1 ? (
                    <circle cx="160" cy="160" r="148" fill={WHEEL_COLORS[0]} />
                  ) : (
                    groups.map((group, index) => {
                      const sliceAngle = 360 / groups.length;
                      const startAngle = index * sliceAngle;
                      const endAngle = startAngle + sliceAngle;
                      const midAngle = startAngle + sliceAngle / 2;
                      const textPos = polarToCartesian(160, 160, 102, midAngle);
                      const color = WHEEL_COLORS[index % WHEEL_COLORS.length];

                      return (
                        <g key={group}>
                          <path
                            d={describeSlice(
                              160,
                              160,
                              148,
                              startAngle,
                              endAngle
                            )}
                            fill={color}
                            stroke="#0F172A"
                            strokeWidth="2"
                          />
                          <text
                            x={textPos.x}
                            y={textPos.y}
                            fill="#FFFFFF"
                            fontSize={groups.length > 10 ? "10" : "12"}
                            fontWeight="700"
                            textAnchor="middle"
                            dominantBaseline="middle"
                            transform={`rotate(${midAngle - 90}, ${textPos.x}, ${textPos.y})`}
                          >
                            {group.length > 13
                              ? `${group.slice(0, 12)}…`
                              : group}
                          </text>
                        </g>
                      );
                    })
                  )}
                  <circle
                    cx="160"
                    cy="160"
                    r="22"
                    fill="#0F172A"
                    stroke="#38BDF8"
                    strokeWidth="4"
                  />
                </svg>
              </div>
            </div>

            {/* Spin Action & Winner Banner */}
            <div className="mt-6 flex flex-col items-center gap-4 text-center">
              <button
                type="button"
                disabled={isSpinning || groups.length < 2}
                onClick={handleSpin}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-500 px-7 py-3 text-sm font-bold text-white shadow-lg shadow-sky-500/25 transition hover:from-sky-400 hover:to-indigo-400 disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
              >
                <Sparkles className="h-4 w-4" />
                <span>
                  {isSpinning
                    ? "Memutar Roda..."
                    : groups.length < 2
                    ? "Minimal 2 Kelompok"
                    : "Putar Roda Penanya!"}
                </span>
              </button>

              {winner && (
                <div className="w-full max-w-sm rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-4 animate-fade-slide-up">
                  <p className="text-xs font-medium text-emerald-300">
                    Giliran Memberikan Pertanyaan / Tanggapan:
                  </p>
                  <p className="mt-1 text-xl font-extrabold text-white">
                    {winner}
                  </p>
                  <button
                    type="button"
                    onClick={() => handleRemoveGroup(winner)}
                    className="mt-2.5 text-xs font-medium text-slate-300 underline decoration-slate-500 underline-offset-4 hover:text-white cursor-pointer"
                  >
                    Tandai sudah tampil (hapus dari roda)
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Group List Management */}
          <div className="lg:col-span-5 rounded-2xl border border-slate-700/60 bg-[#1E293B] p-5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-white sm:text-base">
                  Daftar Kelompok Audiens ({groups.length})
                </h3>
                <p className="text-xs text-slate-400">
                  Tambah atau hapus kelompok sesuai peserta kelas.
                </p>
              </div>
              <button
                type="button"
                onClick={handleResetGroups}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-[#0F172A] px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:text-white cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            </div>

            <form onSubmit={handleAddGroup} className="mt-4 flex gap-2">
              <input
                type="text"
                value={newGroupInput}
                onChange={(e) => setNewGroupInput(e.target.value)}
                placeholder="Tambah kelompok/nama..."
                className="flex-1 rounded-xl border border-slate-700 bg-[#0F172A] px-3 py-2 text-sm text-white placeholder-slate-500 outline-none focus:border-sky-500"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-xl bg-sky-500 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-sky-400 cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>Tambah</span>
              </button>
            </form>

            <div className="mt-4 grid max-h-80 grid-cols-2 gap-2 overflow-y-auto pr-1">
              {groups.map((group) => (
                <div
                  key={group}
                  className="flex items-center justify-between gap-2 rounded-xl border border-slate-700/60 bg-[#0F172A]/70 px-3 py-2 text-xs text-slate-200"
                >
                  <span className="truncate font-medium">{group}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveGroup(group)}
                    aria-label={`Hapus ${group}`}
                    className="text-slate-500 transition hover:text-rose-400 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
