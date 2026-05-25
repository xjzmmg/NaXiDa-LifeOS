import { useCallback, useState, useEffect, useMemo, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useExam } from "../hooks/useExam";
import { useExamStore, useUIStore } from "../store";
import TranscriptPlayer from "../features/exam/TranscriptPlayer";
import ListeningSheet from "../features/exam/ListeningSheet";
import AnswerSheet from "../features/exam/AnswerSheet";
import WritingPad from "../features/exam/WritingPad";
import TranslationPad from "../features/exam/TranslationPad";
import ErrorReviewModal from "../features/exam/ErrorReviewModal";
import ExamTimer from "../features/exam/ExamTimer";

export default function ExamRunnerPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { exam, questions, loading } = useExam(id);
  const recordErrors = useExamStore((s) => s.recordErrors);
  const errorRecords = useExamStore((s) => s.errorRecords);
  const focusMode = useUIStore((s) => s.focusMode);
  const setFocusMode = useUIStore((s) => s.setFocusMode);
  const [showErrors, setShowErrors] = useState(false);
  const [forceSubmit, setForceSubmit] = useState(false);

  const isFull = exam?.status === "full";
  const isAudioOnly = exam?.status === "audio_only";
  const isTextOnly = exam?.status === "text_only";

  const hasListening = useMemo(
    () => Boolean(questions?.listening?.length > 0),
    [questions]
  );

  const hasAnswerable = useMemo(
    () => {
      if (!questions) return false;
      // Normalize RC (array or single object)
      const rc = Array.isArray(questions.readingComprehension)
        ? questions.readingComprehension
        : questions.readingComprehension
        ? [questions.readingComprehension]
        : [];
      const hasRc = rc.some((p) => p.questions?.length);
      const hasPm = questions.paragraphMatching?.sentences?.length > 0;
      const hasWf = questions.wordFilling?.blanks?.length > 0;
      return hasRc || hasPm || hasWf;
    },
    [questions]
  );
  const hasWriting = Boolean(questions?.writing);
  const hasTranslation = Boolean(questions?.translation);

  const handleBack = useCallback(() => {
    navigate("/exams");
  }, [navigate]);

  const handleFinish = useCallback((score) => {
    console.log("Score:", score);
  }, []);

  const handleErrors = useCallback(
    (errors) => {
      if (id && errors.length > 0) recordErrors(id, errors);
    },
    [id, recordErrors]
  );

  const handleTimeUp = useCallback(() => setForceSubmit(true), []);

  const handleToggleFocus = useCallback(() => {
    const next = !focusMode;
    setFocusMode(next);
    if (next) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, [focusMode, setFocusMode]);

  useEffect(() => {
    const handler = () => {
      if (!document.fullscreenElement) setFocusMode(false);
    };
    document.addEventListener("fullscreenchange", handler);
    return () => document.removeEventListener("fullscreenchange", handler);
  }, []);

  const currentErrors = id ? errorRecords[id] : null;

  if (loading) {
    return (
      <div style={{ padding: 48, textAlign: "center", color: "#64748b" }}>
        Loading exam...
      </div>
    );
  }

  if (!exam) {
    return (
      <div style={{ padding: 48, textAlign: "center", color: "#64748b" }}>
        {id ? "Exam not found" : "No exam selected"}
      </div>
    );
  }

  return (
    <div style={styles.page}>
      {/* ── Header ── */}
      <header style={styles.header}>
        <button style={styles.backBtn} onClick={handleBack}>
          ← 返回题库
        </button>
        <h2 style={styles.title}>
          {exam.date} {exam.level} {exam.set}
        </h2>
        <span style={styles.statusBadge}>
          {isFull ? "🟢 听力+文本" : isAudioOnly ? "🟡 仅听力" : "⚪ 仅文本"}
        </span>
        <ExamTimer
          examId={id}
          duration={125}
          onTimeUp={handleTimeUp}
          focusMode={focusMode}
        />
        {currentErrors && (
          <button style={styles.errorBtn} onClick={() => setShowErrors(true)}>
            📝 错题回顾 ({currentErrors.length})
          </button>
        )}
        <button style={styles.focusBtn} onClick={handleToggleFocus}>
          {focusMode ? "🚪 退出全屏" : "🖥️ 全屏模考"}
        </button>
      </header>

      {/* ── Dynamic Content ── */}
      {isAudioOnly ? (
        <SceneAudioOnly exam={exam} />
      ) : isTextOnly ? (
        <SceneTextOnly
          questions={questions}
          hasAnswerable={hasAnswerable}
          hasWriting={hasWriting}
          hasTranslation={hasTranslation}
          handleFinish={handleFinish}
          handleErrors={handleErrors}
          forceSubmit={forceSubmit}
        />
      ) : (
        <SceneFull
          exam={exam}
          questions={questions}
          hasListening={hasListening}
          hasAnswerable={hasAnswerable}
          hasWriting={hasWriting}
          hasTranslation={hasTranslation}
          handleFinish={handleFinish}
          handleErrors={handleErrors}
          forceSubmit={forceSubmit}
        />
      )}

      {showErrors && currentErrors && (
        <ErrorReviewModal
          errors={currentErrors}
          examLabel={`${exam.date} ${exam.level} ${exam.set}`}
          onClose={() => setShowErrors(false)}
        />
      )}
    </div>
  );
}

/* ── Scene A: Full ── */
const FALLBACK_SEGMENTS = [
  { index: 0, text: "(Transcript not available — placeholder segments)", startTime: 0, endTime: 999999 },
];

function SceneFull({
  exam,
  questions,
  hasListening,
  hasAnswerable,
  hasWriting,
  hasTranslation,
  handleFinish,
  handleErrors,
  forceSubmit,
}) {
  const hasAudio = Boolean(exam.audio_path);
  return (
    <div style={sceneStyles.fullColumn}>
      {/* Audio & Transcript */}
      {hasAudio ? (
        <TranscriptPlayer
          audioSrc={exam.audio_path}
          segments={FALLBACK_SEGMENTS}
        />
      ) : (
        <EmptyCard icon="🎧" text="本套题暂无音频文件" />
      )}

      {questions ? (
        <>
          {/* Listening questions */}
          {hasListening && (
            <ListeningSheet
              data={questions.listening}
              onFinish={handleFinish}
              onErrors={handleErrors}
              forceSubmit={forceSubmit}
            />
          )}

          {/* Reading questions */}
          {hasAnswerable && (
            <AnswerSheet
              data={questions}
              onFinish={handleFinish}
              onErrors={handleErrors}
              forceSubmit={forceSubmit}
            />
          )}

          {/* Writing */}
          {hasWriting && (
            <WritingPad
              topic={questions.writing?.topic || questions.writing}
            />
          )}

          {/* Translation */}
          {hasTranslation && (
            <TranslationPad
              chineseText={
                questions.translation?.chinese || questions.translation
              }
            />
          )}

          {!hasListening && !hasAnswerable && !hasWriting && !hasTranslation && (
            <EmptyCard icon="📝" text="暂无题目数据" />
          )}
        </>
      ) : (
        <EmptyCard icon="📝" text="暂无题目数据" />
      )}
    </div>
  );
}

/* ── Scene B: Audio Only (pure audio, no transcript) ── */
function SceneAudioOnly({ exam }) {
  const audioRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const togglePlay = useCallback(() => {
    const a = audioRef.current;
    if (!a) return;
    a.paused ? a.play() : a.pause();
  }, []);

  const fmt = (t) => {
    if (!t || !isFinite(t)) return "0:00";
    return `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;
  };

  return (
    <div style={sceneStyles.audioCenter}>
      {/* Big icon */}
      <div style={sceneStyles.audioIcon}>🎧</div>
      <div style={sceneStyles.audioTitle}>盲听训练模式</div>
      <div style={sceneStyles.audioDesc}>
        本套题仅提供听力音频，无配套文本与题目。<br />
        请专注盲听训练，提升信息捕捉与理解能力。
      </div>

      {/* Player card */}
      <div style={audioStyles.card}>
        <audio
          ref={audioRef}
          src={exam.audio_path}
          preload="auto"
          onTimeUpdate={() => { const a = audioRef.current; if (a) setCurrentTime(a.currentTime); }}
          onLoadedMetadata={() => { const a = audioRef.current; if (a) setDuration(a.duration); }}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={() => setPlaying(false)}
        />
        <div style={audioStyles.controls}>
          <button style={audioStyles.playBtn} onClick={togglePlay}>
            {playing ? "⏸" : "▶"}
          </button>
          <span style={audioStyles.time}>{fmt(currentTime)}</span>
          <input
            type="range"
            style={audioStyles.scrubber}
            min={0}
            max={duration || 0}
            step={0.1}
            value={currentTime}
            onChange={(e) => { const a = audioRef.current; if (a) { a.currentTime = Number(e.target.value); setCurrentTime(a.currentTime); }}}
          />
          <span style={audioStyles.time}>{fmt(duration)}</span>
        </div>
      </div>

      {/* Tips */}
      <div style={audioStyles.tips}>
        <div style={audioStyles.tipTitle}>💡 盲听小贴士</div>
        <ul style={audioStyles.tipList}>
          <li>第一遍：整体把握主题，不要暂停</li>
          <li>第二遍：逐句听，尝试复述关键词</li>
          <li>第三遍：边听边做笔记，提炼结构</li>
        </ul>
      </div>
    </div>
  );
}

/* ── Scene C: Text Only ── */
function SceneTextOnly({
  questions,
  hasAnswerable,
  hasWriting,
  hasTranslation,
  handleFinish,
  handleErrors,
  forceSubmit,
}) {
  return (
    <div style={sceneStyles.textFull}>
      {questions ? (
        <div style={sceneStyles.textContent}>
          {hasAnswerable && (
            <AnswerSheet
              data={questions}
              onFinish={handleFinish}
              onErrors={handleErrors}
              forceSubmit={forceSubmit}
            />
          )}
          {hasWriting && (
            <WritingPad
              topic={questions.writing?.topic || questions.writing}
            />
          )}
          {hasTranslation && (
            <TranslationPad
              chineseText={
                questions.translation?.chinese || questions.translation
              }
            />
          )}
          {!hasAnswerable && !hasWriting && !hasTranslation && (
            <EmptyCard icon="📝" text="暂无题目数据" />
          )}
        </div>
      ) : (
        <EmptyCard icon="📝" text="暂无题目数据" />
      )}
    </div>
  );
}

/* ── Shared empty state ── */
function EmptyCard({ icon, text }) {
  return (
    <div style={emptyStyles.card}>
      <div style={{ fontSize: 32, marginBottom: 8 }}>{icon}</div>
      <div style={emptyStyles.text}>{text}</div>
    </div>
  );
}

/* ── Styles ── */
const styles = {
  page: {
    maxWidth: 1400,
    margin: "0 auto",
  },
  header: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    marginBottom: 24,
    flexWrap: "wrap",
  },
  backBtn: {
    background: "#334155",
    color: "#e2e8f0",
    border: "none",
    padding: "8px 16px",
    borderRadius: 6,
    cursor: "pointer",
    fontSize: 14,
  },
  title: {
    fontSize: 18,
    fontWeight: 600,
    color: "#e2e8f0",
    margin: 0,
  },
  errorBtn: {
    background: "rgba(239,68,68,0.12)",
    color: "#ef4444",
    border: "1px solid rgba(239,68,68,0.3)",
    padding: "8px 16px",
    borderRadius: 6,
    cursor: "pointer",
    fontSize: 13,
    fontWeight: 500,
    whiteSpace: "nowrap",
  },
  focusBtn: {
    background: "#1e293b",
    color: "#94a3b8",
    border: "1px solid #334155",
    padding: "8px 16px",
    borderRadius: 6,
    cursor: "pointer",
    fontSize: 13,
    fontWeight: 500,
    whiteSpace: "nowrap",
  },
  statusBadge: {
    fontSize: 12,
    color: "#64748b",
    background: "#1e293b",
    padding: "4px 10px",
    borderRadius: 4,
  },
};

const sceneStyles = {
  /* Full: single-column flow */
  fullColumn: {
    display: "flex",
    flexDirection: "column",
    gap: 24,
  },
  /* Audio Only: centered player */
  audioCenter: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 24,
    padding: "48px 16px",
  },
  audioIcon: {
    fontSize: 64,
    lineHeight: 1,
    marginBottom: 8,
    filter: "grayscale(0.2)",
  },
  audioTitle: {
    fontSize: 20,
    fontWeight: 700,
    color: "#e2e8f0",
  },
  audioDesc: {
    fontSize: 14,
    color: "#64748b",
    textAlign: "center",
    lineHeight: 1.7,
    maxWidth: 400,
  },
  /* Text Only: full-width content */
  textFull: {
    display: "flex",
    justifyContent: "center",
  },
  textContent: {
    width: "100%",
    maxWidth: 800,
    display: "flex",
    flexDirection: "column",
    gap: 24,
  },
};

const audioStyles = {
  card: {
    background: "#1e293b",
    borderRadius: 12,
    padding: "20px 24px",
    border: "1px solid #334155",
    width: "100%",
    maxWidth: 520,
    display: "flex",
    flexDirection: "column",
    gap: 12,
  },
  controls: {
    display: "flex",
    alignItems: "center",
    gap: 10,
  },
  playBtn: {
    width: 44,
    height: 44,
    borderRadius: "50%",
    border: "none",
    background: "#2563eb",
    color: "#fff",
    fontSize: 18,
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  time: {
    fontSize: 13,
    color: "#94a3b8",
    fontFamily: "'Courier New', monospace",
    whiteSpace: "nowrap",
  },
  scrubber: {
    flex: 1,
    height: 4,
    accentColor: "#3b82f6",
  },
  tips: {
    background: "#0f172a",
    borderRadius: 8,
    padding: "14px 18px",
    maxWidth: 480,
    width: "100%",
    border: "1px solid #1e293b",
  },
  tipTitle: {
    fontSize: 13,
    fontWeight: 600,
    color: "#94a3b8",
    marginBottom: 8,
  },
  tipList: {
    margin: 0,
    paddingLeft: 20,
    fontSize: 13,
    color: "#64748b",
    lineHeight: 1.8,
  },
};

const emptyStyles = {
  card: {
    background: "#1e293b",
    borderRadius: 12,
    padding: 64,
    textAlign: "center",
    color: "#64748b",
    border: "1px dashed #334155",
  },
  text: {
    fontSize: 15,
  },
};
