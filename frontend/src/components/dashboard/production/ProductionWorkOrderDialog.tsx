
"use client";

import {
  CalendarDays,
  ClipboardList,
  Factory,
  Package,
  Warehouse,
} from "lucide-react";

import Modal from "@/components/ui/Modal";

import type {
  ProductionRelatedEntity,
  ProductionWorkOrder,
} from "@/types/production";

interface Props {
  open: boolean;
  order: ProductionWorkOrder | null;
  onClose: () => void;
}

function formatQuantity(value: number | string | null | undefined) {
  if (value === null || value === undefined) return "—";

  const number = Number(value);

  return Number.isFinite(number)
    ? number.toLocaleString("en-US")
    : "—";
}

function formatDate(value: string | null | undefined) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("ar", {
    year: "numeric",
    month: "long",
    day: "2-digit",
  }).format(date);
}

function getEntityName(
  entity: ProductionRelatedEntity | null | undefined,
  fields: string[],
  fallback: string
) {
  if (!entity) return fallback;

  for (const field of fields) {
    const value = entity[field];

    if (typeof value === "string" && value.trim()) {
      return value;
    }
  }

  return fallback;
}

function getStatusLabel(status: string) {
  const statuses: Record<string, string> = {
    DRAFT: "مسودة",
    PENDING: "قيد الانتظار",
    APPROVED: "معتمد",
    IN_PROGRESS: "قيد التنفيذ",
    COMPLETED: "مكتمل",
    CANCELLED: "ملغي",
  };

  return statuses[status] ?? status;
}

function getStatusClass(status: string) {
  const classes: Record<string, string> = {
    DRAFT: "bg-warning-light text-warning",
    APPROVED: "bg-success-light text-success",
    IN_PROGRESS: "bg-primary-light text-primary",
    COMPLETED: "bg-success-light text-success",
    CANCELLED: "bg-danger-light text-danger",
  };

  return classes[status] ?? "bg-surface-secondary text-text-secondary";
}

function DetailItem({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="min-w-0 rounded-lg border border-border bg-surface p-3">
      <p className="text-xs text-text-muted">{label}</p>
      <p className="mt-2 break-words text-sm font-semibold text-foreground">
        {value}
      </p>
    </div>
  );
}

export default function ProductionWorkOrderDialog({
  open,
  order,
  onClose,
}: Props) {
  if (!order) return null;

  const productName = getEntityName(
    order.recipe?.variant?.product,
    ["product_name", "name"],
    `وصفة رقم ${order.recipe_id}`
  );

  const branchName = getEntityName(
    order.branch,
    ["branch_name", "name"],
    `فرع رقم ${order.branch_id}`
  );

  const sourceWarehouseName = getEntityName(
    order.sourceWarehouse,
    ["warehouse_name", "name"],
    `مستودع رقم ${order.source_warehouse_id}`
  );

  const outputWarehouseName = getEntityName(
    order.outputWarehouse,
    ["warehouse_name", "name"],
    `مستودع رقم ${order.output_warehouse_id}`
  );

  const creatorName = getEntityName(
    order.creator,
    ["full_name", "name", "username"],
    order.created_by ? `مستخدم رقم ${order.created_by}` : "غير محدد"
  );

  const approverName = getEntityName(
    order.approver,
    ["full_name", "name", "username"],
    order.approved_by ? `مستخدم رقم ${order.approved_by}` : "لم يعتمد بعد"
  );

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`تفاصيل أمر الإنتاج ${order.work_order_no}`}
      description="عرض بيانات أمر الإنتاج والمواد الخام المرتبطة به."
      size="xl"
    >
      <div className="space-y-6">
        {/* الحالة والبيانات الأساسية */}
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <ClipboardList size={19} className="text-primary" />
              <h3 className="font-semibold text-foreground">
                البيانات الأساسية
              </h3>
            </div>

            <span
              className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getStatusClass(order.status)}`}
            >
              {getStatusLabel(order.status)}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <DetailItem
              label="رقم أمر الإنتاج"
              value={order.work_order_no}
            />

            <DetailItem
              label="المنتج"
              value={productName}
            />

            <DetailItem
              label="رقم الوصفة"
              value={String(order.recipe_id)}
            />

            <DetailItem
              label="الفرع"
              value={branchName}
            />

            <DetailItem
              label="الكمية المخططة"
              value={formatQuantity(order.planned_quantity)}
            />

            <DetailItem
              label="الكمية الفعلية"
              value={formatQuantity(order.actual_quantity)}
            />
          </div>
        </section>

        {/* المستودعات */}
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <Warehouse size={19} className="text-primary" />
            <h3 className="font-semibold text-foreground">
              المستودعات
            </h3>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <DetailItem
              label="مستودع صرف المواد الخام"
              value={sourceWarehouseName}
            />

            <DetailItem
              label="مستودع استلام الإنتاج"
              value={outputWarehouseName}
            />
          </div>
        </section>

        {/* التواريخ */}
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <CalendarDays size={19} className="text-primary" />
            <h3 className="font-semibold text-foreground">
              التواريخ
            </h3>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <DetailItem
              label="تاريخ البدء المخطط"
              value={formatDate(order.planned_start)}
            />

            <DetailItem
              label="تاريخ الإكمال"
              value={formatDate(order.completed_at)}
            />
          </div>
        </section>

        {/* المستخدمون */}
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <Factory size={19} className="text-primary" />
            <h3 className="font-semibold text-foreground">
              بيانات المستخدمين
            </h3>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <DetailItem
              label="أنشأ الأمر"
              value={creatorName}
            />

            <DetailItem
              label="اعتمد الأمر"
              value={approverName}
            />
          </div>
        </section>

        {/* المواد الخام */}
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <Package size={19} className="text-primary" />
            <h3 className="font-semibold text-foreground">
              المواد الخام واستهلاكها
            </h3>
          </div>

          {!order.consumptions?.length ? (
            <div className="rounded-lg border border-dashed border-border bg-surface-secondary/50 p-5 text-center">
              <p className="text-sm text-text-secondary">
                لا توجد تفاصيل مواد خام ضمن بيانات هذا الأمر.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-lg border border-border">
              <table className="w-full min-w-[600px] text-right text-sm">
                <thead className="bg-surface-secondary text-text-secondary">
                  <tr>
                    <th className="px-4 py-3 font-medium">
                      المادة الخام
                    </th>
                    <th className="px-4 py-3 font-medium">
                      الكمية المخططة
                    </th>
                    <th className="px-4 py-3 font-medium">
                      الكمية الفعلية
                    </th>
                    <th className="px-4 py-3 font-medium">
                      وحدة المخزون
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-border">
                  {order.consumptions.map((item, index) => {
                    const ingredientName = getEntityName(
                      item.ingredient,
                      ["ingredient_name", "name"],
                      `مادة خام رقم ${item.ingredient_id}`
                    );

                    const stockUnit = getEntityName(
                      item.ingredient?.stockUnit ??
                        item.ingredient?.stock_unit,
                      ["unit_name", "name"],
                      "—"
                    );

                    return (
                      <tr key={item.consumption_id ?? `${item.ingredient_id}-${index}`}>
                        <td className="px-4 py-3 font-medium text-foreground">
                          {ingredientName}
                        </td>

                        <td className="px-4 py-3 text-foreground">
                          {formatQuantity(item.quantity_planned)}
                        </td>

                        <td className="px-4 py-3 text-foreground">
                          {formatQuantity(item.quantity_actual)}
                        </td>

                        <td className="px-4 py-3 text-text-secondary">
                          {stockUnit}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </Modal>
  );
}
