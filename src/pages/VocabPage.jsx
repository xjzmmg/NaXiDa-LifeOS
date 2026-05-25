import { useState } from "react";
import { useVocab } from "../hooks/useVocab";

export default function VocabPage() {
  const { vocab, loading } = useVocab();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showMeaning, setShowMeaning] = useState(false);

  if (loading) return <div style={styles.loading}>正在加载单词库...</div>;

  const words = vocab?.words || [];
  if (words.length === 0) return <div style={styles.empty}>暂无单词数据，请在 dashboard/data/ 目录下添加词库文件。</div>;

  const currentWord = words[currentIndex];

  const handleNext = () => {
    setShowMeaning(false);
    setCurrentIndex((prev) => (prev + 1) % words.length);
  };

  const handlePrev = () => {
    setShowMeaning(false);
    setCurrentIndex((prev) => (prev - 1 + words.length) % words.length);
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>🧠 每日单词</h1>
      
      {/* 进度条 */}
      <div style={styles.progressBarBg}>
        <div style={{ ...styles.progressBar, width: `${((currentIndex + 1) / words.length) * 100}%` }} />
      </div>

      {/* 闪卡 */}
      <div style={styles.card} onClick={() => setShowMeaning(!showMeaning)}>
        <div style={styles.cardContent}>
          {showMeaning ? (
            <>
              <h2 style={styles.word}>{currentWord.word}</h2>
              <p style={styles.phonetic}>{currentWord.phonetic}</p>
              <div style={styles.meaning}>{currentWord.meaning}</div>
            </>
          ) : (
            <>
              <h2 style={styles.word}>{currentWord.word}</h2>
              <p style={styles.phonetic}>{currentWord.phonetic}</p>
              <p style={styles.hintText}>点击看释义</p>
            </>
          )}
        </div>
      </div>

      {/* 控制按钮 */}
      <div style={styles.controls}>
        <button style={styles.btn} onClick={handlePrev}>上一个</button>
        <button style={styles.btnPrimary} onClick={handleNext}>
          {currentIndex === words.length - 1 ? "重新开始" : "下一个"}
        </button>
      </div>
    </div>
  );
}

const styles = {
  container: { maxWidth: 600, margin: "0 auto", padding: "20px 0" },
  title: { fontSize: 24, fontWeight: 700, color: "#f1f5f9", textAlign: "center", marginBottom: 24 },
  loading: { textAlign: "center", color: "#64748b", padding: 48 },
  empty: { textAlign: "center", color: "#94a3b8", padding: 48 },
  progressBarBg: { height: 6, background: "#1e293b", borderRadius: 3, marginBottom: 32, overflow: "hidden" },
  progressBar: { height: "100%", background: "#3b82f6", transition: "width 0.3s" },
  card: {
    background: "#0f172a", border: "1px solid #334155", borderRadius: 16, padding: 48,
    textAlign: "center", cursor: "pointer", minHeight: 250, display: "flex",
    alignItems: "center", justifyContent: "center", transition: "all 0.2s",
  },
  cardContent: { width: "100%" },
  word: { fontSize: 32, fontWeight: 700, color: "#f1f5f9", margin: "0 0 12px" },
  phonetic: { fontSize: 16, color: "#94a3b8", margin: "0 0 24px", fontFamily: "monospace" },
  meaning: { fontSize: 18, color: "#e2e8f0", lineHeight: 1.6 },
  hintText: { fontSize: 14, color: "#475569", marginTop: 32 },
  controls: { display: "flex", justifyContent: "space-between", marginTop: 24 },
  btn: { background: "#1e293b", border: "1px solid #334155", color: "#e2e8f0", padding: "12px 24px", borderRadius: 8, cursor: "pointer" },
  btnPrimary: { background: "#3b82f6", border: "none", color: "#fff", padding: "12px 24px", borderRadius: 8, cursor: "pointer" },
};
