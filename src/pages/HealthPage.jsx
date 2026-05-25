import { useState, useEffect } from "react";
import { Empty } from "../../components/UI";

export default function HealthPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/data/health/latest.json")
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => { setData(json); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <div style={styles.loading}>正在连接健康数据管道...</div>;
  if (!data) return <Empty text="未检测到健康数据，请检查传感器同步状态。" />;

  const { daily_data, tcm_analysis, alerts } = data;
  const latestDate = Object.keys(daily_data).pop();
  const latest = daily_data[latestDate];

  return (
    <div>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.headerLeft}>
          <span style={styles.headerIcon}>❤️</span>
          <div>
            <h1 className="lumi-text-gradient" style={styles.title}>健康与体质中心</h1>
            <p style={styles.subtitle}>数据源: Amazfit BIP 5 | 分析: 瑶瑶 Agent</p>
          </div>
        </div>
        <div style={styles.statusBadge}>● 实时在线</div>
      </div>

      {/* Main Grid: 中医诊断 + 核心数据 */}
      <div style={styles.mainGrid}>
        {/* TCM Report */}
        <div className="lumi-glass-panel" style={{ ...styles.spanCol, padding: 32 }}>
          <div style={styles.cardHeader}>
            <span className="lumi-glow-text" style={styles.cardTitle}>📜 瑶瑶·中医体质诊断</span>
            <span style={styles.tagPurple}>TCM Analysis</span>
          </div>
          <div style={styles.tcmGrid}>
            <div style={styles.tcmSection}>
              <h4 style={styles.sectionLabel}>核心体质判定</h4>
              <div className="lumi-glass-panel" style={styles.tcmType}>{tcm_analysis.type}</div>
              <p style={styles.tcmNote}>基于近 3 天睡眠、心率变异性及活动量综合推演</p>
            </div>
            <div style={styles.findingsSection}>
              <h4 style={styles.sectionLabel}>⚠️ 关键发现</h4>
              <ul style={styles.findingsList}>
                {tcm_analysis.key_findings.map((item, i) => (
                  <li key={i} style={styles.findingItem}>{item}</li>
                ))}
              </ul>
            </div>
            <div style={styles.adviceSection}>
              <h4 style={styles.sectionLabel}>💡 调理建议</h4>
              <ul style={styles.adviceList}>
                {tcm_analysis.advice.map((item, i) => (
                  <li key={i} style={styles.adviceItem}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Stats: 睡眠 */}
        <div className="lumi-glass-panel" style={styles.statCard}>
          <span style={styles.statIcon}>🛌</span>
          <div style={styles.statContent}>
            <span style={styles.statLabel}>昨夜睡眠</span>
            <span className="lumi-text-gradient" style={styles.statValue}>{latest.sleep_duration_formatted}</span>
            <span style={styles.statSub}>深睡占比: <span style={{ color: latest.deep_sleep_pct < 20 ? "#ef4444" : "#10b981" }}>{latest.deep_sleep_pct}%</span></span>
          </div>
        </div>

        {/* Stats: 步数 */}
        <div className="lumi-glass-panel" style={styles.statCard}>
          <span style={styles.statIcon}>🏃</span>
          <div style={styles.statContent}>
            <span style={styles.statLabel}>今日步数</span>
            <span className="lumi-text-gradient" style={styles.statValue}>{latest.steps}</span>
            <span style={styles.statSub}>消耗: {latest.calories} kcal</span>
          </div>
        </div>

        {/* Stats: 心率 */}
        <div className="lumi-glass-panel" style={styles.statCard}>
          <span style={styles.statIcon}>❤️</span>
          <div style={styles.statContent}>
            <span style={styles.statLabel}>静息心率</span>
            <span className="lumi-text-gradient" style={styles.statValue}>{latest.resting_hr} <span style={styles.unit}>bpm</span></span>
            <span style={styles.statSub}>状态: 极佳</span>
          </div>
        </div>

        {/* Alert Section */}
        <div className="lumi-glass-panel" style={{ ...styles.spanCol, padding: 24 }}>
          <div style={styles.cardHeader}>
            <span style={styles.cardTitle}>🚨 预警雷达</span>
            <span style={styles.tagRed}>ALERTS</span>
          </div>
          {alerts && alerts.length > 0 ? (
            <div style={styles.alertList}>
              {alerts.map((alert, i) => (
                <div key={i} style={styles.alertItem}>⚠️ {alert}</div>
              ))}
            </div>
          ) : (
            <p style={{ color: "#10b981", textAlign: "center" }}>✅ 身体状态良好，暂无预警。</p>
          )}
        </div>
      </div>
    </div>
  );
}

const styles = {
  loading: { padding: 48, textAlign: "center", color: "#64748b" },
  header: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 32 },
  headerLeft: { display: "flex", alignItems: "center", gap: 16 },
  headerIcon: { fontSize: 32, background: "rgba(255,255,255,0.05)", padding: 16, borderRadius: 20, border: "1px solid rgba(255,255,255,0.1)" },
  title: { fontSize: 28, fontWeight: 700, margin: "0 0 4px" },
  subtitle: { fontSize: 13, color: "#64748b", margin: 0 },
  statusBadge: { padding: "6px 12px", background: "rgba(16, 185, 129, 0.2)", border: "1px solid rgba(16, 185, 129, 0.4)", borderRadius: 100, color: "#34d399", fontSize: 12, fontWeight: 700 },
  
  mainGrid: { display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 24 },
  spanCol: { gridColumn: "span 3" },
  
  cardHeader: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 },
  cardTitle: { fontSize: 18, fontWeight: 700, color: "#f1f5f9" },
  tagPurple: { padding: "4px 10px", background: "rgba(79, 70, 229, 0.2)", color: "#818cf8", borderRadius: 8, fontSize: 11, fontWeight: 600 },
  tagRed: { padding: "4px 10px", background: "rgba(239, 68, 68, 0.2)", color: "#f87171", borderRadius: 8, fontSize: 11, fontWeight: 600 },

  tcmGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, alignItems: "start" },
  sectionLabel: { fontSize: 11, color: "#64748b", margin: "0 0 10px", textTransform: "uppercase", letterSpacing: 1 },
  tcmType: { padding: "10px 14px", fontSize: 20, fontWeight: 700, color: "#a78bfa", marginBottom: 8, textAlign: "center", background: "rgba(255,255,255,0.03)" },
  tcmNote: { fontSize: 11, color: "#475569", margin: 0 },
  findingsSection: { gridColumn: "span 1", background: "rgba(0,0,0,0.2)", borderRadius: 16, padding: 20, border: "1px solid rgba(255,255,255,0.05)" },
  adviceSection: { gridColumn: "span 1", background: "linear-gradient(135deg, rgba(79, 70, 229, 0.1), rgba(14, 165, 233, 0.1))", border: "1px solid rgba(255,255,255,0.05)", borderRadius: 16, padding: 20 },
  findingsList: { margin: 0, paddingLeft: 16, listStyle: "none" },
  findingItem: { fontSize: 13, color: "#cbd5e1", lineHeight: 1.6, marginBottom: 6 },
  adviceList: { margin: 0, paddingLeft: 16, listStyle: "none" },
  adviceItem: { fontSize: 13, color: "#e2e8f0", lineHeight: 1.6, marginBottom: 6 },

  statCard: { display: "flex", alignItems: "center", gap: 16, padding: 24 },
  statIcon: { fontSize: 24, background: "rgba(255,255,255,0.05)", padding: 14, borderRadius: 16, border: "1px solid rgba(255,255,255,0.05)" },
  statContent: { display: "flex", flexDirection: "column", gap: 2 },
  statLabel: { fontSize: 13, color: "#94a3b8" },
  statValue: { fontSize: 22, fontWeight: 700 },
  statSub: { fontSize: 12, color: "#64748b" },
  unit: { fontSize: 14, color: "#94a3b8" },

  alertList: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 },
  alertItem: { padding: 16, background: "rgba(239, 68, 68, 0.1)", border: "1px solid rgba(239, 68, 68, 0.3)", borderRadius: 16, color: "#fca5a5", fontSize: 13 },
};
