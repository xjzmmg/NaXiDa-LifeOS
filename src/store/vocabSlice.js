import { create } from "zustand";

/**
 * Vocabulary store: word bank data, SRS review queue, derived stats.
 *
 * State migrated from:
 *   - App.jsx: vocab (entire vocabulary.json object)
 */
const useVocabStore = create((set, get) => ({
  /* ── raw data ── */
  vocab: null,

  /* ── SRS review queue (loaded from review_queue.json) ── */
  reviewQueue: [],
  reviewQueueLoading: false,

  /* ── computed stats (kept in sync when vocab changes) ── */
  stats: {
    total: 0,
    byLevel: {},
    byStatus: {},
    cultureCount: 0,
  },

  /* ── actions ── */
  setVocab: (vocab) => {
    set({ vocab, stats: computeStats(vocab) });
  },

  setReviewQueue: (queue) => set({ reviewQueue: queue }),
  setReviewQueueLoading: (v) => set({ reviewQueueLoading: v }),

  fetchReviewQueue: async () => {
    set({ reviewQueueLoading: true });
    try {
      const res = await fetch("/data/review_queue.json");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      set({ reviewQueue: data, reviewQueueLoading: false });
    } catch {
      set({ reviewQueue: [], reviewQueueLoading: false });
    }
  },

  /* ── derived selectors ── */
  getDueCount: () => {
    const { reviewQueue } = get();
    return reviewQueue.length;
  },
}));

function computeStats(vocab) {
  if (!vocab || !vocab.rows) {
    return { total: 0, byLevel: {}, byStatus: {}, cultureCount: 0 };
  }

  const byLevel = {};
  const byStatus = {};
  let cultureCount = 0;

  for (const row of vocab.rows) {
    const level = row.level || "Unknown";
    const status = row.status || "Unknown";

    byLevel[level] = (byLevel[level] || 0) + 1;
    byStatus[status] = (byStatus[status] || 0) + 1;
    if (level === "CET-4 Culture") cultureCount++;
  }

  return {
    total: vocab.rows.length,
    byLevel,
    byStatus,
    cultureCount,
  };
}

export { useVocabStore };
