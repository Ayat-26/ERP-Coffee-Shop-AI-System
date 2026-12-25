
"use client";

import type { PosCategory } from "@/types/pos";
import Button from "@/components/ui/Button";

interface PosCategoryFilterProps {
  categories: PosCategory[];
  selectedCategoryId: number | null;
  onChange: (categoryId: number | null) => void;
}

export default function PosCategoryFilter({
  categories,
  selectedCategoryId,
  onChange,
}: PosCategoryFilterProps) {
  const isSelected = (categoryId: number | null) =>
    selectedCategoryId === categoryId;

  return (
    <section className="min-w-0 space-y-3">
      <p className="text-sm font-semibold text-foreground">
        تصنيف المنتجات
      </p>

      <div
        className="flex min-w-0 gap-2 overflow-x-auto pb-2"
        role="group"
        aria-label="تصفية المنتجات حسب التصنيف"
      >
        <Button
          type="button"
          variant={isSelected(null) ? "primary" : "filter"}
          aria-pressed={isSelected(null)}
          onClick={() => onChange(null)}
          className="h-9 px-4 text-xs"
        >
          جميع المنتجات
        </Button>

        {categories.map((category) => {
          const selected = isSelected(category.category_id);

          return (
            <Button
              key={category.category_id}
              type="button"
              variant={selected ? "primary" : "filter"}
              aria-pressed={selected}
              onClick={() => onChange(category.category_id)}
              className="h-9 px-4 text-xs"
            >
              {category.category_name}
            </Button>
          );
        })}
      </div>
    </section>
  );
}
