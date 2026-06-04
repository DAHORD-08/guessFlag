import React, { useEffect, useState } from 'react';
import { useGame } from './hooks/useGame';
import { ScreenHome } from './components/ScreenHome';
import { ScreenDifficulty } from './components/ScreenDifficulty';
import { ScreenGame } from './components/ScreenGame';
import { ScreenScoreboard } from './components/ScreenScoreboard';
import { ScreenLobby } from './components/ScreenLobby';

export const App: React.FC = () => {
    const { state, isLoading, navigateTo, initMultiplayer, startGame, handleAnswer, nextQuestion, globalTimeRemaining } = useGame();
    const [joinCode, setJoinCode] = useState('');
    const [pseudo, setPseudo] = useState(`Player_${Math.floor(Math.random() * 900 + 100)}`);

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const codeParam = params.get('join');
        if (codeParam && !isLoading) {
            initMultiplayer('join', codeParam, pseudo);
            window.history.replaceState({}, document.title, window.location.origin);
        }
    }, [isLoading]);

    if (isLoading) {
        return (
            <div id="app">
                <div className="screen">
                    <h2 className="text-blue animate-pulse">{"$>\u00a0INITIALISATION RESEAU..."}</h2>
                </div>
            </div>
        );
    }

    return (
        <div id="app">
            {state.currentScreen === 'home' && (
                <div className="screen">
                    <h1 className="glitch-title">GUESS THE FLAG</h1>
                    <p className="subtitle">CONTRÔLE DE SURFACE INTERACTIVE // RVB</p>
                    <div style={{ marginBottom: '25px', width: '100%', maxWidth: '450px' }}>
                        <input 
                            type="text" 
                            value={pseudo} 
                            onChange={(e) => setPseudo(e.target.value)} 
                            placeholder="VOTRE PSEUDO..."
                            style={{ textAlign: 'center' }}
                        />
                    </div>
                    <ScreenHome onNavigate={navigateTo} />
                </div>
            )}

            {state.currentScreen === 'lobby-menu' && (
                <div className="screen">
                    <h2>SALON MULTIJOUEUR</h2>
                    <div className="menu-actions">
                        <button type="button" className="btn btn-green" onClick={() => initMultiplayer('create', undefined, pseudo)}>
                            CRÉER UN SALON
                        </button>
                        <div className="join-container" style={{ display: 'flex', gap: '10px' }}>
                            <input 
                                type="text" 
                                placeholder="CODE DE SALON" 
                                maxLength={6} 
                                value={joinCode}
                                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                            />
                            <button type="button" className="btn btn-blue" onClick={() => initMultiplayer('join', joinCode, pseudo)}>
                                REJOINDRE
                            </button>
                        </div>
                        <button type="button" className="btn btn-red" onClick={() => window.location.reload()}>RETOUR</button>
                    </div>
                </div>
            )}

            {state.currentScreen === 'lobby' && (
                <ScreenLobby 
                    state={state} 
                    onStartGame={() => navigateTo('difficulty')} 
                    onLeave={() => window.location.reload()} 
                />
            )}

            {state.currentScreen === 'difficulty' && (
                <ScreenDifficulty 
                    mode={state.mode} 
                    onStart={startGame} 
                    onCancel={() => window.location.reload()} 
                />
            )}

            {state.currentScreen === 'game' && (
                <ScreenGame state={state} onAnswer={handleAnswer} globalTimeRemaining={globalTimeRemaining.current} />
            )}

            {state.currentScreen === 'scoreboard' && (
                <ScreenScoreboard players={state.players} isHost={state.isHost} onNext={nextQuestion} />
            )}

            {state.currentScreen === 'results' && (
                <div className="screen">
                    <h2>ALGORITHME TERMINE</h2>
                    <div className="scoreboard-container" style={{ width: '100%', maxWidth: '500px', margin: '20px 0' }}>
                        {state.players.map((p, i) => (
                            <div key={p.id} className="scoreboard-row" style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', border: '1px solid #333' }}>
                                <span>#{i + 1} {p.name}</span>
                                <span>{p.score} pts</span>
                            </div>
                        ))}
                    </div>
                    <button type="button" className="btn btn-green" onClick={() => window.location.reload()}>RÉINITIALISER</button>
                </div>
            )}
        </div>
    );
};
export default App;