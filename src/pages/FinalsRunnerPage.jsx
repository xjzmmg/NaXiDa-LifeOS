import { useState, useEffect, useCallback, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useExamStore } from "../store";

export default function FinalsRunnerPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const recordErrors = useExamStore((s) => s.recordErrors);
  const errorRecords = useExamStore((s) => s.errorRecords);

  const [topic, setTopic] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [done, setDone] = useState(false);
  
  // Stats state
  const [stats, setStats] = useState({ correct: 0, hard: 0, forgot: 0 });

  useEffect(() => {
    fetch(`/data/finals/topics/${id}.json`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        setTopic(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id]);

  // Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (done) return;
      if (e.code === "Space") {
        e.preventDefault();
        setFlipped((f) => !f);
      }
      if (flipped) {
        if (e.key === "1") handleNext("forgot");
        if (e.key === "2") handleNext("hard");
        if (e.key === "3") handleNext("easy");
        if (e.key === "ArrowRight") handleNext("easy");
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [flipped, done, currentIdx, topic]); // Dependencies

  const card = useMemo(
    () => (topic && topic.cards[currentIdx] ? topic.cards[currentIdx] : null),
    [topic, currentIdx]
  );

  const progress = topic ? ((currentIdx + (flipped ? 1 : 0)) / topic.cards.length) * 100 : 0;

  const handleNext = (rating) => {
    // Logic for rating could be expanded later (e.g. Leitner system)
    if (rating === "forgot") setStats(s => ({ ...s, forgot: s.forgot + 1 }));
    if (rating === "hard") setStats(s => ({ ...s, hard: s.hard + 1 }));
    if (rating === "easy") setStats(s => ({ ...s, correct: s.correct + 1 }));

    if (currentIdx + 1 < (topic?.cards?.length || 0)) {
      setCurrentIdx((i) => i + 1);
      setFlipped(false);
    } else {
      setDone(true);
    }
  };

  if (loading) return <div style={styles.loading}>正在加载卡片...</div>;
  if (!topic) return <div style={styles.loading}>未找到专题，请检查题库文件</div>;

  if (done) {
    return (
      <div style={styles.container}>
        <div style={styles.card}>
          <div style={{ fontSize: 64, marginBottom: 16 }}>🎉</div>
          <h2 style={{ margin: "0 0 16px" }}>🎉 本节复习完成!</h2>
          <div style={styles.statsGrid}>
            <div style={styles.statItem}><span style={{ color: "#4ade80" }}>{stats.correct}</span> <span style={styles.label}>已掌握</span></div>
            <div style={styles.statItem}><span style={{ color: "#facc15" }}>{stats.hard}</span> <span style={styles.label}>有点模糊</span></div>
            <div style={styles.statItem}><span style={{ color: "#f87171" }}>{stats.forgot}</span> <span style={styles.label}>忘了</span></div>
          </div>
          <button style={styles.primaryBtn} onClick={() => navigate("/finals")}>返回科目列表</button>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <span style={styles.topicName}>{topic.subject} · {topic.label}</span>
        <span style={styles.progressText}>{currentIdx + 1} / {topic.cards.length}</span>
      </div>
      
      {/* Progress Bar */}
      <div style={styles.progressBarBg}>
        <div style={{ ...styles.progressBarFill, width: `${progress}%` }}></div>
      </div>

      {/* Main Card */}
      <div style={styles.cardContainer}>
        <div style={styles.card} onClick={() => setFlipped(f => !f)}>
          <div style={styles.cardLabel}>
            {flipped ? <span style={styles.answerLabel}>答案</span> : <span style={styles.qLabel}>问题</span>}
          </div>
          <div style={styles.cardContent}>
            {flipped ? card.answer : card.question}
          </div>
          {!flipped && <div style={styles.hint}>点击卡片 或 按 [空格] 翻转</div>}
        </div>
      </div>

      {/* Controls */}
      {flipped ? (
        <div style={styles.controls}>
          <button style={{ ...styles.btn, ...styles.btnRed }} onClick={() => handleNext("forgot")}>
            忘了 <kbd>1</kbd>
          </button>
          <button style={{ ...styles.btn, ...styles.btnYellow }} onClick={() => handleNext("hard")}>
            模糊 <kbd>2</kbd>
          </button>
          <button style={{ ...styles.btn, ...styles.btnGreen }} onClick={() => handleNext("easy")}>
            秒了 <kbd>3</kbd>
          </button>
        </div>
      ) : (
        <div style={styles.controls}>
          <button style={{ ...styles.btn, ...styles.btnBlue }} onClick={() => setFlipped(true)}>
            看答案
          </button>
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    minHeight: "80vh",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    padding: "24px 16px",
    maxWidth: 800,
    margin: "0 auto",
  },
  header: {
    width: "100%",
    display: "flex",
    justifyContent: "space-between",
    marginBottom: 12,
    color: "#94a3b8",
    fontSize: 14,
    fontWeight: 500,
  },
  progressBarBg: {
    width: "100%",
    height: 6,
    background: "#1e293b",
    borderRadius: 3,
    marginBottom: 32,
    overflow: "hidden",
  },
  progressBarFill: {
    height: "100%",
    background: "#3b82f6",
    transition: "width 0.3s ease",
  },
  cardContainer: {
    flex: 1,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    width: "100%",
    perspective: "1000px",
  },
  card: {
    width: "100%",
    minHeight: 350,
    background: "#1e293b",
    border: "1px solid #334155",
    borderRadius: 16,
    padding: "40px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    cursor: "pointer",
    position: "relative",
    boxShadow: "0 10px 30px -10px rgba(0,0,0,0.5)",
  },
  cardLabel: {
    position: "absolute",
    top: 16,
    left: 20,
    fontSize: 12,
    fontWeight: 600,
    letterSpacing: 1,
    textTransform: "uppercase",
    color: "#64748b",
  },
  answerLabel: { color: "#4ade80" },
  qLabel: { color: "#60a5fa" },
  cardContent: {
    fontSize: 24,
    lineHeight: 1.5,
    color: "#f1f5f9",
    textAlign: "center",
  },
  hint: {
    position: "absolute",
    bottom: 20,
    left: 0,
    right: 0,
    textAlign: "center",
    color: "#475569",
    fontSize: 14,
  },
  controls: {
    display: "flex",
    gap: 12,
    marginTop: 24,
    width: "100%",
    justifyContent: "center",
  },
  btn: {
    flex: 1,
    padding: "16px 0",
    border: "none",
    borderRadius: 8,
    fontSize: 16,
    fontWeight: 600,
    cursor: "pointer",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    transition: "transform 0.1s",
  },
  btnRed: { background: "#b91c1c", color: "#fff" },
  btnYellow: { background: "#a16207", color: "#fff" },
  btnGreen: { background: "#047857", color: "#fff" },
  btnBlue: { background: "#1d4ed8", color: "#fff" },
  primaryBtn: {
    padding: "12px 24px",
    background: "#2563eb",
    color: "#fff",
    border: "none",
    borderRadius: 8,
    fontSize: 16,
    cursor: "pointer",
  },
  statsGrid: {
    display: "flex",
    gap: 24,
    marginBottom: 24,
  },
  statItem: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
  },
  loading: {
    padding: 48,
    textAlign: "center",
    color: "#64748b",
  },
};
