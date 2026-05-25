import { useState, useMemo, useCallback } from "react";

function toVal(opt) {
  return (opt || "").trim().charAt(0);
}

export default function ListeningSheet({ data, onFinish, onErrors, forceSubmit }) {
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const sections = useMemo(() => {
    if (!data || !Array.isArray(data)) return [];
    return data.filter((s) => s.questions?.length > 0);
  }, [data]);

  const allQuestions = useMemo(() => {
    const all = [];
    sections.forEach((sec) => {
      sec.questions.forEach((q) => {
        const key = `listen_${sec.id}_${q.id}`;
        all.push({
          key,
          section: sec.section,
          type: sec.type,
          question: q.question,
          options: q.options,
          answer: (q.answer || "").trim().toUpperCase(),
          optionLabels: q.options?.map((o) => toVal(o)) || [],
        });
      });
    });
    return all;
  }, [sections]);

  const correctCount = useMemo(() => {
    if (!submitted) return 0;
    return allQuestions.filter((q) => {
      const user = (answers[q.key] || "").trim().toUpperCase();
      return user === q.answer;
    }).length;
  }, [allQuestions, answers, submitted]);

  const handleAnswer = useCallback((key, value) => {
    setAnswers((prev) => ({ ...prev, [key]: value }));
  }, []);

  const handleSubmit = useCallback(() => {
    setSubmitted(true);
    const score = {
      correct: correctCount,
      total: allQuestions.length,
      pct: Math.round((correctCount / allQuestions.length) * 100),
    };
    if (onFinish) onFinish(score);
    if (onErrors) {
      const errors = allQuestions
        .filter(
          (q) =>
            (answers[q.key] || "").trim().toUpperCase() !== q.answer
        )
        .map((q) => ({
          key: q.key,
          section: q.section,
          question: q.question,
          userAnswer: answers[q.key] || "",
          correctAnswer: q.answer,
        }));
      onErrors(errors);
    }
  }, [correctCount, allQuestions.length, onFinish, onErrors, allQuestions, answers]);

  const handleRetry = useCallback(() => {
    setAnswers({});
    setSubmitted(false);
  }, []);

  if (sections.length === 0) {
    return (
      <div style={styles.empty}>
        <div style={{ fontSize: 28, marginBottom: 8 }}>🎧</div>
        <div>暂无听力题目</div>
      </div>
    );
  }

  const totalQ = allQuestions.length;
  const answeredCount = Object.keys(answers).length;

  const typeLabel = (t) => {
    switch (t) {
      case "news_report": return "Section A · 新闻听力";
      case "long_conversation": return "Section B · 长对话";
      case "passage": return "Section C · 短文理解";
      default: return "";
    }
  };

  const typeIcon = (t) => {
    switch (t) {
      case "news_report": return "📰";
      case "long_conversation": return "💬";
      case "passage": return "📖";
      default: return "🎧";
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <span style={styles.headerTitle}>🎧 听力理解</span>
        <span style={styles.headerProgress}>
          已答: {answeredCount}/{totalQ}
        </span>
        {submitted && (
          <span style={{
            ...styles.headerScore,
            color: correctCount / totalQ >= 0.8 ? "#4ade80"
                 : correctCount / totalQ >= 0.5 ? "#fbbf24"
                 : "#f87171",
          }}>
            {correctCount}/{totalQ} ({Math.round((correctCount / totalQ) * 100)}%)
          </span>
        )}
      </div>

      <div style={styles.body}>
        {sections.map((sec, si) => (
          <div key={sec.id} style={styles.sectionCard}>
            <div style={styles.sectionHeader}>
              <span style={styles.sectionIcon}>{typeIcon(sec.type)}</span>
              <span style={styles.sectionLabel}>{typeLabel(sec.type)}</span>
              <span style={styles.sectionTitle}>{sec.section}</span>
            </div>

            {sec.questions.map((q, qi) => {
              const key = `listen_${sec.id}_${q.id}`;
              const userAns = answers[key] || "";

              return (
                <div key={key} style={styles.questionCard}>
                  <div style={styles.qHeader}>
                    <span style={styles.qNum}>{q.id}.</span>
                    <span style={styles.qText}>{q.question}</span>
                  </div>

                  <div style={styles.optionsGrid}>
                    {(q.options || []).map((opt, oi) => {
                      const label = toVal(opt);
                      const isSelected = userAns === label;
                      const isCorrect = submitted && label === q.answer;
                      const isWrong = submitted && isSelected && label !== q.answer;

                      let bg = "#0f172a";
                      let border = "#334155";
                      let txt = "#e2e8f0";
                      let shadow = "none";

                      if (submitted) {
                        if (isCorrect) {
                          bg = "rgba(74,222,128,0.12)";
                          border = "#4ade80";
                          txt = "#4ade80";
                        } else if (isWrong) {
                          bg = "rgba(248,113,113,0.12)";
                          border = "#f87171";
                          txt = "#f87171";
                        } else if (q.answer === label) {
                          bg = "rgba(74,222,128,0.06)";
                          border = "rgba(74,222,128,0.35)";
                          txt = "#4ade80";
                        }
                      } else if (isSelected) {
                        bg = "rgba(59,130,246,0.12)";
                        border = "#60a5fa";
                        txt = "#60a5fa";
                        shadow = "0 0 0 1px rgba(96,165,250,0.3), 0 0 12px rgba(59,130,246,0.15)";
                      }

                      return (
                        <label
                          key={oi}
                          style={{
                            ...styles.option,
                            background: bg,
                            borderColor: border,
                            color: txt,
                            boxShadow: shadow,
                            cursor: submitted ? "default" : "pointer",
                            opacity:
                              submitted &&
                              !isCorrect &&
                              !isSelected &&
                              q.answer !== label
                                ? 0.45
                                : 1,
                          }}
                        >
                          <input
                            type="radio"
                            name={key}
                            value={label}
                            checked={isSelected}
                            disabled={submitted}
                            onChange={() => handleAnswer(key, label)}
                            style={{ marginRight: 8, accentColor: "#60a5fa" }}
                          />
                          {opt}
                        </label>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        ))}
      </div>

      <div style={styles.footer}>
        {!submitted ? (
          <button
            style={{
              ...styles.submitBtn,
              opacity: answeredCount === 0 ? 0.5 : 1,
            }}
            disabled={answeredCount === 0}
            onClick={handleSubmit}
          >
            ✅ 提交听力答案 ({answeredCount}/{totalQ} 已答)
          </button>
        ) : (
          <>
            <div style={{
              ...styles.resultBanner,
              background: correctCount / totalQ >= 0.8
                ? "rgba(74,222,128,0.1)"
                : correctCount / totalQ >= 0.5
                ? "rgba(251,191,36,0.1)"
                : "rgba(248,113,113,0.1)",
              borderColor: correctCount / totalQ >= 0.8
                ? "#4ade80"
                : correctCount / totalQ >= 0.5
                ? "#fbbf24"
                : "#f87171",
            }}>
              <span>
                {correctCount / totalQ >= 0.8 ? "🎉" : correctCount / totalQ >= 0.5 ? "💪" : "📚"}
                听力得分: {correctCount}/{totalQ} ({Math.round((correctCount / totalQ) * 100)}%)
              </span>
            </div>
            <button
              style={{ ...styles.submitBtn, background: "#475569" }}
              onClick={handleRetry}
            >
              🔄 重新答题
            </button>
          </>
        )}
      </div>
    </div>
  );
}

const styles = {
  container: {
    background: "#1e293b",
    borderRadius: 12,
    border: "1px solid #334155",
    overflow: "hidden",
    display: "flex",
    flexDirection: "column",
  },
  empty: {
    background: "#1e293b",
    borderRadius: 12,
    padding: 48,
    textAlign: "center",
    color: "#64748b",
    border: "1px solid #334155",
  },
  header: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    padding: "12px 20px",
    background: "#0f172a",
    borderBottom: "1px solid #334155",
  },
  headerTitle: {
    fontSize: 15,
    fontWeight: 600,
    color: "#e2e8f0",
  },
  headerProgress: {
    fontSize: 13,
    color: "#94a3b8",
    marginLeft: "auto",
  },
  headerScore: {
    fontSize: 13,
    fontWeight: 700,
    marginLeft: 12,
  },
  body: {
    padding: "12px 20px",
    display: "flex",
    flexDirection: "column",
    gap: 16,
  },
  sectionCard: {
    background: "#0f172a",
    borderRadius: 8,
    padding: 16,
    border: "1px solid #1e293b",
  },
  sectionHeader: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
  },
  sectionIcon: {
    fontSize: 16,
  },
  sectionLabel: {
    fontSize: 11,
    color: "#64748b",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 600,
    color: "#38bdf8",
    marginLeft: 4,
  },
  questionCard: {
    background: "#0f172a",
    borderRadius: 8,
    padding: "12px 0",
    borderBottom: "1px solid #1e293b",
  },
  qHeader: {
    display: "flex",
    gap: 8,
    marginBottom: 10,
  },
  qNum: {
    fontSize: 14,
    fontWeight: 600,
    color: "#38bdf8",
    flexShrink: 0,
    minWidth: 28,
  },
  qText: {
    fontSize: 15,
    color: "#e2e8f0",
    lineHeight: 1.5,
  },
  optionsGrid: {
    display: "flex",
    flexDirection: "column",
    gap: 6,
    paddingLeft: 28,
  },
  option: {
    display: "flex",
    alignItems: "flex-start",
    padding: "10px 12px",
    borderRadius: 8,
    border: "1px solid #334155",
    fontSize: 14,
    lineHeight: 1.4,
    cursor: "pointer",
    transition: "background 0.15s, border-color 0.15s, box-shadow 0.15s",
  },
  footer: {
    padding: "16px 20px",
    borderTop: "1px solid #334155",
    display: "flex",
    flexDirection: "column",
    gap: 12,
    alignItems: "center",
    background: "#1e293b",
  },
  submitBtn: {
    width: "100%",
    maxWidth: 320,
    padding: "13px 0",
    color: "#fff",
    border: "none",
    borderRadius: 8,
    fontSize: 15,
    fontWeight: 600,
    cursor: "pointer",
    transition: "background 0.15s",
    background: "#2563eb",
  },
  resultBanner: {
    width: "100%",
    maxWidth: 320,
    padding: "12px 16px",
    borderRadius: 8,
    border: "1px solid",
    fontSize: 14,
    textAlign: "center",
    color: "#e2e8f0",
  },
};
