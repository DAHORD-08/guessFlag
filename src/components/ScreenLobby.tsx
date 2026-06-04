import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import type { GameState } from '../types/game';

interface Props {
    state: GameState;
    onStartGame: () => void;
    onLeave: () => void;
}

export const ScreenLobby: React.FC<Props> = ({ state, onStartGame, onLeave }) => {
    const joinUrl = `${window.location.origin}?join=${state.lobbyCode}`;

    return (
        <div className="screen">
            <h2>SALLE D'ATTENTE MULTIJOUEUR</h2>
            <div className="lobby-grid">
                <div className="lobby-connection-panel">
                    <p className="label">CODE DE SALON :</p>
                    <span className="code-display">{state.lobbyCode}</span>
                    <p className="label" style={{ marginTop: '20px' }}>SCANNER LE QR CODE :</p>
                    <div className="qrcode-container">
                        <QRCodeSVG value={joinUrl} size={150} bgColor="#030303" fgColor="#ffffff" />
                    </div>
                </div>
                <div className="players-panel">
                    <h3>VECTEURS CONNECTÉS ({state.players.length})</h3>
                    <ul id="players-list">
                        {state.players.map((p) => (
                            <li key={p.id} className={p.id === 'host' ? 'text-green' : ''}>
                                {"$>\u00a0"}{p.name} {p.id === 'host' ? '[HÔTE]' : ''}
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
            <div className="menu-actions" style={{ marginTop: '30px' }}>
                {state.isHost ? (
                    <button type="button" className="btn btn-green" onClick={onStartGame} disabled={state.players.length < 2}>
                        {state.players.length < 2 ? "EN ATTENTE DE JOUEURS..." : "PARAMÉTRER LA DIFFICULTÉ"}
                    </button>
                ) : (
                    <p className="animate-pulse text-blue">L'HÔTE INITIALISE LA SÉQUENCE...</p>
                )}
                <button type="button" className="btn btn-text" onClick={onLeave}>COUPER L'ACCÈS</button>
            </div>
        </div>
    );
};