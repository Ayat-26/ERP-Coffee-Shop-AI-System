
"use client";

import {
  ClipboardList,
  Package,
  Calculator,
  Layers3,
  Scale,
  Percent,
  AlertCircle,
} from "lucide-react";

import type {
  ProductionPreviewData,
  ProductionIngredient,
} from "@/types/production";

interface ProductionPreviewProps {
  data: ProductionPreviewData | null;
}

function formatQuantity(value: number): string {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 4,
  }).format(value);
}

function SummaryCard({
  icon,
  label,
  value,
  description,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  description?: string;
}) {
  return (
    <div className="rounded-xl border border-border bg-surface p-4">
      <div className="flex items-center gap-2 text-text-muted">
        {icon}
        <span className="text-sm">{label}</span>
      </div>

      <p className="mt-3 text-xl font-bold text-foreground">
        {value}
      </p>

      {description && (
        <p className="mt-1 text-xs text-text-muted">
          {description}
        </p>
      )}
    </div>
  );
}

function IngredientRow({
  ingredient,
  index,
}: {
  ingredient: ProductionIngredient;
  index: number;
}) {
  const unitName =
    ingredient.unit_name ??
    ingredient.stock_unit_name ??
    "—";

  const stockUnitName =
    ingredient.stock_unit_name ?? "—";

  return (
    <tr className="border-b border-border last:border-0 hover:bg-surface-secondary/50">
      <td className="px-4 py-4">
        <div className="flex items-center gap-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-surface-secondary text-xs font-semibold text-text-secondary">
            {index + 1}
          </span>

          <div className="min-w-0">
            <p className="font-medium text-foreground">
              {ingredient.ingredient_name ??
                `مادة خام #${ingredient.ingredient_id}`}
            </p>

            <p className="mt-1 text-xs text-text-muted">
              رقم المادة: {ingredient.ingredient_id}
            </p>
          </div>
        </div>
      </td>

      <td className="px-4 py-4 text-center text-sm text-text-secondary">
        {formatQuantity(ingredient.quantity_required)}
        <span className="ms-1 text-xs text-text-muted">
          {unitName}
        </span>
      </td>

      <td className="px-4 py-4 text-center text-sm text-text-secondary">
        {formatQuantity(ingredient.wastage_percent)}%
      </td>

      <td className="px-4 py-4 text-center text-sm text-text-secondary">
        {formatQuantity(ingredient.wastage_quantity)}
        <span className="ms-1 text-xs text-text-muted">
          {unitName}
        </span>
      </td>

      <td className="px-4 py-4 text-center">
        <span className="font-bold text-primary">
          {formatQuantity(ingredient.total_quantity)}
        </span>

        <span className="ms-1 text-xs text-text-muted">
          {unitName}
        </span>
      </td>

      <td className="px-4 py-4 text-center text-sm text-text-secondary">
        {stockUnitName}
      </td>
    </tr>
  );
}

export default function ProductionPreview({
  data,
}: ProductionPreviewProps) {
  if (!data) {
    return (
      <div className="rounded-xl border border-dashed border-border bg-surface-secondary/40 px-6 py-12 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-surface-secondary">
          <ClipboardList
            size={28}
            className="text-text-muted"
          />
        </div>

        <h3 className="font-semibold text-foreground">
          لا توجد معاينة إنتاج
        </h3>

        <p className="mt-2 text-sm text-text-muted">
          اختر المنتج ومتغيره وأدخل كمية الإنتاج، ثم اضغط على
          معاينة احتياجات الإنتاج لعرض المواد الخام المطلوبة.
        </p>
      </div>
    );
  }

  const { recipe, production, ingredients } = data;

  const totalIngredients = ingredients.length;

  const totalWastage = ingredients.reduce(
    (sum, item) => sum + item.wastage_quantity,
    0
  );

  return (
    <div className="space-y-6">
      {/* عنوان النتائج */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Calculator
            size={20}
            className="text-primary"
          />

          <div>
            <h3 className="font-semibold text-foreground">
              نتيجة معاينة الإنتاج
            </h3>

            <p className="mt-1 text-xs text-text-muted">
              احتياجات المواد الخام المحسوبة حسب الوصفة المحددة.
            </p>
          </div>
        </div>

        <span className="rounded-full bg-success-light px-3 py-1.5 text-xs font-medium text-success">
          تمت المعاينة بنجاح
        </span>
      </div>

      {/* معلومات الوصفة */}
      <section className="rounded-xl border border-border bg-surface p-4">
        <div className="mb-4 flex items-center gap-2 border-b border-border pb-3">
          <Package
            size={18}
            className="text-primary"
          />

          <h4 className="font-semibold text-foreground">
            معلومات الوصفة
          </h4>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <p className="text-xs text-text-muted">
              المنتج
            </p>

            <p className="mt-1 font-medium text-foreground">
              {recipe.product_name ?? "—"}
            </p>
          </div>

          <div>
            <p className="text-xs text-text-muted">
              رقم الوصفة
            </p>

            <p className="mt-1 font-medium text-foreground">
              #{recipe.recipe_id}
            </p>
          </div>

          <div>
            <p className="text-xs text-text-muted">
              إصدار الوصفة
            </p>

            <p className="mt-1 font-medium text-foreground">
              V{recipe.recipe_version}
            </p>
          </div>

          <div>
            <p className="text-xs text-text-muted">
              كمية ناتج الوصفة
            </p>

            <p className="mt-1 font-medium text-foreground">
              {formatQuantity(recipe.output_quantity)}{" "}
              {recipe.output_unit ?? ""}
            </p>
          </div>

          <div>
            <p className="text-xs text-text-muted">
              كمية الإنتاج المطلوبة
            </p>

            <p className="mt-1 font-semibold text-primary">
              {formatQuantity(production.production_quantity)}
            </p>
          </div>

          <div>
            <p className="text-xs text-text-muted">
              متغير المنتج
            </p>

            <p className="mt-1 font-medium text-foreground">
              #{recipe.variant_id}
            </p>
          </div>
        </div>
      </section>

      {/* بطاقات الملخص */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <SummaryCard
          icon={<Layers3 size={17} />}
          label="كمية الإنتاج"
          value={formatQuantity(
            production.production_quantity
          )}
          description="الكمية المطلوب إنتاجها"
        />

        <SummaryCard
          icon={<Calculator size={17} />}
          label="معامل الإنتاج"
          value={formatQuantity(
            production.production_factor
          )}
          description="نسبة التوسع مقارنة بناتج الوصفة"
        />

        <SummaryCard
          icon={<ClipboardList size={17} />}
          label="عدد المكونات"
          value={formatQuantity(totalIngredients)}
          description="عدد المواد الخام في الوصفة"
        />
      </section>

      {/* جدول المكونات */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ClipboardList
              size={19}
              className="text-primary"
            />

            <h4 className="font-semibold text-foreground">
              احتياجات المواد الخام
            </h4>
          </div>

          <span className="text-xs text-text-muted">
            {totalIngredients} مكون
          </span>
        </div>

        {ingredients.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-text-muted">
            لا توجد مكونات مسجلة في هذه الوصفة.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-border bg-surface">
            <table className="w-full min-w-[850px] text-right">
              <thead className="bg-surface-secondary">
                <tr className="border-b border-border">
                  <th className="px-4 py-3 text-sm font-semibold text-text-secondary">
                    المادة الخام
                  </th>

                  <th className="px-4 py-3 text-center text-sm font-semibold text-text-secondary">
                    الكمية الأساسية
                  </th>

                  <th className="px-4 py-3 text-center text-sm font-semibold text-text-secondary">
                    نسبة الهدر
                  </th>

                  <th className="px-4 py-3 text-center text-sm font-semibold text-text-secondary">
                    كمية الهدر
                  </th>

                  <th className="px-4 py-3 text-center text-sm font-semibold text-text-secondary">
                    الإجمالي المطلوب
                  </th>

                  <th className="px-4 py-3 text-center text-sm font-semibold text-text-secondary">
                    وحدة المخزون
                  </th>
                </tr>
              </thead>

              <tbody>
                {ingredients.map((ingredient, index) => (
                  <IngredientRow
                    key={ingredient.recipe_ingredient_id}
                    ingredient={ingredient}
                    index={index}
                  />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* ملخص الهدر */}
      {ingredients.length > 0 && (
        <section className="rounded-xl border border-warning/20 bg-warning-light/40 p-4">
          <div className="flex items-start gap-3">
            <AlertCircle
              size={20}
              className="mt-0.5 shrink-0 text-warning"
            />

            <div className="min-w-0">
              <h4 className="font-semibold text-foreground">
                ملخص الهدر
              </h4>

              <p className="mt-1 text-sm text-text-secondary">
                مجموع كميات الهدر المحسوبة لجميع المكونات:
              </p>

              <p className="mt-2 text-lg font-bold text-warning">
                {formatQuantity(totalWastage)}
              </p>

              <p className="mt-1 text-xs text-text-muted">
                هذا المجموع تجميعي للمكونات، وقد تختلف وحدات
                القياس بينها؛ لذلك لا يمثل كمية موحدة قابلة للجمع
                محاسبيًا أو مخزنيًا.
              </p>
            </div>
          </div>
        </section>
      )}

      {/* تنبيه */}
      <div className="flex items-start gap-3 rounded-lg border border-border bg-surface-secondary/50 p-4">
        <Scale
          size={19}
          className="mt-0.5 shrink-0 text-text-muted"
        />

        <p className="text-sm leading-6 text-text-secondary">
          هذه النتائج تمثل احتياجات الإنتاج التقديرية بناءً على
          الوصفة ونسب الهدر المحددة. لم يتم إنشاء أمر إنتاج أو
          خصم أي مواد من المخزون.
        </p>
      </div>
    </div>
  );
}
