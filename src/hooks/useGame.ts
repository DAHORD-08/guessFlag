import { useState, useEffect, useCallback, useRef } from 'react';
import type { GameState, GameMode, Difficulty, SubMode, Flag } from '../types/game';
import { fetchAllFlags } from '../services/countryService';
import { supabase } from '../services/supabaseClient';

const MAX_QUESTION_TIME = 15;

export const useGame = () => {
    const [state, setState] = useState<GameState>({
        mode: 'solo',
        subMode: 'timer',
        difficulty: 'facile',
        subModeValue: 10,
        currentScreen: 'home',
        score: 0,
        questionIndex: 0,
        currentFlag: null,
        options: [],
        timeLeft: MAX_QUESTION_TIME,
        players: [],
        lobbyCode: '',
        isHost: false,
        myPlayerId: ''
    });

    const flagsDatabaseRef = useRef<Flag[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const channelRef = useRef<any>(null);
    const timerRef = useRef<number | null>(null);
    const globalTimerRef = useRef<number | null>(null);
    const globalTimeRemaining = useRef<number>(0);

    useEffect(() => {
        fetchAllFlags().then(flags => {
            flagsDatabaseRef.current = flags;
            setIsLoading(false);
        }).catch(() => setIsLoading(false));
    }, []);

    const navigateTo = useCallback((screen: GameState['currentScreen'], partialState?: Partial<GameState>) => {
        setState(prev => {
            const nextState = { ...prev, currentScreen: screen, ...partialState };
            if (prev.isHost && channelRef.current) {
                channelRef.current.send({
                    type: 'broadcast',
                    event: 'screen_change',
                    payload: { screen, ...partialState }
                });
            }
            return nextState;
        });
    }, []);

    const initMultiplayer = (action: 'create' | 'join', inputCode?: string, playerName = 'Joueur') => {
        const code = action === 'create' 
            ? Math.random().toString(36).substring(2, 8).toUpperCase() 
            : inputCode!.toUpperCase();

        const isHost = action === 'create';
        const myId = isHost ? 'host' : 'usr_' + Math.random().toString(36).substring(2, 7);

        const channel = supabase.channel(`lobby_${code}`, {
            config: { broadcast: { self: true } }
        });

        channelRef.current = channel;

        channel
            .on('broadcast', { event: 'player_joined' }, ({ payload }) => {
                if (isHost) {
                    setState(prev => {
                        if (prev.players.some(p => p.id === payload.id)) return prev;
                        const updated = [...prev.players, { id: payload.id, name: payload.name, score: 0, lastStreak: 0 }];
                        channel.send({ type: 'broadcast', event: 'sync_players', payload: { players: updated } });
                        return { ...prev, players: updated };
                    });
                }
            })
            .on('broadcast', { event: 'sync_players' }, ({ payload }) => {
                if (!isHost) setState(prev => ({ ...prev, players: payload.players }));
            })
            .on('broadcast', { event: 'screen_change' }, ({ payload }) => {
                if (!isHost) setState(prev => ({ ...prev, currentScreen: payload.screen, ...payload }));
            })
            .on('broadcast', { event: 'broadcast_answer' }, ({ payload }) => {
                if (isHost) {
                    setState(prev => {
                        const updated = prev.players.map(p => p.id === payload.id ? { ...p, score: p.score + payload.points } : p);
                        updated.sort((a, b) => b.score - a.score);
                        channel.send({ type: 'broadcast', event: 'sync_players', payload: { players: updated } });
                        return { ...prev, players: updated };
                    });
                }
            })
            .subscribe((status) => {
                if (status === 'SUBSCRIBED') {
                    if (isHost) {
                        setState(prev => ({
                            ...prev, isHost: true, lobbyCode: code, currentScreen: 'lobby', myPlayerId: myId,
                            players: [{ id: 'host', name: playerName, score: 0, lastStreak: 0 }]
                        }));
                    } else {
                        setState(prev => ({ ...prev, isHost: false, lobbyCode: code, currentScreen: 'lobby', myPlayerId: myId }));
                        channel.send({ type: 'broadcast', event: 'player_joined', payload: { id: myId, name: playerName } });
                    }
                }
            });
    };

    const generateOptions = (correctFlag: Flag, difficulty: Difficulty): Flag[] => {
        let count = difficulty === 'moyen' ? 6 : difficulty === 'difficile' ? 8 : 4;
        const options = [correctFlag];
        const pool = [...flagsDatabaseRef.current].filter(f => f.code !== correctFlag.code);
        while (options.length < count && pool.length > 0) {
            const randomIndex = Math.floor(Math.random() * pool.length);
            const selected = pool.splice(randomIndex, 1)[0];
            if (!options.some(opt => opt.name === selected.name)) options.push(selected);
        }
        return options.sort(() => Math.random() - 0.5);
    };

    const nextQuestion = useCallback(() => {
        if (timerRef.current) clearInterval(timerRef.current);
        
        setState(prev => {
            if (prev.subMode === 'questions' && prev.questionIndex >= prev.subModeValue) {
                if (globalTimerRef.current) clearInterval(globalTimerRef.current);
                if (prev.isHost) navigateTo('results');
                return prev;
            }

            let allowedFlags = [...flagsDatabaseRef.current];
            if (prev.difficulty === 'facile') {
                allowedFlags = allowedFlags.filter(f => f.difficultyTier === 'facile');
            } else if (prev.difficulty === 'moyen') {
                allowedFlags = allowedFlags.filter(f => f.difficultyTier === 'facile' || f.difficultyTier === 'moyen');
            }

            if (allowedFlags.length === 0) allowedFlags = [...flagsDatabaseRef.current];

            const randomIndex = Math.floor(Math.random() * allowedFlags.length);
            const randomFlag = allowedFlags[randomIndex];
            const generated = prev.difficulty !== 'expert' ? generateOptions(randomFlag, prev.difficulty) : [];

            const nextState = {
                currentFlag: randomFlag,
                options: generated,
                timeLeft: MAX_QUESTION_TIME,
                questionIndex: prev.questionIndex + 1,
                currentScreen: 'game' as const
            };

            if (prev.isHost && channelRef.current) {
                channelRef.current.send({
                    type: 'broadcast',
                    event: 'screen_change',
                    payload: { screen: 'game', ...nextState }
                });
            }

            return { ...prev, ...nextState };
        });
    }, [navigateTo]);

    const startGame = (setup: { mode: GameMode; subMode: SubMode; value: number; difficulty: Difficulty }) => {
        if (globalTimerRef.current) clearInterval(globalTimerRef.current);
        
        setState(prev => ({ ...prev, ...setup, score: 0, questionIndex: 0 }));

        if (setup.mode === 'solo' && setup.subMode === 'timer') {
            globalTimeRemaining.current = setup.value;
            globalTimerRef.current = setInterval(() => {
                globalTimeRemaining.current--;
                if (globalTimeRemaining.current <= 0) {
                    if (globalTimerRef.current) clearInterval(globalTimerRef.current);
                    if (timerRef.current) clearInterval(timerRef.current);
                    navigateTo('results');
                }
            }, 1000);
        }

        setTimeout(() => nextQuestion(), 200);
    };

    const handleAnswer = (isCorrect: boolean) => {
        if (timerRef.current) clearInterval(timerRef.current);
        const responseTime = MAX_QUESTION_TIME - state.timeLeft;
        let points = 0;

        if (isCorrect) {
            if (state.mode === 'solo') {
                points = state.subMode === 'timer' ? (responseTime <= 1 ? 2 : 1) : 1;
            } else {
                if (responseTime <= 1) points = 100;
                else if (responseTime >= 12) points = 10;
                else points = Math.round(100 - ((responseTime - 1) * (90 / 11)));
            }
        }

        if (state.mode === 'solo') {
            setState(prev => ({ ...prev, score: prev.score + points }));
            nextQuestion();
        } else {
            if (state.isHost) {
                setState(prev => {
                    const updated = prev.players.map(p => p.id === 'host' ? { ...p, score: p.score + points } : p);
                    updated.sort((a, b) => b.score - a.score);
                    channelRef.current.send({ type: 'broadcast', event: 'sync_players', payload: { players: updated } });
                    setTimeout(() => navigateTo('scoreboard', { players: updated }), 10);
                    return { ...prev, score: prev.score + points, players: updated };
                });
            } else {
                channelRef.current.send({
                    type: 'broadcast',
                    event: 'broadcast_answer',
                    payload: { id: state.myPlayerId, points }
                });
                setState(prev => ({ ...prev, score: prev.score + points }));
            }
        }
    };

    useEffect(() => {
        if (state.currentScreen === 'game') {
            timerRef.current = setInterval(() => {
                setState(prev => {
                    if (prev.timeLeft <= 0.1) {
                        if (timerRef.current) clearInterval(timerRef.current);
                        if (prev.isHost && prev.mode === 'group') {
                            setTimeout(() => navigateTo('scoreboard'), 10);
                        } else if (prev.mode === 'solo') {
                            handleAnswer(false);
                        }
                        return { ...prev, timeLeft: 0 };
                    }
                    return { ...prev, timeLeft: Number((prev.timeLeft - 0.1).toFixed(1)) };
                });
            }, 100);
        }
        return () => { if (timerRef.current) clearInterval(timerRef.current); };
    }, [state.currentScreen, state.currentFlag, navigateTo, state.mode]);

    return { state, isLoading, navigateTo, initMultiplayer, startGame, handleAnswer, nextQuestion, globalTimeRemaining };
};