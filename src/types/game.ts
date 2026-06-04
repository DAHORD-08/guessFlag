export type GameMode = 'solo' | 'group';
export type Difficulty = 'facile' | 'moyen' | 'difficile' | 'expert';
export type SubMode = 'timer' | 'questions';

export interface Flag {
    code: string;
    name: string;
    flagUrl: string;
    difficultyTier: 'facile' | 'moyen' | 'difficile';
}

export interface Player {
    id: string;
    name: string;
    score: number;
    lastStreak: number;
}

export interface GameState {
    mode: GameMode;
    subMode: SubMode;
    difficulty: Difficulty;
    subModeValue: number;
    currentScreen: 'home' | 'lobby-menu' | 'lobby' | 'difficulty' | 'game' | 'scoreboard' | 'results';
    score: number;
    questionIndex: number;
    currentFlag: Flag | null;
    options: Flag[];
    timeLeft: number;
    players: Player[];
    lobbyCode: string;
    isHost: boolean;
    myPlayerId: string; // Pour identifier le joueur local dans le tableau multijoueur
}