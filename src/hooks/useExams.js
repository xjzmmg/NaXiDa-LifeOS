import { useEffect } from "react";
import { useExamStore } from "../store";

/**
 * Loads the exams index (exams_index.json) once via the store.
 * Returns { exams, loading, error }.
 */
export function useExams() {
  const exams = useExamStore((s) => s.exams);
  const loading = useExamStore((s) => s.examsLoading);
  const error = useExamStore((s) => s.examsError);
  const fetchExams = useExamStore((s) => s.fetchExams);

  useEffect(() => {
    if (exams.length === 0 && !loading && !error) {
      fetchExams();
    }
  }, [exams.length, loading, error, fetchExams]);

  return { exams, loading, error, refetch: fetchExams };
}
