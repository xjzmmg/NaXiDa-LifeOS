import { Routes, Route } from "react-router-dom";
import AppLayout from "./layouts/AppLayout";
import DashboardPage from "../modules/dashboard/DashboardPage";
import ExamsPage from "../modules/study/pages/ExamsPage";
import ExamRunnerPage from "../modules/study/pages/ExamRunnerPage";
import FinalsPage from "../modules/study/pages/FinalsPage";
import FinalsRunnerPage from "../modules/study/pages/FinalsRunnerPage";
import VocabPage from "../modules/study/pages/VocabPage";
import HealthPage from "../modules/health/HealthPage";

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="exams" element={<ExamsPage />} />
        <Route path="exams/:id" element={<ExamRunnerPage />} />
        <Route path="finals" element={<FinalsPage />} />
        <Route path="finals/:id" element={<FinalsRunnerPage />} />
        <Route path="vocab" element={<VocabPage />} />
        <Route path="health" element={<HealthPage />} />
        <Route path="social" element={<div style={{padding:48, textAlign:'center', color:'#64748b'}}>🌐 社交网络构建中...</div>} />
        <Route path="mind" element={<div style={{padding:48, textAlign:'center', color:'#64748b'}}>🧘 心灵空间整理中...</div>} />
      </Route>
    </Routes>
  );
}

if (!document.getElementById("__app_spinner_style")) {
  const styleSheet = document.createElement("style");
  styleSheet.id = "__app_spinner_style";
  styleSheet.innerText = `
@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}`;
  document.head.appendChild(styleSheet);
}
