import { useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeftRight, Bookmark, BookmarkCheck, BookOpen, Check, Download, FileUp, Layers3, RotateCcw, Search, Shuffle, Sparkles, Upload, Volume2 } from "lucide-react";
import type { LearningApi } from "../hooks/useLearning";
import { vocabulary } from "../data/vocabulary";
import { sourceDocs } from "../data/sources";
import type { VocabItem } from "../types";
import { downloadFile, normalizeAnswer, normalizeSearch, pickWeighted, uniqueByPhrase } from "../lib/engine";
import { Button, SectionIntro, SourceLink, Tag } from "./UI";
import { cn } from "../utils/cn";

const CSV_TEMPLATE = `phrase,type,meaning,example,translation,note,topic,level\nlook down on,Phrasal verb,coi thường ai,"She never looks down on beginners.",Cô ấy không bao giờ coi thường ngườii mới bắt đầu.,Đi với danh từ ngườii.,Attitudes,B2`;

function parseCsvLine(line: string) {
  const cells: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    if (char === '"') {
      if (quoted && line[i + 1] === '"') { cell += '"'; i += 1; }
      else quoted = !quoted;
    } else if (char === "," && !quoted) { cells.push(cell.trim()); cell = ""; }
    else cell += char;
  }
  cells.push(cell.trim());
  return cells;
}

export default function Vocabulary({ learning }: { learning: LearningApi }) {
  const [view, setView] = useState<"library" | "flashcards" | "import">("library");
  const [query, setQuery] = useState("");
  const [type, setType] = useState("Tất cả");
  const [topic, setTopic] = useState("Tất cả");
  const [savedOnly, setSavedOnly] = useState(false);
  const [visible, setVisible] = useState(12);
  const [csv, setCsv] = useState("");
  const [importReport, setImportReport] = useState<{ added: number; skipped: number; errors: number } | null>(null);
  const [speechError, setSpeechError] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const allItems = useMemo(() => uniqueByPhrase([...vocabulary, ...learning.state.customVocab]), [learning.state.customVocab]);
  const topics = useMemo(() => [...new Set(allItems.map((item) => item.topic))].sort(), [allItems]);
  const filtered = useMemo(() => allItems.filter((item) => {
    const haystack = normalizeSearch(`${item.phrase} ${item.meaning} ${item.example} ${item.translation}`);
    return (!query || haystack.includes(normalizeSearch(query))) &&
      (type === "Tất cả" || item.type === type) &&
      (topic === "Tất cả" || item.topic === topic) &&
      (!savedOnly || learning.state.savedVocab.includes(item.id));
  }), [allItems, query, type, topic, savedOnly, learning.state.savedVocab]);

  const pronounce = (text: string) => {
    if (!("speechSynthesis" in window)) { setSpeechError(true); return; }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-GB";
    utterance.rate = 0.88;
    window.speechSynthesis.speak(utterance);
  };

  const runImport = () => {
    const lines = csv.replace(/^\uFEFF/, "").split(/\r?\n/).filter((line) => line.trim());
    if (!lines.length) { setImportReport({ added: 0, skipped: 0, errors: 1 }); return; }
    const first = parseCsvLine(lines[0]).map((entry) => entry.toLowerCase());
    const hasHeader = first.includes("phrase") && first.includes("meaning");
    const headers = hasHeader ? first : ["phrase", "type", "meaning", "example", "translation", "note", "topic", "level"];
    const rows = hasHeader ? lines.slice(1) : lines;
    const existing = new Set(allItems.map((item) => normalizeAnswer(item.phrase)));
    const accepted: VocabItem[] = [];
    let skipped = 0;
    let errors = 0;
    rows.forEach((line, index) => {
      const cells = parseCsvLine(line);
      const record = Object.fromEntries(headers.map((header, cellIndex) => [header, cells[cellIndex] ?? ""]));
      const phrase = record.phrase?.trim();
      const meaning = record.meaning?.trim();
      if (!phrase || !meaning) { errors += 1; return; }
      const key = normalizeAnswer(phrase);
      if (existing.has(key)) { skipped += 1; return; }
      existing.add(key);
      const rawType = record.type?.toLowerCase();
      const itemType: VocabItem["type"] = rawType?.includes("phrasal") ? "Phrasal verb" : rawType?.includes("collocation") ? "Collocation" : rawType?.includes("idiom") ? "Idiom" : "Vocabulary";
      accepted.push({
        id: `custom-${Date.now()}-${index}`,
        phrase,
        type: itemType,
        meaning,
        example: record.example || "Chưa có ví dụ — bạn có thể bổ sung ở lần nhập tiếp theo.",
        translation: record.translation || "Chưa có bản dịch ví dụ.",
        note: record.note || "Mục do ngườii học nhập.",
        topic: record.topic || "Từ của tôi",
        level: record.level === "C2" || record.level === "C1" ? record.level : "B2",
        source: "Thư viện cá nhân · CSV",
      });
    });
    learning.importVocab(accepted);
    setImportReport({ added: accepted.length, skipped, errors });
    if (accepted.length) setVisible(12);
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-7 lg:px-10 lg:py-14">
      <SectionIntro
        eyebrow="Thư viện từ vựng đã khử trùng lặp"
        title="Một cụm từ. Một thẻ nhớ. Nhiều cách gọi lại."
        description="Tra theo tiếng Anh hoặc tiếng Việt, học bằng ví dụ và ghi chú sử dụng. Flashcard đưa từ đến hạn ôn lên trước; dữ liệu lưu và từ nhập tay vẫn còn sau khi tải lại trang."
        action={<div className="flex gap-2"><Button variant={view === "flashcards" ? "primary" : "secondary"} onClick={() => setView("flashcards")}><Layers3 size={16} /> Flashcards</Button><Button variant={view === "import" ? "primary" : "secondary"} onClick={() => setView("import")}><Upload size={16} /> Nhập từ</Button></div>}
      />

      <div className="mb-7 grid grid-cols-2 gap-3 md:grid-cols-4">
        {[
          ["Mục không trùng", allItems.length, "Gộp theo cụm chuẩn hóa"],
          ["Idioms", allItems.filter((item) => item.type === "Idiom").length, "Nghĩa & ví dụ"],
          ["Phrasal verbs", allItems.filter((item) => item.type === "Phrasal verb").length, "Giới từ đi kèm"],
          ["Đã lưu", learning.state.savedVocab.length, "Bộ sưu tập cá nhân"],
        ].map(([label, value, note]) => <div key={String(label)} className="rounded-2xl border border-black/[.07] bg-white p-4"><p className="text-[10px] font-bold uppercase tracking-[.13em] text-[#888a95]">{label}</p><p className="mt-2 font-display text-3xl">{value}</p><p className="mt-1 text-[11px] text-[#888a95]">{note}</p></div>)}
      </div>

      {view === "library" && (
        <>
          <div className="mb-6 rounded-[24px] border border-black/[.07] bg-white p-4 sm:p-5">
            <div className="flex flex-col gap-3 lg:flex-row">
              <label className="relative flex-1"><Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8a8b95]" /><input value={query} onChange={(event) => { setQuery(event.target.value); setVisible(12); }} placeholder="Tìm ‘pave the way’, ‘chuộc lỗi’, hoặc một từ trong ví dụ …" className="h-12 w-full rounded-xl border border-black/10 bg-[#fafaf7] pl-11 pr-4 text-sm outline-none focus:border-indigo-500" /></label>
              <select value={type} onChange={(event) => setType(event.target.value)} className="h-12 rounded-xl border border-black/10 bg-[#fafaf7] px-4 text-sm outline-none focus:border-indigo-500"><option>Tất cả</option><option>Idiom</option><option>Phrasal verb</option><option>Collocation</option><option>Vocabulary</option></select>
              <select value={topic} onChange={(event) => setTopic(event.target.value)} className="h-12 rounded-xl border border-black/10 bg-[#fafaf7] px-4 text-sm outline-none focus:border-indigo-500"><option>Tất cả</option>{topics.map((entry) => <option key={entry}>{entry}</option>)}</select>
              <Button variant={savedOnly ? "primary" : "secondary"} onClick={() => setSavedOnly((previous) => !previous)}><Bookmark size={16} /> Đã lưu</Button>
            </div>
          </div>

          {filtered.length ? (
            <motion.div layout className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              <AnimatePresence mode="popLayout">
                {filtered.slice(0, visible).map((item, index) => {
                  const saved = learning.state.savedVocab.includes(item.id);
                  return (
                    <motion.article layout key={item.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ delay: Math.min(index, 8) * 0.025 }} className="group flex min-h-[330px] flex-col rounded-[24px] border border-black/[.07] bg-white p-5 transition-all hover:-translate-y-1 hover:border-indigo-300 hover:shadow-[0_18px_40px_rgba(45,45,80,.08)]">
                      <div className="flex items-start justify-between gap-3"><div className="flex flex-wrap gap-2"><Tag tone={item.type === "Idiom" ? "coral" : item.type === "Phrasal verb" ? "blue" : "violet"}>{item.type}</Tag><Tag>{item.level}</Tag></div><button onClick={() => learning.toggleSavedVocab(item.id)} aria-label={saved ? "Bỏ lưu từ" : "Lưu từ"} className={cn("grid h-9 w-9 place-items-center rounded-full transition-colors", saved ? "bg-indigo-100 text-indigo-700" : "bg-[#f3f3ef] text-[#858693] hover:text-indigo-600")}>{saved ? <BookmarkCheck size={17} /> : <Bookmark size={17} />}</button></div>
                      <div className="mt-5 flex items-start gap-2"><h2 className="font-display text-[27px] leading-[1.1] tracking-[-.02em] text-[#202233]">{item.phrase}</h2><button onClick={() => pronounce(item.phrase)} className="mt-1 shrink-0 text-[#8a8b95] hover:text-indigo-600" aria-label={`Phát âm ${item.phrase}`}><Volume2 size={17} /></button></div>
                      <p className="mt-3 text-sm font-semibold leading-6 text-indigo-800">{item.meaning}</p>
                      <div className="mt-4 rounded-2xl bg-[#f6f5f1] p-4"><p className="text-sm leading-6 text-[#3d3f4e]">{item.example}</p><p className="mt-2 text-xs italic leading-5 text-[#777986]">{item.translation}</p></div>
                      <p className="mt-4 text-xs leading-5 text-[#6c6e7a]"><strong className="text-[#383a49]">Lưu ý:</strong> {item.note}</p>
                      <div className="mt-auto flex items-center justify-between gap-2 border-t border-black/[.06] pt-4 text-[10px] text-[#94959d]"><span>{item.topic}</span><span className="text-right">{item.source}</span></div>
                    </motion.article>
                  );
                })}
              </AnimatePresence>
            </motion.div>
          ) : <div className="rounded-[28px] border border-dashed border-black/15 bg-white p-14 text-center"><Search className="mx-auto text-[#a2a3ac]" /><h3 className="mt-4 font-display text-2xl">Không tìm thấy cụm phù hợp</h3><p className="mt-2 text-sm text-[#777986]">Thử bỏ bớt bộ lọc hoặc nhập cụm mới bằng CSV.</p><Button variant="secondary" className="mt-5" onClick={() => { setQuery(""); setType("Tất cả"); setTopic("Tất cả"); setSavedOnly(false); }}>Xóa bộ lọc</Button></div>}
          {visible < filtered.length && <div className="mt-7 text-center"><Button variant="secondary" onClick={() => setVisible((previous) => previous + 12)}>Hiện thêm {Math.min(12, filtered.length - visible)} mục</Button></div>}
          {speechError && <p className="mt-4 text-center text-xs text-rose-600">Trình duyệt này không hỗ trợ đọc giọng nói. Nội dung thẻ vẫn dùng bình thường.</p>}
        </>
      )}

      {view === "flashcards" && <Flashcards items={allItems} learning={learning} pronounce={pronounce} />}

      {view === "import" && (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(300px,.75fr)]">
          <section className="rounded-[28px] border border-black/[.07] bg-white p-6 sm:p-8">
            <div className="flex items-start gap-3"><span className="grid h-11 w-11 place-items-center rounded-2xl bg-indigo-100 text-indigo-700"><FileUp size={21} /></span><div><h2 className="font-display text-3xl">Nhập CSV & tự động khử trùng</h2><p className="mt-2 text-sm leading-6 text-[#737481]">Dán dữ liệu hoặc chọn tệp .csv. Cột bắt buộc là <code>phrase</code> và <code>meaning</code>; các cột còn lại có thể để trống.</p></div></div>
            <textarea value={csv} onChange={(event) => { setCsv(event.target.value); setImportReport(null); }} placeholder={CSV_TEMPLATE} className="mt-6 min-h-72 w-full resize-y rounded-2xl border border-black/10 bg-[#fafaf7] p-4 font-mono text-xs leading-6 outline-none focus:border-indigo-500" />
            <div className="mt-4 flex flex-wrap gap-2"><Button onClick={runImport}><Upload size={16} /> Kiểm tra & nhập</Button><Button variant="secondary" onClick={() => fileRef.current?.click()}><BookOpen size={16} /> Chọn tệp CSV</Button><Button variant="ghost" onClick={() => downloadFile("mau-tu-vung.csv", CSV_TEMPLATE, "text/csv;charset=utf-8")}><Download size={16} /> Tải CSV mẫu</Button></div>
            <input ref={fileRef} type="file" accept=".csv,text/csv,text/plain" className="hidden" onChange={async (event) => { const file = event.target.files?.[0]; if (file) { setCsv(await file.text()); setImportReport(null); } }} />
            <AnimatePresence>{importReport && <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-5 grid grid-cols-3 gap-3"><div className="rounded-xl bg-emerald-50 p-4 text-emerald-900"><strong className="block text-2xl">{importReport.added}</strong><span className="text-xs">Mục đã thêm</span></div><div className="rounded-xl bg-amber-50 p-4 text-amber-900"><strong className="block text-2xl">{importReport.skipped}</strong><span className="text-xs">Trùng, đã bỏ</span></div><div className="rounded-xl bg-rose-50 p-4 text-rose-900"><strong className="block text-2xl">{importReport.errors}</strong><span className="text-xs">Dòng thiếu dữ liệu</span></div></motion.div>}</AnimatePresence>
          </section>
          <aside className="space-y-4">
            <section className="rounded-[24px] bg-[#171a2c] p-6 text-white"><Sparkles className="text-[#dfff68]" /><h3 className="mt-4 font-display text-2xl">Quy tắc không trùng</h3><p className="mt-3 text-sm leading-6 text-white/65">Hệ thống so khóa không phân biệt hoa thường, khoảng trắng thừa và dấu câu. Trùng cả trong dữ liệu đã có lẫn giữa các dòng trong chính tệp mới đều bị bỏ qua.</p></section>
            <section className="rounded-[24px] border border-black/[.07] bg-white p-6"><h3 className="font-bold">Nguồn tài liệu gốc</h3><div className="mt-4 space-y-4">{sourceDocs.slice(3).map((doc) => <div key={doc.id} className="border-b border-black/[.06] pb-4 last:border-0 last:pb-0"><p className="text-sm font-semibold">{doc.title}</p><p className="my-1 text-xs text-[#858693]">{doc.total}</p><SourceLink href={doc.url} /></div>)}</div></section>
          </aside>
        </div>
      )}
    </div>
  );
}

function Flashcards({ items, learning, pronounce }: { items: VocabItem[]; learning: LearningApi; pronounce: (text: string) => void }) {
  const [card, setCard] = useState(() => pickWeighted(items, learning.state.vocabMastery));
  const [flipped, setFlipped] = useState(false);
  const [recent, setRecent] = useState([card.id]);
  const [session, setSession] = useState({ known: 0, review: 0 });

  const next = (known?: boolean) => {
    if (known !== undefined) {
      learning.recordVocab(card.id, known);
      setSession((previous) => ({ known: previous.known + (known ? 1 : 0), review: previous.review + (known ? 0 : 1) }));
    }
    const nextCard = pickWeighted(items, learning.state.vocabMastery, card.id, recent);
    setRecent((previous) => [...previous, nextCard.id]);
    setCard(nextCard);
    setFlipped(false);
  };

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3"><div className="flex gap-2"><Tag tone="lime">Đã nhớ: {session.known}</Tag><Tag tone="coral">Cần ôn: {session.review}</Tag></div><Button variant="secondary" onClick={() => next()}><Shuffle size={16} /> Đổi thẻ</Button></div>
      <div className="perspective-[1200px]">
        <motion.button onClick={() => setFlipped((previous) => !previous)} className="relative block h-[440px] w-full text-left [transform-style:preserve-3d]" animate={{ rotateY: flipped ? 180 : 0 }} transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}>
          <div className="absolute inset-0 flex flex-col rounded-[32px] bg-[#171a2c] p-8 text-white shadow-[0_30px_80px_rgba(23,26,44,.2)] [backface-visibility:hidden] sm:p-12">
            <div className="flex items-center justify-between"><Tag tone="violet">{card.type}</Tag><span className="text-[10px] uppercase tracking-[.18em] text-white/40">Nhấn để lật thẻ</span></div>
            <div className="my-auto"><p className="mb-4 text-xs font-bold uppercase tracking-[.15em] text-[#dfff68]">{card.topic} · {card.level}</p><h2 className="max-w-4xl font-display text-5xl leading-[1.05] tracking-[-.035em] sm:text-7xl">{card.phrase}</h2></div>
            <div className="flex items-center gap-2 text-sm text-white/55"><ArrowLeftRight size={17} /> Nghĩ đến nghĩa và một ví dụ trước khi lật</div>
          </div>
          <div className="absolute inset-0 flex flex-col overflow-y-auto rounded-[32px] border border-indigo-200 bg-[#eeedff] p-8 text-[#202233] [backface-visibility:hidden] [transform:rotateY(180deg)] sm:p-12">
            <Tag tone="violet">{card.type} · {card.level}</Tag>
            <h2 className="mt-5 font-display text-3xl sm:text-4xl">{card.phrase}</h2><p className="mt-3 text-lg font-semibold text-indigo-800">{card.meaning}</p>
            <div className="my-auto mt-6 rounded-2xl bg-white p-5"><p className="text-lg leading-8">{card.example}</p><p className="mt-3 text-sm italic leading-6 text-[#737481]">{card.translation}</p></div>
            <p className="mt-5 text-sm leading-6 text-[#646674]"><strong>Lưu ý:</strong> {card.note}</p>
          </div>
        </motion.button>
      </div>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3"><Button variant="secondary" onClick={() => next(false)}><RotateCcw size={16} /> Chưa nhớ · ôn sau 10 phút</Button><Button variant="lime" onClick={() => next(true)}><Check size={16} /> Đã nhớ · tăng lịch ôn</Button><Button variant="ghost" onClick={() => pronounce(card.phrase)}><Volume2 size={17} /> Nghe phát âm</Button></div>
    </div>
  );
}
