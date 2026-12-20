import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, BookOpenCheck, Check, CheckCircle2, ChevronDown, Lightbulb, NotebookPen, RefreshCw, Shuffle, Sparkles, X, XCircle } from "lucide-react";
import type { Difficulty } from "../types";
import type { LearningApi } from "../hooks/useLearning";
import { answerFeedback, isAccepted, maskedAnswer, pickWeighted } from "../lib/engine";
import { Button, ProgressRing, SourceLink, Tag } from "./UI";
import { cn } from "../utils/cn";

export interface TypedExercise {
  id: string;
  prompt: string;
  secondary?: string;
  instruction: string;
  baseLabel?: string;
  answers: string[];
  structure: string;
  explanation: string;
  translation: string;
  meaning: string;
  family?: string[];
  topic: string;
  difficulty: Difficulty;
  sourceUrl: string;
}

interface Props {
  items: TypedExercise[];
  kind: "wordform" | "rewrite" | "cloze";
  learning: LearningApi;
  focusWrong?: boolean;
}

export default function TypedPractice({ items, kind, learning, focusWrong = false }: Props) {
  const [difficulty, setDifficulty] = useState("Tất cả");
  const [topic, setTopic] = useState("Tất cả");
  const [item, setItem] = useState(() => pickWeighted(items, learning.state.mastery));
  const [value, setValue] = useState(learning.state.drafts[item.id] ?? "");
  const [result, setResult] = useState<"correct" | "wrong" | "skipped" | null>(null);
  const [hint, setHint] = useState(0);
  const [showStructure, setShowStructure] = useState(false);
  const [recent, setRecent] = useState<string[]>([item.id]);
  const [session, setSession] = useState({ total: 0, correct: 0, streak: 0, best: 0 });
  const [emptyError, setEmptyError] = useState(false);
  const startedAt = useRef(Date.now());
  const inputRef = useRef<HTMLInputElement>(null);

  const basePool = useMemo(() => focusWrong
    ? items.filter((entry) => (learning.state.mastery[entry.id]?.wrong ?? 0) > 0)
    : items, [items, focusWrong, learning.state.mastery]);
  const pool = useMemo(() => basePool.filter((entry) =>
    (difficulty === "Tất cả" || entry.difficulty === difficulty) &&
    (topic === "Tất cả" || entry.topic === topic),
  ), [basePool, difficulty, topic]);
  const topics = useMemo(() => [...new Set(items.map((entry) => entry.topic))].sort(), [items]);

  useEffect(() => {
    if (pool.length && !pool.some((entry) => entry.id === item.id)) {
      const next = pickWeighted(pool, learning.state.mastery);
      setItem(next);
      setValue(learning.state.drafts[next.id] ?? "");
      setResult(null);
      setHint(0);
      setShowStructure(false);
      startedAt.current = Date.now();
    }
    // Chỉ đổi câu khi bộ lọc làm câu hiện tại không còn hợp lệ.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [difficulty, topic, focusWrong]);

  const resetFor = (next: TypedExercise) => {
    setItem(next);
    setValue(learning.state.drafts[next.id] ?? "");
    setResult(null);
    setHint(0);
    setShowStructure(false);
    setEmptyError(false);
    startedAt.current = Date.now();
    window.setTimeout(() => inputRef.current?.focus(), 80);
  };

  const nextQuestion = () => {
    if (!pool.length) return;
    const next = pickWeighted(pool, learning.state.mastery, item.id, recent);
    setRecent((previous) => [...previous, next.id]);
    resetFor(next);
  };

  const submit = () => {
    if (result) return;
    if (!value.trim()) {
      setEmptyError(true);
      inputRef.current?.focus();
      return;
    }
    const correct = isAccepted(value, item.answers);
    const seconds = Math.max(1, Math.round((Date.now() - startedAt.current) / 1000));
    learning.recordAttempt(item.id, kind, correct, seconds);
    setResult(correct ? "correct" : "wrong");
    setSession((previous) => {
      const streak = correct ? previous.streak + 1 : 0;
      return { total: previous.total + 1, correct: previous.correct + (correct ? 1 : 0), streak, best: Math.max(previous.best, streak) };
    });
  };

  const skip = () => {
    if (result) return;
    const seconds = Math.max(1, Math.round((Date.now() - startedAt.current) / 1000));
    learning.recordAttempt(item.id, kind, false, seconds, true);
    setResult("skipped");
    setSession((previous) => ({ ...previous, total: previous.total + 1, streak: 0 }));
  };

  const retry = () => {
    setResult(null);
    setValue("");
    learning.setDraft(item.id, "");
    setHint(0);
    setEmptyError(false);
    startedAt.current = Date.now();
    inputRef.current?.focus();
  };

  const mastery = learning.state.mastery[item.id];
  const accuracy = session.total ? session.correct / session.total : 0;
  const title = kind === "wordform" ? "WORD FORM LAB" : kind === "rewrite" ? "SENTENCE TRANSFORMATION" : "OPEN CLOZE";

  if (!pool.length) {
    return <div className="rounded-[28px] border border-dashed border-indigo-200 bg-white p-10 text-center sm:p-16"><BookOpenCheck className="mx-auto text-indigo-500" size={34} /><h2 className="mt-5 font-display text-3xl">Chưa có câu phù hợp bộ lọc</h2><p className="mx-auto mt-3 max-w-lg text-sm leading-7 text-[#737481]">{focusWrong ? "Bạn chưa có câu sai nào trong nhóm này. Hãy tắt “Ôn những câu đã sai” ở đầu trang để tiếp tục với toàn bộ ngân hàng." : "Không có câu nào đồng thờii khớp chủ đề và độ khó đã chọn. Đặt lại bộ lọc để tiếp tục."}</p>{!focusWrong && <Button variant="secondary" className="mt-6" onClick={() => { setDifficulty("Tất cả"); setTopic("Tất cả"); }}>Đặt lại bộ lọc</Button>}</div>;
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">
      <div>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="font-mono text-[10px] font-bold tracking-[.2em] text-indigo-600">{title}</span>
            <Tag tone={item.difficulty === "Chuyên sâu" ? "coral" : item.difficulty === "Nâng cao" ? "violet" : "lime"}>{item.difficulty}</Tag>
            <Tag>{item.topic}</Tag>
          </div>
          <SourceLink href={item.sourceUrl}>Nguồn tham chiếu</SourceLink>
        </div>

        <AnimatePresence mode="wait">
          <motion.section
            key={item.id}
            initial={{ opacity: 0, y: 18, rotateX: -3 }}
            animate={{ opacity: 1, y: 0, rotateX: 0 }}
            exit={{ opacity: 0, y: -12, rotateX: 2 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden rounded-[28px] border border-black/[.08] bg-white shadow-[0_24px_70px_rgba(32,33,52,.08)]"
          >
            <div className="h-1 bg-[#eeeee9]">
              <motion.div className="h-full bg-indigo-600" animate={{ width: `${Math.min(100, (session.total % 10) * 10)}%` }} />
            </div>
            <div className="p-6 sm:p-9 lg:p-11">
              <div className="mb-7 flex items-start gap-4">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#171a2c] font-mono text-xs text-white">Q</span>
                <div>
                  <p className="mb-3 text-xs font-semibold uppercase tracking-[.13em] text-[#858694]">{item.instruction}</p>
                  <h2 className="font-display text-[26px] leading-[1.3] tracking-[-.015em] text-[#171a2c] sm:text-[32px]">{item.prompt}</h2>
                  {item.secondary && <p className="mt-4 rounded-2xl bg-[#f5f4ef] px-4 py-3 font-medium text-[#444654]">{item.secondary}</p>}
                  {item.baseLabel && <div className="mt-5 inline-flex rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2 font-mono text-sm font-bold tracking-wider text-indigo-700">{item.baseLabel}</div>}
                </div>
              </div>

              <form onSubmit={(event) => { event.preventDefault(); result ? nextQuestion() : submit(); }}>
                <label htmlFor={`answer-${item.id}`} className="mb-2 block text-xs font-semibold text-[#656775]">Đáp án của bạn</label>
                <div className="relative">
                  <input
                    ref={inputRef}
                    id={`answer-${item.id}`}
                    value={value}
                    disabled={Boolean(result)}
                    onChange={(event) => { setValue(event.target.value); learning.setDraft(item.id, event.target.value); setEmptyError(false); }}
                    placeholder={kind === "rewrite" ? "Viết toàn bộ câu đã chuyển đổi …" : "Nhập đáp án, không phân biệt hoa thường …"}
                    autoComplete="off"
                    spellCheck={false}
                    className={cn(
                      "h-16 w-full rounded-2xl border-2 bg-[#fafaf7] px-5 pr-14 text-base font-medium outline-none transition-all placeholder:text-[#a2a3ac] disabled:text-[#777987]",
                      emptyError ? "animate-shake border-rose-400" : result === "correct" ? "border-emerald-400 bg-emerald-50" : result ? "border-rose-300 bg-rose-50" : "border-[#deded9] focus:border-indigo-500 focus:bg-white focus:shadow-[0_0_0_4px_rgba(99,102,241,.09)]",
                    )}
                  />
                  {result === "correct" && <CheckCircle2 className="absolute right-5 top-1/2 -translate-y-1/2 text-emerald-600" />}
                  {(result === "wrong" || result === "skipped") && <XCircle className="absolute right-5 top-1/2 -translate-y-1/2 text-rose-500" />}
                </div>
                {emptyError && <p className="mt-2 text-xs font-medium text-rose-600">Bạn cần nhập đáp án trước khi kiểm tra.</p>}

                <div className="mt-5 flex flex-wrap gap-2.5">
                  {!result ? (
                    <>
                      <Button type="submit" variant="primary">Kiểm tra đáp án <Check size={16} /></Button>
                      <Button type="button" variant="secondary" onClick={() => setHint((previous) => Math.min(2, previous + 1))}><Lightbulb size={16} /> Gợi ý {hint > 0 ? `(${hint}/2)` : ""}</Button>
                      <Button type="button" variant="ghost" onClick={skip}>Bỏ qua</Button>
                    </>
                  ) : (
                    <>
                      <Button type="submit" variant="primary">Câu tiếp theo <ArrowRight size={16} /></Button>
                      {result === "wrong" && <Button type="button" variant="secondary" onClick={retry}><RefreshCw size={15} /> Thử lại</Button>}
                      <Button type="button" variant="ghost" onClick={nextQuestion}><Shuffle size={15} /> Rút câu khác</Button>
                    </>
                  )}
                </div>
              </form>

              <AnimatePresence>
                {hint > 0 && !result && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                    <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
                      <div className="mb-1 flex items-center gap-2 font-bold"><Lightbulb size={16} /> Gợi ý tầng {hint}</div>
                      {hint === 1 ? <p>{item.structure}</p> : <p className="font-mono tracking-wider">{maskedAnswer(item.answers[0], 2)}</p>}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {!result && kind === "rewrite" && (
                <button onClick={() => setShowStructure((previous) => !previous)} className="mt-5 flex items-center gap-2 text-xs font-semibold text-indigo-600">
                  Xem công thức chuyển câu <ChevronDown size={14} className={cn("transition-transform", showStructure && "rotate-180")} />
                </button>
              )}
              {showStructure && !result && <p className="mt-3 rounded-xl bg-indigo-50 p-3 font-mono text-xs leading-6 text-indigo-900">{item.structure}</p>}
            </div>

            <AnimatePresence>
              {result && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className={cn("border-t p-6 sm:p-9", result === "correct" ? "border-emerald-100 bg-emerald-50/70" : "border-rose-100 bg-rose-50/60")}>
                  <div className="mb-5 flex items-center gap-3">
                    <span className={cn("grid h-10 w-10 place-items-center rounded-full text-white", result === "correct" ? "bg-emerald-600" : "bg-rose-500")}>
                      {result === "correct" ? <Check size={20} /> : <X size={20} />}
                    </span>
                    <div>
                      <h3 className="font-bold text-[#202233]">{result === "correct" ? "Chính xác — làm tốt lắm!" : result === "skipped" ? "Đáp án và phần giải thích" : "Chưa đúng, nhưng đây là cơ hội để nhớ sâu hơn"}</h3>
                      {result === "wrong" && <p className="mt-1 text-xs text-[#6e6f7a]">{answerFeedback(value, item.answers)}</p>}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-black/[.07] bg-white p-5">
                    <p className="mb-2 text-[10px] font-bold uppercase tracking-[.18em] text-emerald-700">Đáp án</p>
                    <p className="font-display text-2xl leading-snug text-[#171a2c]">{item.answers[0]}</p>
                    {item.answers.length > 1 && <p className="mt-2 text-xs text-[#747582]">Đáp án khác được chấp nhận: {item.answers.slice(1).join(" · ")}</p>}
                  </div>
                  <div className="mt-5 grid gap-5 md:grid-cols-2">
                    <div>
                      <h4 className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-700"><BookOpenCheck size={15} /> Nghĩa & cách dùng</h4>
                      <p className="text-sm font-semibold leading-6 text-[#303241]">{item.meaning}</p>
                      <p className="mt-3 text-sm leading-6 text-[#686a77]">{item.explanation}</p>
                    </div>
                    <div>
                      <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-indigo-700">Cấu trúc cần nhớ</h4>
                      <p className="rounded-xl bg-[#f0efff] p-3 font-mono text-xs leading-6 text-indigo-950">{item.structure}</p>
                      <p className="mt-3 text-sm italic leading-6 text-[#686a77]">Dịch: {item.translation}</p>
                    </div>
                  </div>
                  {item.family && (
                    <div className="mt-5 flex flex-wrap gap-2 border-t border-black/[.06] pt-4">
                      {item.family.map((entry) => <Tag key={entry} tone="neutral">{entry}</Tag>)}
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.section>
        </AnimatePresence>
      </div>

      <aside className="space-y-5">
        <section className="rounded-[24px] bg-[#171a2c] p-5 text-white">
          <div className="flex items-center justify-between">
            <div><p className="text-[10px] font-bold uppercase tracking-[.18em] text-white/45">Phiên luyện tập</p><p className="mt-1 text-sm text-white/70">Mỗi 10 câu là một chặng</p></div>
            <ProgressRing value={accuracy} />
          </div>
          <div className="mt-5 grid grid-cols-3 gap-2 border-t border-white/10 pt-4 text-center">
            <div><strong className="block text-2xl">{session.total}</strong><span className="text-[10px] text-white/50">Đã làm</span></div>
            <div><strong className="block text-2xl text-[#dfff68]">{session.correct}</strong><span className="text-[10px] text-white/50">Chính xác</span></div>
            <div><strong className="block text-2xl">{session.best}</strong><span className="text-[10px] text-white/50">Chuỗi tốt nhất</span></div>
          </div>
        </section>

        <section className="rounded-[24px] border border-black/[.07] bg-white p-5">
          <h3 className="mb-4 flex items-center gap-2 text-sm font-bold"><Sparkles size={16} className="text-indigo-600" /> Tùy chỉnh ngân hàng</h3>
          <label className="mb-3 block text-xs font-semibold text-[#737481]">Độ khó
            <select value={difficulty} onChange={(event) => setDifficulty(event.target.value)} className="mt-1.5 h-11 w-full rounded-xl border border-black/10 bg-[#fafaf7] px-3 text-sm outline-none focus:border-indigo-500">
              <option>Tất cả</option><option>Nền tảng</option><option>Nâng cao</option><option>Chuyên sâu</option>
            </select>
          </label>
          <label className="block text-xs font-semibold text-[#737481]">Chủ đề
            <select value={topic} onChange={(event) => setTopic(event.target.value)} className="mt-1.5 h-11 w-full rounded-xl border border-black/10 bg-[#fafaf7] px-3 text-sm outline-none focus:border-indigo-500">
              <option>Tất cả</option>{topics.map((entry) => <option key={entry}>{entry}</option>)}
            </select>
          </label>
          <div className="mt-4 flex items-center justify-between rounded-xl bg-[#f5f5f1] p-3 text-xs">
            <span className="text-[#777986]">Câu trong bộ lọc</span><strong>{pool.length}</strong>
          </div>
          <Button variant="secondary" className="mt-3 w-full" onClick={nextQuestion} disabled={!pool.length}><Shuffle size={15} /> Rút ngẫu nhiên</Button>
          {focusWrong && pool.length === 0 && <p className="mt-3 text-xs leading-5 text-amber-700">Chưa có câu sai trong nhóm này. Hãy làm thêm hoặc tắt chế độ ôn lỗi.</p>}
        </section>

        <section className="rounded-[24px] border border-black/[.07] bg-white p-5">
          <div className="mb-3 flex items-center justify-between"><h3 className="flex items-center gap-2 text-sm font-bold"><NotebookPen size={16} className="text-indigo-600" /> Ghi chú của tôi</h3><span className="text-[10px] text-emerald-600">Tự lưu</span></div>
          <textarea value={learning.state.notes[item.id] ?? ""} onChange={(event) => learning.setNote(item.id, event.target.value)} placeholder="Ví dụ: cẩn thận bẫy giới từ …" className="min-h-28 w-full resize-none rounded-xl border border-black/10 bg-[#fafaf7] p-3 text-xs leading-5 outline-none focus:border-indigo-500" />
          {mastery && <div className="mt-4 border-t border-black/[.06] pt-3 text-xs text-[#777986]">Đã gặp {mastery.seen} lần · đúng {mastery.correct} · cấp ghi nhớ {mastery.level}/5</div>}
        </section>
      </aside>
    </div>
  );
}
