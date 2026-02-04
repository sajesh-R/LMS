import React, { useEffect, useMemo, useState, useRef } from "react";
import {
    FaArrowRight,
    FaCheck,
    FaTimes,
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
    const [popupData, setPopupData] = useState(null);
    const navigate = useNavigate();

    const popupRef = useRef(null);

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

    const avatarsByWorld = useMemo(() => ({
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
    }), []);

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
        coral: "Beautiful coral reef guardian.",
        fish: "A colorful fish swimming freely.",
        dolphin: "Friendly dolphin of the deep sea.",
        turtle: "Wise and steady turtle companion.",
        monkey: "Playful jungle monkey.",
        tiger: "Fierce and majestic tiger.",
        parrot: "Colorful jungle parrot.",
        elephant: "Gentle giant of the jungle.",
        eagle: "Sharp-eyed mountain eagle.",
        goat: "Sure-footed mountain goat.",
        yeti: "Mysterious mountain yeti.",
        climber: "Adventurous mountain climber.",
        deer: "Graceful forest deer.",
        fox: "Clever forest fox.",
        owl: "Wise forest owl.",
        bear: "Strong forest bear.",
        trex: "Mighty T-Rex dinosaur.",
        bronto: "Gentle Brontosaurus.",
        raptor: "Swift raptor dinosaur.",
        ptero: "Flying Pterodactyl.",
        penguin: "Cute arctic penguin.",
        polar: "Powerful polar bear.",
        seal: "Playful arctic seal.",
        husky: "Loyal arctic husky.",
        camel: "Desert camel traveler.",
        scorpion: "Dangerous desert scorpion.",
        snake: "Sly desert snake.",
        lizard: "Quick desert lizard.",
    };

    const partnerDescriptions = {
        leo: "Leo, the courageous lion, your loyal companion.",
        nova: "Ms. Nova, the fiery spirit, guiding your path.",
        time: "Time, the wise clock, helping you manage your journey.",
    };

    const openPopup = (type, id, emoji, label) => {
        let description = "";
        if (type === "avatar") description = avatarDescriptions[id] || "Your awesome avatar!";
        else if (type === "partner") description = partnerDescriptions[id] || "Your trusted partner!";
        setPopupData({ type, emoji, label, description });
    };

    const closePopup = () => setPopupData(null);

    // Close popup on Escape key
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === "Escape" && popupData) {
                closePopup();
            }
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [popupData]);

    // Focus trap inside popup
    useEffect(() => {
        if (popupData && popupRef.current) {
            const focusableElements = popupRef.current.querySelectorAll(
                'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'
            );
            if (focusableElements.length) {
                focusableElements[0].focus();
            }
            const handleFocus = (e) => {
                if (!popupRef.current.contains(e.target)) {
                    e.stopPropagation();
                    focusableElements[0].focus();
                }
            };
            document.addEventListener("focus", handleFocus, true);
            return () => document.removeEventListener("focus", handleFocus, true);
        }
    }, [popupData]);

    const handleCardClick = (type, id, emoji, label) => {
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


    const isComplete = selectedGender && selectedWorld && selectedAvatar && selectedPartner;

    const handleNext = () => {
        if (!isComplete) return;
        localStorage.setItem("userGender", selectedGender);
        localStorage.setItem("userWorld", selectedWorld);
        localStorage.setItem("userAvatar", selectedAvatar);
        localStorage.setItem("userPartner", selectedPartner);
        navigate("/grade-setup");
    };

    const progress = useMemo(() => {
        return (
            (Number(Boolean(selectedGender)) +
                Number(Boolean(selectedWorld)) +
                Number(Boolean(selectedAvatar)) +
                Number(Boolean(selectedPartner))) *
            25
        );
    }, [selectedGender, selectedWorld, selectedAvatar, selectedPartner]);

    return (
        <section className="customize-hero" aria-label="Customize your adventure">
            <header className="hero-header">
                <h1 className="hero-title">Customize Your Adventure</h1>
                <p className="hero-subtitle">Hi {userName}, create your character and start the journey.</p>
            </header>

            <div className="progress-bar" aria-label="Progress">
                <div className="progress" style={{ width: `${progress}%` }} />
            </div>

            <div className="selection-group">
                <h2>Choose Gender</h2>
                <div className="cards">
                    {genders.map(({ id, emoji, label, color }, i) => (
                        <button
                            key={id}
                            className={`card ${selectedGender === id ? "selected" : ""}`}
                            style={{ borderColor: color, "--delay": `${i * 0.06}s` }}
                            onClick={() => handleCardClick("gender", id)}
                            aria-pressed={selectedGender === id}
                        >
                            <span className="emoji">{emoji}</span>
                            <span className="label">{label}</span>
                            {selectedGender === id && <FaCheck className="checkmark" aria-hidden />}
                        </button>
                    ))}
                </div>
            </div>

            <div className="selection-group">
                <h2>Choose World</h2>
                <div className="cards">
                    {worlds.map(({ id, emoji, label, color }, i) => (
                        <button
                            key={id}
                            className={`card ${selectedWorld === id ? "selected" : ""}`}
                            style={{ borderColor: color, "--delay": `${i * 0.06}s` }}
                            onClick={() => handleCardClick("world", id)}
                            aria-pressed={selectedWorld === id}
                        >
                            <span className="emoji">{emoji}</span>
                            <span className="label">{label}</span>
                            {selectedWorld === id && <FaCheck className="checkmark" aria-hidden />}
                        </button>
                    ))}
                </div>
            </div>

            <div className="selection-group">
                <h2>Choose Avatar</h2>
                <div className="cards">
                    {getAvatarsForWorld().map(({ id, emoji, label, color }, i) => (
                        <button
                            key={id}
                            className={`card ${selectedAvatar === id ? "selected" : ""}`}
                            style={{ borderColor: color, "--delay": `${i * 0.06}s` }}
                            onClick={() => handleCardClick("avatar", id, emoji, label)}
                            aria-pressed={selectedAvatar === id}
                        >
                            <span className="emoji">{emoji}</span>
                            <span className="label">{label}</span>
                            {selectedAvatar === id && <FaCheck className="checkmark" aria-hidden />}
                        </button>
                    ))}
                </div>
            </div>

            <div className="selection-group">
                <h2>Choose Partner</h2>
                <div className="cards">
                    {partners.map(({ id, emoji, label, color }, i) => (
                        <button
                            key={id}
                            className={`card ${selectedPartner === id ? "selected" : ""}`}
                            style={{ borderColor: color, "--delay": `${i * 0.06}s` }}
                            onClick={() => handleCardClick("partner", id, emoji, label)}
                            aria-pressed={selectedPartner === id}
                        >
                            <span className="emoji">{emoji}</span>
                            <span className="label">{label}</span>
                            {selectedPartner === id && <FaCheck className="checkmark" aria-hidden />}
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
            {popupData && (
                <div
                    className="popup-overlay"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="popup-title"
                    onClick={closePopup}
                    tabIndex={-1}
                >
                    <div
                        className="popup-content"
                        onClick={(e) => e.stopPropagation()}
                        tabIndex={0}
                        ref={popupRef}
                    >
                        <button
                            className="popup-close"
                            aria-label="Close popup"
                            onClick={closePopup}
                        >
                            <FaTimes />
                        </button>
                        <div className="popup-emoji" aria-hidden="true">
                            {popupData.emoji}
                        </div>
                        <h3 id="popup-title" className="popup-label">
                            {popupData.label}
                        </h3>
                        <p className="popup-description">{popupData.description}</p>
                    </div>
                </div>
            )}
        </section>
    );
};

export default CustomizeHero;