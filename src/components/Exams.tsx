import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, CheckCircle2, ChevronLeft, Clock3, FileCheck2, FileText, MapPin, RotateCcw, ShieldCheck, Timer, XCircle } from "lucide-react";
import { exams } from "../data/exams";
import { mcq2011 } from "../data/mcq2011";
import { mcqExtra } from "../data/mcqExtra";
import type { ExamSource, MCQItem } from "../types";
import type { LearningApi } from "../hooks/useLearning";
import { Button, SectionIntro, Tag } from "./UI";
import { cn } from "../utils/cn";

const bank = [...mcq2011, ...mcqExtra];
const TEST_MINUTES = 10;

export default function Exams({ learning }: { learning: LearningApi }) {
  const [region, setRegion] = useState("Tất cả");
  const [activeExam, setActiveExam] = useState<ExamSource | null>(null);
  const [questions, setQuestions] = useState<MCQItem[]>([]);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [timeLeft, setTimeLeft] = useState(TEST_MINUTES * 60);
  const [finished, setFinished] = useState(false);
  const [submitArmed, setSubmitArmed] = useState(false);

  const filtered = exams.filter((exam) => region === "Tất cả" || exam.region === region);

  const startTest = (exam: ExamSource) => {
    const preferred = exam.region === "HSG thành phố"
      ? bank.filter((item) => item.difficulty === "Chuyên sâu" || item.category === "Reading")
      : exam.id.includes("hanoi")
        ? bank.filter((item) => ["Vocabulary", "Grammar", "Reading", "Error Identification"].includes(item.category))
        : bank;
    const pool = preferred.length >= 8 ? preferred : bank;
    const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, 8);
    setActiveExam(exam);
    setQuestions(shuffled);
    setAnswers(Array(shuffled.length).fill(null));
    setCurrent(0);
    setTimeLeft(TEST_MINUTES * 60);
    setFinished(false);
    setSubmitArmed(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const finish = () => {
    if (finished || !activeExam) return;
    const seconds = Math.max(1, Math.round((TEST_MINUTES * 60 - timeLeft) / questions.length));
    questions.forEach((question, index) => {
      const answer = answers[index];
      if (answer !== null) learning.recordAttempt(question.id, `Mini-test · ${activeExam.school}`, answer === question.answer, seconds);
    });
    setFinished(true);
  };

  useEffect(() => {
    if (!activeExam || finished) return;
    const interval = window.setInterval(() => setTimeLeft((previous) => Math.max(0, previous - 1)), 1000);
    return () => window.clearInterval(interval);
  }, [activeExam, finished]);

  useEffect(() => {
    if (activeExam && timeLeft === 0 && !finished) finish();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft, activeExam, finished]);

  if (activeExam && questions.length) {
    const score = questions.reduce((sum, question, index) => sum + (answers[index] === question.answer ? 1 : 0), 0);
    const answered = answers.filter((answer) => answer !== null).length;
    const question = questions[current];
    const wrongTopics = [...new Set(questions.filter((entry, index) => answers[index] !== entry.answer).map((entry) => entry.topic))];
    return (
      <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-7 lg:px-10">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <Button variant="ghost" onClick={() => setActiveExam(null)}><ChevronLeft size={17} /> Rờii phòng thi</Button>
          <div className="flex items-center gap-3"><Tag tone="blue">MINI-TEST · KHÔNG PHẢI ĐỀ GỐC</Tag><span className={cn("flex items-center gap-2 rounded-full px-4 py-2 font-mono text-sm font-bold", timeLeft < 60 && !finished ? "bg-rose-100 text-rose-700" : "bg-[#171a2c] text-white")}><Timer size={16} /> {String(Math.floor(timeLeft / 60)).padStart(2, "0")}:{String(timeLeft % 60).padStart(2, "0")}</span></div>
        </div>

        <AnimatePresence mode="wait">
          {!finished ? (
            <motion.div key="test" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
              <main>
                <div className="mb-5"><p className="text-xs font-bold uppercase tracking-[.15em] text-indigo-600">{activeExam.school} · {activeExam.year}</p><h1 className="mt-2 font-display text-3xl">Câu {current + 1} / {questions.length}</h1></div>
                {question.passage && <details className="mb-4 rounded-2xl bg-[#f0efe9] p-5" open><summary className="cursor-pointer text-xs font-bold uppercase tracking-wider">Văn bản đọc</summary><p className="mt-4 max-h-80 overflow-y-auto whitespace-pre-line font-display text-lg leading-8">{question.passage}</p></details>}
                <section className="rounded-[28px] border border-black/[.08] bg-white p-6 shadow-[0_20px_60px_rgba(32,33,52,.07)] sm:p-9">
                  <div className="mb-5 flex gap-2"><Tag tone="violet">{question.category}</Tag><Tag>{question.topic}</Tag></div>
                  <h2 className="font-display text-2xl leading-[1.4] sm:text-3xl">{question.question}</h2>
                  <div className="mt-7 grid gap-3">{question.options.map((option, index) => <button key={index} onClick={() => { const next = [...answers]; next[current] = index; setAnswers(next); setSubmitArmed(false); }} className={cn("flex min-h-14 items-center gap-4 rounded-2xl border px-4 py-3 text-left text-sm transition-all", answers[current] === index ? "border-indigo-500 bg-indigo-50 text-indigo-950 shadow-[0_0_0_3px_rgba(99,102,241,.08)]" : "border-black/10 bg-[#fafaf7] hover:border-indigo-300")}><span className={cn("grid h-8 w-8 shrink-0 place-items-center rounded-full border font-mono text-xs font-bold", answers[current] === index ? "border-indigo-600 bg-indigo-600 text-white" : "border-black/15 bg-white")}>{String.fromCharCode(65 + index)}</span><span className="font-medium leading-6">{option}</span></button>)}</div>
                  <div className="mt-7 flex items-center justify-between gap-3"><Button variant="secondary" disabled={current === 0} onClick={() => setCurrent((previous) => previous - 1)}><ArrowLeft size={16} /> Câu trước</Button>{current < questions.length - 1 ? <Button onClick={() => setCurrent((previous) => previous + 1)}>Câu sau <ArrowRight size={16} /></Button> : <Button variant="lime" onClick={() => { if (answered < questions.length && !submitArmed) setSubmitArmed(true); else finish(); }}><Check size={16} /> Nộp bài</Button>}</div>
                  {submitArmed && <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950"><p>Bạn còn <strong>{questions.length - answered} câu chưa trả lờii</strong>. Câu bỏ trống sẽ tính sai.</p><Button variant="primary" className="mt-3" onClick={finish}>Xác nhận nộp với {questions.length - answered} câu trống</Button></motion.div>}
                </section>
              </main>
              <aside className="space-y-5">
                <section className="rounded-[24px] border border-black/[.07] bg-white p-5"><div className="flex items-center justify-between text-xs"><span className="font-semibold">Đã trả lờii</span><strong>{answered}/{questions.length}</strong></div><div className="mt-4 grid grid-cols-4 gap-2">{questions.map((entry, index) => <button key={entry.id} onClick={() => setCurrent(index)} className={cn("grid h-10 place-items-center rounded-xl border font-mono text-xs font-bold", current === index ? "border-[#171a2c] bg-[#171a2c] text-white" : answers[index] !== null ? "border-indigo-200 bg-indigo-100 text-indigo-800" : "border-black/10 bg-[#fafaf7] text-[#777986]")}>{index + 1}</button>)}</div></section>
                <section className="rounded-[24px] bg-indigo-50 p-5 text-xs leading-6 text-indigo-950"><ShieldCheck size={19} /><p className="mt-2">Chưa hiện đáp án trong lúc thi. Sau khi nộp, bạn xem được điểm, từng lỗi sai và giải thích chi tiết.</p></section>
                <Button variant="secondary" className="w-full" onClick={() => { if (answered < questions.length && !submitArmed) setSubmitArmed(true); else finish(); }}>Nộp bài sớm</Button>
              </aside>
            </motion.div>
          ) : (
            <motion.div key="result" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <section className="overflow-hidden rounded-[32px] bg-[#171a2c] text-white">
                <div className="grid md:grid-cols-[1fr_260px]"><div className="p-8 sm:p-12"><Tag tone={score >= 6 ? "lime" : "coral"}>ĐÃ NỘP BÀI</Tag><h1 className="mt-5 font-display text-5xl tracking-[-.04em] sm:text-7xl">{score}<span className="text-white/30">/{questions.length}</span></h1><p className="mt-4 max-w-xl text-sm leading-7 text-white/65">{score >= 7 ? "Rất tốt. Hãy tiếp tục giữ nhịp và chuyển sang đề gốc có thờii lượng đầy đủ." : score >= 5 ? "Nền tảng ổn. Xem kỹ phần giải thích của câu sai trước khi làm lại một bộ câu mới." : "Chưa sao — mini-test giúp khoanh vùng lỗ hổng. Ôn các chủ điểm bên dưới rồi thử lại."}</p><div className="mt-6 flex flex-wrap gap-3"><Button variant="lime" onClick={() => startTest(activeExam)}><RotateCcw size={16} /> Bộ câu mới</Button><Button variant="secondary" onClick={() => setActiveExam(null)}>Về kho đề</Button></div></div><div className="bg-white/[.06] p-8"><p className="text-xs font-bold uppercase tracking-[.15em] text-white/45">Cần ôn lại</p><div className="mt-4 flex flex-wrap gap-2">{wrongTopics.length ? wrongTopics.map((topic) => <Tag key={topic} tone="coral">{topic}</Tag>) : <Tag tone="lime">Không có lỗi</Tag>}</div><p className="mt-6 text-xs leading-5 text-white/50">Tỷ lệ đúng: {Math.round(score / questions.length * 100)}%<br />Đã trả lờii: {answered}/{questions.length}<br />Thờii gian còn: {Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, "0")}</p></div></div>
              </section>
              <h2 className="mb-5 mt-10 font-display text-4xl">Xem lại & giải thích</h2>
              <div className="space-y-4">{questions.map((entry, index) => { const correct = answers[index] === entry.answer; return <details key={entry.id} className="group rounded-[22px] border border-black/[.07] bg-white p-5 open:shadow-lg"><summary className="flex cursor-pointer list-none items-start gap-4"><span className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-full", correct ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700")}>{correct ? <CheckCircle2 size={19} /> : <XCircle size={19} />}</span><div><div className="mb-2 flex flex-wrap gap-2"><Tag>Câu {index + 1}</Tag><Tag tone={correct ? "lime" : "coral"}>{correct ? "Đúng" : answers[index] === null ? "Bỏ trống" : "Sai"}</Tag></div><h3 className="font-medium leading-7">{entry.question}</h3></div></summary><div className="ml-0 mt-5 border-t border-black/[.06] pt-5 sm:ml-13"><p className="text-sm"><strong>Đáp án đúng {String.fromCharCode(65 + entry.answer)}:</strong> {entry.options[entry.answer]}</p>{answers[index] !== null && !correct && <p className="mt-2 text-sm text-rose-700">Bạn chọn {String.fromCharCode(65 + (answers[index] ?? 0))}: {entry.options[answers[index] ?? 0]}</p>}<p className="mt-3 rounded-xl bg-[#f5f5f1] p-4 text-sm leading-7 text-[#5d5f6c]">{entry.explanation}</p></div></details>; })}</div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-7 lg:px-10 lg:py-14">
      <SectionIntro eyebrow="Kho đề theo khu vực" title="Đối diện đề thật. Luyện có chiến lược." description="Tuyển chọn PTNK, các trường chuyên thuộc Sở Hà Nội, Chuyên Trần Phú Hải Phòng và HSG thành phố. Mỗi mục dẫn tới nguồn đã kiểm tra; mini-test chỉ là bài luyện bám cấu trúc và được ghi nhãn rõ." />
      <div className="mb-7 flex flex-wrap gap-2">{["Tất cả", "TP.HCM", "Hà Nội", "Hải Phòng", "HSG thành phố"].map((entry) => <button key={entry} onClick={() => setRegion(entry)} className={cn("rounded-full border px-4 py-2.5 text-xs font-semibold transition-all", region === entry ? "border-[#171a2c] bg-[#171a2c] text-white" : "border-black/10 bg-white text-[#70727f] hover:border-indigo-400")}>{entry}</button>)}</div>
      <motion.div layout className="grid gap-5 lg:grid-cols-2">
        <AnimatePresence mode="popLayout">{filtered.map((exam, index) => <motion.article layout key={exam.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: .97 }} transition={{ delay: index * .04 }} className="group flex flex-col rounded-[28px] border border-black/[.07] bg-white p-6 transition-all hover:-translate-y-1 hover:border-indigo-300 hover:shadow-[0_20px_50px_rgba(32,33,52,.08)] sm:p-7">
          <div className="flex items-start justify-between gap-4"><div className="flex flex-wrap gap-2"><Tag tone="blue"><MapPin size={11} className="mr-1" />{exam.region}</Tag><Tag>{exam.year}</Tag></div><span className="flex items-center gap-1 text-[10px] font-semibold text-emerald-700"><ShieldCheck size={14} />{exam.verified}</span></div>
          <p className="mt-6 text-xs font-bold uppercase tracking-[.14em] text-indigo-600">{exam.school}</p><h2 className="mt-2 font-display text-3xl leading-tight tracking-[-.025em]">{exam.title}</h2><p className="mt-4 text-sm leading-6 text-[#6b6d79]">{exam.description}</p>
          <div className="mt-5 flex flex-wrap gap-2">{exam.format.map((format) => <Tag key={format}>{format}</Tag>)}</div>
          <div className="mt-6 flex items-center gap-5 border-t border-black/[.06] pt-5 text-xs text-[#737481]"><span className="flex items-center gap-1.5"><Clock3 size={15} />{exam.duration} phút · đề gốc</span><span className="flex items-center gap-1.5"><FileText size={15} />{exam.level}</span></div>
          <div className="mt-6 flex flex-wrap gap-2"><Button onClick={() => startTest(exam)}><Timer size={16} /> Mini-test 8 câu</Button><a href={exam.url} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-black/10 bg-white px-5 text-sm font-semibold transition-colors hover:border-indigo-500">Mở đề / nguồn <ArrowUpRight size={16} /></a>{exam.answerUrl && <a href={exam.answerUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold text-indigo-700 hover:bg-indigo-50"><FileCheck2 size={16} /> Đáp án PDF</a>}</div>
        </motion.article>)}</AnimatePresence>
      </motion.div>
      <div className="mt-8 rounded-[24px] border border-amber-200 bg-amber-50 p-5 text-sm leading-7 text-amber-950"><strong>Lưu ý khi luyện:</strong> thờii gian trên thẻ là thờii gian của đề gốc. Mini-test kéo dài {TEST_MINUTES} phút, chọn ngẫu nhiên 8 câu từ ngân hàng biên soạn/trích số hóa và ưu tiên câu khó hơn với nhóm HSG. Không có audio trong mini-test; phần Listening làm tại nguồn đề gốc.</div>
    </div>
  );
}
