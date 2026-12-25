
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
    <section className="min-w-0 space-y-2">
    

<div
  className="flex min-w-0 items-center gap-3 overflow-x-auto overflow-y-hidden px-1 pb-2 pt-2"
  role="group"
  aria-label="تصفية المنتجات حسب التصنيف"
  style={{ scrollbarWidth: "thin" }}
>
        <Button
          type="button"
          variant={isSelected(null) ? "filterActive" : "filter"}
          aria-pressed={isSelected(null)}
          onClick={() => onChange(null)}
         className="!h-8 !rounded-lg !px-3 !text-xs !font-medium"
        >
          جميع المنتجات
        </Button>

        {categories.map((category) => {
          const selected = isSelected(category.category_id);

          return (
            <Button
              key={category.category_id}
              type="button"
              variant={selected ? "filterActive" : "filter"}
              aria-pressed={selected}
              onClick={() => onChange(category.category_id)}
              className="!h-8 !rounded-lg !px-3 !text-xs !font-medium"
            >
              {category.category_name}
            </Button>
          );
        })}
      </div>
    </section>
  );
}
