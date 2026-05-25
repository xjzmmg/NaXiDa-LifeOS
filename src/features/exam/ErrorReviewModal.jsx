import { useEffect, useCallback, useState } from "react";

export default function ErrorReviewModal({ errors, examLabel, onClose }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    requestAnimationFrame(() => setVisible(true));
  }, []);

  const handleClose = useCallback(() => {
    setVisible(false);
    setTimeout(onClose, 200);
  }, [onClose]);

  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === "Escape") handleClose();
    },
    [handleClose]
  );

  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  if (!errors || errors.length === 0) return null;

  return (
    <>
      <style>{`
        @keyframes emFadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes emSlideUp { from { opacity: 0; transform: translateY(20px) scale(0.96); } to { opacity: 1; transform: translateY(0) scale(1); } }
      `}</style>
      <div
        style={{ ...styles.overlay, opacity: visible ? 1 : 0 }}
        onClick={handleClose}
      >
        <div
          style={{ ...styles.modal, opacity: visible ? 1 : 0, transform: visible ? "translateY(0) scale(1)" : "translateY(20px) scale(0.96)" }}
          onClick={(e) => e.stopPropagation()}
        >
          <div style={styles.header}>
            <h3 style={styles.title}>📝 错题回顾 — {examLabel}</h3>
            <span style={styles.count}>{errors.length} 道错题</span>
            <button style={styles.closeBtn} onClick={handleClose}>✕</button>
          </div>

          <div style={styles.list}>
            {errors.map((err, i) => (
              <div key={err.key} style={styles.card}>
                <div style={styles.badge}>{err.section}</div>
                <div style={styles.qText}>
                  <span style={styles.qNum}>{i + 1}.</span> {err.question}
                </div>
                <div style={styles.answerRow}>
                  <span style={styles.wrongLabel}>
                    你的答案: <span style={{ color: "#f87171" }}>{err.userAnswer || "—"}</span>
                  </span>
                  <span style={styles.correctLabel}>
                    正确答案: <span style={{ color: "#4ade80" }}>{err.correctAnswer}</span>
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

const styles = {
  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.6)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1000,
    transition: "opacity 0.2s ease",
  },
  modal: {
    background: "#1e293b",
    borderRadius: 12,
    border: "1px solid #334155",
    width: "90%",
    maxWidth: 640,
    maxHeight: "80vh",
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
    transition: "opacity 0.2s ease, transform 0.2s ease",
  },
  header: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    padding: "16px 20px",
    borderBottom: "1px solid #334155",
  },
  title: {
    fontSize: 16,
    fontWeight: 600,
    color: "#e2e8f0",
    margin: 0,
    flex: 1,
  },
  count: {
    fontSize: 12,
    color: "#ef4444",
    background: "rgba(239,68,68,0.12)",
    padding: "4px 10px",
    borderRadius: 4,
  },
  closeBtn: {
    background: "none",
    border: "none",
    color: "#64748b",
    fontSize: 18,
    cursor: "pointer",
    padding: "4px 8px",
    borderRadius: 4,
  },
  list: {
    padding: "12px 20px",
    display: "flex",
    flexDirection: "column",
    gap: 12,
    overflowY: "auto",
  },
  card: {
    background: "#0f172a",
    borderRadius: 8,
    padding: 16,
    border: "1px solid rgba(239,68,68,0.2)",
  },
  badge: {
    fontSize: 11,
    color: "#64748b",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 6,
  },
  qText: {
    fontSize: 14,
    color: "#e2e8f0",
    lineHeight: 1.5,
    marginBottom: 10,
    display: "flex",
    gap: 6,
  },
  qNum: {
    fontWeight: 600,
    color: "#38bdf8",
    flexShrink: 0,
  },
  answerRow: {
    display: "flex",
    gap: 20,
    fontSize: 13,
  },
  wrongLabel: {
    color: "#94a3b8",
  },
  correctLabel: {
    color: "#94a3b8",
  },
};
