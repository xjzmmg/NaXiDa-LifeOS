import { useNavigate } from "react-router-dom";
import ExamList from "../features/exam/ExamList";

export default function ExamsPage() {
  const navigate = useNavigate();

  return (
    <ExamList
      onSelectExam={(exam) => {
        navigate(`/exams/${exam.id}`);
      }}
    />
  );
}
