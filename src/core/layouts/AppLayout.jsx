import { Outlet, NavLink } from "react-router-dom";
import { useUIStore } from "../../store";

const NAV_ITEMS = [
  { to: "/", end: true, icon: "📊", label: "看板" },
  { to: "/exams", icon: "📝", label: "考试" },
  { to: "/finals", icon: "🎯", label: "期末" },
  { to: "/vocab", icon: "📖", label: "单词" },
  { to: "/health", icon: "🌿", label: "健康" },
  { to: "/social", icon: "🕸️", label: "社交" },
  { to: "/mind", icon: "🧘", label: "心灵" },
];

export default function AppLayout() {
  const focusMode = useUIStore((s) => s.focusMode);

  return (
    <div style={styles.root}>
      <div className="lumi-aurora">
        <div className="lumi-aurora-blob lumi-aurora-blob--1" />
        <div className="lumi-aurora-blob lumi-aurora-blob--2" />
        <div className="lumi-aurora-blob lumi-aurora-blob--3" />
      </div>
      <div className="lumi-stars" />

      <div className="lumi-content">
        {!focusMode && (
          <nav className="lumi-nav-pill">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `lumi-nav-item${isActive ? " lumi-nav-item--active" : ""}`
                }
              >
                <span className="lumi-nav-icon">{item.icon}</span>
                <span className="lumi-nav-label">{item.label}</span>
              </NavLink>
            ))}
          </nav>
        )}

        <main style={{
          ...styles.main,
          maxWidth: focusMode ? "100%" : 1200,
          padding: focusMode ? "0" : "40px 32px 96px 32px",
        }}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}

const styles = {
  root: { minHeight: "100vh", background: "var(--lumi-bg)", color: "var(--lumi-text)" },
  main: { flex: 1, margin: "0 auto", width: "100%" },
};
