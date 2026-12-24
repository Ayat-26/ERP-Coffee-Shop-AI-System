
"use client";

import { useId } from "react";

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  label?: string;
}

export default function SearchInput({
  value,
  onChange,
  placeholder = "ابحث...",
  disabled = false,
  className = "",
  label = "البحث",
}: SearchInputProps) {
  const id = useId();

  return (
    <div className={`w-full ${className}`}>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>

      <div className="relative">
        <span className="pointer-events-none absolute inset-y-0 start-3 flex items-center text-text-muted">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="h-5 w-5"
            aria-hidden="true"
          >
            <circle
              cx="11"
              cy="11"
              r="7"
              stroke="currentColor"
              strokeWidth="1.7"
            />
            <path
              d="m16 16 4 4"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
            />
          </svg>
        </span>

        <input
          id={id}
          type="search"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          disabled={disabled}
          className="h-11 w-full rounded-md border border-border bg-surface py-2 pe-10 ps-10 text-sm text-foreground outline-none transition-colors placeholder:text-text-muted focus:border-border-focus focus:ring-2 focus:ring-primary/10 disabled:cursor-not-allowed disabled:bg-surface-secondary"
        />

        {value && !disabled && (
          <button
            type="button"
            onClick={() => onChange("")}
            aria-label="مسح البحث"
            className="absolute inset-y-0 end-3 flex items-center text-text-muted transition-colors hover:text-foreground"
          >
            <span className="text-lg leading-none">×</span>
          </button>
        )}
      </div>
    </div>
  );
}
