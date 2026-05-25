import { useState, useMemo, useCallback, useEffect, useRef } from "react";
import ReadingPassage from "./ReadingPassage";

function toArray(val) {
  if (Array.isArray(val)) return val;
  if (val && typeof val === "object") return [val];
  return [];
}

export default function AnswerSheet({ data, onFinish, onErrors, forceSubmit }) {
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const submitRef = useRef(null);

  // Flatten all questions
  const questions = useMemo(() => {
    const all = [];

    toArray(data?.readingComprehension).forEach((passage, pi) => {
      if (Array.isArray(passage.questions)) {
        passage.questions.forEach((q, qi) => {
          all.push({
            key: `rc_${pi}_${qi}`,
            section: `Part III · 仔细阅读 Passage ${pi + 1}`,
            passage: passage.article,
            question: q.question,
            options: q.options,
            answer: (q.answer || "").trim(),
            optionLabels: q.options?.map((o) => o.charAt(0)) || [],
          });
        });
      }
    });

    const pm = data?.paragraphMatching;
    if (pm?.sentences) {
      (Array.isArray(pm.sentences) ? pm.sentences : []).forEach((s, i) => {
        all.push({
          key: `pm_${i}`,
          section: "Part II · 段落匹配",
          passage: pm.passage,
          question: s.text,
          options: null,
          answer: (s.answer || "").trim(),
          optionLabels: null,
        });
      });
    }

    const wf = data?.wordFilling;
    if (wf?.blanks) {
      const bank = wf.wordBank || [];
      const blanks = Array.isArray(wf.blanks) ? wf.blanks : [];
      blanks.forEach((b, i) => {
        all.push({
          key: `wf_${i}`,
          section: "Part I · 选词填空",
          passage: wf.passage,
          question: `Blank ${b.position}`,
          options: bank,
          answer: (b.answer || "").trim(),
          optionLabels: bank.map((w) => w.charAt(0)),
        });
      });
    }

    return all;
  }, [data]);

  // Group questions by passage for split-view rendering
  const passageGroups = useMemo(() => {
    const groups = [];
    let current = null;
    questions.forEach((q) => {
      const passageKey = q.passage || `__no_passage_${q.key}`;
      if (!current || current.passageKey !== passageKey || current.section !== q.section) {
        current = {
          passageKey,
          passage: q.passage,
          section: q.section,
          questions: [],
        };
        groups.push(current);
      }
      current.questions.push(q);
    });
    return groups;
  }, [questions]);

  const correctCount = useMemo(() => {
    if (!submitted) return 0;
    return questions.filter((q) => {
      const user = (answers[q.key] || "").trim().toUpperCase();
      return user === q.answer.toUpperCase();
    }).length;
  }, [questions, answers, submitted]);

  const handleAnswer = useCallback((key, value) => {
    setAnswers((prev) => ({ ...prev, [key]: value }));
  }, []);

  const handleSubmit = useCallback(() => {
    setSubmitted(true);
    const score = {
      correct: correctCount,
      total: questions.length,
      pct: Math.round((correctCount / questions.length) * 100),
    };
    if (onFinish) onFinish(score);
    if (onErrors) {
      const errors = questions
        .filter(
          (q) =>
            (answers[q.key] || "").trim().toUpperCase() !==
            q.answer.toUpperCase()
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
  }, [correctCount, questions.length, onFinish, onErrors, questions, answers]);

  submitRef.current = handleSubmit;

  const handleRetry = useCallback(() => {
    setAnswers({});
    setSubmitted(false);
  }, []);

  useEffect(() => {
    if (forceSubmit && !submitted) {
      submitRef.current?.();
    }
  }, [forceSubmit]);

  const wordBank = useMemo(
    () => data?.wordFilling?.wordBank || null,
    [data]
  );

  // ── Render a single question (radio options or text input) ──
  const renderQuestion = (q, localIdx) => {
    const isWf = q.key.startsWith("wf_");
    return (
      <div key={q.key} style={styles.questionCard}>
        {!isWf && (
          <div style={styles.qHeader}>
            <span style={styles.qNum}>{localIdx + 1}.</span>
            <span style={styles.qText}>{q.question}</span>
          </div>
        )}
        {q.options && !isWf ? (
          <div style={styles.optionsGrid}>
            {q.options.map((opt, oi) => {
              const label = q.optionLabels[oi];
              const isSelected = answers[q.key] === label;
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
                shadow =
                  "0 0 0 1px rgba(96,165,250,0.3), 0 0 12px rgba(59,130,246,0.15)";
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
                    name={q.key}
                    value={label}
                    checked={isSelected}
                    disabled={submitted}
                    onChange={() => handleAnswer(q.key, label)}
                    style={{ marginRight: 8, accentColor: "#60a5fa" }}
                  />
                  {opt}
                </label>
              );
            })}
          </div>
        ) : (
          <div style={styles.paraInput}>
            <span style={styles.paraLabel}>
              {isWf ? "选择词序: " : "答案: "}
            </span>
            {submitted ? (
              <span
                style={{
                  color:
                    (answers[q.key] || "").toUpperCase() ===
                    q.answer.toUpperCase()
                      ? "#4ade80"
                      : "#f87171",
                  fontWeight: 700,
                }}
              >
                {answers[q.key] || "—"}{" "}
                {q.answer && (
                  <span style={{ color: "#94a3b8", fontWeight: 400 }}>
                    (正确答案: {q.answer})
                  </span>
                )}
              </span>
            ) : (
              <input
                type="text"
                maxLength={2}
                placeholder={isWf ? "A–O" : "A–M"}
                value={answers[q.key] || ""}
                onChange={(e) =>
                  handleAnswer(q.key, e.target.value.toUpperCase())
                }
                style={{
                  ...styles.paraInputField,
                  borderColor: answers[q.key] ? "#60a5fa" : "#334155",
                }}
              />
            )}
          </div>
        )}
      </div>
    );
  };

  if (questions.length === 0) {
    return (
      <div style={styles.empty}>
        <div style={{ fontSize: 28, marginBottom: 8 }}>📝</div>
        <div>暂无选择题数据</div>
      </div>
    );
  }

  // ── Answer buttons (sticky footer) ──
  const answerTotal = questions.length;

  return (
    <div style={styles.container}>
      <div style={styles.scoreBar}>
        <span>
          已完成: {Object.keys(answers).length}/{answerTotal}
        </span>
        <span style={{ marginLeft: 16 }}>
          正确: {submitted ? correctCount : "—"}
        </span>
        {submitted && (
          <span
            style={{
              marginLeft: 16,
              color:
                correctCount / answerTotal >= 0.8
                  ? "#4ade80"
                  : correctCount / answerTotal >= 0.5
                  ? "#fbbf24"
                  : "#f87171",
              fontWeight: 700,
            }}
          >
            {Math.round((correctCount / answerTotal) * 100)}%
          </span>
        )}
      </div>

      <div style={styles.scrollArea}>
        {/* Word bank banner */}
        {wordBank && (
          <details style={styles.wordBankDetails}>
            <summary style={styles.wordBankSummary}>
              📖 词库 ({wordBank.length} 个)
            </summary>
            <div style={styles.wordBankGrid}>
              {wordBank.map((w, i) => (
                <span key={i} style={styles.wordBadge}>
                  {w}
                </span>
              ))}
            </div>
          </details>
        )}

        {/* Passage groups */}
        {passageGroups.map((group, gi) => {
          const hasPassage = Boolean(group.passage);
          const isRc = group.questions[0]?.key.startsWith("rc_");

          return (
            <div key={gi} style={styles.groupCard}>
              <div style={styles.groupSection}>{group.section}</div>

              {hasPassage ? (
                <div style={styles.splitGrid}>
                  <div style={styles.splitLeft}>
                    <ReadingPassage text={group.passage} />
                  </div>
                  <div style={styles.splitRight}>
                    {group.questions.map((q, qi) =>
                      renderQuestion(q, q.key.startsWith("wf_") ? -1 : questions.indexOf(q))
                    )}
                  </div>
                </div>
              ) : (
                <div>
                  {group.questions.map((q, qi) =>
                    renderQuestion(q, questions.indexOf(q))
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div style={styles.actions}>
        {!submitted ? (
          <button
            style={{
              ...styles.actionBtn,
              background: "#2563eb",
              opacity: Object.keys(answers).length === 0 ? 0.5 : 1,
            }}
            disabled={Object.keys(answers).length === 0}
            onClick={handleSubmit}
          >
            ✅ 提交判分 ({Object.keys(answers).length}/{answerTotal} 已答)
          </button>
        ) : (
          <>
            <div
              style={{
                ...styles.resultBanner,
                background:
                  correctCount / answerTotal >= 0.8
                    ? "rgba(74,222,128,0.1)"
                    : correctCount / answerTotal >= 0.5
                    ? "rgba(251,191,36,0.1)"
                    : "rgba(248,113,113,0.1)",
                borderColor:
                  correctCount / answerTotal >= 0.8
                    ? "#4ade80"
                    : correctCount / answerTotal >= 0.5
                    ? "#fbbf24"
                    : "#f87171",
              }}
            >
              <span style={{ fontSize: 18 }}>
                {correctCount / answerTotal >= 0.8
                  ? "🎉"
                  : correctCount / answerTotal >= 0.5
                  ? "💪"
                  : "📚"}
              </span>
              <span style={{ marginLeft: 8 }}>
                得分: {correctCount}/{answerTotal} (
                {Math.round((correctCount / answerTotal) * 100)}%)
                {correctCount / answerTotal >= 0.8
                  ? " — 优秀！"
                  : correctCount / answerTotal >= 0.5
                  ? " — 继续加油"
                  : " — 需要复习"}
              </span>
            </div>
            <button
              style={{ ...styles.actionBtn, background: "#475569" }}
              onClick={handleRetry}
            >
              🔄 重新测试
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
    boxShadow: "0 2px 8px rgba(0,0,0,0.12)",
  },
  empty: {
    background: "#1e293b",
    borderRadius: 12,
    padding: 48,
    textAlign: "center",
    color: "#64748b",
    border: "1px solid #334155",
  },
  scoreBar: {
    position: "sticky",
    top: 0,
    zIndex: 10,
    background: "#0f172a",
    borderBottom: "1px solid #334155",
    padding: "12px 20px",
    fontSize: 14,
    color: "#94a3b8",
    display: "flex",
    alignItems: "center",
    flexWrap: "wrap",
  },
  scrollArea: {
    padding: "12px 20px",
    display: "flex",
    flexDirection: "column",
    gap: 20,
    maxHeight: "calc(100vh - 320px)",
    overflowY: "auto",
  },
  groupCard: {
    background: "#0f172a",
    borderRadius: 8,
    padding: 16,
    border: "1px solid #1e293b",
  },
  groupSection: {
    fontSize: 11,
    color: "#64748b",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 12,
  },
  splitGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: 16,
    alignItems: "start",
  },
  splitLeft: {},
  splitRight: {
    display: "flex",
    flexDirection: "column",
    gap: 12,
  },
  questionCard: {
    background: "#0f172a",
    borderRadius: 8,
    padding: 14,
    border: "1px solid #1e293b",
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
  },
  qText: {
    fontSize: 14,
    color: "#e2e8f0",
    lineHeight: 1.5,
  },
  optionsGrid: {
    display: "flex",
    flexDirection: "column",
    gap: 6,
  },
  option: {
    display: "flex",
    alignItems: "flex-start",
    padding: "10px 12px",
    borderRadius: 8,
    border: "1px solid #334155",
    fontSize: 13,
    lineHeight: 1.4,
    cursor: "pointer",
    transition: "background 0.15s, border-color 0.15s, box-shadow 0.15s",
  },
  paraInput: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    marginTop: 8,
    fontSize: 14,
    color: "#e2e8f0",
  },
  paraLabel: {
    color: "#94a3b8",
    fontSize: 13,
  },
  paraInputField: {
    width: 60,
    padding: "6px 10px",
    borderRadius: 6,
    border: "1px solid #334155",
    background: "#0f172a",
    color: "#e2e8f0",
    fontSize: 14,
    textAlign: "center",
    outline: "none",
    transition: "border-color 0.15s",
  },
  wordBankDetails: {
    background: "rgba(37,99,235,0.06)",
    borderRadius: 8,
    padding: 8,
    border: "1px solid rgba(37,99,235,0.15)",
  },
  wordBankSummary: {
    fontSize: 12,
    color: "#60a5fa",
    cursor: "pointer",
    fontWeight: 600,
  },
  wordBankGrid: {
    display: "flex",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 8,
  },
  wordBadge: {
    background: "#1e293b",
    color: "#cbd5e1",
    fontSize: 12,
    padding: "4px 10px",
    borderRadius: 4,
    border: "1px solid #334155",
    fontFamily: "'Courier New', monospace",
  },
  actions: {
    padding: "16px 20px",
    borderTop: "1px solid #334155",
    display: "flex",
    flexDirection: "column",
    gap: 12,
    alignItems: "center",
    position: "sticky",
    bottom: 0,
    background: "#1e293b",
    zIndex: 10,
    boxShadow: "0 -4px 12px rgba(0,0,0,0.2)",
  },
  actionBtn: {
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
