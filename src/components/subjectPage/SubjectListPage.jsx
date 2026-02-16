import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaStar, FaHome, FaChevronLeft } from "react-icons/fa";
import { CLASSES_DATA } from "../../data/constants"; 
import "./SubjectListPage.scss";

const SubjectListPage = () => {
  const navigate = useNavigate();
  
  // Default to 4th Standard from your data
  const [selectedStandard, setSelectedStandard] = useState(CLASSES_DATA[3]); 
  const [activeSubject, setActiveSubject] = useState(null);
  const [activeChapter, setActiveChapter] = useState(null);
  const [selectedLesson, setSelectedLesson] = useState(null);

  // Helper to change standard and reset all sub-selections to fix hover flickering
  const handleStandardChange = (std) => {
    setSelectedStandard(std);
    setActiveSubject(null);
    setActiveChapter(null);
    setSelectedLesson(null);
  };

  return (
    <main className="subject-list-page" role="main">
      <header className="page-header">
        {/* Bubble Style Back Button */}
        <button className="back-btn" onClick={() => navigate(-1)} aria-label="Go back">
          <FaChevronLeft />
        </button>

        <div className="page-title-container">
          <FaStar className="page-icon" aria-hidden="true" />
          <h1 className="page-title">FunLearn Jr.</h1>
          <p className="page-subtitle">{selectedStandard.className} ICSE</p>
        </div>

        {/* Bubble Style Home Button */}
        <button className="home-btn" onClick={() => navigate("/")} aria-label="Go home">
          <FaHome />
        </button>
      </header>

      {/* Standard Selection Bubble Buttons (1st to 5th) */}
      <nav className="standard-selector">
        {CLASSES_DATA.map((std) => (
          <button 
            key={std.id}
            className={`std-btn ${selectedStandard.id === std.id ? 'active' : ''}`}
            onClick={() => handleStandardChange(std)}
          >
            {std.className}
          </button>
        ))}
      </nav>

      {/* Main Selection Area - Centered on page with glassy containers */}
      <div className="selection-container">
        
        {/* 1. Subject List (English, Science, Maths, Social) */}
        <section className="selection-column">
          <h3>Subjects</h3>
          <ul className="subject-list">
            {selectedStandard.subjects.map((sub) => (
              <li 
                key={sub.id} 
                className={`subject-item ${activeSubject?.id === sub.id ? 'active' : ''}`}
                onMouseEnter={() => { 
                  setActiveSubject(sub); 
                  setActiveChapter(null); 
                  setSelectedLesson(null); 
                }}
              >
                {sub.name}
              </li>
            ))}
          </ul>
        </section>

        {/* 2. Chapter List (Filtered by hovered Subject) */}
        <section className="selection-column">
          <h3>Chapters</h3>
          <ul className="chapter-list">
            {activeSubject ? (
              activeSubject.chapters.map((ch) => (
                <li 
                  key={ch.id}
                  className={`chapter-item ${activeChapter?.id === ch.id ? 'active' : ''}`}
                  onMouseEnter={() => { 
                    setActiveChapter(ch); 
                    setSelectedLesson(null); 
                  }}
                >
                  {ch.title}
                </li>
              ))
            ) : (
              <p className="empty-msg">Hover over a subject to see chapters!</p>
            )}
          </ul>
        </section>

        {/* 3. Lesson List & Chapter Intro */}
        <section className="selection-column intro-section">
          {activeChapter ? (
            <>
              <div className="chapter-info">
                <h4>{activeChapter.title}</h4>
                <p><strong>Introduction:</strong> {activeChapter.introduction}</p>
                <p><strong>Topics:</strong> <i>{activeChapter.topics}</i></p>
              </div>

              <h3>Lessons</h3>
              <ul className="lesson-list">
                {activeChapter.lessons.map((lesson, idx) => (
                  <li 
                    key={idx}
                    className={`lesson-item ${selectedLesson === lesson ? 'selected' : ''}`}
                    onClick={() => setSelectedLesson(lesson)}
                  >
                    {lesson}
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="empty-msg">Hover over a chapter to see lessons!</p>
          )}
        </section>
      </div>

      <footer className="page-footer">
        {/* Next button redirects to lesson intro page */}
        <button 
          className="next-page-btn" 
          disabled={!selectedLesson}
          onClick={() => navigate(`/subject/${activeSubject.id}/${activeChapter.id}`)}
        >
          Next
        </button>
      </footer>
    </main>
  );
};

export default SubjectListPage;