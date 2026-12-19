import { stepSnakeGame } from '../step';
import { NO_RESULTS, type GameResults } from '../fitness';
import { createSnakeGame, type SnakeState } from '../game';
import { pickRandomSeed } from '../../../lib/seeded-random';
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { SnakeAction } from '../direction';

// Picks the next move in a game
export type ChooseAction = (state: SnakeState) => SnakeAction;

// What moves the snake, and how fast, or null to hold it still
interface UseSnakeLoopParams {
    speed: BoardSpeed;
    chooseAction: ChooseAction | null;
}

// Games to play in order on a grid
export interface OrderedGames {
    seeds: number[];
    played: GameResults;
    gridSize: number;
}

// Game on the board, its finished games, and a way to start fresh ones
export type UseSnakeLoopResult = ReturnType<typeof useSnakeLoop>;

// Board speeds
export const BOARD_SPEEDS = ['0.25×', '1×', '2×', 'Max'] as const;

// How fast the board plays
export type BoardSpeed = (typeof BOARD_SPEEDS)[number];

// Default speed
export const DEFAULT_BOARD_SPEED: BoardSpeed = '1×';

// Time between moves at each speed
const MOVE_INTERVALS_MS: Record<BoardSpeed, number> = {
    '0.25×': 300,
    '1×': 75,
    '2×': 37.5,
    Max: 16,
};

// Pause on a finished game before next one starts
const RESTART_DELAY_MS = 500;

// Start a game from the seed at its place in order, or a random seed
function startGame(ordered: OrderedGames | null, gameIndex: number): SnakeState {
    if (!ordered) return createSnakeGame(pickRandomSeed());
    return createSnakeGame(ordered.seeds[gameIndex], ordered.gridSize);
}

// Plays snake on the board, one move per interval
export function useSnakeLoop({ speed, chooseAction }: UseSnakeLoopParams) {
    // ----- Data/Derived State -----

    // Games to play in order, or null for random games
    const [ordered, setOrdered] = useState<OrderedGames | null>(null);

    // Game currently on the board
    const [game, setGame] = useState(() => startGame(null, 0));

    // Games finished before the current one
    const [pastResults, setPastResults] = useState(NO_RESULTS);

    // Finished games, counting the current one once it ends
    const results = useMemo((): GameResults => {
        if (game.endReason === null) return pastResults;
        return {
            appleCount: pastResults.appleCount + game.score,
            gamesPlayed: pastResults.gamesPlayed + 1,
        };
    }, [game.endReason, game.score, pastResults]);

    // Whether every seed has been played
    const isOutOfSeeds = ordered !== null && results.gamesPlayed >= ordered.seeds.length;

    // ----- Action Handlers -----

    // Carry on these games in order, or start random games
    const restart = useCallback((nextOrdered: OrderedGames | null = null) => {
        const played = nextOrdered?.played ?? NO_RESULTS;
        setOrdered(nextOrdered);
        setPastResults(played);
        setGame(startGame(nextOrdered, played.gamesPlayed));
    }, []);

    // Start the next game, keeping the finished ones' results
    const startNextGame = useCallback(() => {
        setPastResults(results);
        setGame(startGame(ordered, results.gamesPlayed));
    }, [ordered, results]);

    // ----- Effects -----

    // Move the snake once per interval while the game runs and a player is set
    useEffect(() => {
        if (game.endReason !== null || chooseAction === null) return;
        const intervalId = setInterval(() => {
            setGame((prev) => stepSnakeGame(prev, chooseAction(prev)));
        }, MOVE_INTERVALS_MS[speed]);
        return () => clearInterval(intervalId);
    }, [game.endReason, chooseAction, speed]);

    // Start the next game after the current one ends
    useEffect(() => {
        if (game.endReason === null || isOutOfSeeds) return;
        const timeoutId = setTimeout(startNextGame, RESTART_DELAY_MS);
        return () => clearTimeout(timeoutId);
    }, [game.endReason, isOutOfSeeds, startNextGame]);

    // ----- Export -----

    return { data: { game, results }, actions: { restart } };
}
