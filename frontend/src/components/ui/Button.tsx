import type { ButtonHTMLAttributes, ReactNode } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  loading?: boolean;
  fullWidth?: boolean;
  variant?:
  | "primary"
  | "danger"
  | "filter"
  | "filterActive"
  | "add"
  | "sidebar"
  | "sidebarActive";
}

export default function Button({
  children,
  loading = false,
  fullWidth = false,
  disabled,
  variant = "primary",
  className = "",
  ...props
}: ButtonProps) {
  const variants = {
    primary: `
      !bg-primary
      !text-white
      shadow-sm
      hover:!bg-primary-dark
      focus:ring-primary
    `,

    danger: `
      !bg-danger
      !text-white
      shadow-sm
      hover:!bg-[#A3433A]
      focus:ring-danger
    `,

filter: `
  !border-0
  !bg-surface-secondary
  !text-text-secondary
  shadow-none
  hover:!border-0
  hover:!bg-primary-light
  hover:!text-primary
  focus:ring-primary/30
`,

filterActive: `
  !border-0
  !bg-primary
  !text-white
  shadow-sm
  hover:!border-0
  hover:!bg-primary-dark
  hover:!text-white
  focus:ring-primary/30
`,

    add: `
      !border
      !border-primary/15
      !bg-background
      !text-primary
      hover:!border-primary/30
      hover:!bg-primary/10
      hover:!text-primary-dark
      hover:shadow
      active:scale-95
      focus:ring-primary
    `,

    sidebar: `
      !border-transparent
      !bg-transparent
      !text-white
      shadow-none
      hover:!bg-primary
      hover:!text-white
      focus:ring-primary-light
    `,

    sidebarActive: `
      !border-transparent
      !bg-primary
      !text-white
      shadow-sm
      hover:!bg-accent
      hover:!text-white
      focus:ring-primary-light
    `,
  };

  return (
    <button
      {...props}
      disabled={disabled || loading}
      className={`
        inline-flex
        h-10
        shrink-0
        items-center
        justify-center
        gap-2
        rounded-lg
        border
        border-transparent
        px-4
        text-sm
        font-semibold
        leading-none
        transition-all
        duration-200
        focus:outline-none
        focus:ring-2
        focus:ring-offset-2
        focus:ring-offset-surface
        disabled:cursor-not-allowed
        disabled:opacity-60
        ${variants[variant]}
        ${fullWidth ? "w-full" : ""}
        ${className}
      `}
    >
      {loading && (
        <span
          className="h-4 w-4 animate-spin rounded-full border-2 border-current/40 border-t-current"
          aria-hidden="true"
        />
      )}

      {children}
    </button>
  );
}
