import { useState, useEffect } from "react";
import { useVocabStore } from "../store";
import { loadVocabulary } from "../utils/parser";

/**
 * Loads vocabulary data once and syncs to the store.
 *
 * Returns { vocab, stats, loading, error }.
 *
 * Components that only need derived stats can subscribe
 * to `useVocabStore(s => s.stats)` independently.
 */
export function useVocab() {
  const setVocab = useVocabStore((s) => s.setVocab);
  const stats = useVocabStore((s) => s.stats);
  const [vocab, setVocabLocal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const data = await loadVocabulary();
        if (cancelled) return;
        setVocabLocal(data);
        setVocab(data);
        setLoading(false);
      } catch (err) {
        if (cancelled) return;
        setError(err.message);
        setLoading(false);
      }
    }

    load();
    return () => { cancelled = true; };
  }, [setVocab]);

  return { vocab, stats, loading, error };
}
