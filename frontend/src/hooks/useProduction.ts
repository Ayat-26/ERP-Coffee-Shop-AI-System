
"use client";

import { useCallback, useState } from "react";

import { productionService } from "@/services/production.service";

import type {
  ProductionPreviewData,
  ProductionPreviewPayload,
  ProductionWorkOrder,
  ProductionWorkOrderPayload,
  ProductionWorkOrdersPagination,
} from "@/types/production";

export function useProduction() {
  const [preview, setPreview] =
    useState<ProductionPreviewData | null>(null);

  const [createdWorkOrder, setCreatedWorkOrder] =
    useState<ProductionWorkOrder | null>(null);

  const [workOrders, setWorkOrders] =
    useState<ProductionWorkOrder[]>([]);

  const [pagination, setPagination] =
    useState<ProductionWorkOrdersPagination | null>(null);

  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [workOrdersLoading, setWorkOrdersLoading] = useState(false);

  const [approvingWorkOrderId, setApprovingWorkOrderId] =
    useState<number | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [createError, setCreateError] = useState<string | null>(null);
  const [workOrdersError, setWorkOrdersError] =
    useState<string | null>(null);
  const [approveError, setApproveError] =
    useState<string | null>(null);

  /**
   * معاينة احتياجات الإنتاج.
   */
  const previewProduction = useCallback(
    async (payload: ProductionPreviewPayload) => {
      setLoading(true);
      setError(null);
      setPreview(null);
      setCreatedWorkOrder(null);
      setCreateError(null);

      try {
        const response = await productionService.preview(payload);

        setPreview(response.data);

        return response.data;
      } catch (err: unknown) {
        const message =
          err instanceof Error
            ? err.message
            : "حدث خطأ أثناء احتساب احتياجات الإنتاج.";

        setError(message);

        throw err;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  /**
   * جلب أوامر الإنتاج مع دعم الترقيم.
   */
  const fetchWorkOrders = useCallback(
    async (page = 1) => {
      setWorkOrdersLoading(true);
      setWorkOrdersError(null);

      try {
        const response =
          await productionService.getWorkOrders(page);

        setWorkOrders(response.data.data);

        setPagination({
          current_page: response.data.current_page,
          last_page: response.data.last_page,
          per_page: response.data.per_page,
          total: response.data.total,
          from: response.data.from,
          to: response.data.to,
        });

        return response.data.data;
      } catch (err: unknown) {
        const message =
          err instanceof Error
            ? err.message
            : "حدث خطأ أثناء جلب أوامر الإنتاج.";

        setWorkOrdersError(message);

        throw err;
      } finally {
        setWorkOrdersLoading(false);
      }
    },
    []
  );

  /**
   * إنشاء أمر إنتاج بعد نجاح المعاينة.
   */
  const createWorkOrder = useCallback(
    async (payload: ProductionWorkOrderPayload) => {
      setCreating(true);
      setCreateError(null);

      try {
        const response =
          await productionService.createWorkOrder(payload);

        setCreatedWorkOrder(response.data);

        // تحديث قائمة أوامر الإنتاج بعد نجاح الإنشاء.
        try {
          await fetchWorkOrders(1);
        } catch {
          // لا يؤثر فشل تحديث القائمة على نجاح الإنشاء.
        }

        return response.data;
      } catch (err: unknown) {
        const message =
          err instanceof Error
            ? err.message
            : "حدث خطأ أثناء إنشاء أمر الإنتاج.";

        setCreateError(message);

        throw err;
      } finally {
        setCreating(false);
      }
    },
    [fetchWorkOrders]
  );

  /**
   * اعتماد أمر إنتاج.
   */
  const approveWorkOrder = useCallback(
    async (workOrderId: number) => {
      if (approvingWorkOrderId !== null) {
        return;
      }

      setApprovingWorkOrderId(workOrderId);
      setApproveError(null);

      try {
        const response =
          await productionService.approveWorkOrder(workOrderId);

        // تحديث الأمر مباشرة في القائمة.
        setWorkOrders((currentOrders) =>
          currentOrders.map((order) =>
            order.work_order_id === workOrderId
              ? response.data
              : order
          )
        );

        // تحديث بيانات الأمر المنشأ إذا كان هو نفسه.
        setCreatedWorkOrder((currentOrder) =>
          currentOrder?.work_order_id === workOrderId
            ? response.data
            : currentOrder
        );

        // إعادة جلب الصفحة الحالية لمزامنة البيانات مع الخادم.
        try {
          await fetchWorkOrders(pagination?.current_page ?? 1);
        } catch {
          // تم تحديث الأمر محليًا بالفعل.
        }

        return response.data;
      } catch (err: unknown) {
        const message =
          err instanceof Error
            ? err.message
            : "حدث خطأ أثناء اعتماد أمر الإنتاج.";

        setApproveError(message);

        throw err;
      } finally {
        setApprovingWorkOrderId(null);
      }
    },
    [approvingWorkOrderId, fetchWorkOrders, pagination?.current_page]
  );

  /**
   * مسح نتيجة المعاينة وأمر الإنتاج والأخطاء.
   */
  const resetPreview = useCallback(() => {
    setPreview(null);
    setCreatedWorkOrder(null);
    setError(null);
    setCreateError(null);
  }, []);

  return {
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
  };
}
