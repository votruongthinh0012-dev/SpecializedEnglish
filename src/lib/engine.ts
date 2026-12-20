import type { LearningState, Mastery } from "../types";

export const STORAGE_KEY = "chuyen-anh-studio-v1";

export const initialLearningState: LearningState = {
  attempts: [],
  mastery: {},
  savedVocab: [],
  vocabMastery: {},
  customVocab: [],
  notes: {},
  drafts: {},
  dailyGoal: 20,
  streak: 0,
};

export function normalizeAnswer(value: string) {
  return value
    .normalize("NFC")
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—]/g, "-")
    .replace(/\s+/g, " ")
    .replace(/\s+([.,!?;:])/g, "$1")
    .replace(/^[.,\s]+|[.,\s]+$/g, "")
    .trim();
}

export function normalizeSearch(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .trim();
}

export function isAccepted(value: string, answers: string[]) {
  const answer = normalizeAnswer(value);
  return answers.some((item) => normalizeAnswer(item) === answer);
}

export function levenshtein(a: string, b: string) {
  const matrix = Array.from({ length: b.length + 1 }, (_, i) => [i]);
  for (let j = 0; j <= a.length; j += 1) matrix[0][j] = j;
  for (let i = 1; i <= b.length; i += 1) {
    for (let j = 1; j <= a.length; j += 1) {
      matrix[i][j] = b[i - 1] === a[j - 1]
        ? matrix[i - 1][j - 1]
        : Math.min(matrix[i - 1][j - 1] + 1, matrix[i][j - 1] + 1, matrix[i - 1][j] + 1);
    }
  }
  return matrix[b.length][a.length];
}

export function answerFeedback(value: string, answers: string[]) {
  const normalized = normalizeAnswer(value);
  const closest = [...answers].sort(
    (a, b) => levenshtein(normalized, normalizeAnswer(a)) - levenshtein(normalized, normalizeAnswer(b)),
  )[0];
  const distance = closest ? levenshtein(normalized, normalizeAnswer(closest)) : 99;
  if (distance === 1 || (normalized.length > 7 && distance === 2)) {
    return "Rất gần rồi — kiểm tra chính tả hoặc một dấu gạch nối.";
  }
  if (value && closest && normalizeAnswer(closest).startsWith(normalized) && normalized.length >= 3) {
    return "Bạn mới nhập một phần đáp án. Hoàn thiện cả cụm nhé.";
  }
  return "Chưa khớp đáp án. Đọc gợi ý cấu trúc rồi thử lại hoặc xem lồi giải.";
}

export function updateMastery(previous: Mastery | undefined, correct: boolean, now = Date.now()): Mastery {
  const current: Mastery = previous ?? { seen: 0, correct: 0, wrong: 0, level: 0, due: 0, lastAt: 0 };
  const level = correct ? Math.min(5, current.level + 1) : Math.max(0, current.level - 1);
  const intervals = [10 * 60 * 1000, 24, 3 * 24, 7 * 24, 14 * 24, 30 * 24];
  const delay = correct ? intervals[level] * 60 * 60 * 1000 : 10 * 60 * 1000;
  return {
    seen: current.seen + 1,
    correct: current.correct + (correct ? 1 : 0),
    wrong: current.wrong + (correct ? 0 : 1),
    level,
    due: now + delay,
    lastAt: now,
  };
}

export function pickWeighted<T extends { id: string }>(
  items: T[],
  mastery: Record<string, Mastery>,
  currentId?: string,
  recentIds: string[] = [],
): T {
  if (!items.length) throw new Error("Không có câu hỏi phù hợp bộ lọc.");
  const now = Date.now();
  const recent = new Set(recentIds.slice(-Math.min(12, Math.max(1, items.length - 1))));
  let pool = items.filter((item) => item.id !== currentId && !recent.has(item.id));
  if (!pool.length) pool = items.filter((item) => item.id !== currentId);
  if (!pool.length) pool = items;
  const weighted = pool.map((item) => {
    const stat = mastery[item.id];
    const unseenBoost = stat ? 1 : 4;
    const dueBoost = stat && stat.due <= now ? 4 : 1;
    const weaknessBoost = 1 + Math.min(5, (stat?.wrong ?? 0) * 1.5);
    return { item, weight: unseenBoost * dueBoost * weaknessBoost };
  });
  let ticket = Math.random() * weighted.reduce((sum, entry) => sum + entry.weight, 0);
  for (const entry of weighted) {
    ticket -= entry.weight;
    if (ticket <= 0) return entry.item;
  }
  return weighted[weighted.length - 1].item;
}

export function dayKey(timestamp: number) {
  const date = new Date(timestamp);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function calculateStreak(attempts: { at: number }[]) {
  const days = new Set(attempts.map((attempt) => dayKey(attempt.at)));
  let streak = 0;
  const cursor = new Date();
  if (!days.has(dayKey(cursor.getTime()))) cursor.setDate(cursor.getDate() - 1);
  while (days.has(dayKey(cursor.getTime()))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function maskedAnswer(answer: string, stage: number) {
  if (stage <= 0) return "";
  const words = answer.split(" ");
  if (stage === 1) {
    return words.map((word) => `${word[0] ?? ""}${"•".repeat(Math.max(1, Math.min(5, word.length - 1)))}`).join(" ");
  }
  const visible = Math.max(1, Math.ceil(words.length / 2));
  return `${words.slice(0, visible).join(" ")} ${words.slice(visible).map(() => "…").join(" ")}`.trim();
}

export function uniqueByPhrase<T extends { phrase: string }>(items: T[]) {
  const seen = new Set<string>();
  return items.filter((item) => {
    const key = normalizeAnswer(item.phrase).replace(/\(.*?\)/g, "").replace(/\s+/g, " ");
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function downloadFile(name: string, content: string, type = "application/json") {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = name;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}
