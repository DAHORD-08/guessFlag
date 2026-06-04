import React, { useState } from 'react';
import type { GameState, Flag } from '../types/game';

interface Props {
    state: GameState;
    onAnswer: (isCorrect: boolean) => void;
    globalTimeRemaining: number;
}

export const ScreenGame: React.FC<Props> = ({ state, onAnswer, globalTimeRemaining }) => {
    const [input, setInput] = useState('');
    const { currentFlag, options, difficulty, timeLeft, score, mode, subMode, questionIndex, subModeValue } = state;

    const handleExpertSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!currentFlag) return;
        onAnswer(input.trim().toLowerCase() === currentFlag.name.toLowerCase());
        setInput('');
    };

    return (
        <div className="screen" style={{ width: '100%' }}>
            <div className="game-header">
                <div className="timer-bar" style={{ width: `${(timeLeft / 15) * 100}%`, backgroundColor: timeLeft < 3 ? 'var(--color-red)' : 'var(--color-green)' }}></div>
                <div className="game-stats">
                    <span>SCORE : {score}</span>
                    {mode === 'solo' && subMode === 'timer' ? (
                        <span className="text-red">CHRONO GLOBAL : {globalTimeRemaining}s</span>
                    ) : (
                        <span>MANCHE : {questionIndex} / {subModeValue}</span>
                    )}
                </div>
            </div>
            <div className="flag-container">
                {currentFlag?.flagUrl && <img src={currentFlag.flagUrl} alt="Drapeau" className="flag-image" />}
            </div>
            {difficulty !== 'expert' ? (
                <div className="options-grid">
                    {options.map((opt: Flag) => (
                        <button key={opt.code} className="btn" onClick={() => onAnswer(opt.code === currentFlag?.code)}>
                            {opt.name}
                        </button>
                    ))}
                </div>
            ) : (
                <form onSubmit={handleExpertSubmit} className="expert-input-zone">
                    <input type="text" value={input} onChange={(e) => setInput(e.target.value)} placeholder="NOM DU PAYS..." autoFocus />
                    <button type="submit" className="btn btn-green" style={{ marginTop: '15px' }}>VALIDER</button>
                </form>
            )}
        </div>
    );
};