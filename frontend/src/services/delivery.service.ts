
import { apiRequest } from "@/lib/api";

import type {
  DeliveryFilters,
  DeliveryPayload,
  DeliveryResponse,
  DeliveryUpdatePayload,
  DeliveriesResponse,
  DeliveryDeleteResponse,
  DeliveryAddressesResponse,
  AvailableOrdersResponse,
  PersonnelFilters,
  PersonnelPayload,
  PersonnelResponse,
  PersonnelSingleResponse,
  PersonnelListResponse,
} from "@/types/delivery";

export const deliveryService = {
  // قائمة عمليات التوصيل مع البحث والفلاتر والترقيم
  async getAll(
    filters: DeliveryFilters
  ): Promise<DeliveriesResponse> {
    const params = new URLSearchParams();

    if (filters.search.trim()) {
      params.set("search", filters.search.trim());
    }

    if (filters.branch_id) {
      params.set("branch_id", filters.branch_id);
    }

    if (filters.delivery_person_id) {
      params.set("delivery_person_id", filters.delivery_person_id);
    }

    if (filters.status) {
      params.set("status", filters.status);
    }

    if (filters.date_from) {
      params.set("date_from", filters.date_from);
    }

    if (filters.date_to) {
      params.set("date_to", filters.date_to);
    }

    params.set("page", String(filters.page));
    params.set("per_page", String(filters.per_page));

    return apiRequest<DeliveriesResponse>(
      `/api/v1/deliveries?${params.toString()}`
    );
  },

  // تفاصيل عملية توصيل
  async getById(id: number): Promise<DeliveryResponse> {
    return apiRequest<DeliveryResponse>(
      `/api/v1/deliveries/${id}`
    );
  },

  // إنشاء عملية توصيل
  async create(
    payload: DeliveryPayload
  ): Promise<DeliveryResponse> {
    return apiRequest<DeliveryResponse>(
      "/api/v1/deliveries",
      {
        method: "POST",
        body: payload,
      }
    );
  },

  // تحديث عملية توصيل
  async update(
    id: number,
    payload: DeliveryUpdatePayload
  ): Promise<DeliveryResponse> {
    return apiRequest<DeliveryResponse>(
      `/api/v1/deliveries/${id}`,
      {
        method: "PUT",
        body: payload,
      }
    );
  },

  // الطلبات المتاحة للتوصيل
  async getAvailableOrders(
    search = "",
    branchId = "",
    page = 1,
    perPage = 100
  ): Promise<AvailableOrdersResponse> {
    const params = new URLSearchParams();

    if (search.trim()) {
      params.set("search", search.trim());
    }

    if (branchId) {
      params.set("branch_id", branchId);
    }

    params.set("page", String(page));
    params.set("per_page", String(perPage));

    return apiRequest<AvailableOrdersResponse>(
      `/api/v1/deliveries/available-orders?${params.toString()}`
    );
  },

  // عناوين العميل
  async getAddresses(
    customerId: number
  ): Promise<DeliveryAddressesResponse> {
    const params = new URLSearchParams();
    params.set("customer_id", String(customerId));

    return apiRequest<DeliveryAddressesResponse>(
      `/api/v1/deliveries/addresses?${params.toString()}`
    );
  },

  // قائمة مناديب التوصيل النشطين للاختيار
  async getAvailablePersonnel(
    search = ""
  ): Promise<PersonnelListResponse> {
    const params = new URLSearchParams();

    if (search.trim()) {
      params.set("search", search.trim());
    }

    return apiRequest<PersonnelListResponse>(
      `/api/v1/deliveries/personnel?${params.toString()}`
    );
  },
};

export const deliveryPersonnelService = {
  // قائمة مناديب التوصيل مع البحث والفلاتر والترقيم
  async getAll(
    filters: PersonnelFilters
  ): Promise<PersonnelResponse> {
    const params = new URLSearchParams();

    if (filters.search.trim()) {
      params.set("search", filters.search.trim());
    }

    if (filters.is_active !== "") {
      params.set("is_active", filters.is_active);
    }

    if (filters.vehicle_type) {
      params.set("vehicle_type", filters.vehicle_type);
    }

    params.set("page", String(filters.page));
    params.set("per_page", String(filters.per_page));

    return apiRequest<PersonnelResponse>(
      `/api/v1/delivery-personnel?${params.toString()}`
    );
  },

  // تفاصيل مندوب
  async getById(
    id: number
  ): Promise<PersonnelSingleResponse> {
    return apiRequest<PersonnelSingleResponse>(
      `/api/v1/delivery-personnel/${id}`
    );
  },

  // إضافة مندوب
  async create(
    payload: PersonnelPayload
  ): Promise<PersonnelSingleResponse> {
    return apiRequest<PersonnelSingleResponse>(
      "/api/v1/delivery-personnel",
      {
        method: "POST",
        body: payload,
      }
    );
  },

  // تعديل بيانات مندوب
  async update(
    id: number,
    payload: Partial<PersonnelPayload>
  ): Promise<PersonnelSingleResponse> {
    return apiRequest<PersonnelSingleResponse>(
      `/api/v1/delivery-personnel/${id}`,
      {
        method: "PUT",
        body: payload,
      }
    );
  },

  // تعطيل مندوب
  async delete(
    id: number
  ): Promise<DeliveryDeleteResponse> {
    return apiRequest<DeliveryDeleteResponse>(
      `/api/v1/delivery-personnel/${id}`,
      {
        method: "DELETE",
      }
    );
  },
};
