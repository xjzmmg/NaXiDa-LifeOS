import { useState, useEffect, useRef, useCallback } from "react";

const PREFIX = "ielts_coach_timer";

function storageKey(examId, field) {
  return `${PREFIX}_${examId}_${field}`;
}

function load(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}
function save(key, val) {
  try { localStorage.setItem(key, val); } catch {} }
function remove(key) {
  try { localStorage.removeItem(key); } catch {}
}

/**
 * ExamTimer — persistent countdown with pause/resume, mode switch, red pulse.
 *
 * Props:
 *   examId   : string — used for localStorage isolation
 *   duration : number — total minutes for CET-4 mode (default 125)
 *   onTimeUp : () => void — fired when timer reaches 0
 *   focusMode: boolean — larger font when true
 */
export default function ExamTimer({ examId, duration = 125, onTimeUp, focusMode }) {
  const onTimeUpRef = useRef(onTimeUp);
  onTimeUpRef.current = onTimeUp;
  const timeUpFired = useRef(false);

  const getDurationMs = (m) => (m === "cet4" ? duration : 30) * 60000;

  const [mode, setMode] = useState(() => load(storageKey(examId, "mode")) || "cet4");
  const [deadline, setDeadline] = useState(() => {
    const raw = load(storageKey(examId, "deadline"));
    return raw ? parseInt(raw, 10) : null;
  });
  const [pausedRemaining, setPausedRemaining] = useState(() => {
    const raw = load(storageKey(examId, "pausedRemaining"));
    return raw ? parseInt(raw, 10) : null;
  });

  const isPaused = deadline === null && pausedRemaining !== null;

  const [remainingMs, setRemainingMs] = useState(() => {
    if (deadline) return Math.max(0, deadline - Date.now());
    if (pausedRemaining) return pausedRemaining;
    return getDurationMs(mode);
  });

  // Init timer on first mount
  useEffect(() => {
    if (deadline === null && pausedRemaining === null) {
      const dl = Date.now() + getDurationMs(mode);
      save(storageKey(examId, "deadline"), String(dl));
      setDeadline(dl);
      setRemainingMs(getDurationMs(mode));
    }
  }, []);

  // Persist mode
  useEffect(() => {
    save(storageKey(examId, "mode"), mode);
  }, [mode, examId]);

  // Tick
  useEffect(() => {
    if (!deadline) return;
    const tick = () => {
      const rem = Math.max(0, deadline - Date.now());
      setRemainingMs(rem);
      if (rem <= 0 && !timeUpFired.current) {
        timeUpFired.current = true;
        onTimeUpRef.current?.();
      }
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [deadline]);

  const handlePause = useCallback(() => {
    if (!deadline) return;
    const rem = Math.max(0, deadline - Date.now());
    remove(storageKey(examId, "deadline"));
    save(storageKey(examId, "pausedRemaining"), String(rem));
    setDeadline(null);
    setPausedRemaining(rem);
    setRemainingMs(rem);
  }, [deadline, examId]);

  const handleResume = useCallback(() => {
    if (!pausedRemaining) return;
    const dl = Date.now() + pausedRemaining;
    save(storageKey(examId, "deadline"), String(dl));
    remove(storageKey(examId, "pausedRemaining"));
    setDeadline(dl);
    setPausedRemaining(null);
  }, [pausedRemaining, examId]);

  const handleReset = useCallback(() => {
    timeUpFired.current = false;
    const dl = Date.now() + getDurationMs(mode);
    save(storageKey(examId, "deadline"), String(dl));
    remove(storageKey(examId, "pausedRemaining"));
    setDeadline(dl);
    setPausedRemaining(null);
    setRemainingMs(getDurationMs(mode));
  }, [mode, examId]);

  const handleModeSwitch = useCallback(
    (newMode) => {
      timeUpFired.current = false;
      setMode(newMode);
      const dl = Date.now() + getDurationMs(newMode);
      save(storageKey(examId, "deadline"), String(dl));
      remove(storageKey(examId, "pausedRemaining"));
      setDeadline(dl);
      setPausedRemaining(null);
      setRemainingMs(getDurationMs(newMode));
    },
    [examId]
  );

  const totalSec = Math.max(0, Math.ceil(remainingMs / 1000));
  const hh = Math.floor(totalSec / 3600);
  const mm = Math.floor((totalSec % 3600) / 60);
  const ss = totalSec % 60;
  const display = `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}`;

  const isUrgent = remainingMs > 0 && remainingMs < 300000;
  const isExpired = remainingMs <= 0;

  return (
    <>
      <style>{`
        @keyframes timerPulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>
      <div
        style={{
          ...styles.root,
          ...(focusMode ? styles.rootFocus : {}),
          ...(isUrgent ? styles.urgent : {}),
          animation: isUrgent ? "timerPulse 1s ease-in-out infinite" : "none",
        }}
      >
        {/* Mode selector */}
        <select
          value={mode}
          onChange={(e) => handleModeSwitch(e.target.value)}
          style={styles.modeSelect}
        >
          <option value="cet4">CET-4 (125min)</option>
          <option value="writing">写作 (30min)</option>
        </select>

        {/* Time display */}
        <span
          style={{
            ...styles.time,
            fontSize: focusMode ? 22 : 16,
            color: isExpired ? "#f87171" : isUrgent ? "#f87171" : "#e2e8f0",
          }}
        >
          ⏱️ {display}
        </span>

        {/* Controls */}
        <div style={styles.controls}>
          {!isExpired && (
            isPaused ? (
              <button style={styles.btn} onClick={handleResume} title="继续">
                ▶️
              </button>
            ) : (
              <button style={styles.btn} onClick={handlePause} title="暂停">
                ⏸️
              </button>
            )
          )}
          <button style={styles.btn} onClick={handleReset} title="重置">
            🔄
          </button>
        </div>
      </div>
    </>
  );
}

const styles = {
  root: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    background: "#0f172a",
    borderRadius: 8,
    padding: "6px 12px",
    border: "1px solid #334155",
    userSelect: "none",
    transition: "all 0.15s",
  },
  rootFocus: {
    padding: "10px 18px",
    borderColor: "#3b82f6",
  },
  urgent: {
    borderColor: "rgba(248,113,113,0.5)",
    background: "rgba(248,113,113,0.06)",
  },
  modeSelect: {
    background: "#1e293b",
    color: "#94a3b8",
    border: "1px solid #334155",
    borderRadius: 4,
    fontSize: 11,
    padding: "3px 6px",
    cursor: "pointer",
    outline: "none",
  },
  time: {
    fontWeight: 700,
    fontFamily: "'Courier New', monospace",
    letterSpacing: 0.5,
    whiteSpace: "nowrap",
    transition: "font-size 0.15s",
  },
  controls: {
    display: "flex",
    gap: 2,
  },
  btn: {
    background: "none",
    border: "none",
    cursor: "pointer",
    fontSize: 14,
    padding: "2px 4px",
    lineHeight: 1,
    borderRadius: 4,
    transition: "background 0.1s",
  },
};
