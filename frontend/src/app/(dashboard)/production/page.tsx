
"use client";

import { useMemo, useState } from "react";
import {
  Factory,
  RotateCcw,
  CheckCircle2,
  ClipboardList,
  RefreshCw,
} from "lucide-react";

import PageHeader from "@/components/dashboard/shared/PageHeader";
import ConfirmDialog from "@/components/dashboard/shared/ConfirmDialog";

import ProductionForm from "@/components/dashboard/production/ProductionForm";
import ProductionPreview from "@/components/dashboard/production/ProductionPreview";
import ProductionWorkOrdersTable from "@/components/dashboard/production/ProductionWorkOrdersTable";
import ProductionWorkOrderDialog from "@/components/dashboard/production/ProductionWorkOrderDialog";

import Button from "@/components/ui/Button";

import SearchInput from "@/components/dashboard/shared/SearchInput";
import TableFilters from "@/components/dashboard/shared/TableFilters";
import Pagination from "@/components/dashboard/shared/Pagination";

import { useProduction } from "@/hooks/useProduction";

import type {
  ProductionPreviewPayload,
  ProductionWorkOrder,
  ProductionWorkOrderPayload,
} from "@/types/production";

type WorkOrderSelection = Pick<
  ProductionWorkOrderPayload,
  | "branch_id"
  | "source_warehouse_id"
  | "output_warehouse_id"
  | "actual_quantity"
  | "planned_start"
>;

type ProductionTab = "create" | "list";

export default function ProductionPage() {
  const {
    preview,
    createdWorkOrder,
    workOrders,
    pagination,

    loading,
    creating,
    workOrdersLoading,
    approvingWorkOrderId,

    error,
    createError,
    workOrdersError,
    approveError,

    previewProduction,
    createWorkOrder,
    fetchWorkOrders,
    approveWorkOrder,
    resetPreview,
  } = useProduction();

  const [activeTab, setActiveTab] =
    useState<ProductionTab>("create");

  const [actionError, setActionError] = useState("");
  const [approvalSuccess, setApprovalSuccess] = useState("");
  const [search, setSearch] = useState("");

  const [selectedWorkOrder, setSelectedWorkOrder] =
    useState<ProductionWorkOrder | null>(null);

  const [workOrderToApprove, setWorkOrderToApprove] =
    useState<ProductionWorkOrder | null>(null);

  // تصفية أوامر الإنتاج
  const filteredWorkOrders = useMemo(() => {
    const term = search.trim().toLocaleLowerCase();

    if (!term) return workOrders;

    return workOrders.filter((order) => {
      const productName =
        order.recipe?.variant?.product?.product_name ?? "";

      const branchName = order.branch?.branch_name ?? "";

      return [
        order.work_order_no,
        String(order.branch_id),
        String(order.recipe_id),
        String(productName),
        String(branchName),
      ].some((value) =>
        String(value).toLocaleLowerCase().includes(term)
      );
    });
  }, [workOrders, search]);

  // معاينة احتياجات الإنتاج
  async function handlePreview(payload: ProductionPreviewPayload) {
    setActionError("");

    try {
      await previewProduction(payload);
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : "تعذر احتساب احتياجات الإنتاج."
      );
    }
  }

  // إنشاء أمر الإنتاج
  async function handleCreateWorkOrder(
    selection: WorkOrderSelection
  ) {
    setActionError("");

    if (!preview) {
      setActionError("يجب معاينة احتياجات الإنتاج أولاً.");
      return;
    }

    const payload: ProductionWorkOrderPayload = {
      ...selection,
      recipe_id: preview.recipe.recipe_id,
      planned_quantity: preview.production.production_quantity,
    };

    try {
      await createWorkOrder(payload);
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : "تعذر إنشاء أمر الإنتاج."
      );
    }
  }

  // إعادة ضبط المعاينة
  function handleReset() {
    resetPreview();
    setActionError("");
  }

  // فتح قائمة أوامر الإنتاج
  async function handleOpenWorkOrders() {
    setActiveTab("list");
    setActionError("");
    setApprovalSuccess("");
    setSearch("");

    try {
      await fetchWorkOrders(1);
    } catch {
      // يعرض الخطأ من خلال workOrdersError.
    }
  }

  // تحديث القائمة
  async function handleRefreshWorkOrders() {
    try {
      await fetchWorkOrders(pagination?.current_page ?? 1);
    } catch {
      // يعرض الخطأ من خلال workOrdersError.
    }
  }

  // تغيير صفحة الترقيم
  async function handlePageChange(page: number) {
    try {
      await fetchWorkOrders(page);
    } catch {
      // يعرض الخطأ من خلال workOrdersError.
    }
  }

  // اعتماد أمر الإنتاج
  async function handleApproveWorkOrder() {
    if (!workOrderToApprove) return;

    const order = workOrderToApprove;

    setActionError("");
    setApprovalSuccess("");

    try {
      await approveWorkOrder(order.work_order_id);

      setApprovalSuccess(
        `تم اعتماد أمر الإنتاج ${order.work_order_no} بنجاح.`
      );

      setWorkOrderToApprove(null);
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : "تعذر اعتماد أمر الإنتاج."
      );
    }
  }

  // إغلاق تفاصيل أمر الإنتاج
  function handleCloseDetails() {
    setSelectedWorkOrder(null);
  }

  // إغلاق نافذة تأكيد الاعتماد
  function handleCloseApproval() {
    if (approvingWorkOrderId !== null) return;

    setWorkOrderToApprove(null);
  }

  return (
    <div className="min-w-0 space-y-6">
      {/* رأس الصفحة */}
      <PageHeader
        title="الإنتاج"
        actions={
          activeTab === "create" ? (
            <Button
              type="button"
              variant="filter"
              onClick={handleReset}
              disabled={loading || creating}
            >
              <RotateCcw size={16} />
              إعادة ضبط المعاينة
            </Button>
          ) : (
            <Button
              type="button"
              variant="filter"
              onClick={handleRefreshWorkOrders}
              disabled={workOrdersLoading}
            >
              <RefreshCw
                size={16}
                className={
                  workOrdersLoading ? "animate-spin" : ""
                }
              />
              تحديث القائمة
            </Button>
          )
        }
      />

      {/* تبويبات الإنتاج */}
      <div
        role="tablist"
        aria-label="أقسام الإنتاج"
        className="flex flex-wrap gap-2 border-b border-border"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "create"}
          onClick={() => setActiveTab("create")}
          className={`
            inline-flex items-center gap-2 border-b-2 px-4 py-3
            text-sm font-medium transition-colors
            ${
              activeTab === "create"
                ? "border-primary text-primary"
                : "border-transparent text-text-secondary hover:text-foreground"
            }
          `}
        >
          <Factory size={17} />
          إنشاء أمر إنتاج
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "list"}
          onClick={handleOpenWorkOrders}
          className={`
            inline-flex items-center gap-2 border-b-2 px-4 py-3
            text-sm font-medium transition-colors
            ${
              activeTab === "list"
                ? "border-primary text-primary"
                : "border-transparent text-text-secondary hover:text-foreground"
            }
          `}
        >
          <ClipboardList size={17} />
          أوامر الإنتاج

          {pagination && (
            <span className="rounded-full bg-surface-secondary px-2 py-0.5 text-xs text-text-secondary">
              {pagination.total}
            </span>
          )}
        </button>
      </div>

      {/* رسائل العمليات */}
      {actionError && (
        <div
          role="alert"
          className="flex items-start justify-between gap-3 rounded-lg border border-danger/20 bg-danger-light px-4 py-3 text-sm text-danger"
        >
          <p>{actionError}</p>

          <button
            type="button"
            onClick={() => setActionError("")}
            aria-label="إغلاق رسالة الخطأ"
            className="text-lg leading-none"
          >
            ×
          </button>
        </div>
      )}

      {approvalSuccess && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-lg border border-success/20 bg-success-light px-4 py-3 text-sm text-success"
        >
          <CheckCircle2 size={18} />
          {approvalSuccess}
        </div>
      )}

      {/* إنشاء أمر الإنتاج */}
      {activeTab === "create" && (
        <div className="space-y-6">
          {error && !actionError && (
            <div
              role="alert"
              className="rounded-lg border border-danger/20 bg-danger-light px-4 py-3 text-sm text-danger"
            >
              {error}
            </div>
          )}

          {createError && !actionError && (
            <div
              role="alert"
              className="rounded-lg border border-danger/20 bg-danger-light px-4 py-3 text-sm text-danger"
            >
              {createError}
            </div>
          )}

          {/* رسالة نجاح إنشاء أمر الإنتاج */}
          {createdWorkOrder && (
            <div
              role="status"
              className="rounded-xl border border-success/20 bg-success-light p-4"
            >
              <div className="flex items-start gap-3">
                <CheckCircle2
                  size={22}
                  className="mt-0.5 shrink-0 text-success"
                />

                <div>
                  <h3 className="font-semibold text-foreground">
                    تم إنشاء أمر الإنتاج بنجاح
                  </h3>

                  <p className="mt-2 text-sm text-text-secondary">
                    رقم أمر الإنتاج:{" "}
                    <span className="font-bold text-success">
                      {createdWorkOrder.work_order_no}
                    </span>
                  </p>

                  <p className="mt-1 text-sm text-text-secondary">
                    الحالة: مسودة
                  </p>

                  <p className="mt-1 text-xs text-text-muted">
                    تم تسجيل الأمر دون خصم المواد الخام من المخزون.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* نموذج إعداد الإنتاج */}
          <section className="overflow-hidden rounded-xl border border-border bg-surface">
            <div className="flex items-center gap-3 border-b border-border p-4 sm:p-5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-light text-primary">
                <Factory size={21} />
              </div>

              <div>
                <h2 className="font-semibold text-foreground">
                  إعداد عملية الإنتاج
                </h2>

                <p className="mt-1 text-xs text-text-muted">
                  حدد المنتج والفرع والمستودعات والكمية المطلوبة.
                </p>
              </div>
            </div>

            <div className="p-4 sm:p-5">
              <ProductionForm
                onPreview={handlePreview}
                onCreateWorkOrder={handleCreateWorkOrder}
                onInvalidatePreview={resetPreview}
                previewReady={preview !== null}
                loading={loading}
                creating={creating}
              />
            </div>
          </section>

          {/* معاينة احتياجات الإنتاج */}
          <section className="space-y-4">
            <ProductionPreview data={preview} />
          </section>
        </div>
      )}

      {/* قائمة أوامر الإنتاج */}
      {activeTab === "list" && (
        <div className="space-y-4">
          {/* البحث والفلترة */}
          <TableFilters title="قائمة أوامر الإنتاج">
            <div className="w-full lg:max-w-sm">
  <SearchInput
    value={search}
    onChange={setSearch}
    placeholder="ابحث برقم الأمر أو الفرع أو المنتج..."
    label="البحث عن أمر إنتاج"
    disabled={workOrdersLoading}
  />
</div>
           

            <Button
              type="button"
              variant="filter"
              onClick={() => setSearch("")}
              disabled={!search}
              className="h-10 px-4"
            >
              <RotateCcw size={16} />
              إعادة تعيين البحث
            </Button>
          </TableFilters>

          {/* خطأ تحميل البيانات */}
          {workOrdersError && (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-danger/20 bg-danger-light px-4 py-3 text-sm text-danger"
            >
              <span>{workOrdersError}</span>

              <button
                type="button"
                onClick={handleRefreshWorkOrders}
                className="font-semibold underline underline-offset-4"
              >
                إعادة المحاولة
              </button>
            </div>
          )}

          {/* جدول أوامر الإنتاج */}
          <ProductionWorkOrdersTable
            workOrders={filteredWorkOrders}
            loading={workOrdersLoading}
            approvingWorkOrderId={approvingWorkOrderId}
            onView={setSelectedWorkOrder}
            onApprove={(order) => {
              setActionError("");
              setApprovalSuccess("");
              setWorkOrderToApprove(order);
            }}
          />

          {/* الترقيم السفلي */}
          {!workOrdersLoading &&
            filteredWorkOrders.length > 0 &&
            pagination && (
              <div className="overflow-hidden rounded-lg border border-border bg-surface">
                <Pagination
                  currentPage={pagination.current_page}
                  totalPages={pagination.last_page}
                  totalItems={pagination.total}
                  perPage={pagination.per_page}
                  onPageChange={handlePageChange}
                  disabled={approvingWorkOrderId !== null}
                />
              </div>
            )}
        </div>
      )}

      {/* تفاصيل أمر الإنتاج */}
      <ProductionWorkOrderDialog
        open={selectedWorkOrder !== null}
        order={selectedWorkOrder}
        onClose={handleCloseDetails}
      />

      {/* تأكيد الاعتماد */}
      <ConfirmDialog
        open={workOrderToApprove !== null}
        onClose={handleCloseApproval}
        onConfirm={handleApproveWorkOrder}
        title="تأكيد اعتماد أمر الإنتاج"
        message={
          workOrderToApprove
            ? `هل أنت متأكد من اعتماد أمر الإنتاج ${workOrderToApprove.work_order_no}؟ ستتغير حالته إلى معتمد، وسيتم تسجيل المستخدم الذي اعتمده. لن يتم خصم المواد الخام من المخزون في هذه المرحلة.`
            : ""
        }
        confirmLabel="تأكيد الاعتماد"
        cancelLabel="إلغاء"
        loading={approvingWorkOrderId !== null}
        variant="primary"
      />

      {/* خطأ الاعتماد */}
      {approveError && !actionError && (
        <div className="sr-only" role="alert">
          {approveError}
        </div>
      )}
    </div>
  );
}
