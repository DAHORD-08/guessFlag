import React, { useEffect } from 'react';
import type { Player } from '../types/game';

interface Props {
    players: Player[];
    isHost: boolean;
    onNext: () => void;
}

export const ScreenScoreboard: React.FC<Props> = ({ players, isHost, onNext }) => {
    useEffect(() => {
        if (isHost) {
            const timeout = setTimeout(() => { onNext(); }, 4000);
            return () => clearTimeout(timeout);
        }
    }, [isHost, onNext]);

    return (
        <div className="screen">
            <h2 className="text-blue">CLASSEMENT DES VECTEURS</h2>
            <div className="scoreboard-container" style={{ width: '100%', maxWidth: '500px' }}>
                {players.map((player, index) => (
                    <div key={player.id} className={`scoreboard-row ${index === 0 ? 'leader' : ''}`} style={{ animationDelay: `${index * 0.1}s`, display: 'flex', justifyContent: 'space-between', padding: '10px', border: '1px solid #333', marginBottom: '5px' }}>
                        <span>#{index + 1} {player.name}</span>
                        <span>{player.score} pts</span>
                    </div>
                ))}
            </div>
            {!isHost && <p className="animate-pulse" style={{ marginTop: '20px', color: '#666' }}>SYNCHRONISATION DE LA PROCHAINE QUESTION...</p>}
        </div>
    );
};