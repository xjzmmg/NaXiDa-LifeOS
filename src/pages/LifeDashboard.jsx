import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, Empty } from "../components/UI";

export default function LifeDashboard() {
  const navigate = useNavigate();
  const [healthData, setHealthData] = useState(null);

  // Fetch Health Summary for the Dashboard
  useEffect(() => {
    fetch("/data/health/latest.json")
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (json) setHealthData(json);
      })
      .catch(() => {});
  }, []);

  const modules = [
    { id: "finals", title: "🎯 期末备考", desc: "中药/物理/线代闪卡", status: "活跃", onClick: () => navigate("/finals") },
    { id: "exams", title: "📚 雅思/CET4", desc: "真题模考/听力/写作", status: "就绪", onClick: () => navigate("/exams") },
    { id: "vocab", title: "🧠 每日单词", desc: "艾宾浩斯记忆复习", status: "进行中", onClick: () => navigate("/vocab") },
    { id: "health", title: "🌿 健康中心", desc: "体质分析/睡眠监控", status: "在线", onClick: () => navigate("/health") },
    { id: "social", title: "🕸️ 社交网络", desc: "人际关系/日程提醒", status: "开发中", onClick: () => {} },
    { id: "mind", title: "🧘 心灵空间", desc: "情绪追踪/复盘", status: "规划中", onClick: () => {} },
  ];

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>NaXiDa Life OS</h1>
          <p style={styles.subtitle}>谢嘉泽的数字生命控制台</p>
        </div>
      </div>

      {/* Health Widget */}
      {healthData && (
        <Card title="🌿 瑶瑶·健康快报" type="alert" onClick={() => navigate("/health")}>
          <div style={styles.healthWidget}>
            <div style={styles.tcmBadge}>{healthData.tcm_analysis.type}</div>
            <div style={styles.healthStats}>
              <span>🛌 {healthData.daily_data[Object.keys(healthData.daily_data).pop()]?.sleep_duration_formatted}</span>
              <span>🏃 {healthData.daily_data[Object.keys(healthData.daily_data).pop()]?.steps} 步</span>
            </div>
          </div>
        </Card>
      )}

      {/* Module Grid */}
      <h2 style={styles.sectionTitle}>🔧 核心模块 (Core Modules)</h2>
      <div style={styles.grid}>
        {modules.map((m) => (
          <Card key={m.id} type="interactive" onClick={m.onClick}>
            <div style={styles.moduleCard}>
              <h3 style={styles.moduleTitle}>{m.title}</h3>
              <p style={styles.moduleDesc}>{m.desc}</p>
              <div style={m.status === "在线" || m.status === "活跃" ? styles.statusActive : styles.statusInactive}>
                {m.status}
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

const styles = {
  container: { maxWidth: 1000, margin: "0 auto" },
  header: { marginBottom: 24, display: "flex", justifyContent: "space-between", alignItems: "center" },
  title: { fontSize: 24, fontWeight: 700, color: "#f1f5f9", margin: "0 0 4px" },
  subtitle: { fontSize: 13, color: "#64748b", margin: 0 },
  sectionTitle: { fontSize: 16, fontWeight: 600, color: "#94a3b8", marginTop: 32, marginBottom: 16 },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 16 },
  moduleCard: { padding: 8 },
  moduleTitle: { fontSize: 16, fontWeight: 600, color: "#f1f5f9", margin: "0 0 4px" },
  moduleDesc: { fontSize: 12, color: "#64748b", margin: "0 0 8px" },
  statusActive: { display: "inline-block", padding: "2px 8px", background: "#064e3b", color: "#6ee7b7", borderRadius: 4, fontSize: 10, fontWeight: 600 },
  statusInactive: { display: "inline-block", padding: "2px 8px", background: "#1e293b", color: "#64748b", borderRadius: 4, fontSize: 10, fontWeight: 600 },
  
  /* Health Widget Styles */
  healthWidget: { display: "flex", justifyContent: "space-between", alignItems: "center" },
  tcmBadge: { background: "#312e81", color: "#c4b5fd", padding: "4px 8px", borderRadius: 6, fontSize: 12, fontWeight: 600 },
  healthStats: { display: "flex", gap: 16, fontSize: 13, color: "#94a3b8" },
};
