import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, BookOpenCheck, CheckCircle2, ExternalLink, FileText, FolderOpen, ShieldCheck, X } from "lucide-react";
import { sourceDocs } from "../data/sources";
import type { SourceDoc } from "../types";
import { wordForms } from "../data/wordforms";
import { rewrites } from "../data/rewrites";
import { mcq2011 } from "../data/mcq2011";
import { mcqExtra, openClozeItems } from "../data/mcqExtra";
import type { PracticeTab } from "./PracticeLab";
import { Button, SectionIntro, Tag } from "./UI";


function embedUrl(doc: SourceDoc) {
  if (doc.id === "bank2011") return "https://docs.google.com/document/d/14D1pAxR5xkdv6bhaorzQRTJHUfrYT9Jx/preview";
  if (doc.id === "collocations25") return "https://drive.google.com/embeddedfolderview?id=15Q4a2DtgHBel5pm2KxJ6kDdLmPe_1vvd#list";
  const id = doc.url.match(/\/d\/([^/]+)/)?.[1];
  return id ? `https://drive.google.com/file/d/${id}/preview` : doc.url;
}

export default function Sources({ onPractice }: { onPractice: (tab: PracticeTab) => void }) {
  const [preview, setPreview] = useState<SourceDoc | null>(null);
  const rows: { range: string; name: string; original: number; practice: string; tab: PracticeTab }[] = [
    { range: "1–520", name: "Lexico-Grammar", original: 520, practice: `${mcq2011.length} câu số hóa trực tiếp`, tab: "mcq" },
    { range: "521–820", name: "Word Form", original: 300, practice: `${wordForms.length} câu luyện biên soạn cùng format`, tab: "wordform" },
    { range: "821–1070", name: "Guided Cloze", original: 250, practice: `${mcqExtra.filter((item) => item.category === "Guided Cloze").length} câu luyện cùng format`, tab: "mcq" },
    { range: "1071–1320", name: "Open Cloze", original: 250, practice: `${openClozeItems.length} câu luyện cùng format`, tab: "cloze" },
    { range: "1321–1520", name: "Error Identification", original: 200, practice: `${mcqExtra.filter((item) => item.category === "Error Identification").length} câu luyện cùng format`, tab: "mcq" },
    { range: "1521–1761", name: "Reading Comprehension", original: 241, practice: `${mcqExtra.filter((item) => item.category === "Reading").length} câu luyện cùng format`, tab: "mcq" },
    { range: "1762–2011", name: "Sentence Transformation", original: 250, practice: `${rewrites.length} câu luyện biên soạn cùng format`, tab: "rewrite" },
  ];

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-7 lg:px-10 lg:py-14">
      <SectionIntro eyebrow="Trung tâm tài liệu có nguồn" title="Tài liệu gốc và bài luyện, tách bạch rõ ràng." description="Xem trước ngay trong trang hoặc mở Google Drive/Docs ở thẻ mới. Quy mô 4000, 1460, 2011… là của tài liệu gốc; số câu tương tác luôn được ghi riêng để bạn biết chính xác mình đang luyện nội dung nào." />

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {sourceDocs.map((doc, index) => (
          <motion.article key={doc.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * .05 }} className="group flex flex-col overflow-hidden rounded-[28px] border border-black/[.07] bg-white transition-all hover:-translate-y-1 hover:shadow-[0_24px_50px_rgba(32,33,52,.09)]">
            <div className="relative h-36 overflow-hidden p-6" style={{ backgroundColor: doc.accent }}>
              <div className="absolute -right-6 -top-10 font-display text-[150px] leading-none text-black/[.055]">{String(index + 1).padStart(2, "0")}</div>
              <div className="relative flex items-start justify-between"><span className="grid h-11 w-11 place-items-center rounded-2xl bg-white/75 text-[#252735]">{doc.kind === "Drive folder" ? <FolderOpen size={21} /> : <FileText size={21} />}</span><Tag>{doc.kind}</Tag></div>
              <p className="relative mt-5 text-[10px] font-bold uppercase tracking-[.16em] text-black/50">{doc.short}</p>
            </div>
            <div className="flex flex-1 flex-col p-6"><div className="flex items-center gap-1.5 text-[10px] font-semibold text-emerald-700"><ShieldCheck size={14} /> Liên kết đã kiểm tra</div><h2 className="mt-3 font-display text-2xl leading-tight">{doc.title}</h2><p className="mt-2 text-xs font-semibold text-indigo-700">{doc.total}</p><p className="mt-4 text-sm leading-6 text-[#6f717d]">{doc.description}</p><div className="mt-auto flex flex-wrap gap-2 pt-6"><Button onClick={() => setPreview(doc)}><BookOpenCheck size={16} /> Xem trong trang</Button><a href={doc.url} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-black/10 px-4 text-xs font-semibold hover:border-indigo-500">Mở nguồn <ArrowUpRight size={15} /></a></div></div>
          </motion.article>
        ))}
      </div>

      <section className="mt-12 overflow-hidden rounded-[32px] border border-black/[.07] bg-white">
        <div className="grid gap-6 bg-[#171a2c] p-7 text-white sm:p-10 lg:grid-cols-[1fr_auto] lg:items-end"><div><Tag tone="lime">BẢN ĐỒ 2011 CÂU CHUYÊN ANH</Tag><h2 className="mt-5 max-w-3xl font-display text-4xl leading-tight tracking-[-.03em] sm:text-5xl">7 dạng bài. Đúng khoảng câu. Đúng phòng luyện.</h2><p className="mt-4 max-w-3xl text-sm leading-7 text-white/60">Cấu trúc dưới đây đọc từ mục lục tài liệu gốc. Chỉ nhóm Lexico-Grammar có 43 câu đầu được trích số hóa trực tiếp; các phòng còn lại hiện dùng ngân hàng biên soạn cùng format và không được tính là nội dung trích từ file.</p></div><Button variant="lime" onClick={() => setPreview(sourceDocs[2])}>Đọc toàn bộ file gốc <ArrowUpRight size={16} /></Button></div>
        <div className="overflow-x-auto"><table className="w-full min-w-[760px] border-collapse text-left"><thead><tr className="border-b border-black/[.08] bg-[#f7f7f3] text-[10px] font-bold uppercase tracking-[.13em] text-[#858693]"><th className="px-6 py-4">Khoảng câu</th><th className="px-6 py-4">Dạng bài</th><th className="px-6 py-4">Trong file gốc</th><th className="px-6 py-4">Phòng luyện trên web</th><th className="px-6 py-4" /></tr></thead><tbody>{rows.map((row) => <tr key={row.range} className="border-b border-black/[.06] last:border-0 hover:bg-indigo-50/30"><td className="px-6 py-5 font-mono text-xs text-indigo-700">{row.range}</td><td className="px-6 py-5 text-sm font-bold">{row.name}</td><td className="px-6 py-5 text-sm text-[#6c6e7a]">{row.original} câu</td><td className="px-6 py-5 text-xs text-[#6c6e7a]">{row.practice}</td><td className="px-6 py-5 text-right"><Button variant="ghost" onClick={() => onPractice(row.tab)}>Luyện <ArrowRight size={15} /></Button></td></tr>)}</tbody><tfoot><tr className="bg-[#f7f7f3]"><td className="px-6 py-5" /><td className="px-6 py-5 text-sm font-bold">TỔNG TÀI LIỆU GỐC</td><td className="px-6 py-5 font-display text-2xl">2.011 câu</td><td colSpan={2} className="px-6 py-5 text-xs text-[#737481]">File gốc có đáp án ở cuối tài liệu.</td></tr></tfoot></table></div>
      </section>

      <section className="mt-8 grid gap-5 md:grid-cols-3">{[
        ["01", "Làm câu tương tác", "Nhận đáp án, nghĩa và giải thích ngay. Mọi lượt làm tạo dữ liệu ôn tập cá nhân."],
        ["02", "Đối chiếu file gốc", "Dùng trình xem trong trang để tra phần đáp án cuối file hoặc đọc những câu chưa số hóa."],
        ["03", "Mở rộng thư viện", "Nhập CSV từ vựng có kiểm tra trùng; sao lưu JSON để chuyển toàn bộ công việc sang thiết bị khác."],
      ].map(([number, title, text]) => <div key={number} className="rounded-[24px] border border-black/[.07] bg-white p-6"><span className="font-mono text-xs text-indigo-600">{number}</span><h3 className="mt-4 font-display text-2xl">{title}</h3><p className="mt-3 text-sm leading-6 text-[#737481]">{text}</p></div>)}</section>

      <AnimatePresence>
        {preview && <motion.div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#10111c]/80 p-3 backdrop-blur-md sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setPreview(null)}>
          <motion.div role="dialog" aria-modal="true" aria-label={`Xem ${preview.title}`} initial={{ opacity: 0, scale: .96, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: .97 }} transition={{ duration: .25 }} className="flex h-full w-full max-w-[1400px] flex-col overflow-hidden rounded-[24px] bg-white shadow-2xl" onClick={(event) => event.stopPropagation()}>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/[.08] px-4 py-3 sm:px-6"><div className="min-w-0"><h2 className="truncate text-sm font-bold">{preview.title}</h2><p className="mt-0.5 text-[10px] text-[#858693]">Trình xem Google · cần kết nối internet và quyền truy cập tài liệu</p></div><div className="flex items-center gap-2"><a href={preview.url} target="_blank" rel="noreferrer" className="inline-flex h-10 items-center gap-2 rounded-full border border-black/10 px-4 text-xs font-semibold hover:border-indigo-500">Mở thẻ mới <ExternalLink size={14} /></a><button onClick={() => setPreview(null)} aria-label="Đóng trình xem" className="grid h-10 w-10 place-items-center rounded-full bg-[#f0f0ec] hover:bg-rose-100 hover:text-rose-700"><X size={18} /></button></div></div>
            <iframe src={embedUrl(preview)} title={preview.title} className="min-h-0 flex-1 border-0 bg-[#f2f2ef]" allow="autoplay" />
            <div className="flex items-center gap-2 border-t border-black/[.08] px-5 py-2.5 text-[10px] text-[#858693]"><CheckCircle2 size={13} className="text-emerald-600" /> Nếu trình xem bị chặn bởi trình duyệt, dùng nút “Mở thẻ mới” để đọc trực tiếp tại nguồn.</div>
          </motion.div>
        </motion.div>}
      </AnimatePresence>
    </div>
  );
}
