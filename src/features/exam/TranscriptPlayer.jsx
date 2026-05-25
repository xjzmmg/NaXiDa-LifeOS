import { useRef, useState, useCallback, useEffect } from "react";
import { useExamStore } from "../../store";

/**
 * TranscriptPlayer — synchronized listening player with word/segment highlighting.
 *
 * Props:
 *   audioSrc   : string — path to MP3
 *   segments   : Array<{ index, text, startTime, endTime }>
 *
 * Architecture (per ARCHITECTURE_PROPOSAL.md §5):
 *   - DOM-level highlighting via dataset.status (avoids React re-render churn)
 *   - Auto-scroll with user-interrupt detection (3s timeout)
 *   - Click-to-seek on segments
 *   - Playback speed control
 *   - State synced to useExamStore.audio for cross-component access
 */
export default function TranscriptPlayer({ audioSrc, segments }) {
  const audioRef = useRef(null);
  const containerRef = useRef(null);
  const segmentRefs = useRef([]);
  const rafId = useRef(null);
  const userScrolled = useRef(false);
  const scrollTimer = useRef(null);

  const setAudioState = useExamStore((s) => s.setAudioState);
  const resetAudio = useExamStore((s) => s.resetAudio);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [activeIndex, setActiveIndex] = useState(-1);

  // ── Find active segment index ──
  const getActiveIndex = useCallback((time) => {
    for (let i = 0; i < segments.length; i++) {
      if (time >= segments[i].startTime && time < segments[i].endTime) {
        return i;
      }
    }
    return segments.length > 0 && time >= segments[segments.length - 1].endTime
      ? segments.length - 1
      : -1;
  }, [segments]);

  // ── DOM-level highlighting (outside React render cycle) ──
  const highlightSegments = useCallback((time) => {
    const active = getActiveIndex(time);
    setActiveIndex(active);

    if (!containerRef.current) return;
    const children = containerRef.current.children;

    for (let i = 0; i < segments.length; i++) {
      const el = children[i];
      if (!el) continue;
      if (i < active) {
        el.dataset.status = "spoken";
      } else if (i === active) {
        el.dataset.status = "current";
        // Auto-scroll (only if user hasn't manually scrolled)
        if (!userScrolled.current) {
          el.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      } else {
        el.dataset.status = "unspoken";
      }
    }
  }, [segments, getActiveIndex]);

  // ── Audio event wiring ──
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onLoaded = () => {
      setDuration(audio.duration);
      setAudioState({ duration: audio.duration });
    };
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onEnded = () => {
      setIsPlaying(false);
      setAudioState({ isPlaying: false });
    };

    const onTimeUpdate = () => {
      const t = audio.currentTime;
      setCurrentTime(t);
      setAudioState({ currentTime: t });
      highlightSegments(t);
    };

    audio.addEventListener("loadedmetadata", onLoaded);
    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("ended", onEnded);
    audio.addEventListener("timeupdate", onTimeUpdate);

    return () => {
      audio.removeEventListener("loadedmetadata", onLoaded);
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("ended", onEnded);
      audio.removeEventListener("timeupdate", onTimeUpdate);
      resetAudio();
    };
  }, [highlightSegments, setAudioState, resetAudio]);

  // ── Auto-scroll interrupt detection ──
  const handleScroll = useCallback(() => {
    userScrolled.current = true;
    clearTimeout(scrollTimer.current);
    scrollTimer.current = setTimeout(() => {
      userScrolled.current = false;
    }, 3000);
  }, []);

  // ── Controls ──
  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      audio.play();
      setAudioState({ isPlaying: true });
    } else {
      audio.pause();
      setAudioState({ isPlaying: false });
    }
  }, [setAudioState]);

  const seekTo = useCallback((time) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = time;
    if (audio.paused) audio.play();
    setAudioState({ isPlaying: true, currentTime: time });
  }, [setAudioState]);

  const changeSpeed = useCallback((rate) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.playbackRate = rate;
    setPlaybackRate(rate);
  }, []);

  const skip = useCallback((delta) => {
    const audio = audioRef.current;
    if (!audio) return;
    const t = Math.max(0, Math.min(audio.duration || 0, audio.currentTime + delta));
    audio.currentTime = t;
    setAudioState({ currentTime: t });
  }, [setAudioState]);

  const formatTime = (t) => {
    if (!t || !isFinite(t)) return "0:00";
    const m = Math.floor(t / 60);
    const s = Math.floor(t % 60);
    return `${m}:${String(s).padStart(2, "0")}`;
  };

  const speeds = [0.5, 0.75, 1, 1.25, 1.5, 2];

  return (
    <div style={styles.wrapper}>
      {/* Hidden native audio */}
      <audio ref={audioRef} preload="auto" src={audioSrc} />

      {/* ── Control bar ── */}
      <div style={styles.controls}>
        <button style={styles.btn} onClick={togglePlay} title={isPlaying ? "Pause" : "Play"}>
          {isPlaying ? "⏸" : "▶"}
        </button>

        <button style={styles.btnSmall} onClick={() => skip(-10)} title="后退 10s">
          ↺10
        </button>
        <button style={styles.btnSmall} onClick={() => skip(10)} title="前进 10s">
          10↻
        </button>

        <span style={styles.time}>{formatTime(currentTime)}</span>

        <input
          type="range"
          style={styles.scrubber}
          min={0}
          max={duration || 0}
          step={0.1}
          value={currentTime}
          onChange={(e) => seekTo(Number(e.target.value))}
        />

        <span style={styles.time}>{formatTime(duration)}</span>

        {/* Playback speed */}
        <select
          style={styles.speedSelect}
          value={playbackRate}
          onChange={(e) => changeSpeed(Number(e.target.value))}
        >
          {speeds.map((s) => (
            <option key={s} value={s}>{s}x</option>
          ))}
        </select>
      </div>

      {/* ── Segments ── */}
      <div
        ref={containerRef}
        style={styles.transcript}
        onScroll={handleScroll}
      >
        {segments.map((seg, i) => (
          <span
            key={i}
            ref={(el) => { segmentRefs.current[i] = el; }}
            style={styles.segment}
            data-status="unspoken"
            data-index={i}
            onClick={() => seekTo(seg.startTime)}
            title={`Click to seek to ${formatTime(seg.startTime)}`}
          >
            {seg.text}{" "}
          </span>
        ))}
      </div>
    </div>
  );
}

const styles = {
  wrapper: {
    background: "#1e293b",
    borderRadius: 12,
    padding: 16,
    border: "1px solid #334155",
    boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
  },
  controls: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
    flexWrap: "wrap",
  },
  btn: {
    width: 40,
    height: 40,
    borderRadius: "50%",
    border: "none",
    background: "#2563eb",
    color: "#fff",
    fontSize: 16,
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  btnSmall: {
    height: 30,
    padding: "0 10px",
    borderRadius: 6,
    border: "1px solid #334155",
    background: "#0f172a",
    color: "#94a3b8",
    fontSize: 12,
    cursor: "pointer",
    flexShrink: 0,
  },
  time: {
    fontFamily: "monospace",
    fontSize: 13,
    color: "#94a3b8",
    minWidth: 36,
    textAlign: "center",
    flexShrink: 0,
  },
  scrubber: {
    flex: 1,
    minWidth: 60,
    height: 6,
    cursor: "pointer",
    accentColor: "#2563eb",
  },
  speedSelect: {
    background: "#0f172a",
    color: "#e2e8f0",
    border: "1px solid #334155",
    borderRadius: 6,
    padding: "4px 8px",
    fontSize: 12,
    cursor: "pointer",
    flexShrink: 0,
  },
  transcript: {
    maxHeight: 360,
    overflowY: "auto",
    lineHeight: 2,
    fontSize: 15,
    padding: 12,
    borderRadius: 8,
    background: "#0f172a",
    cursor: "pointer",
  },
  segment: {
    cursor: "pointer",
    borderRadius: 4,
    padding: "2px 4px",
    transition: "color 0.15s, background 0.15s",
    color: "#475569",
  },
};

/* ── Dynamic dataset-based styling ── */
const styleSheet = document.createElement("style");
styleSheet.textContent = `
  [data-status="spoken"] {
    color: #64748b !important;
  }
  [data-status="current"] {
    color: #38bdf8 !important;
    background: rgba(56, 189, 248, 0.12);
    font-weight: 600;
    border-radius: 4px;
  }
  [data-status="unspoken"] {
    color: #475569 !important;
  }
  [data-status="unspoken"]:hover,
  [data-status="spoken"]:hover {
    background: rgba(148, 163, 184, 0.1);
    border-radius: 4px;
  }
`;
if (!document.getElementById("__tp_style")) {
  styleSheet.id = "__tp_style";
  document.head.appendChild(styleSheet);
}
