import { AlertCircle, ArrowUpRight, BookMarked, FilePenLine, ListChecks, Repeat2, RotateCcw } from "lucide-react";
import type { LearningApi } from "../hooks/useLearning";
import { wordForms } from "../data/wordforms";
import { rewrites } from "../data/rewrites";
import { mcq2011 } from "../data/mcq2011";
import { mcqExtra, openClozeItems } from "../data/mcqExtra";
import { sourceDocs } from "../data/sources";
import TypedPractice, { type TypedExercise } from "./TypedPractice";
import MCQPractice from "./MCQPractice";
import { Button, SectionIntro } from "./UI";
import { cn } from "../utils/cn";

export type PracticeTab = "wordform" | "rewrite" | "mcq" | "cloze";

const tabs = [
  { id: "wordform" as const, label: "Word Form", icon: FilePenLine, count: wordForms.length, note: "4.000 câu ở tài liệu gốc" },
  { id: "rewrite" as const, label: "Rewrite Sentences", icon: Repeat2, count: rewrites.length, note: "1.460 câu ở tài liệu gốc" },
  { id: "mcq" as const, label: "Grammar · Vocab · Reading", icon: ListChecks, count: mcq2011.length + mcqExtra.length, note: `${mcq2011.length} câu trích file 2011` },
  { id: "cloze" as const, label: "Open Cloze", icon: BookMarked, count: openClozeItems.length, note: "Điền từ tự do" },
];

const wfUrl = sourceDocs[0].url;
const rwUrl = sourceDocs[1].url;
const bankUrl = sourceDocs[2].url;

const wfExercises: TypedExercise[] = wordForms.map((item) => ({
  id: item.id,
  prompt: item.sentence,
  instruction: "Viết dạng đúng của từ trong ngoặc để hoàn thành câu.",
  baseLabel: item.base,
  answers: item.answers,
  structure: item.formation,
  explanation: item.explanation,
  translation: item.translation,
  meaning: item.meaning,
  family: item.family,
  topic: item.topic,
  difficulty: item.difficulty,
  sourceUrl: wfUrl,
}));

const rewriteExercises: TypedExercise[] = rewrites.map((item) => ({
  id: item.id,
  prompt: item.original,
  secondary: `Bắt đầu câu: ${item.starter}`,
  instruction: "Viết lại câu giữ nguyên nghĩa, dùng từ khóa và không thay đổi từ khóa.",
  baseLabel: `TỪ KHÓA: ${item.keyword}`,
  answers: item.answers,
  structure: item.structure,
  explanation: item.explanation,
  translation: item.translation,
  meaning: item.keywordMeaning,
  topic: item.topic,
  difficulty: item.difficulty,
  sourceUrl: rwUrl,
}));

const clozeExercises: TypedExercise[] = openClozeItems.map((item) => ({
  id: item.id,
  prompt: item.prompt,
  secondary: item.context,
  instruction: "Điền từ còn thiếu. Chỉ nhập từ/cụm từ tại chỗ trống.",
  answers: item.answers,
  structure: `Chủ điểm: ${item.topic}. Đọc kỹ hai phía chỗ trống để xác định cấu trúc cố định.`,
  explanation: item.explanation,
  translation: item.translation,
  meaning: `${item.topic} · đáp án: ${item.answers.join(" / ")}`,
  topic: item.topic,
  difficulty: item.difficulty,
  sourceUrl: bankUrl,
}));

export default function PracticeLab({ activeTab, onTabChange, learning, focusWrong, onFocusWrong }: {
  activeTab: PracticeTab;
  onTabChange: (tab: PracticeTab) => void;
  learning: LearningApi;
  focusWrong: boolean;
  onFocusWrong: (value: boolean) => void;
}) {
  const activeSource = activeTab === "wordform" ? sourceDocs[0] : activeTab === "rewrite" ? sourceDocs[1] : sourceDocs[2];
  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-7 lg:px-10 lg:py-14">
      <SectionIntro
        eyebrow="Phòng luyện có phản hồi tức thì"
        title={focusWrong ? "Biến lỗi sai thành điểm mạnh." : "Không chỉ biết đúng — phải hiểu vì sao."}
        description={focusWrong ? "Hệ thống chỉ rút những câu bạn từng trả lờii sai trong từng nhóm. Làm đúng để tăng cấp ghi nhớ và đẩy lịch ôn xa hơn." : "Mỗi câu đều có đáp án, nghĩa Việt, cấu trúc và lồi giải. Câu mới được rút theo mức độ thành thạo, ưu tiên câu chưa học và câu đến hạn ôn."}
        action={<Button variant={focusWrong ? "lime" : "secondary"} onClick={() => onFocusWrong(!focusWrong)}><RotateCcw size={16} /> {focusWrong ? "Đang ôn câu sai · Tắt" : "Ôn những câu đã sai"}</Button>}
      />

      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button key={tab.id} onClick={() => onTabChange(tab.id)} className={cn("group relative overflow-hidden rounded-[22px] border p-4 text-left transition-all sm:p-5", activeTab === tab.id ? "border-[#171a2c] bg-[#171a2c] text-white shadow-lg" : "border-black/[.08] bg-white hover:-translate-y-1 hover:border-indigo-300")}>
              <div className="flex items-start justify-between gap-2"><Icon size={20} className={activeTab === tab.id ? "text-[#dfff68]" : "text-indigo-600"} /><span className={cn("font-mono text-lg font-bold", activeTab === tab.id ? "text-white" : "text-[#222435]")}>{tab.count}</span></div>
              <h3 className="mt-4 text-sm font-bold leading-5">{tab.label}</h3>
              <p className={cn("mt-1 text-[10px] leading-4", activeTab === tab.id ? "text-white/50" : "text-[#8a8b94]")}>{tab.note} · {tab.count} câu tương tác</p>
            </button>
          );
        })}
      </div>

      <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-indigo-100 bg-indigo-50/70 px-4 py-3 text-xs leading-5 text-indigo-950 sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-start gap-2"><AlertCircle size={16} className="mt-0.5 shrink-0" /><span><strong>Minh bạch dữ liệu:</strong> số trên thẻ là câu đã có tương tác và giải thích. Quy mô lớn hơn thuộc tài liệu gốc, mở trực tiếp tại nguồn.</span></p>
        <a href={activeSource.url} target="_blank" rel="noreferrer" className="inline-flex shrink-0 items-center gap-1 font-bold text-indigo-700 hover:underline">{activeSource.total} <ArrowUpRight size={14} /></a>
      </div>

      {activeTab === "wordform" && <TypedPractice key="wordform" items={wfExercises} kind="wordform" learning={learning} focusWrong={focusWrong} />}
      {activeTab === "rewrite" && <TypedPractice key="rewrite" items={rewriteExercises} kind="rewrite" learning={learning} focusWrong={focusWrong} />}
      {activeTab === "mcq" && <MCQPractice key="mcq" items={[...mcq2011, ...mcqExtra]} learning={learning} focusWrong={focusWrong} />}
      {activeTab === "cloze" && <TypedPractice key="cloze" items={clozeExercises} kind="cloze" learning={learning} focusWrong={focusWrong} />}
    </div>
  );
}
