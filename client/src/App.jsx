import { BrowserRouter, Routes, Route } from "react-router-dom";

import Dashboard from "./pages/Dashboard";
import Quiz from "./pages/Quiz";
import QuizResult from "./pages/QuizResult";
import Auth from "./pages/Auth";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Auth />} />

        <Route path="/" element={<Dashboard />} />

        <Route path="/quiz/:topicId" element={<Quiz />} />

        <Route path="/quiz-result" element={<QuizResult />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
