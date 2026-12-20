import { useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { BarChart3, Check, CheckCircle2, Clipboard, Download, FileJson, Flame, RotateCcw, Target, Trash2, Upload, XCircle } from "lucide-react";
import type { LearningApi } from "../hooks/useLearning";
import { calculateStreak, dayKey, downloadFile } from "../lib/engine";
import { wordForms } from "../data/wordforms";
import { rewrites } from "../data/rewrites";
import { mcq2011 } from "../data/mcq2011";
import { mcqExtra, openClozeItems } from "../data/mcqExtra";
import type { LearningState } from "../types";
import { Button, ProgressRing, SectionIntro } from "./UI";
import type { PracticeTab } from "./PracticeLab";
import { cn } from "../utils/cn";

const itemInfo = new Map<string, { topic: string; text: string; tab: PracticeTab }>([
  ...wordForms.map((item) => [item.id, { topic: item.topic, text: item.sentence, tab: "wordform" as const }] as const),
  ...rewrites.map((item) => [item.id, { topic: item.topic, text: item.original, tab: "rewrite" as const }] as const),
  ...[...mcq2011, ...mcqExtra].map((item) => [item.id, { topic: item.topic, text: item.question, tab: "mcq" as const }] as const),
  ...openClozeItems.map((item) => [item.id, { topic: item.topic, text: item.prompt, tab: "cloze" as const }] as const),
]);

export default function Progress({ learning, onReview }: { learning: LearningApi; onReview: (tab: PracticeTab) => void }) {
  const [importMessage, setImportMessage] = useState("");
  const [resetArmed, setResetArmed] = useState(false);
  const [copied, setCopied] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const { attempts, mastery } = learning.state;
  const today = dayKey(Date.now());
  const todayAttempts = attempts.filter((attempt) => dayKey(attempt.at) === today);
  const correct = attempts.filter((attempt) => attempt.correct).length;
  const accuracy = attempts.length ? correct / attempts.length : 0;
  const streak = calculateStreak(attempts);

  const week = useMemo(() => Array.from({ length: 7 }, (_, index) => {
    const date = new Date(); date.setDate(date.getDate() - (6 - index));
    const key = dayKey(date.getTime());
    const entries = attempts.filter((attempt) => dayKey(attempt.at) === key);
    return { key, label: date.toLocaleDateString("vi-VN", { weekday: "short" }), day: date.getDate(), total: entries.length, correct: entries.filter((attempt) => attempt.correct).length };
  }), [attempts]);
  const maxWeek = Math.max(1, ...week.map((day) => day.total));

  const topics = useMemo(() => {
    const stats = new Map<string, { topic: string; total: number; correct: number; tab: PracticeTab }>();
    attempts.forEach((attempt) => {
      const info = itemInfo.get(attempt.id);
      if (!info) return;
      const current = stats.get(info.topic) ?? { ...info, total: 0, correct: 0 };
      current.total += 1; current.correct += attempt.correct ? 1 : 0;
      stats.set(info.topic, current);
    });
    return [...stats.values()].sort((a, b) => (a.correct / a.total) - (b.correct / b.total) || b.total - a.total);
  }, [attempts]);

  const levelCounts = Array.from({ length: 6 }, (_, level) => Object.values(mastery).filter((entry) => entry.level === level).length);
  const dueCount = Object.values(mastery).filter((entry) => entry.due <= Date.now() && entry.seen > 0).length;

  const exportJson = () => downloadFile(`chuyen-anh-tien-do-${today}.json`, JSON.stringify(learning.state, null, 2));
  const exportReport = () => {
    const lines = [
      "# Báo cáo học Chuyên Anh Studio", "", `Ngày xuất: ${new Date().toLocaleString("vi-VN")}`, `Tổng lượt làm: ${attempts.length}`, `Độ chính xác: ${Math.round(accuracy * 100)}%`, `Chuỗi ngày học: ${streak}`, "", "## Kết quả 7 ngày",
      ...week.map((day) => `- ${day.key}: ${day.correct}/${day.total} câu đúng`), "", "## Chủ điểm cần ưu tiên",
      ...(topics.length ? topics.slice(0, 8).map((topic) => `- ${topic.topic}: ${topic.correct}/${topic.total} đúng (${Math.round(topic.correct / topic.total * 100)}%)`) : ["- Chưa có dữ liệu"]), "",
      "Ghi chú: Báo cáo được tạo từ lịch sử làm bài lưu trên thiết bị này.",
    ];
    downloadFile(`bao-cao-chuyen-anh-${today}.md`, lines.join("\n"), "text/markdown;charset=utf-8");
  };

  const importJson = async (file: File) => {
    try {
      const parsed = JSON.parse(await file.text()) as LearningState;
      if (!Array.isArray(parsed.attempts) || typeof parsed.mastery !== "object" || !Array.isArray(parsed.savedVocab)) throw new Error("invalid");
      learning.importProgress(parsed);
      setImportMessage(`Đã khôi phục ${parsed.attempts.length} lượt làm từ tệp sao lưu.`);
    } catch { setImportMessage("Tệp không đúng định dạng sao lưu của Chuyên Anh Studio."); }
  };

  const copySummary = async () => {
    const text = `Chuyên Anh Studio: ${attempts.length} lượt làm · ${Math.round(accuracy * 100)}% chính xác · chuỗi ${streak} ngày · hôm nay ${todayAttempts.length}/${learning.state.dailyGoal} câu.`;
    try { await navigator.clipboard.writeText(text); setCopied(true); window.setTimeout(() => setCopied(false), 1800); }
    catch { setImportMessage("Trình duyệt không cho phép sao chép. Bạn vẫn có thể tải báo cáo Markdown."); }
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-7 lg:px-10 lg:py-14">
      <SectionIntro eyebrow="Dữ liệu học tập trên thiết bị của bạn" title="Nhìn thấy tiến bộ. Biết phải ôn gì tiếp." description="Mọi số liệu được tính từ lượt làm thật, không có điểm mẫu. Hệ thống lưu cục bộ trên trình duyệt; hãy xuất bản sao lưu trước khi đổi thiết bị hoặc xóa dữ liệu." action={<div className="flex gap-2"><Button variant="secondary" onClick={exportReport}><Download size={16} /> Báo cáo</Button><Button onClick={exportJson}><FileJson size={16} /> Sao lưu</Button></div>} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <section className="rounded-[24px] bg-[#171a2c] p-6 text-white"><div className="flex items-start justify-between"><div><p className="text-xs text-white/50">Mục tiêu hôm nay</p><p className="mt-3 font-display text-4xl">{todayAttempts.length}<span className="text-white/30">/{learning.state.dailyGoal}</span></p></div><ProgressRing value={todayAttempts.length / learning.state.dailyGoal} /></div><select value={learning.state.dailyGoal} onChange={(event) => learning.setDailyGoal(Number(event.target.value))} className="mt-5 h-10 w-full rounded-xl border border-white/10 bg-white/10 px-3 text-xs text-white outline-none"><option className="text-black" value={10}>Mục tiêu: 10 câu/ngày</option><option className="text-black" value={20}>Mục tiêu: 20 câu/ngày</option><option className="text-black" value={30}>Mục tiêu: 30 câu/ngày</option><option className="text-black" value={50}>Mục tiêu: 50 câu/ngày</option></select></section>
        <section className="rounded-[24px] border border-black/[.07] bg-white p-6"><Flame className="text-orange-500" /><p className="mt-4 text-xs text-[#858693]">Chuỗi ngày học</p><p className="mt-1 font-display text-4xl">{streak} ngày</p><p className="mt-2 text-xs leading-5 text-[#858693]">Chuỗi được giữ khi có ít nhất một lượt làm mỗi ngày.</p></section>
        <section className="rounded-[24px] border border-black/[.07] bg-white p-6"><Target className="text-indigo-600" /><p className="mt-4 text-xs text-[#858693]">Độ chính xác tổng</p><p className="mt-1 font-display text-4xl">{Math.round(accuracy * 100)}%</p><p className="mt-2 text-xs leading-5 text-[#858693]">{correct}/{attempts.length} lượt đúng · bao gồm lượt bỏ qua/hết giờ.</p></section>
        <section className="rounded-[24px] border border-black/[.07] bg-white p-6"><RotateCcw className="text-violet-600" /><p className="mt-4 text-xs text-[#858693]">Câu đến hạn ôn</p><p className="mt-1 font-display text-4xl">{dueCount}</p><p className="mt-2 text-xs leading-5 text-[#858693]">Ưu tiên câu sai gần đây và câu đã đến lịch SRS.</p></section>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.2fr)_minmax(320px,.8fr)]">
        <section className="rounded-[28px] border border-black/[.07] bg-white p-6 sm:p-8"><div className="flex items-center justify-between"><div><p className="text-xs font-bold uppercase tracking-[.14em] text-indigo-600">7 ngày gần nhất</p><h2 className="mt-2 font-display text-3xl">Nhịp học của bạn</h2></div><BarChart3 className="text-[#a0a1ab]" /></div><div className="mt-8 flex h-56 items-end gap-3 sm:gap-5">{week.map((day, index) => <div key={day.key} className="flex h-full flex-1 flex-col justify-end text-center"><div className="mb-2 font-mono text-xs font-bold">{day.total || ""}</div><motion.div initial={{ height: 0 }} animate={{ height: `${Math.max(day.total ? 12 : 3, day.total / maxWeek * 150)}px` }} transition={{ delay: index * .06 }} className={cn("relative mx-auto w-full max-w-12 overflow-hidden rounded-t-xl", day.key === today ? "bg-indigo-600" : "bg-[#deddf3]")}><div className="absolute inset-x-0 bottom-0 bg-[#dfff68]" style={{ height: `${day.total ? day.correct / day.total * 100 : 0}%` }} /></motion.div><p className="mt-3 text-[11px] font-semibold capitalize text-[#737481]">{day.label}</p><p className="text-[10px] text-[#a0a1aa]">{day.day}</p></div>)}</div><div className="mt-5 flex gap-5 border-t border-black/[.06] pt-4 text-[10px] text-[#858693]"><span className="flex items-center gap-2"><i className="h-2 w-2 rounded-full bg-indigo-600" />Tổng lượt</span><span className="flex items-center gap-2"><i className="h-2 w-2 rounded-full bg-[#dfff68]" />Phần trả lờii đúng</span></div></section>

        <section className="rounded-[28px] border border-black/[.07] bg-white p-6 sm:p-8"><p className="text-xs font-bold uppercase tracking-[.14em] text-indigo-600">Bản đồ ghi nhớ</p><h2 className="mt-2 font-display text-3xl">Cấp độ thành thạo</h2><div className="mt-7 space-y-4">{levelCounts.map((count, level) => <div key={level} className="flex items-center gap-3"><span className="w-16 text-xs text-[#737481]">Cấp {level}</span><div className="h-3 flex-1 overflow-hidden rounded-full bg-[#f0f0eb]"><div className={cn("h-full rounded-full", level >= 4 ? "bg-emerald-500" : level >= 2 ? "bg-indigo-500" : "bg-[#c7c8d2]")} style={{ width: `${Object.keys(mastery).length ? count / Object.keys(mastery).length * 100 : 0}%` }} /></div><strong className="w-6 text-right font-mono text-xs">{count}</strong></div>)}</div><p className="mt-6 rounded-xl bg-[#f5f5f1] p-3 text-xs leading-5 text-[#737481]">Trả lờii đúng tăng một cấp và lùi lịch ôn theo mốc 1 → 3 → 7 → 14 → 30 ngày. Sai đưa câu về ôn sau 10 phút.</p></section>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <section className="rounded-[28px] border border-black/[.07] bg-white p-6 sm:p-8"><p className="text-xs font-bold uppercase tracking-[.14em] text-indigo-600">Ưu tiên tiếp theo</p><h2 className="mt-2 font-display text-3xl">Chủ điểm còn yếu</h2>{topics.length ? <div className="mt-6 space-y-3">{topics.slice(0, 6).map((topic) => <button key={topic.topic} onClick={() => onReview(topic.tab)} className="flex w-full items-center gap-4 rounded-2xl border border-black/[.06] p-4 text-left transition-colors hover:border-indigo-300 hover:bg-indigo-50/40"><div className="min-w-0 flex-1"><p className="truncate text-sm font-bold">{topic.topic}</p><p className="mt-1 text-xs text-[#858693]">{topic.correct}/{topic.total} đúng · nhấn để ôn câu sai</p></div><div className="w-24"><div className="mb-1 text-right font-mono text-xs">{Math.round(topic.correct / topic.total * 100)}%</div><div className="h-1.5 overflow-hidden rounded-full bg-[#efefeb]"><div className={cn("h-full", topic.correct / topic.total >= .7 ? "bg-emerald-500" : "bg-rose-400")} style={{ width: `${topic.correct / topic.total * 100}%` }} /></div></div></button>)}</div> : <Empty text="Làm vài câu để hệ thống xác định chủ điểm cần ưu tiên." />}</section>

        <section className="rounded-[28px] border border-black/[.07] bg-white p-6 sm:p-8"><p className="text-xs font-bold uppercase tracking-[.14em] text-indigo-600">Nhật ký thật</p><h2 className="mt-2 font-display text-3xl">Lượt làm gần đây</h2>{attempts.length ? <div className="mt-6 space-y-1">{[...attempts].reverse().slice(0, 7).map((attempt, index) => <div key={`${attempt.at}-${index}`} className="flex items-start gap-3 border-b border-black/[.05] py-3 last:border-0">{attempt.correct ? <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-emerald-600" /> : <XCircle size={18} className="mt-0.5 shrink-0 text-rose-500" />}<div className="min-w-0 flex-1"><p className="truncate text-xs font-medium">{itemInfo.get(attempt.id)?.text ?? attempt.id}</p><p className="mt-1 text-[10px] text-[#94959e]">{new Date(attempt.at).toLocaleString("vi-VN")} · {attempt.seconds}s {attempt.skipped ? "· bỏ qua" : ""}</p></div></div>)}</div> : <Empty text="Nhật ký sẽ xuất hiện sau lượt làm đầu tiên." />}</section>
      </div>

      <section className="mt-6 rounded-[28px] border border-black/[.07] bg-white p-6 sm:p-8"><div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between"><div><h2 className="font-display text-3xl">Sao lưu, chia sẻ & dữ liệu</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-[#737481]">Tệp JSON chứa tiến độ, ghi chú, nháp, từ đã lưu và từ nhập tay. Khôi phục sẽ thay dữ liệu hiện tại trên thiết bị này.</p></div><div className="flex flex-wrap gap-2"><Button variant="secondary" onClick={() => fileRef.current?.click()}><Upload size={16} /> Khôi phục tệp</Button><Button variant="secondary" onClick={copySummary}>{copied ? <Check size={16} /> : <Clipboard size={16} />}{copied ? "Đã sao chép" : "Chia sẻ tóm tắt"}</Button><Button variant="ghost" className="text-rose-600" onClick={() => { if (resetArmed) { learning.resetProgress(); setResetArmed(false); } else setResetArmed(true); }}><Trash2 size={16} />{resetArmed ? "Nhấn lần nữa để xóa" : "Xóa tiến độ"}</Button></div></div>{importMessage && <p className="mt-4 rounded-xl bg-indigo-50 p-3 text-xs text-indigo-900">{importMessage}</p>}{resetArmed && <p className="mt-4 rounded-xl bg-rose-50 p-3 text-xs text-rose-800">Thao tác xóa không thể hoàn tác. Hãy tải bản sao lưu trước nếu cần.</p>}<input ref={fileRef} type="file" accept=".json,application/json" className="hidden" onChange={(event) => { const file = event.target.files?.[0]; if (file) importJson(file); }} /></section>
    </div>
  );
}

function Empty({ text }: { text: string }) {
  return <div className="mt-6 rounded-2xl border border-dashed border-black/10 bg-[#fafaf7] p-8 text-center text-sm leading-6 text-[#858693]">{text}</div>;
}
