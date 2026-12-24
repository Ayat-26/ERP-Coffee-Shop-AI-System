
"use client";

import type { InputHTMLAttributes } from "react";

interface CheckboxProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label?: string;
  description?: string;
  error?: string;
}

export default function Checkbox({
  label,
  description,
  error,
  id,
  className = "",
  disabled = false,
  ...props
}: CheckboxProps) {
  const checkboxId = id ?? props.name;

  return (
    <div className="w-full">
      <label
        htmlFor={checkboxId}
        className={`flex items-start gap-3 ${
          disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer"
        }`}
      >
        <input
          {...props}
          id={checkboxId}
          type="checkbox"
          disabled={disabled}
          className={`mt-1 h-4 w-4 shrink-0 rounded border-border accent-primary focus:ring-2 focus:ring-primary/20 ${className}`}
        />

        {(label || description) && (
          <span className="flex flex-col gap-0.5">
            {label && (
              <span className="text-sm font-medium text-foreground">
                {label}
              </span>
            )}

            {description && (
              <span className="text-xs text-text-secondary">
                {description}
              </span>
            )}
          </span>
        )}
      </label>

      {error && (
        <p className="mt-1.5 text-xs text-danger">{error}</p>
      )}
    </div>
  );
}
