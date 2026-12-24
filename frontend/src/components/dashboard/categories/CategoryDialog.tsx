
"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Eye, FolderTree, Hash, Layers3, Power } from "lucide-react";

import FormDialog from "@/components/dashboard/forms/FormDialog";
import CategoryForm from "./CategoryForm";
import StatusBadge from "@/components/dashboard/shared/StatusBadge";

import type {
  ProductCategory,
  CategoryPayload,
} from "@/types/category";

interface CategoryDialogProps {
  open: boolean;
  category: ProductCategory | null;
  submitting: boolean;
  mode?: "create" | "edit" | "view";
  onClose: () => void;
  onSubmit: (payload: CategoryPayload) => Promise<void>;
}

const emptyValues: CategoryPayload = {
  category_name: "",
  parent_category_id: null,
  is_active: true,
};

export default function CategoryDialog({
  open,
  category,
  submitting,
  mode = "create",
  onClose,
  onSubmit,
}: CategoryDialogProps) {
  const [values, setValues] = useState<CategoryPayload>(emptyValues);

  const isView = mode === "view";
  const isEdit = mode === "edit";

  useEffect(() => {
    if (!open) return;

    if (category) {
      setValues({
        category_name: category.category_name,
        parent_category_id: category.parent_category_id ?? null,
        is_active: category.is_active,
      });
    } else {
      setValues(emptyValues);
    }
  }, [open, category]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const categoryName = values.category_name.trim();

    if (!categoryName || isView) return;

    await onSubmit({
      ...values,
      category_name: categoryName,
    });
  }

  function handleClose() {
    if (submitting) return;

    setValues(emptyValues);
    onClose();
  }

  if (isView) {
    return (
      <FormDialog
        open={open}
        onClose={handleClose}
        onSubmit={handleSubmit}
        title="تفاصيل التصنيف"
        description="عرض المعلومات الأساسية للتصنيف."
        cancelLabel="إغلاق"
        showSubmit={false}
        size="md"
      >
        {category && (
          <div className="space-y-5">
            <div className="flex items-center gap-3 rounded-xl border border-border bg-surface-secondary p-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-light text-primary">
                <Eye size={22} />
              </div>

              <div className="min-w-0">
                <h3 className="truncate font-bold text-foreground">
                  {category.category_name}
                </h3>

                <p className="mt-1 text-xs text-text-muted">
                  {category.parent_category_id
                    ? "تصنيف فرعي"
                    : "تصنيف رئيسي"}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-lg border border-border p-4">
                <div className="mb-2 flex items-center gap-2 text-text-muted">
                  <Hash size={16} />
                  <span className="text-xs">رقم التصنيف</span>
                </div>

                <p className="font-semibold text-foreground">
                  {category.category_id}
                </p>
              </div>

              <div className="rounded-lg border border-border p-4">
                <div className="mb-2 flex items-center gap-2 text-text-muted">
                  <Power size={16} />
                  <span className="text-xs">الحالة</span>
                </div>

                <StatusBadge
                  label={category.is_active ? "نشط" : "غير نشط"}
                  variant={category.is_active ? "success" : "danger"}
                />
              </div>

              <div className="rounded-lg border border-border p-4">
                <div className="mb-2 flex items-center gap-2 text-text-muted">
                  <FolderTree size={16} />
                  <span className="text-xs">التصنيف الأب</span>
                </div>

                <p className="font-semibold text-foreground">
                  {category.parent?.category_name ?? "لا يوجد"}
                </p>
              </div>

              <div className="rounded-lg border border-border p-4">
                <div className="mb-2 flex items-center gap-2 text-text-muted">
                  <Layers3 size={16} />
                  <span className="text-xs">عدد التصنيفات الفرعية</span>
                </div>

                <p className="font-semibold text-foreground">
                  {category.children_count ?? 0}
                </p>
              </div>
            </div>
          </div>
        )}
      </FormDialog>
    );
  }

  return (
    <FormDialog
      open={open}
      onClose={handleClose}
      onSubmit={handleSubmit}
      title={isEdit ? "تعديل التصنيف" : "إضافة تصنيف جديد"}
      description={
        isEdit
          ? "قم بتحديث بيانات التصنيف ثم احفظ التغييرات."
          : "أدخل بيانات التصنيف الجديد."
      }
      submitLabel={isEdit ? "حفظ التعديلات" : "إضافة التصنيف"}
      loadingLabel="جارٍ الحفظ..."
      loading={submitting}
      disabled={!values.category_name.trim()}
      size="md"
    >
      <CategoryForm
        category={category}
        values={values}
        onChange={setValues}
        submitting={submitting}
      />
    </FormDialog>
  );
}
