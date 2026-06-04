import React from 'react';
import type { GameState } from '../types/game';

interface Props {
    onNavigate: (screen: GameState['currentScreen'], partial?: any) => void;
}

export const ScreenHome: React.FC<Props> = ({ onNavigate }) => {
    return (
        <div className="screen">
            <div className="menu-actions">
                <button className="btn btn-red" onClick={() => onNavigate('difficulty', { mode: 'solo' })}>
                    MODE SOLO
                </button>
                <button className="btn btn-blue" onClick={() => onNavigate('lobby-menu')}>
                    MODE GROUPE
                </button>
            </div>
        </div>
    );
};