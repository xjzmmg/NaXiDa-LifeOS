import { create } from "zustand";
import { persist } from "zustand/middleware";

/**
 * Exam store: exams list, current selection, audio playback state,
 * and persistent error records.
 */
const useExamStore = create(
  persist(
    (set) => ({
      /* ── exams list ── */
      exams: [],
      examsLoading: false,
      examsError: null,

      /* ── current exam runner ── */
      selectedExam: null,

      /* ── audio playback state ── */
      audio: {
        isPlaying: false,
        currentTime: 0,
        duration: 0,
      },

      /* ── questions loaded for the current exam ── */
      currentQuestions: null,
      questionsLoading: false,

      /* ── error records (persisted) ── */
      errorRecords: {},

      /* ── actions: exams ── */
      setExams: (exams) => set({ exams, examsLoading: false, examsError: null }),

      fetchExams: async () => {
        set({ examsLoading: true, examsError: null });
        try {
          const res = await fetch("/data/exams_index.json");
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          const data = await res.json();
          set({ exams: data, examsLoading: false });
        } catch (err) {
          set({ examsError: err.message, examsLoading: false });
        }
      },

      /* ── actions: exam selection ── */
      selectExam: (exam) => set({ selectedExam: exam }),
      clearSelectedExam: () => set({ selectedExam: null, currentQuestions: null }),

      /* ── actions: questions ── */
      fetchQuestions: async (questionsPath) => {
        if (!questionsPath) {
          set({ currentQuestions: null, questionsLoading: false });
          return;
        }
        set({ questionsLoading: true });
        try {
          const res = await fetch(questionsPath);
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          const data = await res.json();
          set({ currentQuestions: data, questionsLoading: false });
        } catch (err) {
          set({ currentQuestions: null, questionsLoading: false });
        }
      },

      /* ── actions: audio ── */
      setAudioState: (partial) =>
        set((state) => ({ audio: { ...state.audio, ...partial } })),

      resetAudio: () =>
        set({ audio: { isPlaying: false, currentTime: 0, duration: 0 } }),

      /* ── actions: error records ── */
      recordErrors: (examId, errors) =>
        set((state) => ({
          errorRecords: {
            ...state.errorRecords,
            [examId]: errors,
          },
        })),

      clearErrors: (examId) =>
        set((state) => {
          const { [examId]: _, ...rest } = state.errorRecords;
          return { errorRecords: rest };
        }),
    }),
    {
      name: "ielts_coach_errors",
      partialize: (state) => ({ errorRecords: state.errorRecords }),
    }
  )
);

export { useExamStore };
