
"use client";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems?: number;
  perPage?: number;
  onPageChange: (page: number) => void;
  disabled?: boolean;
}

export default function Pagination({
  currentPage,
  totalPages,
  totalItems,
  perPage,
  onPageChange,
  disabled = false,
}: PaginationProps) {
  if (totalPages <= 0) return null;

  const page = Math.min(Math.max(currentPage, 1), totalPages);

  const startItem =
    totalItems !== undefined && perPage !== undefined
      ? totalItems === 0
        ? 0
        : (page - 1) * perPage + 1
      : undefined;

  const endItem =
    totalItems !== undefined && perPage !== undefined
      ? Math.min(page * perPage, totalItems)
      : undefined;

  const getPages = () => {
    const pages: (number | "dots")[] = [];

    if (totalPages <= 5) {
      return Array.from({ length: totalPages }, (_, index) => index + 1);
    }

    pages.push(1);

    if (page > 3) pages.push("dots");

    const start = Math.max(2, page - 1);
    const end = Math.min(totalPages - 1, page + 1);

    for (let current = start; current <= end; current++) {
      pages.push(current);
    }

    if (page < totalPages - 2) pages.push("dots");

    pages.push(totalPages);

    return pages;
  };

  const pages = getPages();

  const buttonClass =
    "flex h-9 min-w-9 items-center justify-center rounded-lg border border-border px-2.5 text-sm font-medium transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-40";

  const inactiveButtonClass =
    "!bg-surface !text-text-secondary hover:!border-accent hover:!bg-primary-light hover:!text-primary";

  const activeButtonClass =
    "!border-primary !bg-primary !text-white font-semibold shadow-sm hover:!border-primary-dark hover:!bg-primary-dark";

  return (
<div className="flex flex-col gap-3 rounded-xl border border-border bg-surface px-3 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          {startItem !== undefined && endItem !== undefined && (
        <p className="text-center text-xs text-text-secondary sm:text-start">
          عرض{" "}
          <span className="font-semibold text-foreground">
            {startItem} - {endItem}
          </span>{" "}
          من{" "}
          <span className="font-semibold text-foreground">
            {totalItems}
          </span>{" "}
          نتيجة
        </p>
      )}

      <div className="flex flex-wrap items-center justify-center gap-1.5">
        {/* Previous Page */}
        <button
          type="button"
          disabled={disabled || page <= 1}
          onClick={() => onPageChange(page - 1)}
          aria-label="الصفحة السابقة"
          className={`${buttonClass} ${inactiveButtonClass}`}
        >
          <svg
            viewBox="0 0 20 20"
            fill="none"
            className="h-4 w-4"
            aria-hidden="true"
          >
            <path
              d="m12.5 4.5-5 5 5 5"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        {/* Page Numbers */}
        {pages.map((item, index) =>
          item === "dots" ? (
            <span
              key={`dots-${index}`}
              className="flex h-9 min-w-6 items-center justify-center text-sm text-text-muted"
              aria-hidden="true"
            >
              ...
            </span>
          ) : (
            <button
              key={item}
              type="button"
              disabled={disabled}
              onClick={() => onPageChange(item)}
              aria-label={`الصفحة ${item}`}
              aria-current={page === item ? "page" : undefined}
              className={`${buttonClass} ${
                page === item
                  ? activeButtonClass
                  : inactiveButtonClass
              }`}
            >
              {item}
            </button>
          )
        )}

        {/* Next Page */}
        <button
          type="button"
          disabled={disabled || page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          aria-label="الصفحة التالية"
          className={`${buttonClass} ${inactiveButtonClass}`}
        >
          <svg
            viewBox="0 0 20 20"
            fill="none"
            className="h-4 w-4"
            aria-hidden="true"
          >
            <path
              d="m7.5 4.5 5 5-5 5"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}
