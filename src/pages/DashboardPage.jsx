import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function DashboardPage() {
  const navigate = useNavigate();
  const [healthData, setHealthData] = useState(null);

  useEffect(() => {
    fetch("/data/health/latest.json")
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => { if (json) setHealthData(json); })
      .catch(() => {});
  }, []);

  const modules = [
    { id: "finals", title: "🎯 期末备考", desc: "中药/物理/线代闪卡复习", status: "活跃", onClick: () => navigate("/finals") },
    { id: "exams", title: "📚 雅思/CET4", desc: "真题模考与错题本", status: "就绪", onClick: () => navigate("/exams") },
    { id: "vocab", title: "🧠 每日单词", desc: "艾宾浩斯遗忘曲线", status: "进行中", onClick: () => navigate("/vocab") },
    { id: "social", title: "🕸️ 社交网络", desc: "关系图谱维护中...", status: "构建中", onClick: () => {} },
    { id: "mind", title: "🧘 心灵空间", desc: "情绪晴雨表与 YWT", status: "规划中", onClick: () => {} },
  ];

  return (
    <div>
      {/* Header */}
      <div style={styles.header}>
        <div>
          <h1 className="lumi-text-gradient" style={styles.title}>NaXiDa Life OS</h1>
          <p style={styles.subtitle}>欢迎回来，谢嘉泽 · 数字生命控制台已上线</p>
        </div>
      </div>

      {/* Bento Grid 布局 */}
      <div style={styles.bentoGrid}>
        
        {/* 1. 健康快报 (占据 2x2 大格子) */}
        <div className="lumi-glass-panel" style={styles.bentoHealth}>
          <div style={styles.cardHeader}>
            <span className="lumi-glow-text" style={styles.cardTitle}>🌿 瑶瑶·健康快报</span>
            <button style={styles.btnSmall} onClick={() => navigate("/health")}>详情 →</button>
          </div>
          {healthData ? (
            <div style={styles.healthContent}>
              <div className="lumi-glass-panel" style={styles.tcmBadge}>{healthData.tcm_analysis.type}</div>
              <div style={styles.healthStats}>
                <div className="lumi-glass-panel" style={styles.statBox}>
                  <span style={styles.statLabel}>昨夜睡眠</span>
                  <span className="lumi-text-gradient" style={styles.statValue}>{healthData.daily_data[Object.keys(healthData.daily_data).pop()]?.sleep_duration_formatted}</span>
                </div>
                <div className="lumi-glass-panel" style={styles.statBox}>
                  <span style={styles.statLabel}>今日步数</span>
                  <span className="lumi-text-gradient" style={styles.statValue}>{healthData.daily_data[Object.keys(healthData.daily_data).pop()]?.steps}</span>
                </div>
              </div>
            </div>
          ) : (
            <div style={{ color: "#64748b", fontSize: 13 }}>暂无健康数据</div>
          )}
        </div>

        {/* 2. 期末备考 (1x1) */}
        <BentoCard title="🎯 期末备考" desc="距离 6 月 15 日还有 21 天" status="活跃" onClick={() => navigate("/finals")} icon="🎓" />

        {/* 3. 雅思/CET4 (1x1) */}
        <BentoCard title="📚 雅思/CET4" desc="17 套真题库已就绪" status="就绪" onClick={() => navigate("/exams")} icon="📝" />

        {/* 4. 社交 */}
        <BentoCard title="🕸️ 社交网络" desc="关系图谱构建中" status="构建中" onClick={() => {}} icon="🕸️" />

        {/* 5. 每日单词 */}
        <BentoCard title="🧠 每日单词" desc="艾宾浩斯复习" status="进行中" onClick={() => navigate("/vocab")} icon="🔤" />

        {/* 6. 心灵空间 (2x1) */}
        <BentoCard title="🧘 心灵空间" desc="情绪追踪与每日复盘" status="规划中" onClick={() => {}} icon="🧘" span="col" />

      </div>
    </div>
  );
}

const BentoCard = ({ title, desc, status, onClick, icon, span }) => (
  <div className="lumi-glass-panel" style={{ ...styles.bentoItem, ...(span === "col" ? styles.spanCol : {}) }} onClick={onClick}>
    <div style={styles.cardHeader}>
      <span style={styles.cardTitle}>{title}</span>
      <span style={status === "活跃" || status === "就绪" ? styles.dotGreen : styles.dotGray} />
    </div>
    <p style={styles.cardDesc}>{desc}</p>
    <div style={styles.cardIcon}>{icon}</div>
  </div>
);

const styles = {
  header: { marginBottom: 40 },
  title: { fontSize: 36, fontWeight: 800, margin: "0 0 8px", letterSpacing: -0.5 },
  subtitle: { fontSize: 14, color: "#94a3b8", margin: 0 },
  
  /* Bento Grid */
  bentoGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(4, 1fr)",
    gridAutoRows: "220px",
    gap: 24,
  },
  bentoItem: {
    position: "relative",
    overflow: "hidden",
    cursor: "pointer",
  },
  bentoHealth: { gridColumn: "span 2", gridRow: "span 2", display: "flex", flexDirection: "column", padding: 24 },
  spanCol: { gridColumn: "span 2" },
  
  /* Content Styles */
  cardHeader: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 },
  cardTitle: { fontSize: 16, fontWeight: 700, color: "#f1f5f9" },
  btnSmall: { background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", color: "#94a3b8", padding: "4px 10px", borderRadius: 100, fontSize: 11, cursor: "pointer" },
  cardDesc: { fontSize: 13, color: "#64748b", margin: "0 0 auto" },
  cardIcon: { position: "absolute", bottom: -10, right: -10, fontSize: 80, opacity: 0.1, transform: "rotate(-15deg)" },
  
  dotGreen: { width: 8, height: 8, borderRadius: "50%", background: "#10b981", boxShadow: "0 0 12px #10b981" },
  dotGray: { width: 8, height: 8, borderRadius: "50%", background: "#475569" },

  /* Health Specific */
  healthContent: { display: "flex", flexDirection: "column", gap: 16, flex: 1 },
  tcmBadge: { background: "linear-gradient(135deg, rgba(79, 70, 229, 0.4), rgba(14, 165, 233, 0.4))", padding: "10px 16px", borderRadius: 16, color: "#fff", fontSize: 15, fontWeight: 700, textAlign: "center", width: "fit-content", border: "1px solid rgba(255,255,255,0.15)" },
  healthStats: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginTop: "auto" },
  statBox: { padding: 16, display: "flex", flexDirection: "column", gap: 4, background: "rgba(255,255,255,0.03)" },
  statLabel: { fontSize: 12, color: "#94a3b8" },
  statValue: { fontSize: 24, fontWeight: 700 },
};
