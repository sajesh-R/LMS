import React, { useState, useEffect } from "react";
import { FaArrowLeft } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import FloatingParticles from "../FloatingParticles/FloatingParticles"; // Import the particles component
import "./GameStyle/MemoryCards.scss";

/**
 * Pair data: each pair has the same emoji but unique ids
 */
const baseCards = [
    { id: 1, emoji: "🍎" },
    { id: 2, emoji: "🍎" },
    { id: 3, emoji: "🐶" },
    { id: 4, emoji: "🐶" },
    { id: 5, emoji: "🚗" },
    { id: 6, emoji: "🚗" },
    { id: 7, emoji: "🌟" },
    { id: 8, emoji: "🌟" },
];

/** Fisher–Yates shuffle */
function shuffle(array) {
    const arr = array.slice();
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

const MemoryCards = () => {
    const navigate = useNavigate();

    // cards is an array of card objects (shuffled)
    const [cards, setCards] = useState(() => shuffle(baseCards));
    const [flipped, setFlipped] = useState([]); // indexes currently flipped
    const [matched, setMatched] = useState([]); // card ids matched
    const [moves, setMoves] = useState(0);
    const [disableAll, setDisableAll] = useState(false);
    const [showCongrats, setShowCongrats] = useState(false);

    useEffect(() => {
        // when two cards are flipped, check match
        if (flipped.length === 2) {
            setDisableAll(true);
            const [first, second] = flipped;
            const firstCard = cards[first];
            const secondCard = cards[second];

            if (firstCard && secondCard && firstCard.emoji === secondCard.emoji) {
                // record matched ids (these are unique per tile)
                setMatched((m) => [...m, firstCard.id, secondCard.id]);
            }

            const t = setTimeout(() => {
                setFlipped([]);
                setDisableAll(false);
            }, 900);

            setMoves((m) => m + 1);
            return () => clearTimeout(t);
        }
    }, [flipped, cards]);

    useEffect(() => {
        // win detection: all tiles matched
        if (matched.length > 0 && matched.length === cards.length) {
            setTimeout(() => setShowCongrats(true), 300);
        } else {
            setShowCongrats(false);
        }
    }, [matched, cards.length]);

    const handleClick = (index) => {
        if (
            disableAll ||
            flipped.includes(index) ||
            matched.includes(cards[index].id)
        ) {
            return;
        }
        // add index to flipped
        setFlipped((f) => [...f, index]);
    };

    const resetGame = () => {
        setCards(shuffle(baseCards));
        setFlipped([]);
        setMatched([]);
        setMoves(0);
        setDisableAll(false);
        setShowCongrats(false);
    };

    return (
        <div className="memory-container" role="main" aria-label="Memory Cards game">
            <FloatingParticles />
            <button
                className="mc-back"
                onClick={() => navigate(-1)}
                aria-label="Go back"
            >
                <FaArrowLeft /> Back
            </button>

            <header className="mc-header" aria-hidden={false}>
                <h1 className="mc-title">Memory Cards</h1>
                <div className="mc-info">
                    <span className="mc-moves">Moves: <strong>{moves}</strong></span>
                    <button className="mc-reset" onClick={resetGame} aria-label="Reset game">Reset</button>
                </div>
            </header>

            <section className="mc-board" role="grid" aria-label="Memory board">
                {cards.map((card, i) => {
                    const isFlipped = flipped.includes(i) || matched.includes(card.id);
                    return (
                        <button
                            key={card.id + "-" + i}
                            className={`mc-card ${isFlipped ? "flipped" : ""} ${matched.includes(card.id) ? "matched" : ""}`}
                            onClick={() => handleClick(i)}
                            disabled={isFlipped || disableAll}
                            aria-label={isFlipped ? `Card showing ${card.emoji}` : `Hidden card ${i + 1}`}
                            role="gridcell"
                        >
                            <div className="mc-card-inner">
                                <div className="mc-card-front" aria-hidden={isFlipped}>
                                    <span className="mc-question">❓</span>
                                </div>
                                <div className="mc-card-back" aria-hidden={!isFlipped}>
                                    <span className="mc-emoji">{card.emoji}</span>
                                </div>
                            </div>
                        </button>
                    );
                })}
            </section>

            {showCongrats && (
                <div className="mc-congrats" role="status" aria-live="polite">
                    <div className="mc-congrats-card">
                        <h2>Nice! You matched everything 🎉</h2>
                        <p>Moves: <strong>{moves}</strong></p>
                        <div className="mc-congrats-actions">
                            <button onClick={resetGame} className="mc-cta">Play Again</button>
                            <button onClick={() => navigate(-1)} className="mc-cta alt">Back</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MemoryCards;