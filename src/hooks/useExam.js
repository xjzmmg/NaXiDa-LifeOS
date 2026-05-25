import { useEffect, useRef } from "react";
import { useExamStore } from "../store";

/**
 * Loads a single exam's questions by exam ID.
 * Returns { questions, loading, exam, error }.
 *
 * - Finds the exam object from the store's exams array.
 * - Fetches questions.json.
 * - Wraps the store's fetchQuestions to avoid re-fetching if already loaded.
 */
export function useExam(examId) {
  const exams = useExamStore((s) => s.exams);
  const examsLoading = useExamStore((s) => s.examsLoading);
  const fetchExams = useExamStore((s) => s.fetchExams);
  const selectedExam = useExamStore((s) => s.selectedExam);
  const selectExam = useExamStore((s) => s.selectExam);
  const currentQuestions = useExamStore((s) => s.currentQuestions);
  const questionsLoading = useExamStore((s) => s.questionsLoading);
  const fetchQuestions = useExamStore((s) => s.fetchQuestions);
  const clearSelectedExam = useExamStore((s) => s.clearSelectedExam);

  const prevId = useRef(null);

  // Fetch exams list if not loaded
  useEffect(() => {
    if (exams.length === 0 && !examsLoading) {
      fetchExams();
    }
  }, [exams.length, examsLoading, fetchExams]);

  // Find and select the exam when exams are ready
  useEffect(() => {
    if (exams.length > 0 && examId && examId !== prevId.current) {
      const match = exams.find((e) => e.id === examId);
      if (match) {
        selectExam(match);
        prevId.current = examId;
      }
    }
  }, [exams, examId, selectExam]);

  // Fetch questions when exam changes
  useEffect(() => {
    if (selectedExam && selectedExam.id === examId) {
      fetchQuestions(selectedExam.questions_path);
    }
  }, [selectedExam, examId, fetchQuestions]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      clearSelectedExam();
      prevId.current = null;
    };
  }, [clearSelectedExam]);

  return {
    exam: selectedExam,
    questions: currentQuestions,
    loading: examsLoading || questionsLoading || !selectedExam,
    error: null,
  };
}
