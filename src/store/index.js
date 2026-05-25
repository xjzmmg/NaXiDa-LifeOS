/**
 * Store barrel — re-exports all Zustand stores.
 *
 * Usage:
 *   import { useExamStore, useVocabStore, useUIStore } from "../store";
 *
 *   // Inside a component:
 *   const { view, setView } = useUIStore();
 *   const { vocab, stats } = useVocabStore();
 *   const { selectedExam, selectExam } = useExamStore();
 *
 * Each store is independent — components only re-render when
 * their subscribed slice changes.
 */
export { useExamStore } from "./examSlice";
export { useVocabStore } from "./vocabSlice";
export { useUIStore } from "./uiSlice";
