import clsx from 'clsx';

interface StatusTabsProps<T extends string> {
  options: ReadonlyArray<{ value: T; label: string }>;
  value: T;
  onChange: (next: T) => void;
}

/** 처리 상태를 하나만 고르는 필터. 문의 목록의 상태 버튼과 같은 모양이다. */
export function StatusTabs<T extends string>({ options, value, onChange }: StatusTabsProps<T>) {
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="처리 상태">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className={clsx(
            'rounded-full border px-3 py-1 text-xs transition-colors',
            option.value === value
              ? 'border-admin-accent bg-admin-accent/10 text-admin-accent'
              : 'border-admin-border text-gray-600 hover:bg-gray-50',
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
