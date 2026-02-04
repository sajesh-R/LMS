import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  FaPlayCircle,
  FaBookOpen,
  FaQuestionCircle,
  FaChevronLeft,
} from "react-icons/fa";
import "./SubjectPage.scss";

function slugify(text = "") {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w-]+/g, "");
}

function deslugify(slug = "") {
  return slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

const subjectDetails = {
  science: {
    "earth-and-its-neighbours": {
      title: "Earth and Its Neighbours",
      videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
      readingContent:
        `Earth is the third planet from the Sun and the only astronomical object known to harbor life. It has a rich atmosphere and diverse ecosystems.`,
      quiz: [
        {
          question: "What is the third planet from the Sun?",
          options: ["Mars", "Earth", "Venus", "Jupiter"],
          answer: 1,
        },
        {
          question: "Which planet is known as the Red Planet?",
          options: ["Earth", "Mars", "Saturn", "Neptune"],
          answer: 1,
        },
      ],
    },
  },
};

const SubjectDetailPage = () => {
  const { subjectId, topicId } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("video");
  const [quizStarted, setQuizStarted] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [showResults, setShowResults] = useState(false);

  const rawTopic = topicId ? decodeURIComponent(topicId) : "";
  const requestedSlug = slugify(rawTopic);

  let data = subjectDetails[subjectId]?.[requestedSlug];

  if (!data) {
    const topicsObj = subjectDetails[subjectId] || {};
    if (topicsObj[rawTopic]) data = topicsObj[rawTopic];
    if (!data) {
      const foundKey = Object.keys(topicsObj).find((k) => {
        const display = deslugify(k).toLowerCase();
        if (display === rawTopic.toLowerCase()) return true;
        if (slugify(rawTopic) === k) return true;
        return false;
      });
      if (foundKey) data = topicsObj[foundKey];
    }
  }

  if (!data) {
    return (
      <div style={{ padding: 20, color: "red" }}>
        Subject or Topic not found: {subjectId} / {rawTopic || topicId || "unknown"}
        <div style={{ marginTop: 12 }}>
          Tip: use a URL like <code>/subject/{subjectId}/earth-and-its-neighbours</code>
        </div>
      </div>
    );
  }

  const handleAnswer = (index) => {
    if (index === data.quiz[currentQuestion].answer) {
      setScore((s) => s + 1);
    }
    const next = currentQuestion + 1;
    if (next < data.quiz.length) {
      setCurrentQuestion(next);
    } else {
      setShowResults(true);
    }
  };

  const resetQuiz = () => {
    setCurrentQuestion(0);
    setScore(0);
    setShowResults(false);
    setQuizStarted(false);
  };

  return (
    <div className="subject-detail-page">
      {/* Continuous walking robot */}
      <div className="robot-wrapper" aria-hidden="true">
        <div className="robot" role="presentation" aria-hidden="true">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="92" height="92" aria-hidden="true" focusable="false">
            <g className="robot-body">
              <rect x="14" y="10" width="36" height="34" rx="6" fill="#764ba2" />
              <circle cx="26" cy="22" r="3.6" fill="#f093fb" />
              <circle cx="38" cy="22" r="3.6" fill="#f093fb" />
              <rect x="27" y="34" width="10" height="8" rx="2" fill="#f093fb" />
            </g>

            <g className="leg-left">
              <rect x="18" y="44" width="8" height="12" rx="2" fill="#667eea" />
            </g>

            <g className="leg-right">
              <rect x="38" y="44" width="8" height="12" rx="2" fill="#667eea" />
            </g>

            <line x1="32" y1="6" x2="32" y2="2" stroke="#f8e7ff" strokeWidth="1.8" strokeLinecap="round" />
            <circle cx="32" cy="2" r="1.9" fill="#ffd700" />
          </svg>
        </div>
      </div>

      <header className="page-header">
        <button
          className="back-btn"
          onClick={() => navigate(-1)}
          aria-label="Back"
        >
          <FaChevronLeft />
        </button>
        <h1>{data.title}</h1>
        <p className="subject-name">{subjectId}</p>
      </header>

      <nav className="tab-nav" role="tablist" aria-label="Subject content tabs">
        <button
          role="tab"
          aria-selected={activeTab === "video"}
          className={activeTab === "video" ? "active" : ""}
          onClick={() => setActiveTab("video")}
          id="tab-video"
          aria-controls="tabpanel-video"
        >
          <FaPlayCircle /> Video Lesson
        </button>
        <button
          role="tab"
          aria-selected={activeTab === "reading"}
          className={activeTab === "reading" ? "active" : ""}
          onClick={() => setActiveTab("reading")}
          id="tab-reading"
          aria-controls="tabpanel-reading"
        >
          <FaBookOpen /> Reading Material
        </button>
        <button
          role="tab"
          aria-selected={activeTab === "quiz"}
          className={activeTab === "quiz" ? "active" : ""}
          onClick={() => setActiveTab("quiz")}
          id="tab-quiz"
          aria-controls="tabpanel-quiz"
        >
          <FaQuestionCircle /> Practice Quiz
        </button>
      </nav>

      <main className="tab-content">
        {activeTab === "video" && (
          <section
            role="tabpanel"
            id="tabpanel-video"
            aria-labelledby="tab-video"
            tabIndex={0}
            className="video-section"
          >
            <iframe
              src={data.videoUrl}
              title="Video Player"
              frameBorder="0"
              allowFullScreen
            />
            <p>{data.readingContent}</p>
          </section>
        )}

        {activeTab === "reading" && (
          <section
            role="tabpanel"
            id="tabpanel-reading"
            aria-labelledby="tab-reading"
            tabIndex={0}
            className="reading-section"
          >
            {data.readingContent.split("\n").map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </section>
        )}

        {activeTab === "quiz" && (
          <section
            role="tabpanel"
            id="tabpanel-quiz"
            aria-labelledby="tab-quiz"
            tabIndex={0}
            className="quiz-section"
          >
            {!quizStarted ? (
              <div className="quiz-start">
                <h2>Ready for a Challenge?</h2>
                <button onClick={() => setQuizStarted(true)}>Start Quiz</button>
              </div>
            ) : showResults ? (
              <div className="quiz-results">
                <h2>Mission Accomplished!</h2>
                <p>
                  Your Score: {score} / {data.quiz.length}
                </p>
                <button onClick={resetQuiz}>Try Again</button>
              </div>
            ) : (
              <div className="quiz-question">
                <p>
                  Question {currentQuestion + 1} of {data.quiz.length}
                </p>
                <h3>{data.quiz[currentQuestion].question}</h3>
                <ul>
                  {data.quiz[currentQuestion].options.map((opt, i) => (
                    <li key={i}>
                      <button onClick={() => handleAnswer(i)}>{opt}</button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
};

export default SubjectDetailPage;