/**
 * ReadingPassage — article display with proper reading typography.
 *
 * Props:
 *   text : string — article / passage text
 */
export default function ReadingPassage({ text }) {
  if (!text) return null;

  return (
    <div style={styles.wrapper}>
      <div style={styles.content}>{text}</div>
    </div>
  );
}

const styles = {
  wrapper: {
    background: "#0f172a",
    borderRadius: 8,
    border: "1px solid #1e293b",
    maxHeight: "calc(100vh - 400px)",
    overflowY: "auto",
    position: "sticky",
    top: 0,
  },
  content: {
    fontSize: 16,
    lineHeight: 1.8,
    color: "#e2e8f0",
    padding: "20px 24px",
    whiteSpace: "pre-wrap",
    wordBreak: "break-word",
  },
};
