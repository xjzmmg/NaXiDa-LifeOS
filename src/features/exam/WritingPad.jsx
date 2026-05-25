import { useRef, useState, useCallback } from "react";

export default function WritingPad({ topic }) {
  const textareaRef = useRef(null);
  const [content, setContent] = useState("");
  const [copied, setCopied] = useState(false);
  const [hovered, setHovered] = useState(false);

  const handleInput = useCallback((e) => {
    setContent(e.target.value);
    const el = textareaRef.current;
    if (el) {
      el.style.height = "auto";
      el.style.height = Math.min(el.scrollHeight, 600) + "px";
    }
  }, []);

  const wordCount = content
    ? content.trim().split(/\s+/).filter(Boolean).length
    : 0;

  const handleCopy = useCallback(async () => {
    const text = [
      "[AI 批改请求]",
      "",
      "📄 **题目**：",
      topic || "(无题目)",
      "",
      "✍️ **我的作文**：",
      content || "(未填写)",
      "",
      "---",
      "请按照 CET-4 评分标准（满分 15 分/106.5 分）进行批改，给出：",
      "1. 总分",
      "2. 语法/拼写纠错",
      "3. 升级建议 (高分句型替换)",
      "4. 参考范文",
    ].join("\n");

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, [topic, content]);

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <span style={styles.headerIcon}>✍️</span>
        <div>
          <div style={styles.headerTitle}>CET-4 Writing</div>
          <div style={styles.headerSub}>作文练习 · 满分 15 分</div>
        </div>
      </div>

      <div style={styles.divider} />

      <div style={styles.topicBox}>
        <div style={styles.topicLabel}>📄 Directions</div>
        <p style={styles.topicText}>
          {topic || "（请从真题中选择一道写作题）"}
        </p>
      </div>

      <div style={styles.textareaWrapper}>
        <textarea
          ref={textareaRef}
          value={content}
          onChange={handleInput}
          placeholder="Begin writing your essay here..."
          rows={10}
          style={styles.textarea}
        />
      </div>

      <div style={styles.statusBar}>
        <span>
          📝 字数 <strong style={{ color: wordCount >= 120 ? "#4ade80" : wordCount > 0 ? "#fbbf24" : "#94a3b8" }}>{wordCount}</strong>
          {wordCount > 0 && wordCount < 120 && (
            <span style={{ color: "#fbbf24", marginLeft: 8, fontSize: 12 }}>
              CET-4 要求 ≥120 词
            </span>
          )}
          {wordCount >= 120 && (
            <span style={{ color: "#4ade80", marginLeft: 8 }}>✅ 字数达标</span>
          )}
        </span>
      </div>

      <button
        style={{
          ...styles.copyBtn,
          background: copied ? "#22c55e" : hovered ? "#3b82f6" : "#2563eb",
          transform: hovered && !copied ? "translateY(-1px)" : "none",
        }}
        onClick={handleCopy}
        disabled={!content.trim()}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        {copied ? "✅ 已复制！请粘贴给 NaXiDa" : "📋 一键复制，请求 NaXiDa 批改"}
      </button>
    </div>
  );
}

const styles = {
  container: {
    background: "#1e293b",
    borderRadius: 12,
    padding: "20px 24px",
    border: "1px solid #334155",
    display: "flex",
    flexDirection: "column",
    gap: 14,
    boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
  },
  header: {
    display: "flex",
    alignItems: "center",
    gap: 12,
  },
  headerIcon: {
    fontSize: 22,
    lineHeight: 1,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: 700,
    color: "#e2e8f0",
    letterSpacing: 0.5,
  },
  headerSub: {
    fontSize: 12,
    color: "#64748b",
    marginTop: 2,
  },
  divider: {
    height: 1,
    background: "#334155",
    margin: "2px 0",
  },
  topicBox: {
    background: "#0f172a",
    borderRadius: 8,
    padding: 14,
    border: "1px solid #1e293b",
  },
  topicLabel: {
    fontSize: 11,
    color: "#64748b",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 8,
  },
  topicText: {
    fontSize: 14,
    color: "#cbd5e1",
    lineHeight: 1.6,
    margin: 0,
    whiteSpace: "pre-wrap",
  },
  textareaWrapper: {
    borderRadius: 8,
    overflow: "hidden",
  },
  textarea: {
    width: "100%",
    minHeight: 200,
    padding: "14px 16px",
    borderRadius: 8,
    border: "1px solid #334155",
    background: "#0f172a",
    color: "#e2e8f0",
    fontSize: 15,
    lineHeight: 1.8,
    resize: "vertical",
    outline: "none",
    fontFamily: "'Courier New', 'Consolas', monospace",
    boxSizing: "border-box",
    transition: "border-color 0.2s",
  },
  statusBar: {
    display: "flex",
    justifyContent: "flex-end",
    alignItems: "center",
    fontSize: 13,
    color: "#94a3b8",
  },
  copyBtn: {
    width: "100%",
    padding: "14px 0",
    color: "#fff",
    border: "none",
    borderRadius: 8,
    fontSize: 15,
    fontWeight: 600,
    cursor: "pointer",
    transition: "background 0.15s, transform 0.15s, box-shadow 0.15s",
    boxShadow: "0 2px 6px rgba(37,99,235,0.3)",
    letterSpacing: 0.3,
  },
};
