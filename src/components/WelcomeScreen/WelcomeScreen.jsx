import React, { useState } from "react";
import { FaRocket, FaPen, FaStar, FaCheck } from "react-icons/fa";
import { useNavigate } from "react-router-dom"; // Import useNavigate
import "./WelcomeScreen.scss";

const WelcomeScreen = () => {
  const [name, setName] = useState("");
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  
  const navigate = useNavigate(); // Initialize navigate

  const handleSubmit = () => {
    // If no name is entered, use "Explorer" as default
    const userName = name.trim() || "Explorer";
    
    // Save the name to localStorage or state management
    localStorage.setItem("userName", userName);
    
    // Navigate to the customize hero page
    navigate("/customize-hero");
  };

  const handleEditToggle = () => {
    setIsEditing(!isEditing);
  };

  return (
    <div className="creative-screen">
      
      {/* Background Blobs */}
      <div className="blob blob-1"></div>
      <div className="blob blob-2"></div>
      <div className="blob blob-3"></div>
      <div className="blob blob-4"></div>
      
      {/* Floating Elements */}
      <div className="float star star-1">⭐</div>
      <div className="float star star-2">✨</div>
      <div className="float star star-3">🌟</div>
      <div className="float star star-4">💫</div>
      <div className="float star star-5">⭐</div>
      <div className="float star star-6">✨</div>

      <div className="float balloon balloon-1">🎈</div>
      <div className="float balloon balloon-2">🎈</div>
      <div className="float balloon balloon-3">🎈</div>
      
      <div className="float cloud cloud-1">☁️</div>
      <div className="float cloud cloud-2">☁️</div>

      <div className="float heart heart-1">💖</div>
      <div className="float heart heart-2">💝</div>
      
      <div className="creative-box">
        <div className="sparkle-row">
          <span className="sparkle">✨</span>
          <span className="sparkle">⭐</span>
          <span className="sparkle">🌟</span>
          <span className="sparkle">💫</span>
          <span className="sparkle">✨</span>
        </div>

        <div className="avatar-group">
          <div className="avatar-item avatar-1">
            <span className="avatar-emoji">👦</span>
            <div className="avatar-ring"></div>
          </div>
          <div className="avatar-item avatar-2">
            <span className="avatar-emoji">👧</span>
            <div className="avatar-ring"></div>
          </div>
          <div className="avatar-item avatar-3">
            <span className="avatar-emoji">🧒</span>
            <div className="avatar-ring"></div>
          </div>
        </div>

        <div className="mascot-container">
          <div className="mascot-glow-outer"></div>
          <div className="mascot-glow"></div>
          <div className="mascot-emoji">
            🦊
            <div className="mascot-sparkle sparkle-1">✨</div>
            <div className="mascot-sparkle sparkle-2">⭐</div>
            <div className="mascot-sparkle sparkle-3">💫</div>
          </div>
        </div>

        <div className="logo-container">
          <div className="logo-icon-wrapper">
            <FaStar className="logo-star" />
            <div className="star-glow"></div>
          </div>
          <h1 className="title">
            <span className="title-word word-1">Fun</span>
            <span className="title-word word-2">Learn</span>
            <span className="title-word word-3">Jr.</span>
          </h1>
        </div>

        <div className="subtitle-container">
          <p className="subtitle">
            <span className="subtitle-emoji">🎯</span>
            <span className="subtitle-text">Your Magical Learning Adventure Begins!</span>
            <span className="subtitle-emoji">🎯</span>
          </p>
        </div>

        <div className="welcome-card">
          <h2 className="welcome-text">
            <span className="welcome-icon">👋</span>
            Welcome lil Genius!
          </h2>
          <p className="prompt-text">What's your Good Name?</p>
        </div>

        <div className={`input-glass ${isFocused ? 'focused' : ''} ${isEditing ? 'editing' : ''}`}>
          <div className="icon-wrapper">
            <div className="icon">
              🧒
              <div className="icon-pulse"></div>
            </div>
          </div>
          <div className="input-content">
            <input 
              type="text" 
              placeholder="Type your name here..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  if (isEditing) {
                    handleEditToggle();
                  } else {
                    handleSubmit();
                  }
                }
              }}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              disabled={!isEditing}
            />
            <span className="input-hint">
              <span className="hint-icon">{isEditing ? '✏️' : '🔒'}</span>
              {isEditing ? 'TAP TICK TO SAVE' : 'TAP PEN TO EDIT'}
            </span>
          </div>
          <button 
            className={`edit-btn ${isEditing ? 'tick-mode' : ''}`}
            onClick={handleEditToggle}
            type="button"
          >
            {isEditing ? <FaCheck /> : <FaPen />}
            <div className="btn-ripple"></div>
          </button>
        </div>

        <button 
          className={`start-btn ${isHovered ? 'hovered' : ''}`}
          onClick={handleSubmit}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          type="button"
        >
          <div className="btn-bg"></div>
          <div className="btn-shine"></div>
          <span className="btn-text">LET'S GO!</span>
          <span className="rocket">
            <FaRocket className={isHovered ? 'rocket-fly' : ''} />
          </span>
          <div className="btn-particles">
            <span className="particle"></span>
            <span className="particle"></span>
            <span className="particle"></span>
            <span className="particle"></span>
            <span className="particle"></span>
          </div>
        </button>

        <div className="activity-row">
          <div className="activity-item">
            <span className="activity-icon">🎮</span>
            <span className="activity-label">Games</span>
          </div>
          <div className="activity-item">
            <span className="activity-icon">📚</span>
            <span className="activity-label">Books</span>
          </div>
          <div className="activity-item">
            <span className="activity-icon">🎨</span>
            <span className="activity-label">Art</span>
          </div>
          <div className="activity-item">
            <span className="activity-icon">🎵</span>
            <span className="activity-label">Music</span>
          </div>
        </div>

        <div className="progress-dots">
          <span className="dot active">
            <span className="dot-inner"></span>
          </span>
          <span className="dot">
            <span className="dot-inner"></span>
          </span>
          <span className="dot">
            <span className="dot-inner"></span>
          </span>
        </div>

        <div className="footer-container">
          <p className="footer">
            This app was developed by another user. It may be inaccurate or unsafe.{' '}
            <a href="#" className="footer-link">Report legal issue</a>
          </p>
        </div>
      </div>

      {/* Corner Decorations */}
      <div className="corner-decoration corner-top-left"><span className="corner-emoji">✨</span></div>
      <div className="corner-decoration corner-top-right"><span className="corner-emoji">🌟</span></div>
      <div className="corner-decoration corner-bottom-left"><span className="corner-emoji">💫</span></div>
      <div className="corner-decoration corner-bottom-right"><span className="corner-emoji">⭐</span></div>
      
    </div>
  );
};

export default WelcomeScreen;