import React from "react";
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { Card, Empty } from "../../components/UI";

// Custom Tooltip for Radar
const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div style={styles.tooltip}>
        <p style={styles.tooltipTitle}>{payload[0].payload.subject}</p>
        <p style={styles.tooltipItem}>
          <span style={{ color: "#38bdf8" }}>目标:</span> {payload[0].value}
        </p>
        <p style={styles.tooltipItem}>
          <span style={{ color: "#f43f5e" }}>当前:</span> {payload[1].value}
        </p>
      </div>
    );
  }
  return null;
};

export default function RadarChartComponent({ data }) {
  if (!data || data.length === 0) {
    return (
      <Card title="能力雷达图">
        <Empty text="还没有训练数据" />
      </Card>
    );
  }

  return (
    <Card title="🕸️ 能力雷达图 (当前 vs 目标)">
      <ResponsiveContainer width="100%" height={320}>
        <RadarChart data={data}>
          <PolarGrid stroke="#334155" strokeDasharray="3 3" />
          <PolarAngleAxis dataKey="subject" stroke="#94a3b8" fontSize={13} tick={{ fill: "#cbd5e1" }} />
          <PolarRadiusAxis
            angle={90}
            domain={[0, 9]}
            stroke="#475569"
            fontSize={11}
            tick={{ fill: "#64748b" }}
          />
          {/* 目标层 (Target) - 虚线轮廓 */}
          <Radar
            name="目标"
            dataKey="target"
            stroke="#38bdf8"
            fill="#38bdf8"
            fillOpacity={0.05}
            strokeDasharray="5 5"
            strokeWidth={2}
          />
          {/* 当前层 (Current) - 实心高亮 */}
          <Radar
            name="当前"
            dataKey="current"
            stroke="#f43f5e"
            fill="#f43f5e"
            fillOpacity={0.2}
            strokeWidth={2}
          />
          <Tooltip content={<CustomTooltip />} />
        </RadarChart>
      </ResponsiveContainer>
      <div style={styles.legendContainer}>
        <div style={styles.legendItem}>
          <span style={{ ...styles.dot, background: "#38bdf8", border: "1px dashed #38bdf8" }} />
          <span style={styles.label}>目标基准</span>
        </div>
        <div style={styles.legendItem}>
          <span style={{ ...styles.dot, background: "#f43f5e" }} />
          <span style={styles.label}>当前能力</span>
        </div>
      </div>
    </Card>
  );
}

const styles = {
  tooltip: {
    background: "#0f172a",
    border: "1px solid #334155",
    borderRadius: 8,
    padding: "8px 12px",
    boxShadow: "0 4px 12px rgba(0,0,0,0.4)",
  },
  tooltipTitle: { color: "#e2e8f0", marginBottom: 6, fontWeight: 600, fontSize: 13 },
  tooltipItem: { margin: "2px 0", fontSize: 12, fontFamily: "monospace" },
  legendContainer: { display: "flex", justifyContent: "center", gap: 20, marginTop: -10 },
  legendItem: { display: "flex", alignItems: "center", gap: 6 },
  dot: { width: 10, height: 10, borderRadius: "50%", display: "inline-block" },
  label: { fontSize: 11, color: "#64748b" },
};
