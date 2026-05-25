import React, { useState, useEffect, useRef } from "react";
import { Card } from "../../components/UI";

export default function ExamRunner({ exam, onBack }) {
  const [questions, setQuestions] = useState(null);
  const [loading, setLoading] = useState(true);
  const audioRef = useRef(null);

  useEffect(() => {
    if (exam.questions_path) {
      fetch(exam.questions_path)
        .then((res) => res.json())
        .then((data) => {
          setQuestions(data);
          setLoading(false);
        })
        .catch((err) => {
          console.error("Failed to load questions:", err);
          setLoading(false);
        });
    } else {
      setLoading(false);
    }
  }, [exam]);

  if (loading) return <div style={styles.loading}>Loading exam...</div>;

  return (
    <div style={styles.container}>
      {/* Top Bar */}
      <header style={styles.header}>
        <button style={styles.backBtn} onClick={onBack}>← 返回题库</button>
        <h2 style={styles.examTitle}>
          {exam.date} {exam.level} {exam.set}
        </h2>
        <div style={styles.spacer} />
      </header>

      <div style={styles.content}>
        {/* Left: Audio Player */}
        {exam.audio_path && (
          <Card style={styles.audioCard}>
            <h3 style={styles.sectionTitle}>🎧 听力音频</h3>
            <audio ref={audioRef} controls style={{ width: "100%", marginTop: 12 }}>
              <source src={exam.audio_path} type="audio/mpeg" />
              您的浏览器不支持音频播放。
            </audio>
            <div style={styles.audioTip}>建议先听一遍，再查看答案</div>
          </Card>
        )}

        {/* Right: Questions */}
        <Card style={styles.qCard}>
          <h3 style={styles.sectionTitle}>📖 题目文本</h3>
          {questions ? (
            <div style={styles.questions}>
              {questions.wordFilling && (
                <div style={styles.qBlock}>
                  <h4>Part I: 选词填空</h4>
                  <p>{questions.wordFilling}</p>
                </div>
              )}
              {questions.paragraphMatching && (
                <div style={styles.qBlock}>
                  <h4>Part II: 段落匹配</h4>
                  <p>{questions.paragraphMatching}</p>
                </div>
              )}
              {questions.readingComprehension && (
                <div style={styles.qBlock}>
                  <h4>Part III: 仔细阅读</h4>
                  <p>{questions.readingComprehension}</p>
                </div>
              )}
              {questions.translation && (
                <div style={styles.qBlock}>
                  <h4>Part IV: 翻译</h4>
                  <p>{questions.translation.chinese}</p>
                </div>
              )}
            </div>
          ) : (
            <div style={{ color: "#64748b", padding: 24 }}>暂无题目数据</div>
          )}
        </Card>
      </div>
    </div>
  );
}

const styles = {
  container: {
    maxWidth: 1400,
    margin: "0 auto",
    padding: "16px",
    minHeight: "100vh",
    background: "#0f172a",
  },
  header: {
    display: "flex",
    alignItems: "center",
    marginBottom: 24,
  },
  backBtn: {
    background: "#334155",
    color: "#e2e8f0",
    border: "none",
    padding: "8px 16px",
    borderRadius: 6,
    cursor: "pointer",
    marginRight: 16,
  },
  examTitle: {
    fontSize: 18,
    fontWeight: 600,
    color: "#e2e8f0",
  },
  spacer: { flex: 1 },
  content: {
    display: "grid",
    gridTemplateColumns: "1fr 2fr",
    gap: 24,
  },
  audioCard: {
    background: "#1e293b",
    borderRadius: 12,
    padding: 20,
    border: "1px solid #334155",
    height: "fit-content",
    position: "sticky",
    top: 16,
  },
  qCard: {
    background: "#1e293b",
    borderRadius: 12,
    padding: 20,
    border: "1px solid #334155",
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 600,
    color: "#e2e8f0",
    marginBottom: 8,
  },
  audioTip: {
    fontSize: 12,
    color: "#64748b",
    marginTop: 8,
  },
  questions: {
    display: "flex",
    flexDirection: "column",
    gap: 24,
  },
  qBlock: {
    borderBottom: "1px solid #334155",
    paddingBottom: 16,
  },
  qBlockH4: {
    color: "#38bdf8",
    marginBottom: 8,
  },
  loading: {
    padding: 48,
    textAlign: "center",
    color: "#64748b",
  },
};
