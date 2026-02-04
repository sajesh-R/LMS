import React, { useEffect, useMemo, useState, useRef } from "react";
import {
  FaArrowRight,
  FaCheck,
  FaTimes,
  FaRocket,
  FaBrain,
  FaChevronLeft,
} from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import "./CustomizeHero.scss";

/**
 * Small slug utilities
 */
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

const CustomizeHero = () => {
  const [userName, setUserName] = useState("");
  const [selectedGender, setSelectedGender] = useState("");
  const [selectedWorld, setSelectedWorld] = useState("space");
  const [selectedAvatar, setSelectedAvatar] = useState("");
  const [selectedPartner, setSelectedPartner] = useState("");

  // Popup state
  const [showPopup, setShowPopup] = useState(false);
  const [popupType, setPopupType] = useState(null); // "avatar" or "partner"
  const [popupId, setPopupId] = useState(null);
  const [popupEmoji, setPopupEmoji] = useState("");
  const [popupLabel, setPopupLabel] = useState("");
  const [popupDescription, setPopupDescription] = useState("");

  // Mission tab & selections inside popup
  const [missionTab, setMissionTab] = useState("study");
  const [selectedSubject, setSelectedSubject] = useState("");
  const [selectedTopic, setSelectedTopic] = useState("");
  const [selectedGame, setSelectedGame] = useState("");

  const popupRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const savedName = localStorage.getItem("userName") || "Explorer";
    setUserName(savedName);
  }, []);

  // Data arrays (same as your existing code)
  const genders = [
    { id: "boy", emoji: "👦", label: "Boy", color: "#5B9FED" },
    { id: "girl", emoji: "👧", label: "Girl", color: "#FF6B9D" },
  ];

  const worlds = [
    { id: "space", emoji: "🚀", label: "Space", color: "#6C5CE7" },
    { id: "underwater", emoji: "🌊", label: "Underwater", color: "#00B8D4" },
    { id: "jungle", emoji: "🌴", label: "Jungle", color: "#00C853" },
    { id: "mountains", emoji: "⛰️", label: "Mountains", color: "#8D6E63" },
    { id: "forest", emoji: "🌲", label: "Forest", color: "#4CAF50" },
    { id: "dino", emoji: "🦕", label: "Dino Land", color: "#FF6F00" },
    { id: "arctic", emoji: "❄️", label: "Arctic", color: "#00BCD4" },
    { id: "desert", emoji: "🏜️", label: "Desert", color: "#FFA726" },
  ];

  const avatarsByWorld = useMemo(
    () => ({
      space: [
        { id: "astronaut", emoji: "👨‍🚀", label: "Astronaut", color: "#6C5CE7" },
        { id: "alien", emoji: "👽", label: "Alien", color: "#9C27B0" },
        { id: "robot", emoji: "🤖", label: "Robot", color: "#2196F3" },
        { id: "rocket", emoji: "🚀", label: "Rocket", color: "#FF5722" },
      ],
      underwater: [
        { id: "coral", emoji: "🪸", label: "Coral", color: "#FF6B9D" },
        { id: "fish", emoji: "🐠", label: "Fish", color: "#00B8D4" },
        { id: "dolphin", emoji: "🐬", label: "Dolphin", color: "#5B9FED" },
        { id: "turtle", emoji: "🐢", label: "Turtle", color: "#4CAF50" },
      ],
      // ... other worlds ...
    }),
    []
  );

  const getAvatarsForWorld = () => avatarsByWorld[selectedWorld] || [];

  const partners = [
    { id: "leo", emoji: "🦁", label: "Leo", color: "#FF9800" },
    { id: "nova", emoji: "🔥", label: "Ms. Nova", color: "#E91E63" },
    { id: "time", emoji: "⏰", label: "Time", color: "#9C27B0" },
  ];

  const avatarDescriptions = {
    astronaut: "A brave space explorer ready for adventure.",
    alien: "A mysterious visitor from another world.",
    robot: "A clever and strong mechanical friend.",
    rocket: "A fast and powerful rocket ship.",
    // ...
  };

  const partnerDescriptions = {
    leo: "Leo, the courageous lion, your loyal companion.",
    nova: "Ms. Nova, the fiery spirit, guiding your path.",
    time: "Time, the wise clock, helping you manage your journey.",
  };

  const subjects = [
    {
      id: "science",
      label: "Science",
      emoji: "🔬",
      color: "linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)",
      description: "Explore the wonders of nature and life.",
    },
    {
      id: "math",
      label: "Math",
      emoji: "📐",
      color: "linear-gradient(135deg, #fa709a 0%, #fee140 100%)",
      description: "Master numbers and problem solving.",
    },
    {
      id: "english",
      label: "English",
      emoji: "📚",
      color: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      description: "Improve your language and creativity.",
    },
    {
      id: "social",
      label: "Social",
      emoji: "🌍",
      color: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
      description: "Learn about people and the world.",
    },
  ];

  const topicsBySubject = {
    science: [
      "Food and Digestion",
      "Teeth and Microbes",
      "Plants Preparing and Storing Food",
      "Plants Living and Surviving",
      "Animals How Life Goes On",
      "Animals Living and Surviving",
      "Clothes We Wear",
      "Staying Warm",
      "The First Aid",
      "Solids, Liquids, and Gases",
      "Earth and Its Neighbors",
      "Air, Water, and Weather",
      "The Solar System",
    ],
    math: [
      "Numbers and Operations",
      "Fractions and Decimals",
      "Geometry Basics",
      "Measurement",
      "Data and Graphs",
    ],
    english: [
      "Reading Comprehension",
      "Grammar Fundamentals",
      "Creative Writing",
      "Vocabulary Building",
      "Poetry and Rhymes",
    ],
    social: [
      "Our Community",
      "Maps and Geography",
      "History Basics",
      "Cultures Around the World",
      "Government and Citizenship",
    ],
  };

  const brainGames = [
    {
      id: "tictactoe",
      emoji: "❌",
      label: "Tic Tac Toe",
      color: "#FF5722",
      description: "Classic strategy game.",
    },
    {
      id: "memory",
      emoji: "🧠",
      label: "Memory Match",
      color: "#9C27B0",
      description: "Test your memory skills.",
    },
    {
      id: "wordsearch",
      emoji: "🔤",
      label: "Word Quest",
      color: "#4CAF50",
      description: "Find hidden words.",
    },
  ];

  // Popup and interactions
  const openPopup = (type, id, emoji, label) => {
    setPopupType(type);
    setPopupId(id);
    setPopupEmoji(emoji);
    setPopupLabel(label);
    setPopupDescription(
      type === "avatar"
        ? avatarDescriptions[id] || "Your awesome avatar!"
        : partnerDescriptions[id] || "Your trusted partner!"
    );
    setShowPopup(true);
    setMissionTab("study");
    setSelectedSubject("");
    setSelectedTopic("");
    setSelectedGame("");
  };

  const closePopup = () => setShowPopup(false);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape" && showPopup) closePopup();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showPopup]);

  // focus trap
  useEffect(() => {
    if (!showPopup || !popupRef.current) return;
    const focusable = popupRef.current.querySelectorAll(
      'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'
    );
    if (focusable.length) focusable[0].focus();
    const handleFocus = (e) => {
      if (!popupRef.current.contains(e.target)) {
        e.stopPropagation();
        focusable[0].focus();
      }
    };
    document.addEventListener("focus", handleFocus, true);
    return () => document.removeEventListener("focus", handleFocus, true);
  }, [showPopup]);

  const handleCardClick = (type, id, emoji, label) => {
    if (type === "gender") setSelectedGender(id);
    else if (type === "world") {
      setSelectedWorld(id);
      const avatars = (avatarsByWorld[id] || []).map((a) => a.id);
      if (!avatars.includes(selectedAvatar)) setSelectedAvatar("");
    } else if (type === "avatar") {
      setSelectedAvatar(id);
      openPopup(type, id, emoji, label);
    } else if (type === "partner") {
      setSelectedPartner(id);
      openPopup(type, id, emoji, label);
    }
  };

  const isComplete =
    selectedGender && selectedWorld && selectedAvatar && selectedPartner;

  const handleNext = () => {
    if (!isComplete) return;
    localStorage.setItem("userGender", selectedGender);
    localStorage.setItem("userWorld", selectedWorld);
    localStorage.setItem("userAvatar", selectedAvatar);
    localStorage.setItem("userPartner", selectedPartner);
    navigate("/grade-setup");
  };

  // New: Navigate to subject page on topic click (uses slug)
  const onSubjectClick = (subjectId, topic) => {
    setShowPopup(false);
    const topicSlug = slugify(topic);
    navigate(`/subject/${subjectId}/${encodeURIComponent(topicSlug)}`);
  };

  const handleMissionConfirm = () => {
    if (missionTab === "study" && selectedSubject && selectedTopic) {
      setShowPopup(false);
      const topicSlug = slugify(selectedTopic);
      navigate(`/subjects`);
    } else if (missionTab === "games" && selectedGame) {
      setShowPopup(false);
      // Navigate to game route or open game component
      navigate(`/brain-games/${selectedGame}`);
    }
  };

  return (
    <section className="customize-hero">
      <div className="hero-container">
        <header className="hero-header">
          <h1 className="hero-title">Customize Your Adventure</h1>
          <p className="hero-subtitle">
            Hi {userName}, create your character and start the journey.
          </p>
        </header>

        <div className="progress-bar-container" aria-label="Progress">
          <div
            className="progress-fill"
            style={{
              width: `${(Number(!!selectedGender) +
                Number(!!selectedWorld) +
                Number(!!selectedAvatar) +
                Number(!!selectedPartner)) *
                25
                }%`,
            }}
          />
        </div>

        <div className="selection-group">
          <h2>Choose World</h2>
          <div className="cards-grid">
            {worlds.map(({ id, emoji, label, color }) => (
              <button
                key={id}
                className={`card ${selectedWorld === id ? "selected" : ""}`}
                style={{ borderColor: color }}
                onClick={() => handleCardClick("world", id)}
                aria-pressed={selectedWorld === id}
              >
                <span className="emoji" aria-hidden="true">
                  {emoji}
                </span>
                <span className="label">{label}</span>
                {selectedWorld === id && (
                  <FaCheck className="checkmark" aria-hidden="true" />
                )}
              </button>
            ))}
          </div>
        </div>

        <div className="selection-group">
          <h2>Choose Avatar</h2>
          <div className="cards-grid">
            {getAvatarsForWorld().map(({ id, emoji, label, color }) => (
              <button
                key={id}
                className={`card ${selectedAvatar === id ? "selected" : ""}`}
                style={{ borderColor: color }}
                onClick={() => handleCardClick("avatar", id, emoji, label)}
                aria-pressed={selectedAvatar === id}
              >
                <span className="emoji" aria-hidden="true">
                  {emoji}
                </span>
                <span className="label">{label}</span>
                {selectedAvatar === id && (
                  <FaCheck className="checkmark" aria-hidden="true" />
                )}
              </button>
            ))}
          </div>
        </div>

        <div className="selection-group">
          <h2>Choose Partner</h2>
          <div className="cards-grid">
            {partners.map(({ id, emoji, label, color }) => (
              <button
                key={id}
                className={`card ${selectedPartner === id ? "selected" : ""}`}
                style={{ borderColor: color }}
                onClick={() => handleCardClick("partner", id, emoji, label)}
                aria-pressed={selectedPartner === id}
              >
                <span className="emoji" aria-hidden="true">
                  {emoji}
                </span>
                <span className="label">{label}</span>
                {selectedPartner === id && (
                  <FaCheck className="checkmark" aria-hidden="true" />
                )}
              </button>
            ))}
          </div>
        </div>

        <button
          className={`next-button ${isComplete ? "enabled" : "disabled"}`}
          onClick={handleNext}
          disabled={!isComplete}
          aria-disabled={!isComplete}
        >
          NEXT <FaArrowRight />
        </button>

        {/* Popup Modal */}
        {showPopup && (
          <div
            className="popup-overlay"
            onClick={closePopup}
            role="dialog"
            aria-modal="true"
            aria-labelledby="popup-title"
            tabIndex={-1}
          >
            <div
              className="popup-container"
              onClick={(e) => e.stopPropagation()}
              ref={popupRef}
              tabIndex={0}
            >
              <button
                className="popup-close"
                aria-label="Close popup"
                onClick={closePopup}
              >
                <FaTimes />
              </button>

              <header className="popup-header">
                <div className="popup-emoji" aria-hidden="true">
                  {popupEmoji}
                </div>
                <h2 id="popup-title" className="popup-title">
                  {popupLabel}
                </h2>
                <p className="popup-description">{popupDescription}</p>
              </header>

              <nav
                className="popup-tabs"
                role="tablist"
                aria-label="Mission Tabs"
              >
                <button
                  role="tab"
                  aria-selected={missionTab === "study"}
                  tabIndex={missionTab === "study" ? 0 : -1}
                  className={`popup-tab ${missionTab === "study" ? "active" : ""
                    }`}
                  onClick={() => {
                    setMissionTab("study");
                    setSelectedSubject("");
                    setSelectedTopic("");
                    setSelectedGame("");
                  }}
                >
                  <FaRocket aria-hidden="true" /> Study Quest
                </button>
                <button
                  role="tab"
                  aria-selected={missionTab === "games"}
                  tabIndex={missionTab === "games" ? 0 : -1}
                  className={`popup-tab ${missionTab === "games" ? "active" : ""
                    }`}
                  onClick={() => {
                    setMissionTab("games");
                    setSelectedSubject("");
                    setSelectedTopic("");
                    setSelectedGame("");
                  }}
                >
                  <FaBrain aria-hidden="true" /> Brain Power
                </button>
              </nav>

              <main className="popup-content" role="tabpanel">
                {missionTab === "study" ? (
                  !selectedSubject ? (
                    <div className="tags-container">
                      {subjects.map((subject) => (
                        <button
                          key={subject.id}
                          className="tag-button"
                          style={{ background: subject.color }}
                          onClick={() => setSelectedSubject(subject.id)}
                          aria-pressed={selectedSubject === subject.id}
                          title={subject.description}
                        >
                          <span className="tag-emoji">{subject.emoji}</span>
                          <span className="tag-label">{subject.label}</span>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="subject-list-container">
                      <button
                        className="back-button"
                        onClick={() => setSelectedSubject("")}
                        aria-label="Back to subjects"
                      >
                        <FaChevronLeft aria-hidden="true" /> Back to Subjects
                      </button>
                      <ul className="subject-list" role="list">
                        {topicsBySubject[selectedSubject].map((topic, index) => (
                          <li key={topic}>
                            <button
                              className={`subject-item ${selectedTopic === topic ? "selected" : ""}`}
                              onClick={() => setSelectedTopic(topic)}
                              aria-pressed={selectedTopic === topic}
                            >
                              <span className="subject-index">{index + 1}</span>
                              <span className="subject-name">{topic}</span>
                              {selectedTopic === topic && (
                                <FaCheck className="check-icon" aria-hidden="true" />
                              )}
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )
                ) : missionTab === "games" ? (
                  <div className="tags-container">
                    {brainGames.map(({ id, emoji, label, color }) => (
                      <button
                        key={id}
                        className={`tag-button ${selectedGame === id ? "selected" : ""}`}
                        style={{ background: color }}
                        onClick={() => setSelectedGame(id)}
                        aria-pressed={selectedGame === id}
                        title={label}
                      >
                        <span className="tag-emoji">{emoji}</span>
                        <span className="tag-label">{label}</span>
                      </button>
                    ))}
                  </div>
                ) : null}
              </main>

              <footer className="popup-footer">
                <button
                  className={`launch-button ${(missionTab === "study" && selectedTopic) ||
                    (missionTab === "games" && selectedGame)
                    ? "enabled"
                    : "disabled"
                    }`}
                  disabled={
                    !(
                      (missionTab === "study" && selectedTopic) ||
                      (missionTab === "games" && selectedGame)
                    )
                  }
                  onClick={handleMissionConfirm}
                  aria-disabled={
                    !(
                      (missionTab === "study" && selectedTopic) ||
                      (missionTab === "games" && selectedGame)
                    )
                  }
                >
                  LAUNCH MISSION <FaArrowRight aria-hidden="true" />
                </button>
              </footer>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default CustomizeHero;