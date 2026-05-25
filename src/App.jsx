import { Routes, Route } from "react-router-dom";
import AppLayout from "./layouts/AppLayout";
import DashboardPage from "./pages/DashboardPage";
import ExamsPage from "./pages/ExamsPage";
import ExamRunnerPage from "./pages/ExamRunnerPage";
import FinalsPage from "./pages/FinalsPage";
import FinalsRunnerPage from "./pages/FinalsRunnerPage";
import VocabPage from "./pages/VocabPage";
import HealthPage from "./pages/HealthPage";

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
