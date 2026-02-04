import React, { useState, useEffect } from "react";
import { FaTimes, FaRegCircle, FaArrowLeft } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import FloatingParticles from "../FloatingParticles/FloatingParticles"; // Import the particles component
import "./GameStyle/TicTacToe.scss";

const winningCombinations = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8], // rows
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8], // columns
    [0, 4, 8],
    [2, 4, 6], // diagonals
];

const TicTacToe = () => {
    const navigate = useNavigate();
    const [board, setBoard] = useState(Array(9).fill(null));
    const [xIsNext, setXIsNext] = useState(true);
    const [winner, setWinner] = useState(null);
    const [winningSquares, setWinningSquares] = useState([]);

    useEffect(() => {
        const checkWinner = () => {
            for (const [a, b, c] of winningCombinations) {
                if (
                    board[a] &&
                    board[a] === board[b] &&
                    board[a] === board[c]
                ) {
                    setWinner(board[a]);
                    setWinningSquares([a, b, c]);
                    return;
                }
            }
            if (!board.includes(null)) {
                setWinner("draw");
            }
        };
        checkWinner();
    }, [board]);

    const handleClick = (index) => {
        if (board[index] || winner) return;
        const newBoard = board.slice();
        newBoard[index] = xIsNext ? "X" : "O";
        setBoard(newBoard);
        setXIsNext(!xIsNext);
    };

    const resetGame = () => {
        setBoard(Array(9).fill(null));
        setXIsNext(true);
        setWinner(null);
        setWinningSquares([]);
    };

    return (
        <div className="tic-tac-toe-container" role="main" aria-label="Tic Tac Toe game">
            <FloatingParticles />
            <button
                className="back-button"
                onClick={() => navigate(-1)}
                aria-label="Go back"
            >
                <FaArrowLeft /> Back
            </button>

            <h2 className="game-title">Tic Tac Toe</h2>

            <div className="board" role="grid" aria-readonly="true">
                {board.map((cell, i) => {
                    const isWinningCell = winningSquares.includes(i);
                    return (
                        <button
                            key={i}
                            className={`cell ${isWinningCell ? "winner" : ""}`}
                            onClick={() => handleClick(i)}
                            aria-label={`Cell ${i + 1} ${cell ? `with ${cell}` : "empty"}`}
                            aria-pressed={!!cell}
                            role="gridcell"
                            disabled={!!cell || !!winner}
                            tabIndex={0}
                        >
                            {cell === "X" && <FaTimes className="icon x-icon" />}
                            {cell === "O" && <FaRegCircle className="icon o-icon" />}
                        </button>
                    );
                })}
            </div>

            <div className="status" aria-live="polite" aria-atomic="true">
                {winner === "draw" ? (
                    <p className="draw-text">It's a draw!</p>
                ) : winner ? (
                    <p className="winner-text">Winner: {winner}</p>
                ) : (
                    <p className="next-player">Next Player: {xIsNext ? "X" : "O"}</p>
                )}
            </div>

            <button className="reset-button" onClick={resetGame} aria-label="Reset game">
                Reset Game
            </button>
        </div>
    );
};

export default TicTacToe;