import { useCallback, useEffect, useState } from "react";
import { calculateStreak, initialLearningState, STORAGE_KEY, updateMastery } from "../lib/engine";
import type { LearningState } from "../types";

function readState(): LearningState {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return initialLearningState;
    const parsed = JSON.parse(saved) as Partial<LearningState>;
    return {
      ...initialLearningState,
      ...parsed,
      mastery: parsed.mastery ?? {},
      vocabMastery: parsed.vocabMastery ?? {},
      customVocab: parsed.customVocab ?? [],
      savedVocab: parsed.savedVocab ?? [],
      notes: parsed.notes ?? {},
      drafts: parsed.drafts ?? {},
      attempts: parsed.attempts ?? [],
    };
  } catch {
    return initialLearningState;
  }
}

export function useLearning() {
  const [state, setState] = useState<LearningState>(readState);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...state, streak: calculateStreak(state.attempts) }));
  }, [state]);

  const recordAttempt = useCallback((id: string, kind: string, correct: boolean, seconds: number, skipped = false) => {
    const now = Date.now();
    setState((previous) => {
      const attempts = [...previous.attempts.slice(-4999), { id, kind, correct, skipped, at: now, seconds }];
      return {
        ...previous,
        attempts,
        mastery: { ...previous.mastery, [id]: updateMastery(previous.mastery[id], correct && !skipped, now) },
        streak: calculateStreak(attempts),
      };
    });
  }, []);

  const recordVocab = useCallback((id: string, correct: boolean) => {
    setState((previous) => ({
      ...previous,
      vocabMastery: { ...previous.vocabMastery, [id]: updateMastery(previous.vocabMastery[id], correct) },
    }));
  }, []);

  const toggleSavedVocab = useCallback((id: string) => {
    setState((previous) => ({
      ...previous,
      savedVocab: previous.savedVocab.includes(id)
        ? previous.savedVocab.filter((item) => item !== id)
        : [...previous.savedVocab, id],
    }));
  }, []);

  const setDraft = useCallback((id: string, value: string) => {
    setState((previous) => ({ ...previous, drafts: { ...previous.drafts, [id]: value } }));
  }, []);

  const setNote = useCallback((id: string, value: string) => {
    setState((previous) => ({ ...previous, notes: { ...previous.notes, [id]: value } }));
  }, []);

  const setDailyGoal = useCallback((dailyGoal: number) => {
    setState((previous) => ({ ...previous, dailyGoal }));
  }, []);

  const importVocab = useCallback((items: LearningState["customVocab"]) => {
    setState((previous) => ({ ...previous, customVocab: [...previous.customVocab, ...items] }));
  }, []);

  const importProgress = useCallback((imported: LearningState) => {
    setState({ ...initialLearningState, ...imported });
  }, []);

  const resetProgress = useCallback(() => setState(initialLearningState), []);

  return {
    state,
    recordAttempt,
    recordVocab,
    toggleSavedVocab,
    setDraft,
    setNote,
    setDailyGoal,
    importVocab,
    importProgress,
    resetProgress,
  };
}

export type LearningApi = ReturnType<typeof useLearning>;
