
"use client";

import type { TextareaHTMLAttributes } from "react";

interface TextareaProps
  extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
  wrapperClassName?: string;
}

export default function Textarea({
  label,
  error,
  hint,
  id,
  required,
  disabled,
  className = "",
  wrapperClassName = "",
  rows = 4,
  ...props
}: TextareaProps) {
  const textareaId = id ?? props.name;

  return (
    <div className={`w-full ${wrapperClassName}`}>
      {label && (
        <label
          htmlFor={textareaId}
          className="mb-2 block text-sm font-medium text-foreground"
        >
          {label}

          {required && (
            <span className="ms-1 text-danger">*</span>
          )}
        </label>
      )}

      <textarea
        {...props}
        id={textareaId}
        rows={rows}
        required={required}
        disabled={disabled}
        aria-invalid={Boolean(error)}
        className={`w-full resize-y rounded-md border bg-surface px-3.5 py-3 text-sm text-foreground outline-none transition-colors placeholder:text-text-muted
          ${
            error
              ? "border-danger focus:border-danger focus:ring-2 focus:ring-danger/10"
              : "border-border focus:border-border-focus focus:ring-2 focus:ring-primary/10"
          }
          ${
            disabled
              ? "cursor-not-allowed bg-surface-secondary opacity-60"
              : ""
          }
          ${className}`}
      />

      {error ? (
        <p className="mt-1.5 text-xs text-danger">{error}</p>
      ) : hint ? (
        <p className="mt-1.5 text-xs text-text-secondary">{hint}</p>
      ) : null}
    </div>
  );
}
