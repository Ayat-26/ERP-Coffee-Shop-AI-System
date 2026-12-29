
"use client";

import { useCallback, useEffect, useState } from "react";

import {
  deliveryService,
  deliveryPersonnelService,
} from "@/services/delivery.service";

import type {
  DeliveriesData,
  DeliveryFilters,
  DeliveryPayload,
  DeliveryUpdatePayload,
  PersonnelData,
  PersonnelFilters,
  PersonnelPayload,
} from "@/types/delivery";

const initialDeliveriesData: DeliveriesData = {
  items: [],
  pagination: {
    current_page: 1,
    last_page: 1,
    per_page: 10,
    total: 0,
  },
  stats: {
    total: 0,
    pending: 0,
    assigned: 0,
    picked_up: 0,
    on_the_way: 0,
    delivered: 0,
    failed: 0,
    cancelled: 0,
  },
};

const initialPersonnelData: PersonnelData = {
  items: [],
  pagination: {
    current_page: 1,
    last_page: 1,
    per_page: 10,
    total: 0,
  },
  stats: {
    total: 0,
    active: 0,
    inactive: 0,
    with_deliveries: 0,
  },
};

const initialDeliveryFilters: DeliveryFilters = {
  search: "",
  branch_id: "",
  delivery_person_id: "",
  status: "",
  date_from: "",
  date_to: "",
  page: 1,
  per_page: 10,
};

const initialPersonnelFilters: PersonnelFilters = {
  search: "",
  is_active: "",
  vehicle_type: "",
  page: 1,
  per_page: 10,
};

export default function useDeliveries() {
  const [deliveriesData, setDeliveriesData] =
    useState<DeliveriesData>(initialDeliveriesData);

  const [personnelData, setPersonnelData] =
    useState<PersonnelData>(initialPersonnelData);

  const [deliveryFilters, setDeliveryFilters] =
    useState<DeliveryFilters>(initialDeliveryFilters);

  const [personnelFilters, setPersonnelFilters] =
    useState<PersonnelFilters>(initialPersonnelFilters);

  const [deliveryLoading, setDeliveryLoading] = useState(true);
  const [personnelLoading, setPersonnelLoading] = useState(true);

  const [deliveryError, setDeliveryError] =
    useState<string | null>(null);

  const [personnelError, setPersonnelError] =
    useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);

  // تحميل عمليات التوصيل
  const fetchDeliveries = useCallback(async () => {
    try {
      setDeliveryLoading(true);
      setDeliveryError(null);

      const response = await deliveryService.getAll(deliveryFilters);

      setDeliveriesData(response.data);
    } catch (err) {
      setDeliveryError(
        err instanceof Error
          ? err.message
          : "تعذر تحميل عمليات التوصيل."
      );
    } finally {
      setDeliveryLoading(false);
    }
  }, [deliveryFilters]);

  // تحميل مناديب التوصيل
  const fetchPersonnel = useCallback(async () => {
    try {
      setPersonnelLoading(true);
      setPersonnelError(null);

      const response =
        await deliveryPersonnelService.getAll(personnelFilters);

      setPersonnelData(response.data);
    } catch (err) {
      setPersonnelError(
        err instanceof Error
          ? err.message
          : "تعذر تحميل مناديب التوصيل."
      );
    } finally {
      setPersonnelLoading(false);
    }
  }, [personnelFilters]);

  useEffect(() => {
    void fetchDeliveries();
  }, [fetchDeliveries]);

  useEffect(() => {
    void fetchPersonnel();
  }, [fetchPersonnel]);

  // تحديث فلاتر التوصيل
  const updateDeliveryFilters = (
    values: Partial<DeliveryFilters>
  ) => {
    setDeliveryFilters((current) => ({
      ...current,
      ...values,
    }));
  };

  // تحديث فلاتر المناديب
  const updatePersonnelFilters = (
    values: Partial<PersonnelFilters>
  ) => {
    setPersonnelFilters((current) => ({
      ...current,
      ...values,
    }));
  };

  // إنشاء عملية توصيل
  const createDelivery = async (payload: DeliveryPayload) => {
    try {
      setSubmitting(true);
      setDeliveryError(null);

      const response = await deliveryService.create(payload);

      await fetchDeliveries();

      return response;
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "تعذر إنشاء عملية التوصيل.";

      setDeliveryError(message);
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  // تعديل عملية توصيل
  const updateDelivery = async (
    id: number,
    payload: DeliveryUpdatePayload
  ) => {
    try {
      setSubmitting(true);
      setDeliveryError(null);

      const response = await deliveryService.update(id, payload);

      await fetchDeliveries();

      return response;
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "تعذر تعديل عملية التوصيل.";

      setDeliveryError(message);
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  // إضافة مندوب
  const createPersonnel = async (payload: PersonnelPayload) => {
    try {
      setSubmitting(true);
      setPersonnelError(null);

      const response = await deliveryPersonnelService.create(payload);

      await fetchPersonnel();

      return response;
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "تعذر إضافة مندوب التوصيل.";

      setPersonnelError(message);
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  // تعديل بيانات مندوب
  const updatePersonnel = async (
    id: number,
    payload: Partial<PersonnelPayload>
  ) => {
    try {
      setSubmitting(true);
      setPersonnelError(null);

      const response = await deliveryPersonnelService.update(
        id,
        payload
      );

      await fetchPersonnel();

      return response;
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "تعذر تعديل بيانات المندوب.";

      setPersonnelError(message);
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  // تعطيل مندوب
  const deletePersonnel = async (id: number) => {
    try {
      setSubmitting(true);
      setPersonnelError(null);

      const response = await deliveryPersonnelService.delete(id);

      await fetchPersonnel();

      return response;
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "تعذر تعطيل المندوب.";

      setPersonnelError(message);
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  // جلب الطلبات المتاحة للتوصيل
  const getAvailableOrders = (
    search = "",
    branchId = "",
    page = 1,
    perPage = 100
  ) => {
    return deliveryService.getAvailableOrders(
      search,
      branchId,
      page,
      perPage
    );
  };

  // جلب عناوين العميل
  const getCustomerAddresses = (customerId: number) => {
    return deliveryService.getAddresses(customerId);
  };

  // جلب المناديب النشطين للاختيار
  const getAvailablePersonnel = (search = "") => {
    return deliveryService.getAvailablePersonnel(search);
  };

  // جلب تفاصيل عملية توصيل
  const getDeliveryById = (id: number) => {
    return deliveryService.getById(id);
  };

  // جلب تفاصيل مندوب
  const getPersonnelById = (id: number) => {
    return deliveryPersonnelService.getById(id);
  };

  return {
    deliveries: deliveriesData.items,
    deliveryPagination: deliveriesData.pagination,
    deliveryStats: deliveriesData.stats,
    deliveryFilters,
    deliveryLoading,
    deliveryError,

    personnel: personnelData.items,
    personnelPagination: personnelData.pagination,
    personnelStats: personnelData.stats,
    personnelFilters,
    personnelLoading,
    personnelError,

    submitting,

    updateDeliveryFilters,
    updatePersonnelFilters,

    refreshDeliveries: fetchDeliveries,
    refreshPersonnel: fetchPersonnel,

    createDelivery,
    updateDelivery,

    createPersonnel,
    updatePersonnel,
    deletePersonnel,

    getAvailableOrders,
    getCustomerAddresses,
    getAvailablePersonnel,

    getDeliveryById,
    getPersonnelById,
  };
}
