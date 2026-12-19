import TestResults from './TestResults';
import { formatGridSize } from '../grid';
import { TEST_SET_SIZE } from '../test-set';
import Dropdown from '../../../components/Dropdown';
import StatNumber from '../../../components/StatNumber';
import ToolButton from '../../../components/ToolButton';
import ButtonGroup from '../../../components/ButtonGroup';
import { BOARD_SPEEDS, type BoardSpeed } from '../board/useSnakeLoop';
import { IconFlask, IconPlayerSkipForward } from '@tabler/icons-react';
import type { GameResults } from '../fitness';

interface TestBarProps {
    score: number;
    speed: BoardSpeed;
    results: GameResults;
    gridSize: number;
    runNumber: number;
    isSkipping: boolean;
    trainedGridSize: number;
    onSkip: () => void;
    onGridChange: (gridSize: number) => void;
    onSpeedChange: (speed: BoardSpeed) => void;
}

const ICON_SIZE = 12;

// Grids to test on
const TEST_GRID_SIZES = [10, 20, 40, 80];

function TestBar({
    score,
    speed,
    results,
    gridSize,
    runNumber,
    isSkipping,
    trainedGridSize,
    onSkip,
    onGridChange,
    onSpeedChange,
}: TestBarProps) {
    // Whether test games are left to play in the background
    const canSkip = !isSkipping && results.gamesPlayed < TEST_SET_SIZE;

    // Test grids, with the trained one added if missing
    const gridSizes = TEST_GRID_SIZES.includes(trainedGridSize)
        ? TEST_GRID_SIZES
        : [...TEST_GRID_SIZES, trainedGridSize].toSorted((a, b) => a - b);

    // Grids to pick from, with a dot on the trained one
    const gridOptions = gridSizes.map((testGridSize) => ({
        value: testGridSize,
        label: formatGridSize(testGridSize),
        hasDot: testGridSize === trainedGridSize,
    }));

    return (
        <div className="pt-3">
            <div className="flex h-5 items-center justify-between text-13 text-ink-muted">
                <span className="inline-flex items-center gap-1.5 rounded-md bg-warning-surface px-2 py-0.5 text-xs text-warning">
                    <IconFlask size={ICON_SIZE} aria-hidden />
                    Testing Run {runNumber}
                </span>
                <span className="inline-flex gap-3.5">
                    <TestResults results={results} isSkipping={isSkipping} />
                    <span>
                        Score <StatNumber>{score}</StatNumber>
                    </span>
                </span>
            </div>
            <div className="mt-2.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                    <ButtonGroup value={speed} options={BOARD_SPEEDS} onChange={onSpeedChange} />
                    <Dropdown
                        label="Grid"
                        value={gridSize}
                        options={gridOptions}
                        onChange={onGridChange}
                    />
                </div>
                <ToolButton icon={IconPlayerSkipForward} isDisabled={!canSkip} onClick={onSkip}>
                    Skip
                </ToolButton>
            </div>
        </div>
    );
}

export default TestBar;
