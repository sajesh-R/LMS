import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  FaPlayCircle,
  FaBookOpen,
  FaChevronLeft,
  FaHome,
  FaRobot,
} from "react-icons/fa";
import { CLASSES_DATA } from "../../data/constants"; 
import "./SubjectPage.scss";

const SubjectDetailPage = () => {
  const { subjectId, topicId } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("video");
  
  // Requirement: AI Scoring for activities
  const [isAiScoring, setIsAiScoring] = useState(false);
  const [aiResult, setAiResult] = useState(null);

  // Logic: Search across all standards to find the matching subject and chapter
  let foundChapter = null;
  let foundSubject = null;
  let foundStandard = null;

  CLASSES_DATA.forEach(std => {
    const sub = std.subjects.find(s => s.id === subjectId);
    if (sub) {
      const ch = sub.chapters.find(c => c.id === topicId);
      if (ch) {
        foundChapter = ch;
        foundSubject = sub;
        foundStandard = std;
      }
    }
  });

  if (!foundChapter) {
    return (
      <div className="subject-detail-page error-state">
        <button className="back-btn bubble" onClick={() => navigate(-1)}><FaChevronLeft /></button>
        <div className="glass-card">
          <h2>Oops! Lesson not found.</h2>
          <p>Please go back and select a lesson from the mission board.</p>
        </div>
      </div>
    );
  }

  const handleAiScore = async () => {
    setIsAiScoring(true);
    // Logic: Simulated AI scoring for worksheets
    setTimeout(() => {
      setAiResult(`Excellent work on ${foundSubject.name}! Your understanding of ${foundChapter.title} is impressive.`);
      setIsAiScoring(false);
    }, 2000);
  };

  return (
    <div className="subject-detail-page">
      <header className="page-header">
        {/* Bubble Style Navigation */}
        <button className="back-btn bubble" onClick={() => navigate(-1)}><FaChevronLeft /></button>
        
        <div className="header-content">
          <p className="std-badge">{foundStandard.className} • {foundSubject.name}</p>
          <h1>{foundChapter.title}</h1>
        </div>

        <button className="home-btn bubble" onClick={() => navigate("/")}><FaHome /></button>
      </header>

      <main className="detail-container">
        {/* Requirement: Chapter Introduction details */}
        <section className="intro-glass-card">
          <h3>Chapter Overview</h3>
          <p className="intro-text">{foundChapter.introduction}</p>
          <div className="topics-tag-container">
            <strong>Topics Covered:</strong> <span>{foundChapter.topics}</span>
          </div>
        </section>

        <nav className="tab-nav bubble-nav">
          <button className={activeTab === "video" ? "active" : ""} onClick={() => setActiveTab("video")}>
            <FaPlayCircle /> Video Lesson
          </button>
          <button className={activeTab === "reading" ? "active" : ""} onClick={() => setActiveTab("reading")}>
            <FaBookOpen /> Study Material
          </button>
          <button className={activeTab === "activities" ? "active" : ""} onClick={() => setActiveTab("activities")}>
            <FaRobot /> AI Activity
          </button>
        </nav>

        <section className="content-area glass-card">
          {activeTab === "video" && (
            <div className="video-container">
              <div className="video-mock">
                <FaPlayCircle className="play-icon" />
                <p>Playing: {foundChapter.title} - Full Lesson</p>
              </div>
            </div>
          )}

          {activeTab === "reading" && (
            <div className="reading-content">
              <h3>Reading Guide</h3>
              <p>Prepare your notes for the following topics: {foundChapter.topics}.</p>
            </div>
          )}

          {/* Requirement: Use AI to score activities/worksheets */}
          {activeTab === "activities" && (
            <div className="ai-activity-zone">
              <h3>Practice Worksheet</h3>
              <p>Based on today's lesson, summarize what you've learned below:</p>
              <textarea 
                className="activity-textarea" 
                placeholder="Type your answer here..." 
              />
              <button 
                className="ai-action-btn" 
                onClick={handleAiScore} 
                disabled={isAiScoring}
              >
                {isAiScoring ? "AI Evaluation in Progress..." : "Get AI Score"}
              </button>

              {aiResult && (
                <div className="ai-result-box bounce-in">
                  <h4>AI Assessment:</h4>
                  <p>{aiResult}</p>
                </div>
              )}
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default SubjectDetailPage;