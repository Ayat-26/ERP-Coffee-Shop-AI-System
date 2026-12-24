
"use client";

import type { SelectHTMLAttributes } from "react";

export interface SelectOption {
  label: string;
  value: string | number;
  disabled?: boolean;
}

interface SelectProps
  extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "size"> {
  label?: string;
  options: SelectOption[];
  placeholder?: string;
  error?: string;
  hint?: string;
  wrapperClassName?: string;
  selectSize?: "sm" | "md" | "lg";
}

const selectSizes = {
  sm: "h-9 text-xs",
  md: "h-10 text-sm",
  lg: "h-12 text-sm",
};

export default function Select({
  label,
  options,
  placeholder = "اختر...",
  error,
  hint,
  id,
  required,
  disabled,
  className = "",
  wrapperClassName = "",
  selectSize = "md",
  ...props
}: SelectProps) {
  const selectId = id ?? props.name;

  return (
    <div className={`w-full ${wrapperClassName}`}>
      {label && (
        <label
          htmlFor={selectId}
          className="mb-2 block text-sm font-medium text-foreground"
        >
          {label}

          {required && (
            <span className="ms-1 text-danger">*</span>
          )}
        </label>
      )}

      <div className="relative">
        <select
          {...props}
          id={selectId}
          required={required}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          className={`
            w-full appearance-none rounded-lg border
            bg-surface text-right text-foreground
            outline-none transition-colors
            pl-10 pr-3
            ${selectSizes[selectSize]}
            ${
              error
                ? "border-danger focus:border-danger focus:ring-2 focus:ring-danger/10"
                : "border-border focus:border-border-focus focus:ring-2 focus:ring-primary/10"
            }
            ${
              disabled
                ? "cursor-not-allowed bg-surface-secondary opacity-60"
                : "cursor-pointer"
            }
            ${className}
          `}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}

          {options.map((option) => (
            <option
              key={option.value}
              value={option.value}
              disabled={option.disabled}
            >
              {option.label}
            </option>
          ))}
        </select>

        {/* Arrow - Always on the physical left */}
        <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-text-secondary">
          <svg
            viewBox="0 0 20 20"
            fill="none"
            className="h-4 w-4"
            aria-hidden="true"
          >
            <path
              d="m5 7.5 5 5 5-5"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </div>

      {error ? (
        <p className="mt-1.5 text-xs text-danger">{error}</p>
      ) : hint ? (
        <p className="mt-1.5 text-xs text-text-secondary">{hint}</p>
      ) : null}
    </div>
  );
}
