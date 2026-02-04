import React, { useState, useEffect } from "react";
import { FaArrowLeft, FaRedo } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import FloatingParticles from "../FloatingParticles/FloatingParticles"; // Import the particles component
import "./GameStyle/WordSearch.scss";

const words = ["FOOD", "LIVER", "BONE", "STARCH", "IRON"];

const gridData = [
  ["Q", "S", "B", "O", "N", "E", "B", "Q"],
  ["P", "S", "T", "A", "R", "C", "H", "U"],
  ["I", "F", "I", "R", "O", "N", "K", "X"],
  ["N", "D", "G", "Z", "I", "J", "Z", "K"],
  ["L", "F", "A", "D", "O", "C", "W", "U"],
  ["J", "B", "V", "F", "V", "O", "Q", "Q"],
];

const coordKey = (r, c) => `${r}-${c}`;

const WordSearch = () => {
  const navigate = useNavigate();

  const [selectedCells, setSelectedCells] = useState([]);
  const [foundWords, setFoundWords] = useState([]);
  const [foundCells, setFoundCells] = useState(new Set());

  const currentSelection = selectedCells.map((c) => gridData[c.r][c.c]).join("");

  useEffect(() => {
    if (!currentSelection) return;
    if (currentSelection.length < 2) return;

    const reversed = currentSelection.split("").reverse().join("");
    const matchedWord =
      words.find((w) => w === currentSelection) ||
      words.find((w) => w === reversed);

    if (matchedWord && !foundWords.includes(matchedWord)) {
      setFoundWords((prev) => [...prev, matchedWord]);

      setFoundCells((prev) => {
        const next = new Set(prev);
        selectedCells.forEach((cell) => next.add(coordKey(cell.r, cell.c)));
        return next;
      });

      const t = setTimeout(() => setSelectedCells([]), 330);
      return () => clearTimeout(t);
    }
  }, [currentSelection, selectedCells, foundWords]);

  const handleCellClick = (r, c) => {
    const key = coordKey(r, c);
    if (foundCells.has(key)) return;

    const alreadySelected = selectedCells.find((s) => s.r === r && s.c === c);
    if (alreadySelected) {
      setSelectedCells([]);
      return;
    }

    setSelectedCells((prev) => [...prev, { r, c }]);
  };

  const handleCellKey = (e, r, c) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleCellClick(r, c);
    }
  };

  const resetGame = () => {
    setSelectedCells([]);
    setFoundWords([]);
    setFoundCells(new Set());
  };

  return (
    <div className="ws-page-wrapper" role="application" aria-label="Word Search game">
      {/* Render floating particles behind the game UI */}
      <FloatingParticles />

      <div className="ws-glass-card" role="region" aria-roledescription="game card">
        <button
          className="ws-back-btn"
          onClick={() => navigate(-1)}
          aria-label="Go back"
        >
          <FaArrowLeft /> Back
        </button>

        <h1 className="ws-main-title">Word Search</h1>

        <div className="ws-stats-bar" aria-hidden={false}>
          <div className="ws-stat">
            <span>Found</span>
            <strong>{foundWords.length} / {words.length}</strong>
          </div>

          <button
            className="ws-reset-icon"
            onClick={() => resetGame()}
            title="Reset"
            aria-label="Reset game"
          >
            <FaRedo />
          </button>
        </div>

        <div className={`ws-selection-preview ${currentSelection ? "active" : ""}`}>
          {currentSelection || "Select Letters"}
        </div>

        <div className="ws-grid-container" role="grid" aria-label="Word search grid">
          {gridData.map((row, rIdx) =>
            row.map((letter, cIdx) => {
              const key = coordKey(rIdx, cIdx);
              const isSelected = selectedCells.some((s) => s.r === rIdx && s.c === cIdx);
              const isFound = foundCells.has(key);

              const classes = [
                "ws-letter-box",
                isFound ? "found" : isSelected ? "selected" : "",
              ].join(" ");

              const index = rIdx * row.length + cIdx;

              return (
                <div
                  key={key}
                  role="gridcell"
                  tabIndex={isFound ? -1 : 0}
                  aria-pressed={isSelected || isFound}
                  aria-label={`Letter ${letter} at row ${rIdx + 1} column ${cIdx + 1}`}
                  className={classes}
                  onClick={() => handleCellClick(rIdx, cIdx)}
                  onKeyDown={(e) => handleCellKey(e, rIdx, cIdx)}
                  style={{ "--letter-delay": `${index * 0.05}s` }}
                >
                  <span className="ws-letter">{letter}</span>
                </div>
              );
            })
          )}
        </div>

        <div className="ws-word-bank" aria-label="Words to find list">
          {words.map((word) => {
            const found = foundWords.includes(word);
            return (
              <button
                key={word}
                className={`ws-bank-word ${found ? "found" : ""}`}
                disabled={found}
                aria-pressed={found}
                onClick={() => {
                  if (!found) {
                    setFoundWords((prev) => [...prev, word]);
                  }
                }}
              >
                {word}
              </button>
            );
          })}
        </div>

        {foundWords.length === words.length && (
          <div className="ws-win-overlay" role="status" aria-live="polite">
            <h2>Amazing! 🎉</h2>
            <p>All words found</p>
            <div className="ws-congrats-actions">
              <button className="ws-cta" onClick={resetGame}>Play Again</button>
              <button className="ws-cta alt" onClick={() => navigate(-1)}>Back</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default WordSearch;