import { useRef, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowDown, ArrowRight, ArrowUpRight, BookOpenCheck, BrainCircuit, Check, CheckCircle2, Clock3, FileStack, Flame, Languages, Layers3, LibraryBig, MapPinned, MousePointer2, Repeat2, ShieldCheck, Sparkles, Target, Trophy, Waypoints } from "lucide-react";
import type { LearningApi } from "../hooks/useLearning";
import { calculateStreak, dayKey } from "../lib/engine";
import { wordForms } from "../data/wordforms";
import { rewrites } from "../data/rewrites";
import { mcq2011 } from "../data/mcq2011";
import { mcqExtra, openClozeItems } from "../data/mcqExtra";
import { vocabulary } from "../data/vocabulary";
import { exams } from "../data/exams";
import type { PracticeTab } from "./PracticeLab";
import { Button, Tag } from "./UI";

const questionCount = wordForms.length + rewrites.length + mcq2011.length + mcqExtra.length + openClozeItems.length;

export default function Home({ learning, onPractice, onNavigate }: {
  learning: LearningApi;
  onPractice: (tab: PracticeTab) => void;
  onNavigate: (view: "vocabulary" | "exams" | "sources" | "progress") => void;
}) {
  const heroRef = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const cardY = useTransform(scrollYProgress, [0, 1], [0, reduceMotion ? 0 : 190]);
  const cardScale = useTransform(scrollYProgress, [0, 1], [1, reduceMotion ? 1 : 1.32]);
  const cardRotate = useTransform(scrollYProgress, [0, 1], [-2, reduceMotion ? -2 : -8]);
  const titleY = useTransform(scrollYProgress, [0, 1], [0, reduceMotion ? 0 : -100]);
  const titleOpacity = useTransform(scrollYProgress, [0, .75], [1, reduceMotion ? 1 : 0]);
  const orbRotate = useTransform(scrollYProgress, [0, 1], [0, reduceMotion ? 0 : 85]);
  const today = learning.state.attempts.filter((attempt) => dayKey(attempt.at) === dayKey(Date.now())).length;
  const due = Object.values(learning.state.mastery).filter((entry) => entry.due <= Date.now() && entry.seen > 0).length;
  const streak = calculateStreak(learning.state.attempts);

  return (
    <div className="overflow-clip bg-[#f5f4ef]">
      <section ref={heroRef} className="relative min-h-[calc(100svh-72px)] overflow-hidden border-b border-black/[.07]">
        <div className="hero-grid absolute inset-0 opacity-60" />
        <motion.div style={{ rotate: orbRotate }} className="absolute -right-44 -top-56 h-[620px] w-[620px] rounded-full border border-indigo-300/30"><div className="absolute inset-14 rounded-full border border-indigo-300/30" /><div className="absolute inset-28 rounded-full border border-indigo-300/30" /><span className="absolute left-16 top-24 h-4 w-4 rounded-full bg-[#dfff68] shadow-[0_0_30px_#b8e63b]" /></motion.div>
        <div className="absolute bottom-[-180px] left-[-140px] h-[420px] w-[420px] rounded-full bg-violet-300/25 blur-[100px]" />
        <div className="relative mx-auto grid min-h-[calc(100svh-72px)] max-w-[1500px] items-center gap-10 px-5 py-12 sm:px-8 lg:grid-cols-[1.06fr_.94fr] lg:px-12 lg:py-8 xl:px-16">
          <motion.div style={{ y: titleY, opacity: titleOpacity }} className="relative z-10 max-w-3xl">
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .15 }} className="mb-6 flex flex-wrap items-center gap-3"><Tag tone="lime"><Sparkles size={12} className="mr-1" /> CHUYÊN ANH STUDIO</Tag><span className="text-[10px] font-bold uppercase tracking-[.17em] text-[#7d7f8b]">Học có hệ thống · Nhớ có chiến lược</span></motion.div>
            <h1 className="font-display text-[clamp(58px,7.4vw,112px)] leading-[.84] tracking-[-.055em] text-[#171a2c]">
              {["Hiểu từng câu.", "Giữ vững", "điểm số."].map((line, index) => <span key={line} className="block overflow-hidden pb-[.12em]"><motion.span initial={{ y: "110%" }} animate={{ y: 0 }} transition={{ duration: .9, delay: .12 + index * .12, ease: [0.22, 1, 0.36, 1] }} className={index === 1 ? "block italic text-indigo-600" : "block"}>{line}</motion.span></span>)}
            </h1>
            <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .65, duration: .6 }} className="mt-6 max-w-xl text-base leading-7 text-[#666875] sm:text-lg sm:leading-8">Grammar, Vocabulary, Word Form và Rewrite trong một phòng luyện duy nhất. Làm câu thật, hiểu lồi giải, gặp lại đúng lúc — trước khi kiến thức kịp phai.</motion.p>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .78 }} className="mt-7 flex flex-wrap gap-3"><Button variant="primary" className="min-h-13 px-7" onClick={() => onPractice("wordform")}>Bắt đầu luyện ngay <ArrowRight size={18} /></Button><Button variant="secondary" className="min-h-13 px-7" onClick={() => document.getElementById("method")?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" })}>Xem cách học <ArrowDown size={17} /></Button></motion.div>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }} className="mt-8 flex flex-wrap gap-x-7 gap-y-3 border-t border-black/[.09] pt-5">
              {[[questionCount, "câu có giải thích"], [vocabulary.length, "thẻ từ không trùng"], [exams.length, "nguồn đề đã kiểm tra"]].map(([value, label]) => <div key={String(label)} className="flex items-baseline gap-2"><strong className="font-display text-2xl text-[#202233]">{value}</strong><span className="text-[11px] text-[#7d7f8a]">{label}</span></div>)}
            </motion.div>
          </motion.div>

          <motion.div style={{ y: cardY, scale: cardScale, rotate: cardRotate }} initial={{ opacity: 0, x: 90, rotate: 8 }} animate={{ opacity: 1, x: 0, rotate: -2 }} transition={{ duration: 1, delay: .35, ease: [0.22, 1, 0.36, 1] }} className="relative mx-auto w-full max-w-[590px] origin-center lg:origin-bottom-right">
            <div className="absolute -left-8 top-16 hidden -rotate-90 text-[9px] font-bold uppercase tracking-[.3em] text-[#8d8e98] sm:block">PRACTICE · UNDERSTAND · REMEMBER</div>
            <motion.div animate={reduceMotion ? undefined : { y: [0, -8, 0] }} transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }} className="absolute -right-2 -top-7 z-20 rounded-2xl border border-black/10 bg-[#dfff68] px-4 py-3 shadow-lg sm:-right-6"><div className="flex items-center gap-2 text-xs font-bold"><BrainCircuit size={17} /> Lặp lại ngắt quãng</div><p className="mt-1 text-[10px] text-black/55">Đúng câu. Đúng thờii điểm.</p></motion.div>
            <div className="absolute -bottom-7 -left-4 z-20 rounded-2xl bg-indigo-600 px-4 py-3 text-white shadow-xl sm:-left-8"><div className="flex items-center gap-2 text-xs font-bold"><CheckCircle2 size={17} className="text-[#dfff68]" /> Giải thích sau mỗi câu</div></div>
            <div className="relative overflow-hidden rounded-[30px] border border-black/10 bg-white shadow-[0_40px_100px_rgba(29,29,55,.18)]">
              <div className="flex items-center justify-between border-b border-black/[.07] px-5 py-4"><div className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-[#ff8a76]" /><span className="h-2.5 w-2.5 rounded-full bg-[#ffd66b]" /><span className="h-2.5 w-2.5 rounded-full bg-[#a5d97b]" /></div><span className="font-mono text-[9px] font-bold tracking-[.17em] text-[#898b96]">WORD FORM LAB / 001</span></div>
              <div className="p-6 sm:p-8"><div className="flex gap-2"><Tag tone="violet">Chuyên sâu</Tag><Tag>Tiền tố phủ định</Tag></div><p className="mt-6 text-[10px] font-bold uppercase tracking-[.14em] text-[#8a8b95]">Give the correct form of the word</p><h2 className="mt-3 font-display text-[27px] leading-[1.3] sm:text-[31px]">The two reports are not contradictory; rather, they offer _____ perspectives.</h2><div className="mt-5 inline-flex rounded-lg bg-indigo-50 px-3 py-2 font-mono text-xs font-bold text-indigo-700">COMPLEMENT</div><div className="mt-6 flex h-14 items-center rounded-2xl border-2 border-emerald-300 bg-emerald-50 px-4 font-medium text-emerald-950">complementary <CheckCircle2 size={19} className="ml-auto text-emerald-600" /></div><div className="mt-5 rounded-2xl bg-[#f3f2ed] p-4"><p className="text-[10px] font-bold uppercase tracking-[.14em] text-indigo-600">Nghĩa cần nhớ</p><p className="mt-2 text-sm font-semibold">complementary (adj): bổ sung cho nhau</p><p className="mt-2 text-xs leading-5 text-[#737481]">Phân biệt với <em>complimentary</em> = khen ngợi hoặc miễn phí.</p></div><Button variant="primary" className="mt-5 w-full" onClick={() => onPractice("wordform")}>Thử một câu tương tự <ArrowRight size={16} /></Button></div>
            </div>
          </motion.div>
        </div>
        <div className="absolute bottom-5 left-1/2 hidden -translate-x-1/2 items-center gap-2 text-[9px] font-bold uppercase tracking-[.22em] text-[#8a8b95] lg:flex"><MousePointer2 size={13} /> Cuộn để mở lớp học</div>
      </section>

      <section className="mx-auto max-w-[1500px] px-5 py-16 sm:px-8 lg:px-12 lg:py-24 xl:px-16">
        <Reveal><div className="grid gap-5 lg:grid-cols-[1.3fr_.7fr]">
          <div className="relative overflow-hidden rounded-[32px] bg-[#171a2c] p-7 text-white sm:p-10"><div className="absolute -right-16 -top-20 h-72 w-72 rounded-full border border-white/10" /><div className="absolute -right-3 -top-7 h-48 w-48 rounded-full border border-white/10" /><div className="relative"><Tag tone="lime">LỘ TRÌNH HÔM NAY</Tag><h2 className="mt-6 max-w-2xl font-display text-4xl leading-[1.05] tracking-[-.035em] sm:text-6xl">{today ? "Tiếp tục đà tiến bộ." : "Bắt đầu bằng 10 câu đầu tiên."}</h2><p className="mt-5 max-w-xl text-sm leading-7 text-white/60">Hôm nay bạn đã làm <strong className="text-white">{today}/{learning.state.dailyGoal} câu</strong>. {due ? `${due} câu đang đến hạn ôn; hệ thống sẽ ưu tiên những câu này khi rút ngẫu nhiên.` : "Chưa có câu quá hạn. Rút câu mới để xây bản đồ ghi nhớ cá nhân."}</p><div className="mt-7 flex flex-wrap gap-3"><Button variant="lime" onClick={() => onPractice(due ? "mcq" : "wordform")}>{due ? "Ôn câu đến hạn" : "Vào phòng luyện"}<ArrowRight size={16} /></Button><Button variant="secondary" className="border-white/15 bg-white/10 text-white hover:bg-white/15" onClick={() => onNavigate("progress")}>Xem tiến độ</Button></div></div></div>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-1"><MiniStat icon={<Flame />} label="Chuỗi ngày học" value={`${streak}`} note="Dữ liệu từ lượt làm thật" /><MiniStat icon={<Target />} label="Câu đã gặp" value={`${Object.keys(learning.state.mastery).length}`} note={`${learning.state.attempts.length} lượt làm được lưu`} /></div>
        </div></Reveal>
      </section>

      <div id="method"><WorkflowScene /></div>

      <section className="mx-auto max-w-[1500px] px-5 py-20 sm:px-8 lg:px-12 lg:py-28 xl:px-16">
        <Reveal><div className="mb-12 grid gap-6 lg:grid-cols-[1fr_1fr] lg:items-end"><div><p className="text-[11px] font-bold uppercase tracking-[.22em] text-indigo-600">Không học dàn trải</p><h2 className="mt-4 font-display text-5xl leading-[.98] tracking-[-.04em] sm:text-7xl">Một nơi cho<br /><em className="text-indigo-600">mọi dạng bài.</em></h2></div><p className="max-w-xl text-base leading-8 text-[#696b77] lg:justify-self-end">Mỗi phòng có cơ chế làm bài riêng nhưng dùng chung một bản đồ tiến độ. Bạn có thể chuyển từ một lỗi ngữ pháp sang cấu trúc viết lại, rồi lưu idiom liên quan mà không đứt mạch học.</p></div></Reveal>
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {[
            { number: "01", icon: <Languages />, title: "Word Form Lab", text: "Rút câu theo độ khó, gõ đáp án và nhận nghĩa Việt, cách tạo từ cùng họ từ. Gợi ý hai tầng không lộ đáp án quá sớm.", meta: `${wordForms.length} câu tương tác`, action: () => onPractice("wordform"), color: "bg-[#e7ffc0]" },
            { number: "02", icon: <Repeat2 />, title: "Rewrite Studio", text: "Viết toàn câu với từ khóa. Chấm nhiều phương án hợp lệ, hiện công thức chuyển câu và giải thích idiom/phrasal verb.", meta: `${rewrites.length} câu có cấu trúc`, action: () => onPractice("rewrite"), color: "bg-[#e5e0ff]" },
            { number: "03", icon: <BookOpenCheck />, title: "Ngân hàng đa dạng", text: "Grammar, Vocabulary, Guided/Open Cloze, Error Identification và Reading. Có bấm giờ 60 giây và giải thích ngay.", meta: `${mcq2011.length} câu trích file 2011`, action: () => onPractice("mcq"), color: "bg-[#ffe2d8]" },
            { number: "04", icon: <Layers3 />, title: "Từ vựng & Flashcard", text: "Tra không dấu, nghe phát âm, lưu từ, lật thẻ và nhập CSV khử trùng. Cấp ghi nhớ quyết định lần xuất hiện tiếp theo.", meta: `${vocabulary.length} mục tuyển chọn`, action: () => onNavigate("vocabulary"), color: "bg-[#d9efff]" },
          ].map((card, index) => <Reveal key={card.number} delay={index * .08}><button onClick={card.action} className="group flex h-full min-h-[370px] w-full flex-col rounded-[28px] border border-black/[.07] bg-white p-6 text-left transition-all duration-300 hover:-translate-y-2 hover:shadow-[0_24px_50px_rgba(35,36,60,.1)]"><div className={`grid h-14 w-14 place-items-center rounded-2xl ${card.color} text-[#282a3c]`}>{card.icon}</div><span className="mt-7 font-mono text-[10px] text-[#9a9ba4]">{card.number}</span><h3 className="mt-2 font-display text-3xl tracking-[-.025em]">{card.title}</h3><p className="mt-4 text-sm leading-6 text-[#70727e]">{card.text}</p><div className="mt-auto flex items-end justify-between gap-3 border-t border-black/[.06] pt-5"><span className="text-[11px] font-semibold text-indigo-700">{card.meta}</span><span className="grid h-9 w-9 place-items-center rounded-full bg-[#f1f1ec] transition-all group-hover:bg-[#171a2c] group-hover:text-white"><ArrowUpRight size={16} /></span></div></button></Reveal>)}
        </div>
      </section>

      <section className="bg-[#171a2c] px-5 py-20 text-white sm:px-8 lg:px-12 lg:py-28 xl:px-16">
        <div className="mx-auto max-w-[1400px]"><Reveal><div className="grid gap-10 lg:grid-cols-[.8fr_1.2fr] lg:items-center"><div><p className="text-[11px] font-bold uppercase tracking-[.22em] text-[#dfff68]">Bản đồ đầu vào</p><h2 className="mt-5 font-display text-5xl leading-[.98] tracking-[-.04em] sm:text-7xl">Từ PTNK<br />đến HSGTP.</h2><p className="mt-6 max-w-lg text-sm leading-7 text-white/60">Đề gốc có nguồn, thờii gian thật và cấu trúc thật. Mini-test giúp bạn làm nóng trước khi bước vào một bài thi đầy đủ.</p><Button variant="lime" className="mt-7" onClick={() => onNavigate("exams")}>Khám phá kho đề <MapPinned size={17} /></Button></div><div className="grid gap-3 sm:grid-cols-2">{exams.slice(0, 4).map((exam, index) => <motion.button whileHover={{ y: -5 }} key={exam.id} onClick={() => onNavigate("exams")} className="rounded-[24px] border border-white/10 bg-white/[.055] p-5 text-left hover:bg-white/[.09]"><div className="flex items-center justify-between"><span className="font-mono text-[10px] text-[#dfff68]">0{index + 1}</span><ArrowUpRight size={16} className="text-white/40" /></div><p className="mt-8 text-[10px] font-bold uppercase tracking-[.13em] text-white/45">{exam.region} · {exam.year}</p><h3 className="mt-2 font-display text-2xl leading-tight">{exam.school.split("·")[0]}</h3><p className="mt-4 flex items-center gap-2 text-[11px] text-white/45"><Clock3 size={13} /> {exam.duration} phút · {exam.level}</p></motion.button>)}</div></div></Reveal></div>
      </section>

      <section className="mx-auto max-w-[1500px] px-5 py-20 sm:px-8 lg:px-12 lg:py-28 xl:px-16"><Reveal><div className="relative overflow-hidden rounded-[36px] bg-[#dfff68] p-8 sm:p-12 lg:p-16"><div className="absolute -bottom-36 -right-20 h-96 w-96 rounded-full border-[50px] border-black/[.045]" /><div className="relative grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end"><div><Tag>6 NGUỒN · ĐÃ KIỂM TRA LIÊN KẾT</Tag><h2 className="mt-5 max-w-4xl font-display text-5xl leading-[.98] tracking-[-.04em] sm:text-7xl">Tài liệu không nằm<br />yên trong Drive.</h2><p className="mt-5 max-w-2xl text-sm leading-7 text-black/60">Xem trước Word Form 4000, Rewrite 1460, 2011 câu Chuyên Anh, 680 Idioms, 639 Phrasal Verbs và 25 phần Collocations ngay trong trang.</p></div><Button variant="primary" className="min-h-13 px-7" onClick={() => onNavigate("sources")}>Mở trung tâm tài liệu <LibraryBig size={18} /></Button></div></div></Reveal></section>

      <footer className="border-t border-black/[.08] px-5 py-10 sm:px-8 lg:px-12 xl:px-16"><div className="mx-auto flex max-w-[1400px] flex-col gap-6 sm:flex-row sm:items-center sm:justify-between"><div><div className="flex items-center gap-2 font-display text-2xl"><Waypoints size={22} className="text-indigo-600" /> Chuyên Anh Studio</div><p className="mt-2 text-xs text-[#858693]">Học sâu từng câu · Ghi nhớ có chủ đích · Tiến độ thuộc về bạn</p></div><div className="flex flex-wrap gap-4 text-xs font-semibold text-[#6f717d]"><button onClick={() => onPractice("wordform")} className="hover:text-indigo-600">Luyện tập</button><button onClick={() => onNavigate("vocabulary")} className="hover:text-indigo-600">Từ vựng</button><button onClick={() => onNavigate("exams")} className="hover:text-indigo-600">Kho đề</button><button onClick={() => onNavigate("sources")} className="hover:text-indigo-600">Tài liệu gốc</button></div><p className="text-[10px] text-[#a0a1aa]">Dữ liệu học tập lưu cục bộ · Không cần đăng nhập</p></div></footer>
    </div>
  );
}

function MiniStat({ icon, label, value, note }: { icon: ReactNode; label: string; value: string; note: string }) {
  return <div className="flex flex-col justify-between rounded-[28px] border border-black/[.07] bg-white p-5 sm:p-6"><span className="text-indigo-600">{icon}</span><div className="mt-6"><p className="text-[10px] font-bold uppercase tracking-[.13em] text-[#858693]">{label}</p><p className="mt-1 font-display text-5xl">{value}</p><p className="mt-1 text-[10px] text-[#94959e]">{note}</p></div></div>;
}

function Reveal({ children, delay = 0 }: { children: ReactNode; delay?: number }) {
  return <motion.div initial={{ opacity: 0, y: 60, clipPath: "inset(8% 0 8% 0)" }} whileInView={{ opacity: 1, y: 0, clipPath: "inset(0% 0 0% 0)" }} viewport={{ once: true, margin: "-80px" }} transition={{ duration: .8, delay, ease: [0.22, 1, 0.36, 1] }}>{children}</motion.div>;
}

function WorkflowScene() {
  const ref = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const leftX = useTransform(scrollYProgress, [0, .72], [reduceMotion ? 0 : -260, 0]);
  const rightX = useTransform(scrollYProgress, [0, .72], [reduceMotion ? 0 : 260, 0]);
  const bottomY = useTransform(scrollYProgress, [0, .72], [reduceMotion ? 22 : 250, 22]);
  const leftY = useTransform(scrollYProgress, [0, .72], [reduceMotion ? -22 : -100, -22]);
  const rotateLeft = useTransform(scrollYProgress, [0, .72], [reduceMotion ? 0 : -12, -2]);
  const rotateRight = useTransform(scrollYProgress, [0, .72], [reduceMotion ? 0 : 10, 2]);
  const sceneScale = useTransform(scrollYProgress, [0, .72, 1], [reduceMotion ? 1 : .86, 1, reduceMotion ? 1 : .96]);
  const step = useTransform(scrollYProgress, [0, .5, 1], [0, 1, 2]);
  const stepOpacity0 = useTransform(step, [-.7, 0, .7], [.35, 1, .35]);
  const stepOpacity1 = useTransform(step, [.3, 1, 1.7], [.35, 1, .35]);
  const stepOpacity2 = useTransform(step, [1.3, 2, 2.7], [.35, 1, .35]);
  const stepOpacities = [stepOpacity0, stepOpacity1, stepOpacity2];
  const memoryWidth = useTransform(scrollYProgress, [0, .8], [reduceMotion ? "68%" : "8%", "68%"]);

  return <section ref={ref} className="relative h-[190vh] bg-[#ebe9e1]"><div className="sticky top-0 flex min-h-screen items-center overflow-hidden"><div className="mx-auto grid w-full max-w-[1500px] gap-12 px-5 py-16 sm:px-8 lg:grid-cols-[.75fr_1.25fr] lg:items-center lg:px-12 xl:px-16"><div><p className="text-[11px] font-bold uppercase tracking-[.22em] text-indigo-600">Một vòng học khép kín</p><h2 className="mt-5 font-display text-5xl leading-[.96] tracking-[-.04em] sm:text-7xl">Từ câu hỏi<br />thành <em className="text-indigo-600">trí nhớ.</em></h2><p className="mt-6 max-w-md text-sm leading-7 text-[#696b77]">Cuộn để ba lớp học liệu hội tụ. Mỗi lượt làm không kết thúc ở “đúng/sai”: nó tạo ra lồi giải, dữ liệu lỗi và lịch gặp lại cho lần sau.</p><div className="mt-8 space-y-4">{[
    { icon: <FileStack />, title: "01 · Rút câu có trọng số", text: "Ưu tiên câu mới, câu sai và câu đến hạn." },
    { icon: <BrainCircuit />, title: "02 · Giải thích & liên hệ", text: "Nghĩa Việt, cấu trúc, họ từ và ghi chú cá nhân." },
    { icon: <Trophy />, title: "03 · Gặp lại đúng lúc", text: "Cấp ghi nhớ tăng; khoảng ôn dài dần đến 30 ngày." },
  ].map((item, index) => <motion.div style={{ opacity: stepOpacities[index] }} key={item.title} className="flex gap-4 rounded-2xl border border-black/[.07] bg-white/55 p-4"><span className="text-indigo-600">{item.icon}</span><div><h3 className="text-sm font-bold">{item.title}</h3><p className="mt-1 text-xs leading-5 text-[#777986]">{item.text}</p></div></motion.div>)}</div></div>
    <motion.div style={{ scale: sceneScale }} className="relative mx-auto h-[540px] w-full max-w-[680px] [perspective:1200px]">
      <motion.article style={{ x: leftX, y: leftY, rotate: rotateLeft }} className="absolute left-[5%] top-[18%] z-10 w-[80%] rounded-[28px] border border-black/10 bg-white p-6 shadow-[0_25px_60px_rgba(30,30,50,.12)] sm:p-8"><div className="flex justify-between"><Tag tone="violet">REWRITE</Tag><span className="font-mono text-[10px] text-[#9697a0]">01 / CÂU HỎI</span></div><h3 className="mt-7 font-display text-2xl leading-snug sm:text-3xl">He tried very hard, but he could not get the old engine to start.</h3><div className="mt-5 rounded-xl bg-indigo-50 px-4 py-3 font-mono text-xs font-bold text-indigo-700">HOWEVER · However …</div></motion.article>
      <motion.article style={{ x: rightX, rotate: rotateRight }} className="absolute right-[3%] top-[25%] z-20 w-[82%] rounded-[28px] border border-indigo-200 bg-[#eeedff] p-6 shadow-[0_25px_60px_rgba(30,30,50,.13)] sm:p-8"><div className="flex items-center gap-2 text-xs font-bold text-indigo-700"><Check size={16} /> 02 / CẤU TRÚC</div><p className="mt-6 font-mono text-sm leading-7 text-indigo-950">However + trạng từ + S + V,<br />mệnh đề chính</p><p className="mt-5 text-sm leading-6 text-[#656775]">However hard he tried = dù anh ấy có cố gắng đến đâu.</p></motion.article>
      <motion.article style={{ y: bottomY }} className="absolute bottom-[4%] left-[10%] z-30 w-[82%] rounded-[28px] bg-[#171a2c] p-6 text-white shadow-[0_30px_70px_rgba(23,26,44,.22)] sm:p-8"><div className="flex items-center justify-between"><span className="flex items-center gap-2 text-xs font-bold text-[#dfff68]"><BrainCircuit size={17} /> 03 / GHI NHỚ</span><Tag tone="lime">CẤP 2</Tag></div><div className="mt-6 flex items-end justify-between"><div><p className="font-display text-3xl">Ôn lại sau 3 ngày</p><p className="mt-2 text-xs text-white/50">Trả lờii đúng tiếp để tăng lên 7 ngày</p></div><ShieldCheck size={32} className="text-[#dfff68]" /></div><div className="mt-5 h-2 overflow-hidden rounded-full bg-white/10"><motion.div className="h-full bg-[#dfff68]" style={{ width: memoryWidth }} /></div></motion.article>
    </motion.div></div></div></section>;
}
