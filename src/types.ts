export type Difficulty = "Nền tảng" | "Nâng cao" | "Chuyên sâu";
export type PracticeKind = "wordform" | "rewrite" | "mixed";
export type MCQCategory = "Grammar" | "Vocabulary" | "Guided Cloze" | "Error Identification" | "Reading";

export interface WordFormItem {
  id: string;
  sentence: string;
  base: string;
  answers: string[];
  meaning: string;
  explanation: string;
  formation: string;
  translation: string;
  family: string[];
  topic: string;
  difficulty: Difficulty;
}

export interface RewriteItem {
  id: string;
  original: string;
  starter: string;
  keyword: string;
  answers: string[];
  structure: string;
  explanation: string;
  translation: string;
  keywordMeaning: string;
  topic: string;
  difficulty: Difficulty;
}

export interface MCQItem {
  id: string;
  question: string;
  options: string[];
  answer: number;
  explanation: string;
  category: MCQCategory;
  topic: string;
  difficulty: Difficulty;
  source: string;
  sourceNumber?: number;
  passage?: string;
  translation?: string;
}

export interface TextItem {
  id: string;
  prompt: string;
  context?: string;
  answers: string[];
  explanation: string;
  translation: string;
  category: "Open Cloze" | "Sentence Completion";
  topic: string;
  difficulty: Difficulty;
}

export interface VocabItem {
  id: string;
  phrase: string;
  type: "Idiom" | "Phrasal verb" | "Collocation" | "Vocabulary";
  meaning: string;
  example: string;
  translation: string;
  note: string;
  topic: string;
  level: "B2" | "C1" | "C2";
  source: string;
}

export interface ExamSource {
  id: string;
  title: string;
  school: string;
  region: "TP.HCM" | "Hà Nội" | "Hải Phòng" | "HSG thành phố";
  year: string;
  duration: number;
  level: string;
  url: string;
  answerUrl?: string;
  format: string[];
  description: string;
  verified: string;
}

export interface Attempt {
  id: string;
  kind: string;
  correct: boolean;
  skipped?: boolean;
  at: number;
  seconds: number;
}

export interface Mastery {
  seen: number;
  correct: number;
  wrong: number;
  level: number;
  due: number;
  lastAt: number;
}

export interface LearningState {
  attempts: Attempt[];
  mastery: Record<string, Mastery>;
  savedVocab: string[];
  vocabMastery: Record<string, Mastery>;
  customVocab: VocabItem[];
  notes: Record<string, string>;
  drafts: Record<string, string>;
  dailyGoal: number;
  lastActiveDate?: string;
  streak: number;
}

export interface SourceDoc {
  id: string;
  title: string;
  short: string;
  total: string;
  url: string;
  kind: string;
  description: string;
  accent: string;
}
