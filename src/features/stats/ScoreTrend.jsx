import React from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { Card, Empty } from "../../components/UI";

// Custom Tooltip
const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div style={styles.tooltip}>
        <p style={styles.tooltipTitle}>{label}</p>
        {payload.map((entry, index) => (
          <p key={`item-${index}`} style={{ ...styles.tooltipItem, color: entry.color }}>
            {entry.name}: <strong>{entry.value}</strong>
          </p>
        ))}
      </div>
    );
  }
  return null;
};

// Gradient Definitions
const gradients = [
  { id: "colorTR", color: "#f97316" }, // Orange
  { id: "colorCC", color: "#22c55e" }, // Green
  { id: "colorLR", color: "#3b82f6" }, // Blue
  { id: "colorGRA", color: "#a855f7" }, // Purple
  { id: "colorOverall", color: "#f43f5e" }, // Red
];

export default function ScoreTrend({ data, title = "写作分数趋势" }) {
  if (!data || data.length === 0) {
    return (
      <Card title={title}>
        <Empty text="还没有训练数据" />
      </Card>
    );
  }

  return (
    <Card title={title}>
      <ResponsiveContainer width="100%" height={300}>
        <AreaChart data={data}>
          <defs>
            {gradients.map((g) => (
              <linearGradient key={g.id} id={g.id} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={g.color} stopOpacity={0.3} />
                <stop offset="95%" stopColor={g.color} stopOpacity={0} />
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
          <XAxis dataKey="date" stroke="#64748b" fontSize={11} dy={10} />
          <YAxis domain={[4, 9]} stroke="#64748b" fontSize={11} dx={-5} />
          <Tooltip content={<CustomTooltip />} />
          <Legend verticalAlign="top" height={36} iconType="circle" />
          
          {/* Areas */}
          <Area type="monotone" dataKey="TR" name="任务完成 (TR)" stroke="#f97316" fill="url(#colorTR)" strokeWidth={2} dot={{ r: 3 }} activeDot={{ r: 5 }} />
          <Area type="monotone" dataKey="CC" name="连贯衔接 (CC)" stroke="#22c55e" fill="url(#colorCC)" strokeWidth={2} dot={{ r: 3 }} activeDot={{ r: 5 }} />
          <Area type="monotone" dataKey="LR" name="词汇丰富 (LR)" stroke="#3b82f6" fill="url(#colorLR)" strokeWidth={2} dot={{ r: 3 }} activeDot={{ r: 5 }} />
          <Area type="monotone" dataKey="GRA" name="语法多样性 (GRA)" stroke="#a855f7" fill="url(#colorGRA)" strokeWidth={2} dot={{ r: 3 }} activeDot={{ r: 5 }} />
          <Area type="monotone" dataKey="Overall" name="总分" stroke="#f43f5e" fill="url(#colorOverall)" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
        </AreaChart>
      </ResponsiveContainer>
    </Card>
  );
}

const styles = {
  tooltip: {
    background: "#0f172a",
    border: "1px solid #334155",
    borderRadius: 8,
    padding: "10px 14px",
    boxShadow: "0 4px 12px rgba(0,0,0,0.4)",
  },
  tooltipTitle: { color: "#e2e8f0", marginBottom: 6, fontWeight: 600, fontSize: 13 },
  tooltipItem: { margin: "4px 0", fontSize: 12, fontFamily: "monospace" },
};
