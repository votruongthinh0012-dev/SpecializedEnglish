import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, BookOpen, Check, CheckCircle2, Clock3, FileText, NotebookPen, Shuffle, TimerOff, X, XCircle } from "lucide-react";
import type { MCQItem } from "../types";
import type { LearningApi } from "../hooks/useLearning";
import { pickWeighted } from "../lib/engine";
import { Button, ProgressRing, SourceLink, Tag } from "./UI";
import { cn } from "../utils/cn";

const SOURCE_URL = "https://docs.google.com/document/d/14D1pAxR5xkdv6bhaorzQRTJHUfrYT9Jx/edit";
const categories = ["Tất cả", "Grammar", "Vocabulary", "Guided Cloze", "Error Identification", "Reading"];

export default function MCQPractice({ items, learning, focusWrong = false }: { items: MCQItem[]; learning: LearningApi; focusWrong?: boolean }) {
  const [category, setCategory] = useState("Tất cả");
  const [source, setSource] = useState("Tất cả");
  const [difficulty, setDifficulty] = useState("Tất cả");
  const [timerMode, setTimerMode] = useState(false);
  const [timeLeft, setTimeLeft] = useState(60);
  const [item, setItem] = useState(() => pickWeighted(items, learning.state.mastery));
  const [selected, setSelected] = useState<number | null>(null);
  const [timedOut, setTimedOut] = useState(false);
  const [recent, setRecent] = useState([item.id]);
  const [session, setSession] = useState({ total: 0, correct: 0 });
  const [showPassage, setShowPassage] = useState(true);
  const startedAt = useRef(Date.now());

  const basePool = useMemo(() => focusWrong ? items.filter((entry) => (learning.state.mastery[entry.id]?.wrong ?? 0) > 0) : items, [items, focusWrong, learning.state.mastery]);
  const pool = useMemo(() => basePool.filter((entry) =>
    (category === "Tất cả" || entry.category === category) &&
    (difficulty === "Tất cả" || entry.difficulty === difficulty) &&
    (source === "Tất cả" || (source === "2011" ? entry.sourceNumber : !entry.sourceNumber)),
  ), [basePool, category, difficulty, source]);

  const resetFor = (next: MCQItem) => {
    setItem(next);
    setSelected(null);
    setTimedOut(false);
    setTimeLeft(60);
    setShowPassage(true);
    startedAt.current = Date.now();
  };

  const nextQuestion = () => {
    if (!pool.length) return;
    const next = pickWeighted(pool, learning.state.mastery, item.id, recent);
    setRecent((previous) => [...previous, next.id]);
    resetFor(next);
  };

  useEffect(() => {
    if (pool.length && !pool.some((entry) => entry.id === item.id)) {
      resetFor(pickWeighted(pool, learning.state.mastery));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, source, difficulty, focusWrong]);

  const revealed = selected !== null || timedOut;

  useEffect(() => {
    if (!timerMode || revealed) return;
    const interval = window.setInterval(() => setTimeLeft((previous) => Math.max(0, previous - 1)), 1000);
    return () => window.clearInterval(interval);
  }, [timerMode, revealed, item.id]);

  useEffect(() => {
    if (timerMode && timeLeft === 0 && !revealed) {
      setTimedOut(true);
      learning.recordAttempt(item.id, item.category, false, 60);
      setSession((previous) => ({ ...previous, total: previous.total + 1 }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft, timerMode, revealed]);

  const choose = (index: number) => {
    if (revealed) return;
    const correct = index === item.answer;
    const seconds = Math.max(1, Math.round((Date.now() - startedAt.current) / 1000));
    setSelected(index);
    learning.recordAttempt(item.id, item.category, correct, seconds);
    setSession((previous) => ({ total: previous.total + 1, correct: previous.correct + (correct ? 1 : 0) }));
  };

  const isCorrect = selected === item.answer;
  const accuracy = session.total ? session.correct / session.total : 0;

  if (!pool.length) {
    return <div className="rounded-[28px] border border-dashed border-indigo-200 bg-white p-10 text-center sm:p-16"><BookOpen className="mx-auto text-indigo-500" size={34} /><h2 className="mt-5 font-display text-3xl">Không có câu trong bộ lọc</h2><p className="mx-auto mt-3 max-w-lg text-sm leading-7 text-[#737481]">{focusWrong ? "Bạn chưa có câu sai nào trong nhóm này. Tắt chế độ ôn lỗi ở đầu trang để quay lại toàn bộ ngân hàng." : "Hãy nới bộ lọc nguồn, dạng bài hoặc độ khó để tiếp tục."}</p>{!focusWrong && <Button variant="secondary" className="mt-6" onClick={() => { setCategory("Tất cả"); setSource("Tất cả"); setDifficulty("Tất cả"); }}>Đặt lại bộ lọc</Button>}</div>;
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">
      <div>
        <div className="mb-5 flex flex-wrap gap-2">
          {categories.map((entry) => (
            <button key={entry} onClick={() => setCategory(entry)} className={cn("rounded-full border px-3 py-2 text-xs font-semibold transition-all", category === entry ? "border-[#171a2c] bg-[#171a2c] text-white" : "border-black/10 bg-white text-[#6d6f7b] hover:border-indigo-400")}>
              {entry} <span className={cn("ml-1 opacity-55", category === entry && "text-[#dfff68]")}>{entry === "Tất cả" ? items.length : items.filter((question) => question.category === entry).length}</span>
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={item.id} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.3 }}>
            {item.passage && (
              <section className="mb-4 overflow-hidden rounded-[24px] border border-black/[.07] bg-[#f0efe9]">
                <button onClick={() => setShowPassage((previous) => !previous)} className="flex w-full items-center justify-between p-5 text-left">
                  <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-[.14em]"><FileText size={16} className="text-indigo-600" /> Đọc văn bản trước khi trả lờii</span>
                  <span className="text-xs text-indigo-600">{showPassage ? "Thu gọn" : "Mở văn bản"}</span>
                </button>
                <AnimatePresence initial={false}>
                  {showPassage && <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden"><p className="max-h-96 overflow-y-auto whitespace-pre-line border-t border-black/[.06] p-6 font-display text-lg leading-8 text-[#393b49]">{item.passage}</p></motion.div>}
                </AnimatePresence>
              </section>
            )}

            <section className="overflow-hidden rounded-[28px] border border-black/[.08] bg-white shadow-[0_24px_70px_rgba(32,33,52,.08)]">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/[.06] px-6 py-4 sm:px-8">
                <div className="flex flex-wrap items-center gap-2">
                  <Tag tone="violet">{item.category}</Tag><Tag>{item.topic}</Tag>
                  {item.sourceNumber && <Tag tone="lime">Câu {item.sourceNumber} / 2011</Tag>}
                </div>
                <div className="flex items-center gap-3">
                  {timerMode && <span className={cn("flex items-center gap-1.5 font-mono text-sm font-bold", timeLeft < 11 && !revealed ? "text-rose-600" : "text-indigo-700")}><Clock3 size={16} /> 00:{String(timeLeft).padStart(2, "0")}</span>}
                  <SourceLink href={item.sourceNumber ? SOURCE_URL : "https://drive.google.com/drive/folders/15Q4a2DtgHBel5pm2KxJ6kDdLmPe_1vvd"}>{item.sourceNumber ? "File 2011 câu" : "Nguồn tham chiếu"}</SourceLink>
                </div>
              </div>
              <div className="p-6 sm:p-9">
                <p className="mb-3 text-[10px] font-bold uppercase tracking-[.16em] text-[#858694]">Chọn A, B, C hoặc D — giải thích hiện ngay sau khi chọn</p>
                <h2 className="font-display text-[25px] leading-[1.38] text-[#171a2c] sm:text-[29px]">{item.question}</h2>
                <div className="mt-7 grid gap-3">
                  {item.options.map((option, index) => {
                    const correct = index === item.answer;
                    const chosen = index === selected;
                    return (
                      <motion.button
                        key={`${item.id}-${index}`}
                        onClick={() => choose(index)}
                        disabled={revealed}
                        whileTap={!revealed ? { scale: 0.99 } : undefined}
                        className={cn(
                          "group flex min-h-14 w-full items-center gap-4 rounded-2xl border px-4 py-3 text-left text-sm transition-all sm:px-5",
                          !revealed && "border-black/10 bg-[#fafaf7] hover:-translate-y-0.5 hover:border-indigo-400 hover:bg-indigo-50/50",
                          revealed && correct && "border-emerald-400 bg-emerald-50 text-emerald-950",
                          revealed && chosen && !correct && "border-rose-300 bg-rose-50 text-rose-950",
                          revealed && !correct && !chosen && "border-black/[.06] text-[#8a8b94] opacity-60",
                        )}
                      >
                        <span className={cn("grid h-8 w-8 shrink-0 place-items-center rounded-full border font-mono text-xs font-bold", !revealed && "border-black/15 bg-white group-hover:border-indigo-400 group-hover:text-indigo-700", revealed && correct && "border-emerald-500 bg-emerald-600 text-white", revealed && chosen && !correct && "border-rose-500 bg-rose-500 text-white")}>
                          {revealed && correct ? <Check size={15} /> : revealed && chosen && !correct ? <X size={15} /> : String.fromCharCode(65 + index)}
                        </span>
                        <span className="font-medium leading-6">{option}</span>
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              <AnimatePresence>
                {revealed && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className={cn("overflow-hidden border-t", isCorrect ? "border-emerald-100 bg-emerald-50/70" : "border-rose-100 bg-rose-50/50")}>
                    <div className="p-6 sm:p-8">
                      <div className="flex items-center gap-3">
                        {isCorrect ? <CheckCircle2 className="text-emerald-600" /> : <XCircle className="text-rose-500" />}
                        <h3 className="font-bold">{timedOut ? "Hết 60 giây — đáp án đã được mở" : isCorrect ? "Chính xác!" : `Đáp án đúng là ${String.fromCharCode(65 + item.answer)}`}</h3>
                      </div>
                      <div className="mt-4 rounded-2xl bg-white p-4 text-sm leading-7 text-[#555765]"><strong className="mb-1 block text-[#242635]">Vì sao?</strong>{item.explanation}</div>
                      <div className="mt-4 flex flex-wrap gap-2"><Button onClick={nextQuestion}>Câu tiếp theo <ArrowRight size={16} /></Button><Button variant="ghost" onClick={nextQuestion}><Shuffle size={15} /> Rút câu khác</Button></div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </section>
          </motion.div>
        </AnimatePresence>
      </div>

      <aside className="space-y-5">
        <section className="rounded-[24px] bg-[#171a2c] p-5 text-white">
          <div className="flex items-center justify-between"><div><p className="text-[10px] font-bold uppercase tracking-[.18em] text-white/45">Kết quả phiên</p><p className="mt-1 text-sm text-white/70">{session.correct}/{session.total} câu đúng</p></div><ProgressRing value={accuracy} /></div>
          <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-[#dfff68] transition-all" style={{ width: `${accuracy * 100}%` }} /></div>
        </section>
        <section className="rounded-[24px] border border-black/[.07] bg-white p-5">
          <h3 className="mb-4 text-sm font-bold">Bộ lọc câu hỏi</h3>
          <label className="mb-3 block text-xs font-semibold text-[#737481]">Nguồn
            <select value={source} onChange={(event) => setSource(event.target.value)} className="mt-1.5 h-11 w-full rounded-xl border border-black/10 bg-[#fafaf7] px-3 text-sm outline-none focus:border-indigo-500"><option>Tất cả</option><option value="2011">Trích file 2011 câu</option><option value="studio">Ngân hàng biên soạn</option></select>
          </label>
          <label className="block text-xs font-semibold text-[#737481]">Độ khó
            <select value={difficulty} onChange={(event) => setDifficulty(event.target.value)} className="mt-1.5 h-11 w-full rounded-xl border border-black/10 bg-[#fafaf7] px-3 text-sm outline-none focus:border-indigo-500"><option>Tất cả</option><option>Nền tảng</option><option>Nâng cao</option><option>Chuyên sâu</option></select>
          </label>
          <button onClick={() => { setTimerMode((previous) => !previous); setTimeLeft(60); }} className={cn("mt-4 flex w-full items-center justify-between rounded-xl border p-3 text-xs font-semibold", timerMode ? "border-indigo-300 bg-indigo-50 text-indigo-800" : "border-black/10 bg-[#fafaf7] text-[#666876]")}>
            <span className="flex items-center gap-2">{timerMode ? <Clock3 size={16} /> : <TimerOff size={16} />} Bấm giờ 60 giây</span><span>{timerMode ? "BẬT" : "TẮT"}</span>
          </button>
          <div className="mt-3 text-center text-xs text-[#858693]">{pool.length} câu phù hợp bộ lọc</div>
          {focusWrong && pool.length === 0 && <p className="mt-3 text-xs leading-5 text-amber-700">Chưa có lỗi sai để ôn trong nhóm này.</p>}
        </section>
        <section className="rounded-[24px] border border-black/[.07] bg-white p-5">
          <h3 className="mb-3 flex items-center gap-2 text-sm font-bold"><NotebookPen size={16} className="text-indigo-600" /> Ghi chú câu này</h3>
          <textarea value={learning.state.notes[item.id] ?? ""} onChange={(event) => learning.setNote(item.id, event.target.value)} className="min-h-28 w-full resize-none rounded-xl border border-black/10 bg-[#fafaf7] p-3 text-xs leading-5 outline-none focus:border-indigo-500" placeholder="Ghi lại bẫy đề hoặc cấu trúc cần nhớ …" />
          <div className="mt-4 flex items-start gap-2 text-xs leading-5 text-[#7a7c88]"><BookOpen size={15} className="mt-0.5 shrink-0" /><span>{item.source}</span></div>
        </section>
      </aside>
    </div>
  );
}
