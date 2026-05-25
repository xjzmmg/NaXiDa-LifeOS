import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function FinalsPage() {
  const navigate = useNavigate();
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/data/finals/index.json")
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => {
        setTopics(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ padding: 48, textAlign: "center", color: "#64748b" }}>正在加载题库...</div>;

  // Calculate total stats
  const totalCards = topics.reduce((sum, t) => sum + (t.count || 0), 0);

  return (
    <div style={{ maxWidth: 1000, margin: "0 auto" }}>
      {/* Header Dashboard */}
      <div style={styles.dashboardHeader}>
        <div>
          <h1 style={styles.title}>🎯 期末备考</h1>
          <p style={styles.subtitle}>距离 6 月 15 日考试还有 <strong>21 天</strong></p>
        </div>
        <div style={styles.statsBox}>
          <div style={styles.stat}><span style={styles.statNum}>{topics.length}</span><span style={styles.statLabel}>科目</span></div>
          <div style={styles.stat}><span style={styles.statNum}>{totalCards}</span><span style={styles.statLabel}>知识卡片</span></div>
        </div>
      </div>

      {/* Quick Actions */}
      <div style={styles.section}>
        <h2 style={styles.sectionTitle}>🔥 快速开始 (Quick Start)</h2>
        <div style={styles.grid}>
          {topics.map((topic) => (
            <div key={topic.id} style={styles.subjectCard} onClick={() => navigate(`/finals/${topic.id}`)}>
              <div style={styles.subjectIcon}>{topic.subject.includes("中药") ? "🌿" : topic.subject.includes("物理") ? "🔭" : topic.subject.includes("化学") ? "⚗️" : topic.subject.includes("数") ? "📐" : "🇬🇧"}</div>
              <div style={styles.subjectInfo}>
                <h3 style={styles.subjectName}>{topic.label}</h3>
                <p style={styles.subjectCount}>{topic.count} 个考点</p>
              </div>
              <div style={styles.arrow}>→</div>
            </div>
          ))}
        </div>
      </div>

      {/* Daily Goal Reminder */}
      <div style={styles.reminder}>
        💡 <strong>纳西妲小贴士</strong>: 建议每天复习 2-3 个科目，利用碎片时间刷完 10-20 张卡片。
      </div>
    </div>
  );
}

const styles = {
  dashboardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 32,
    background: "#1e293b",
    padding: "24px",
    borderRadius: 16,
    border: "1px solid #334155",
  },
  title: { fontSize: 28, fontWeight: 700, color: "#f1f5f9", margin: 0 },
  subtitle: { fontSize: 14, color: "#94a3b8", marginTop: 8 },
  statsBox: { display: "flex", gap: 24 },
  stat: { display: "flex", flexDirection: "column", alignItems: "flex-end" },
  statNum: { fontSize: 24, fontWeight: 700, color: "#60a5fa" },
  statLabel: { fontSize: 12, color: "#64748b" },
  section: { marginBottom: 32 },
  sectionTitle: { fontSize: 18, fontWeight: 600, color: "#e2e8f0", marginBottom: 16 },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 16 },
  subjectCard: {
    display: "flex",
    alignItems: "center",
    background: "#0f172a",
    border: "1px solid #1e293b",
    borderRadius: 12,
    padding: 20,
    cursor: "pointer",
    transition: "all 0.2s",
  },
  subjectIcon: { fontSize: 32, marginRight: 16 },
  subjectInfo: { flex: 1 },
  subjectName: { fontSize: 16, fontWeight: 600, color: "#f1f5f9", margin: "0 0 4px" },
  subjectCount: { fontSize: 12, color: "#64748b", margin: 0 },
  arrow: { fontSize: 20, color: "#475569" },
  reminder: {
    padding: 16,
    background: "#1e1b4b",
    border: "1px solid #4338ca",
    borderRadius: 12,
    color: "#c7d2fe",
    fontSize: 14,
  },
};
