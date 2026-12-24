
"use client";

import type { ReactNode } from "react";
import EmptyState from "./EmptyState";
import LoadingState from "./LoadingState";

export interface DataTableColumn<T> {
  key: string;
  title: string;
  render?: (row: T, index: number) => ReactNode;
  className?: string;
  headerClassName?: string;
  align?: "start" | "center" | "end";
  width?: string;
}

interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  data: T[];
  getRowKey: (row: T, index: number) => string | number;
  loading?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: ReactNode;
  actions?: (row: T, index: number) => ReactNode;
  rowClassName?: string;
}

export default function DataTable<T>({
  columns,
  data,
  getRowKey,
  loading = false,
  emptyTitle,
  emptyDescription,
  emptyAction,
  actions,
  rowClassName = "",
}: DataTableProps<T>) {
  if (loading) {
    return <LoadingState message="جارٍ تحميل البيانات..." />;
  }

  if (data.length === 0) {
    return (
      <EmptyState
        title={emptyTitle}
        description={emptyDescription}
        action={emptyAction}
      />
    );
  }

  function renderCell(row: T, column: DataTableColumn<T>, index: number) {
    return column.render
      ? column.render(row, index)
      : String(
          (row as Record<string, unknown>)[column.key] ?? "—"
        );
  }

  return (
    <>
      {/* Desktop Table */}
      <div className="hidden w-full overflow-hidden rounded-lg border border-border bg-surface md:block">
        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-right">
            <thead>
              <tr className="border-b border-border bg-accent-light">
                {columns.map((column) => (
                  <th
                    key={column.key}
                    scope="col"
                    style={{ width: column.width }}
                    className={`px-4 py-3.5 text-xs font-semibold text-text-secondary ${
                      column.align === "center"
                        ? "text-center"
                        : column.align === "end"
                          ? "text-left"
                          : "text-right"
                    } ${column.headerClassName ?? ""}`}
                  >
                    {column.title}
                  </th>
                ))}

                {actions && (
                  <th
                    scope="col"
                    className="whitespace-nowrap px-4 py-3.5 text-center text-xs font-semibold text-text-secondary"
                  >
                    الإجراءات
                  </th>
                )}
              </tr>
            </thead>

            <tbody className="divide-y divide-border">
              {data.map((row, index) => (
                <tr
                  key={getRowKey(row, index)}
                  className={`transition-colors hover:bg-surface-secondary/60 ${rowClassName}`}
                >
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      className={`px-4 py-3.5 text-sm text-foreground ${
                        column.align === "center"
                          ? "text-center"
                          : column.align === "end"
                            ? "text-left"
                            : "text-right"
                      } ${column.className ?? ""}`}
                    >
                      {renderCell(row, column, index)}
                    </td>
                  ))}

                  {actions && (
                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-center gap-2">
                        {actions(row, index)}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Cards */}
      <div className="space-y-3 md:hidden">
        {data.map((row, index) => (
          <article
            key={getRowKey(row, index)}
            className={`overflow-hidden rounded-xl border border-border bg-surface shadow-sm ${rowClassName}`}
          >
            {/* Card Header */}
            <div className="min-w-0 border-b border-border bg-surface-secondary/50 p-3">
              {columns.length > 0 && (
                <div className="min-w-0">
                  {renderCell(row, columns[0], index)}
                </div>
              )}
            </div>

            {/* Card Details */}
            {columns.length > 1 && (
              <div className="grid grid-cols-2 gap-x-3 gap-y-4 p-3">
                {columns.slice(1).map((column) => (
                  <div
                    key={column.key}
                    className={`min-w-0 ${
                      column.className ?? ""
                    }`}
                  >
                    <p className="mb-1.5 text-[11px] font-medium text-text-muted">
                      {column.title}
                    </p>

                    <div className="min-w-0 text-sm text-foreground">
                      {renderCell(row, column, index)}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Card Actions */}
            {actions && (
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border px-3 py-3">
                <span className="text-xs font-medium text-text-muted">
                  الإجراءات
                </span>

                <div className="flex items-center justify-end gap-1.5">
                  {actions(row, index)}
                </div>
              </div>
            )}
          </article>
        ))}
      </div>
    </>
  );
}
