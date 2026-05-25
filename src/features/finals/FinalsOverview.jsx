import { useState, useEffect } from "react";
import { Card, Empty } from "../../components/UI";

/**
 * FinalsOverview - 展示所有期末科目的复习进度卡片
 */
export default function FinalsOverview() {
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

  if (loading) return <div style={{ color: "#64748b", padding: 20, textAlign: "center" }}>加载进度中...</div>;
  if (!topics || topics.length === 0) return <Empty text="暂无期末复习数据" />;

  // 计算总体数据
  const totalCards = topics.reduce((sum, t) => sum + (t.count || 0), 0);

  return (
    <Card title="🎯 期末复习总览">
      <div style={styles.grid}>
        {topics.map((topic) => {
          // Determine icon based on subject
          const icon = topic.subject.includes("中药") ? "🌿" : topic.subject.includes("物理") ? "🔭" : topic.subject.includes("数学") || topic.subject.includes("代数") ? "📐" : topic.subject.includes("化学") ? "⚗️" : "📖";
          
          // TODO: Connect to real mastery data (localStorage)
          // For now, just showing card count
          
          return (
            <div key={topic.id} style={styles.miniCard}>
              <div style={styles.miniHeader}>
                <span style={styles.miniIcon}>{icon}</span>
                <span style={styles.miniName}>{topic.label}</span>
              </div>
              <div style={styles.miniStats}>
                <span style={styles.count}>{topic.count}</span>
                <span style={styles.unit}>考点</span>
              </div>
              <div style={styles.barBg}>
                {/* Visual bar, width=0% for now */}
                <div style={{ ...styles.bar, width: "5%" }} /> 
              </div>
            </div>
          );
        })}
      </div>
      <div style={styles.footer}>
        共 <strong>{topics.length}</strong> 个科目，<strong>{totalCards}</strong> 张知识卡片
      </div>
    </Card>
  );
}

const styles = {
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))",
    gap: 16,
    marginBottom: 12,
  },
  miniCard: {
    background: "#1e293b",
    border: "1px solid #334155",
    borderRadius: 10,
    padding: 12,
    display: "flex",
    flexDirection: "column",
    gap: 8,
  },
  miniHeader: { display: "flex", alignItems: "center", gap: 6 },
  miniIcon: { fontSize: 16 },
  miniName: { fontSize: 13, fontWeight: 600, color: "#e2e8f0" },
  miniStats: { display: "flex", alignItems: "baseline", gap: 2 },
  count: { fontSize: 18, fontWeight: 700, color: "#38bdf8" },
  unit: { fontSize: 11, color: "#64748b" },
  barBg: { height: 4, background: "#0f172a", borderRadius: 2, overflow: "hidden" },
  bar: { height: "100%", background: "#10b981", borderRadius: 2, transition: "width 0.5s" },
  footer: { fontSize: 11, color: "#64748b", textAlign: "center", marginTop: 8, borderTop: "1px solid #1e293b", paddingTop: 8 },
};
