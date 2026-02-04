import React, { useState, useEffect } from "react";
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

const CustomizeHero = () => {
  const [userName, setUserName] = useState("");
  const [selectedGender, setSelectedGender] = useState("");
  const [selectedWorld, setSelectedWorld] = useState("space");
  const [selectedAvatar, setSelectedAvatar] = useState("");
  const [selectedPartner, setSelectedPartner] = useState("");
  const [showMissionModal, setShowMissionModal] = useState(false);
  const [missionTab, setMissionTab] = useState("study");
  const [selectedSubject, setSelectedSubject] = useState("");
  const [selectedTopic, setSelectedTopic] = useState("");
  const [selectedGame, setSelectedGame] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const savedName = localStorage.getItem("userName") || "Explorer";
    setUserName(savedName);
  }, []);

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

  const getAvatarsForWorld = () => {
    const avatarsByWorld = {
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
      jungle: [
        { id: "monkey", emoji: "🐵", label: "Monkey", color: "#8D6E63" },
        { id: "tiger", emoji: "🐯", label: "Tiger", color: "#FF9800" },
        { id: "parrot", emoji: "🦜", label: "Parrot", color: "#4CAF50" },
        { id: "elephant", emoji: "🐘", label: "Elephant", color: "#9E9E9E" },
      ],
      mountains: [
        { id: "eagle", emoji: "🦅", label: "Eagle", color: "#795548" },
        { id: "goat", emoji: "🐐", label: "Goat", color: "#8D6E63" },
        { id: "yeti", emoji: "🦧", label: "Yeti", color: "#607D8B" },
        { id: "climber", emoji: "🧗", label: "Climber", color: "#FF5722" },
      ],
      forest: [
        { id: "deer", emoji: "🦌", label: "Deer", color: "#8D6E63" },
        { id: "fox", emoji: "🦊", label: "Fox", color: "#FF9800" },
        { id: "owl", emoji: "🦉", label: "Owl", color: "#795548" },
        { id: "bear", emoji: "🐻", label: "Bear", color: "#6D4C41" },
      ],
      dino: [
        { id: "trex", emoji: "🦖", label: "T-Rex", color: "#4CAF50" },
        { id: "bronto", emoji: "🦕", label: "Bronto", color: "#8BC34A" },
        { id: "raptor", emoji: "🦎", label: "Raptor", color: "#FF9800" },
        { id: "ptero", emoji: "🦇", label: "Ptero", color: "#9C27B0" },
      ],
      arctic: [
        { id: "penguin", emoji: "🐧", label: "Penguin", color: "#2196F3" },
        { id: "polar", emoji: "🐻‍❄️", label: "Polar Bear", color: "#E3F2FD" },
        { id: "seal", emoji: "🦭", label: "Seal", color: "#00BCD4" },
        { id: "husky", emoji: "🐺", label: "Husky", color: "#607D8B" },
      ],
      desert: [
        { id: "camel", emoji: "🐪", label: "Camel", color: "#FFA726" },
        { id: "scorpion", emoji: "🦂", label: "Scorpion", color: "#FF5722" },
        { id: "snake", emoji: "🐍", label: "Snake", color: "#8BC34A" },
        { id: "lizard", emoji: "🦎", label: "Lizard", color: "#CDDC39" },
      ],
    };

    return avatarsByWorld[selectedWorld] || [];
  };

  const partners = [
    { id: "leo", emoji: "🦁", label: "Leo", color: "#FF9800" },
    { id: "nova", emoji: "🔥", label: "Ms. Nova", color: "#E91E63" },
    { id: "time", emoji: "⏰", label: "Time", color: "#9C27B0" },
  ];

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

  const handleCardClick = (type, id) => {
    if (type === "gender") setSelectedGender(id);
    if (type === "world") setSelectedWorld(id);
    if (type === "avatar") {
      setSelectedAvatar(id);
      setTimeout(() => setShowMissionModal(true), 400);
    }
    if (type === "partner") setSelectedPartner(id);
  };

  const handleMissionConfirm = () => {
    if (missionTab === "study" && selectedSubject && selectedTopic) {
      alert(`Starting Study Mission: ${selectedTopic}`);
      setShowMissionModal(false);
      resetMissionSelections();
    } else if (missionTab === "games" && selectedGame) {
      alert(`Starting Brain Game: ${selectedGame}`);
      setShowMissionModal(false);
      resetMissionSelections();
    }
  };

  const resetMissionSelections = () => {
    setSelectedSubject("");
    setSelectedTopic("");
    setSelectedGame("");
    setMissionTab("study");
  };

  const closeMissionModal = () => {
    setShowMissionModal(false);
    resetMissionSelections();
  };

  const isComplete =
    selectedGender && selectedWorld && selectedAvatar && selectedPartner;

  const handleNext = () => {
    if (isComplete) {
      localStorage.setItem("userGender", selectedGender);
      localStorage.setItem("userWorld", selectedWorld);
      localStorage.setItem("userAvatar", selectedAvatar);
      localStorage.setItem("userPartner", selectedPartner);
      navigate("/grade-setup");
    }
  };

  return (
    <div className="customize-hero">
      <div className="background"></div>
      <div className="header">
        <h1>Customize Your Adventure, {userName}!</h1>
        <p>Choose your avatar, world, and partner to begin your journey.</p>
      </div>

      <div className="progress-bar">
        <div
          className="progress"
          style={{
            width: `${
              (Number(!!selectedGender) +
                Number(!!selectedWorld) +
                Number(!!selectedAvatar) +
                Number(!!selectedPartner)) *
              25
            }%`,
          }}
        ></div>
      </div>

      <div className="selection-section">
        <h2>Choose Gender</h2>
        <div className="cards">
          {genders.map(({ id, emoji, label, color }) => (
            <div
              key={id}
              className={`card ${selectedGender === id ? "selected" : ""}`}
              style={{ borderColor: color }}
              onClick={() => handleCardClick("gender", id)}
              tabIndex={0}
              role="button"
              aria-pressed={selectedGender === id}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") handleCardClick("gender", id);
              }}
            >
              <span className="emoji" style={{ color }}>
                {emoji}
              </span>
              <span>{label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="selection-section">
        <h2>Choose World</h2>
        <div className="cards">
          {worlds.map(({ id, emoji, label, color }) => (
            <div
              key={id}
              className={`card ${selectedWorld === id ? "selected" : ""}`}
              style={{ borderColor: color }}
              onClick={() => handleCardClick("world", id)}
              tabIndex={0}
              role="button"
              aria-pressed={selectedWorld === id}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") handleCardClick("world", id);
              }}
            >
              <span className="emoji" style={{ color }}>
                {emoji}
              </span>
              <span>{label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="selection-section">
        <h2>Choose Avatar</h2>
        <div className="cards">
          {getAvatarsForWorld().map(({ id, emoji, label, color }) => (
            <div
              key={id}
              className={`card ${selectedAvatar === id ? "selected" : ""}`}
              style={{ borderColor: color }}
              onClick={() => handleCardClick("avatar", id)}
              tabIndex={0}
              role="button"
              aria-pressed={selectedAvatar === id}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") handleCardClick("avatar", id);
              }}
            >
              <span className="emoji" style={{ color }}>
                {emoji}
              </span>
              <span>{label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="selection-section">
        <h2>Choose Partner</h2>
        <div className="cards">
          {partners.map(({ id, emoji, label, color }) => (
            <div
              key={id}
              className={`card ${selectedPartner === id ? "selected" : ""}`}
              style={{ borderColor: color }}
              onClick={() => handleCardClick("partner", id)}
              tabIndex={0}
              role="button"
              aria-pressed={selectedPartner === id}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") handleCardClick("partner", id);
              }}
            >
              <span className="emoji" style={{ color }}>
                {emoji}
              </span>
              <span>{label}</span>
            </div>
          ))}
        </div>
      </div>

      <button
        className={`next-btn ${isComplete ? "active" : "disabled"}`}
        onClick={handleNext}
        disabled={!isComplete}
        aria-disabled={!isComplete}
      >
        <span className="btn-text">NEXT: GRADE SETUP</span>
        <FaArrowRight className="btn-icon" />
      </button>

      {showMissionModal && (
        <div
          className="mission-overlay"
          onClick={closeMissionModal}
          role="dialog"
          aria-modal="true"
          aria-labelledby="mission-title"
        >
          <div
            className="mission-container"
            onClick={(e) => e.stopPropagation()}
            tabIndex={-1}
          >
            <button
              className="close-icon"
              onClick={closeMissionModal}
              aria-label="Close mission modal"
            >
              <FaTimes />
            </button>

            <div className="mission-header">
              <div className="header-icon">🚀</div>
              <h1 id="mission-title">Select Your Mission</h1>
              <p>Ready to level up your skills?</p>
            </div>

            <div className="mission-tabs" role="tablist">
              <div className={`tab-pill ${missionTab}`}></div>
              <button
                className={missionTab === "study" ? "active" : ""}
                onClick={() => setMissionTab("study")}
                role="tab"
                aria-selected={missionTab === "study"}
                tabIndex={missionTab === "study" ? 0 : -1}
              >
                <FaRocket /> Study Quest
              </button>
              <button
                className={missionTab === "games" ? "active" : ""}
                onClick={() => setMissionTab("games")}
                role="tab"
                aria-selected={missionTab === "games"}
                tabIndex={missionTab === "games" ? 0 : -1}
              >
                <FaBrain /> Brain Power
              </button>
            </div>

            <div className="mission-body" role="tabpanel">
              {missionTab === "study" ? (
                <div className="study-flow">
                  {!selectedSubject ? (
                    <div className="subject-grid">
                      {subjects.map((s) => (
                        <div
                          key={s.id}
                          className="subject-orb ripple"
                          style={{ background: s.color }}
                          onClick={() => setSelectedSubject(s.id)}
                          title={s.description}
                          tabIndex={0}
                          role="button"
                          aria-pressed={selectedSubject === s.id}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ")
                              setSelectedSubject(s.id);
                          }}
                        >
                          <span className="orb-emoji">{s.emoji}</span>
                          <span className="orb-label">{s.label}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="topic-quest-list">
                      <button
                        className="back-link"
                        onClick={() => setSelectedSubject("")}
                      >
                        <FaChevronLeft /> Change Subject
                      </button>
                      <div className="scroll-area">
                        {topicsBySubject[selectedSubject].map((topic, i) => (
                          <div
                            key={topic}
                            className={`quest-item ${
                              selectedTopic === topic ? "selected" : ""
                            } ripple`}
                            onClick={() => setSelectedTopic(topic)}
                            tabIndex={0}
                            role="button"
                            aria-pressed={selectedTopic === topic}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" || e.key === " ")
                                setSelectedTopic(topic);
                            }}
                          >
                            <div className="quest-number">{i + 1}</div>
                            <span className="quest-name">{topic}</span>
                            {selectedTopic === topic && (
                              <FaCheck className="check-icon" />
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="game-grid">
                  {brainGames.map((g) => (
                    <div
                      key={g.id}
                      className={`game-tile ${
                        selectedGame === g.id ? "selected" : ""
                      } ripple`}
                      style={{ borderColor: g.color }}
                      onClick={() => setSelectedGame(g.id)}
                      title={g.description}
                      tabIndex={0}
                      role="button"
                      aria-pressed={selectedGame === g.id}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ")
                          setSelectedGame(g.id);
                      }}
                    >
                      <div className="game-icon">{g.emoji}</div>
                      <span className="game-label">{g.label}</span>
                      {selectedGame === g.id && (
                        <FaCheck className="check-icon" />
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="mission-footer">
              <button
                className={`launch-btn ${
                  (missionTab === "study" && selectedTopic) ||
                  (missionTab === "games" && selectedGame)
                    ? "ready"
                    : ""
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
                LAUNCH MISSION <FaArrowRight />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomizeHero;