
"use client";

import { useState } from "react";
import {
  Package,
  Layers3,
  Calculator,
  RefreshCw,
  Building2,
  ClipboardPlus,
} from "lucide-react";

import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Button from "@/components/ui/Button";

import { useProductionFormData } from "@/hooks/useProductionFormData";

import type {
  ProductionPreviewPayload,
  ProductionWorkOrderPayload,
} from "@/types/production";

type WorkOrderSelection = Pick<
  ProductionWorkOrderPayload,
  | "branch_id"
  | "source_warehouse_id"
  | "output_warehouse_id"
  | "planned_start"
  | "actual_quantity"
>;

interface ProductionFormProps {
  onPreview: (payload: ProductionPreviewPayload) => Promise<void>;
  onCreateWorkOrder: (selection: WorkOrderSelection) => Promise<void>;
  onInvalidatePreview: () => void;
  previewReady: boolean;
  loading?: boolean;
  creating?: boolean;
}

export default function ProductionForm({
  onPreview,
  onCreateWorkOrder,
  onInvalidatePreview,
  previewReady,
  loading = false,
  creating = false,
}: ProductionFormProps) {
  const {
    products,
    variants,
    branches,
    warehouses,

    loading: productsLoading,
    variantsLoading,
    branchesLoading,
    warehousesLoading,

    error,
    variantsError,
    branchesError,
    warehousesError,

    fetchVariants,
    fetchWarehouses,
    clearVariants,
    clearWarehouses,
  } = useProductionFormData();

  const [selectedProductId, setSelectedProductId] = useState(0);
  const [variantId, setVariantId] = useState(0);
  const [productionQuantity, setProductionQuantity] = useState("");
  const [actualQuantity, setActualQuantity] = useState("");

  const [branchId, setBranchId] = useState(0);
  const [sourceWarehouseId, setSourceWarehouseId] = useState(0);
  const [outputWarehouseId, setOutputWarehouseId] = useState(0);
  const [plannedStart, setPlannedStart] = useState("");

  const formDisabled = loading || creating;

  // تحميل المتغيرات عند اختيار المنتج.
  function handleProductChange(productId: number) {
    setSelectedProductId(productId);
    setVariantId(0);

    onInvalidatePreview();
    clearVariants();

    if (productId > 0) {
      void fetchVariants(productId);
    }
  }

  // تغيير المتغير.
  function handleVariantChange(id: number) {
    setVariantId(id);
    onInvalidatePreview();
  }

  // تحميل مستودعات الفرع عند اختياره.
  function handleBranchChange(id: number) {
    setBranchId(id);

    setSourceWarehouseId(0);
    setOutputWarehouseId(0);

    clearWarehouses();

    if (id > 0) {
      void fetchWarehouses(id);
    }
  }

  // تنفيذ معاينة الإنتاج.
  async function handlePreview() {
    if (
      !variantId ||
      !productionQuantity ||
      Number(productionQuantity) <= 0
    ) {
      return;
    }

    await onPreview({
      variant_id: variantId,
      production_quantity: Number(productionQuantity),
    });
  }

  // إنشاء أمر الإنتاج.
  async function handleCreateWorkOrder() {
    if (
      !branchId ||
      !sourceWarehouseId ||
      !outputWarehouseId ||
      !plannedStart.trim() ||
      actualQuantity.trim() === "" ||
      !Number.isFinite(Number(actualQuantity)) ||
      Number(actualQuantity) < 0 ||
      !previewReady
    ) {
      return;
    }

    await onCreateWorkOrder({
      branch_id: branchId,
      source_warehouse_id: sourceWarehouseId,
      output_warehouse_id: outputWarehouseId,
      planned_start: plannedStart,
      actual_quantity: Number(actualQuantity),
    });
  }

  // إعادة ضبط النموذج.
  function handleReset() {
    setSelectedProductId(0);
    setVariantId(0);
    setProductionQuantity("");
    setActualQuantity("");

    setBranchId(0);
    setSourceWarehouseId(0);
    setOutputWarehouseId(0);
    setPlannedStart("");

    clearVariants();
    clearWarehouses();

    onInvalidatePreview();
  }

  const productOptions = products.map((product) => ({
    label: `${product.product_name} (${product.product_code})`,
    value: String(product.product_id),
  }));

  const variantOptions = variants.map((variant) => ({
    label: variant.sku
      ? `${variant.variant_name} (${variant.sku})`
      : variant.variant_name,
    value: String(variant.variant_id),
  }));

  const branchOptions = branches.map((branch) => ({
    label: branch.city
      ? `${branch.branch_name} - ${branch.city}`
      : branch.branch_name,
    value: String(branch.branch_id),
  }));

  const warehouseOptions = warehouses.map((warehouse) => ({
    label: `${warehouse.warehouse_name} (${warehouse.warehouse_code})`,
    value: String(warehouse.warehouse_id),
  }));

  const isPreviewValid =
    selectedProductId > 0 &&
    variantId > 0 &&
    productionQuantity.trim() !== "" &&
    Number.isFinite(Number(productionQuantity)) &&
    Number(productionQuantity) > 0;

  const isWorkOrderValid =
    previewReady &&
    branchId > 0 &&
    sourceWarehouseId > 0 &&
    outputWarehouseId > 0 &&
    plannedStart.trim() !== "" &&
    actualQuantity.trim() !== "" &&
    Number.isFinite(Number(actualQuantity)) &&
    Number(actualQuantity) >= 0;

  return (
    <div className="space-y-6">
      {/* أخطاء تحميل البيانات */}
      {error && (
        <div
          role="alert"
          className="rounded-lg border border-danger/20 bg-danger-light p-3 text-sm text-danger"
        >
          {error}
        </div>
      )}

      {/* اختيار المنتج */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 border-b border-border pb-3">
          <Package size={19} className="text-primary" />

          <div>
            <h3 className="font-semibold text-foreground">
              المنتج المراد إنتاجه
            </h3>

            <p className="mt-1 text-xs text-text-muted">
              اختر المنتج ومتغيره لتحديد الوصفة المستخدمة في الإنتاج.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Select
            id="production-product"
            name="product_id"
            label="المنتج"
            value={selectedProductId ? String(selectedProductId) : ""}
            onChange={(event) =>
              handleProductChange(Number(event.target.value))
            }
            options={productOptions}
            placeholder={
              productsLoading ? "جارٍ تحميل المنتجات..." : "اختر المنتج"
            }
            disabled={formDisabled || productsLoading}
          />

          <Select
            id="production-variant"
            name="variant_id"
            label="متغير المنتج"
            value={variantId ? String(variantId) : ""}
            onChange={(event) =>
              handleVariantChange(Number(event.target.value))
            }
            options={variantOptions}
            placeholder={
              !selectedProductId
                ? "اختر المنتج أولاً"
                : variantsLoading
                  ? "جارٍ تحميل المتغيرات..."
                  : "اختر متغير المنتج"
            }
            disabled={
              formDisabled ||
              !selectedProductId ||
              variantsLoading
            }
          />
        </div>

        {variantsError && (
          <p className="text-sm text-danger">{variantsError}</p>
        )}

        {selectedProductId > 0 &&
          !variantsLoading &&
          !variantsError &&
          variants.length === 0 && (
            <p className="rounded-lg bg-warning-light p-3 text-sm text-warning">
              لا توجد متغيرات نشطة لهذا المنتج.
            </p>
          )}
      </section>

      {/* الفرع والمستودعات */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 border-b border-border pb-3">
          <Building2 size={19} className="text-primary" />

          <div>
            <h3 className="font-semibold text-foreground">
              الفرع والمستودعات
            </h3>

            <p className="mt-1 text-xs text-text-muted">
              حدد الفرع ومستودع المواد الخام ومستودع المنتجات الناتجة.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Select
            id="production-branch"
            name="branch_id"
            label="الفرع"
            value={branchId ? String(branchId) : ""}
            onChange={(event) =>
              handleBranchChange(Number(event.target.value))
            }
            options={branchOptions}
            placeholder={
              branchesLoading ? "جارٍ تحميل الفروع..." : "اختر الفرع"
            }
            disabled={formDisabled || branchesLoading}
          />

          <div className="hidden sm:block" />

          <Select
            id="production-source-warehouse"
            name="source_warehouse_id"
            label="مستودع المواد الخام"
            value={sourceWarehouseId ? String(sourceWarehouseId) : ""}
            onChange={(event) =>
              setSourceWarehouseId(Number(event.target.value))
            }
            options={warehouseOptions}
            placeholder={
              !branchId
                ? "اختر الفرع أولاً"
                : warehousesLoading
                  ? "جارٍ تحميل المستودعات..."
                  : "اختر مستودع المواد الخام"
            }
            disabled={
              formDisabled ||
              !branchId ||
              warehousesLoading ||
              warehouses.length === 0
            }
          />

          <Select
            id="production-output-warehouse"
            name="output_warehouse_id"
            label="مستودع المنتجات النهائية"
            value={outputWarehouseId ? String(outputWarehouseId) : ""}
            onChange={(event) =>
              setOutputWarehouseId(Number(event.target.value))
            }
            options={warehouseOptions}
            placeholder={
              !branchId
                ? "اختر الفرع أولاً"
                : warehousesLoading
                  ? "جارٍ تحميل المستودعات..."
                  : "اختر مستودع المنتجات النهائية"
            }
            disabled={
              formDisabled ||
              !branchId ||
              warehousesLoading ||
              warehouses.length === 0
            }
          />
        </div>

        {branchesError && (
          <p className="text-sm text-danger">{branchesError}</p>
        )}

        {warehousesError && (
          <p className="text-sm text-danger">{warehousesError}</p>
        )}

        {branchId > 0 &&
          !warehousesLoading &&
          !warehousesError &&
          warehouses.length === 0 && (
            <p className="rounded-lg bg-warning-light p-3 text-sm text-warning">
              لا توجد مستودعات نشطة مرتبطة بهذا الفرع.
            </p>
          )}
      </section>

      {/* كمية الإنتاج */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 border-b border-border pb-3">
          <Layers3 size={19} className="text-primary" />

          <div>
            <h3 className="font-semibold text-foreground">
              كمية الإنتاج
            </h3>

            <p className="mt-1 text-xs text-text-muted">
              أدخل الكمية المخططة والكمية الفعلية للإنتاج.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            id="production-quantity"
            name="production_quantity"
            label="الكمية المخططة"
            type="number"
            min={0.0001}
            max={999999999}
            step="0.0001"
            value={productionQuantity}
            onChange={(event) => {
              setProductionQuantity(event.target.value);
              onInvalidatePreview();
            }}
            placeholder="مثال: 20"
            disabled={formDisabled}
            required
          />

          <Input
            id="production-actual-quantity"
            name="actual_quantity"
            label="الكمية الفعلية"
            type="number"
            min={0}
            max={999999999}
            step="0.0001"
            value={actualQuantity}
            onChange={(event) => setActualQuantity(event.target.value)}
            placeholder="أدخل الكمية الفعلية"
            disabled={formDisabled}
            required
          />
        </div>
      </section>

      {/* تاريخ بدء الإنتاج */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 border-b border-border pb-3">
          <ClipboardPlus size={19} className="text-primary" />

          <div>
            <h3 className="font-semibold text-foreground">
              موعد الإنتاج
            </h3>

            <p className="mt-1 text-xs text-text-muted">
              حدد التاريخ المخطط لبدء تنفيذ أمر الإنتاج.
            </p>
          </div>
        </div>

        <div className="max-w-md">
          <Input
            id="production-planned-start"
            name="planned_start"
            label="تاريخ البدء المخطط"
            type="date"
            value={plannedStart}
            onChange={(event) => setPlannedStart(event.target.value)}
            disabled={formDisabled}
            required
          />
        </div>
      </section>

      {/* أزرار النموذج */}
      <div className="flex flex-wrap items-center gap-3 border-t border-border pt-5">
        <Button
          type="button"
          onClick={handlePreview}
          disabled={
            !isPreviewValid ||
            formDisabled ||
            productsLoading ||
            variantsLoading
          }
          loading={loading}
          className="min-w-40"
        >
          <Calculator size={17} />
          معاينة احتياجات الإنتاج
        </Button>

        <Button
          type="button"
          onClick={handleCreateWorkOrder}
          disabled={!isWorkOrderValid || formDisabled}
          loading={creating}
          className="min-w-40"
        >
          <ClipboardPlus size={17} />
          إنشاء أمر إنتاج
        </Button>

        <Button
          type="button"
          variant="filter"
          onClick={handleReset}
          disabled={formDisabled}
          className="h-10"
        >
          <RefreshCw size={16} />
          إعادة ضبط
        </Button>
      </div>

      {!previewReady && (
        <p className="text-xs text-text-muted">
          يجب تنفيذ معاينة ناجحة قبل إنشاء أمر الإنتاج.
        </p>
      )}

      <p className="text-xs text-text-muted">
        إنشاء أمر الإنتاج يسجل الأمر واحتياجات المواد المخططة فقط.
        لا يتم خصم المخزون في هذه المرحلة.
      </p>
    </div>
  );
}
