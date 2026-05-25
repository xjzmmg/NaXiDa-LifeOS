import React, { useState, useEffect } from "react";
import { Card } from "../../components/UI";

export default function ExamList({ onSelectExam }) {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/data/exams_index.json")
      .then((res) => res.json())
      .then((data) => {
        setExams(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to load exams:", err);
        setLoading(false);
      });
  }, []);

  if (loading) return <div style={{ padding: 24, color: "#64748b" }}>Loading exams...</div>;

  return (
    <div style={{ maxWidth: 1200, margin: "0 auto", padding: "24px 16px" }}>
      <header style={styles.header}>
        <h1 style={styles.title}>📚 真题题库 (CET-4)</h1>
        <span style={styles.subtitle}>共 {exams.length} 套真题</span>
      </header>

      <div style={styles.grid}>
        {exams.map((exam) => (
          <Card key={exam.id} style={styles.examCard} onClick={() => onSelectExam(exam)}>
            <div style={styles.examHeader}>
              <span style={styles.date}>{exam.date}</span>
              <span style={styles.set}>{exam.set}</span>
            </div>
            <div style={styles.status}>
              {exam.status === "full" ? (
                <span style={{ color: "#22c55e" }}>🟢 听力 + 文本</span>
              ) : exam.status === "audio_only" ? (
                <span style={{ color: "#f59e0b" }}>🟡 仅听力</span>
              ) : (
                <span style={{ color: "#64748b" }}>⚪ 仅文本</span>
              )}
            </div>
            <div style={styles.actions}>
              <button style={styles.btn} onClick={(e) => { e.stopPropagation(); onSelectExam(exam); }}>
                {exam.status === "audio_only" ? "▶ 开始听力" : "📝 开始模考"}
              </button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

const styles = {
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "baseline",
    marginBottom: 32,
    padding: "0 8px",
  },
  title: {
    fontSize: 24,
    fontWeight: 700,
    color: "#e2e8f0",
  },
  subtitle: {
    fontSize: 13,
    color: "#64748b",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
    gap: 16,
  },
  examCard: {
    background: "#1e293b",
    borderRadius: 12,
    padding: 16,
    border: "1px solid #334155",
    cursor: "pointer",
    transition: "transform 0.1s, border-color 0.1s",
  },
  examHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  date: {
    fontSize: 16,
    fontWeight: 600,
    color: "#e2e8f0",
  },
  set: {
    fontSize: 12,
    background: "#334155",
    padding: "2px 8px",
    borderRadius: 4,
    color: "#94a3b8",
  },
  status: {
    fontSize: 12,
    color: "#64748b",
    marginBottom: 12,
  },
  actions: {
    borderTop: "1px solid #334155",
    paddingTop: 12,
  },
  btn: {
    width: "100%",
    padding: "8px 0",
    background: "#2563eb",
    color: "#fff",
    border: "none",
    borderRadius: 6,
    cursor: "pointer",
    fontSize: 13,
    fontWeight: 500,
  },
};
