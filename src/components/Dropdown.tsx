import clsx from 'clsx';
import ToolButton from './ToolButton';
import { IconCheck, IconChevronUp } from '@tabler/icons-react';
import { useCallback, useEffect, useRef, useState } from 'react';

// One choice in the menu
export interface DropdownOption<T> {
    value: T;
    label: string;
    hasDot?: boolean;
}

interface DropdownProps<T extends string | number> {
    label: string;
    value: T;
    options: readonly DropdownOption<T>[];
    onChange: (value: T) => void;
}

const CHECK_SIZE = 15;
const CHEVRON_SIZE = 12;

function Dropdown<T extends string | number>({
    label,
    value,
    options,
    onChange,
}: DropdownProps<T>) {
    // Whether the menu is open
    const [isOpen, setIsOpen] = useState(false);

    // Button and menu
    const ref = useRef<HTMLDivElement>(null);

    // Picked option
    const picked = options.find((option) => option.value === value);

    // Open or close the menu
    const handleToggle = useCallback(() => {
        setIsOpen((prev) => !prev);
    }, []);

    // Pick an option and close the menu
    const handlePick = useCallback(
        (option: T) => {
            onChange(option);
            setIsOpen(false);
        },
        [onChange],
    );

    // Close the menu on an outside click or Escape
    useEffect(() => {
        if (!isOpen) return;
        const handlePointerDown = (e: PointerEvent) => {
            if (!ref.current?.contains(e.target as Node)) setIsOpen(false);
        };
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setIsOpen(false);
        };
        document.addEventListener('pointerdown', handlePointerDown);
        document.addEventListener('keydown', handleKeyDown);
        return () => {
            document.removeEventListener('pointerdown', handlePointerDown);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [isOpen]);

    return (
        <div ref={ref} className="relative">
            <ToolButton isMenuOpen={isOpen} onClick={handleToggle}>
                <span className="text-ink-faint">{label}</span>
                {picked?.label}
                <IconChevronUp size={CHEVRON_SIZE} aria-hidden />
            </ToolButton>
            {isOpen && (
                <div
                    role="listbox"
                    aria-label={label}
                    className="absolute bottom-full left-0 z-20 mb-2 min-w-47.5 rounded-menu bg-page p-1 shadow-menu hairline-strong"
                >
                    {options.map((option) => {
                        const isPicked = option.value === value;
                        return (
                            <button
                                key={option.value}
                                type="button"
                                role="option"
                                aria-selected={isPicked}
                                onClick={() => handlePick(option.value)}
                                className={clsx(
                                    'flex h-8 w-full cursor-pointer items-center justify-between',
                                    'rounded-md px-2.5 text-13 whitespace-nowrap text-ink',
                                    'hover:bg-surface',
                                    isPicked && 'font-medium',
                                )}
                            >
                                <span>
                                    {option.label}
                                    {option.hasDot && (
                                        <span className="ml-2 inline-block size-1.25 rounded-full bg-accent align-middle" />
                                    )}
                                </span>
                                <IconCheck
                                    size={CHECK_SIZE}
                                    aria-hidden
                                    className={clsx('text-accent', !isPicked && 'invisible')}
                                />
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

export default Dropdown;
