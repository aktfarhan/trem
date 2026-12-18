import clsx from 'clsx';

interface ButtonGroupProps<T extends string> {
    value: T;
    options: readonly T[];
    onChange: (value: T) => void;
}

function ButtonGroup<T extends string>({ value, options, onChange }: ButtonGroupProps<T>) {
    return (
        <div className="flex gap-0.75 rounded-lg bg-surface p-0.75">
            {options.map((option) => (
                <button
                    key={option}
                    type="button"
                    aria-pressed={option === value}
                    onClick={() => onChange(option)}
                    className={clsx(
                        'h-6 flex-1 cursor-pointer rounded-md px-2.5 text-xs whitespace-nowrap',
                        option === value
                            ? 'bg-page text-ink hairline-ring-strong'
                            : 'text-ink-muted',
                    )}
                >
                    {option}
                </button>
            ))}
        </div>
    );
}

export default ButtonGroup;
