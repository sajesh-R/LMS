import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import WelcomeScreen from './components/WelcomeScreen/WelcomeScreen';
import CustomizeHero from './components/CustomizeHero/CustomizeHero'; // Your next page

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<WelcomeScreen />} />
        <Route path="/customize-hero" element={<CustomizeHero />} />
      </Routes>
    </Router>
  );
}

export default App;