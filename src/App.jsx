import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import WelcomeScreen from "./components/WelcomeScreen/WelcomeScreen";
import CustomizeHero from "./components/CustomizeHero/CustomizeHero";
import SubjectDetailPage from "./components/subjectPage/SubjectDetailPage";
import SubjectListPage from "./components/subjectPage/SubjectListPage";
import TicTacToe from "./components/GamePage/TicTacToe";
import MemoryCards from "./components/GamePage/MemoryCards";
import WordSearch from "./components/GamePage/WordSearch";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<WelcomeScreen />} />
        <Route path="/customize-hero" element={<CustomizeHero />} />
        <Route path="/subjects" element={<SubjectListPage />} /> {/* changed from duplicate "/" */}
        <Route path="/subject/:subjectId/:topicId" element={<SubjectDetailPage />} />
        <Route path="/brain-games/tictactoe" element={<TicTacToe />} />
        <Route path="/brain-games/memory" element={<MemoryCards />} />
        <Route path="/brain-games/wordsearch" element={<WordSearch />} />
        {/* Optional fallback: redirect unknown paths to home */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;