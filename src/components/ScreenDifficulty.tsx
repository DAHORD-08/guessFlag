import React, { useState } from 'react';
import type { GameMode, Difficulty, SubMode } from '../types/game';

interface Props {
    mode: GameMode;
    onStart: (setup: { mode: GameMode; subMode: SubMode; value: number; difficulty: Difficulty }) => void;
    onCancel: () => void;
}

export const ScreenDifficulty: React.FC<Props> = ({ mode, onStart, onCancel }) => {
    const [subMode, setSubMode] = useState<SubMode>(mode === 'group' ? 'questions' : 'timer');
    const [difficulty, setDifficulty] = useState<Difficulty>('facile');
    const [selectedValue, setSelectedValue] = useState(mode === 'group' ? 10 : 30);

    const timerOptions = [15, 30, 45, 60];
    const questionOptions = [10, 15, 20, 25];

    const handleSubModeChange = (type: SubMode) => {
        if (mode === 'group') return;
        setSubMode(type);
        setSelectedValue(type === 'timer' ? 30 : 10);
    };

    return (
        <div className="screen">
            <h2>CONFIGURATION DE LA SESSION</h2>
            <div className="config-section">
                <h3>1. FORMAT DE SÉQUENCE</h3>
                <div className="row-options">
                    <button type="button" className={`btn-tab ${subMode === 'timer' ? 'active-timer' : ''}`} onClick={() => handleSubModeChange('timer')} disabled={mode === 'group'}>MODE CHRONO</button>
                    <button type="button" className={`btn-tab ${subMode === 'questions' ? 'active-questions' : ''}`} onClick={() => handleSubModeChange('questions')}>MODE QUESTIONS</button>
                </div>
                <div className="row-values">
                    {(subMode === 'questions' ? questionOptions : timerOptions).map(val => (
                        <button type="button" key={val} className={`btn-value ${selectedValue === val ? 'selected' : ''}`} onClick={() => setSelectedValue(val)}>
                            {val}{subMode === 'timer' ? 's' : ' Qs'}
                        </button>
                    ))}
                </div>
            </div>
            <div className="config-section">
                <h3>2. INDICE DE DIFFICULTÉ</h3>
                <div className="grid-difficulty">
                    <button type="button" className={`btn ${difficulty === 'facile' ? 'btn-green-active' : 'btn-green'}`} onClick={() => setDifficulty('facile')}>FACILE</button>
                    <button type="button" className={`btn ${difficulty === 'moyen' ? 'btn-blue-active' : 'btn-blue'}`} onClick={() => setDifficulty('moyen')}>MOYEN</button>
                    <button type="button" className={`btn ${difficulty === 'difficile' ? 'btn-red-active' : 'btn-red'}`} onClick={() => setDifficulty('difficile')}>DIFFICILE</button>
                    <button type="button" className={`btn ${difficulty === 'expert' ? 'btn-white-active' : ''}`} onClick={() => setDifficulty('expert')}>EXPERT (SAISIE)</button>
                </div>
            </div>
            <div className="menu-actions" style={{ marginTop: '30px' }}>
                <button type="button" className="btn btn-green" onClick={() => onStart({ mode, subMode, value: selectedValue, difficulty })}>
                    INITIALISER LA MATRICE
                </button>
                <button type="button" className="btn btn-text" onClick={onCancel}>ANNULER</button>
            </div>
        </div>
    );
};