
"use client";

import { useCallback, useEffect, useState } from "react";

import { reservationService } from "@/services/reservation.service";

import type {
  ReservationsData,
  ReservationFilters,
  ReservationPayload,
} from "@/types/reservation";

const initialData: ReservationsData = {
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
    confirmed: 0,
    seated: 0,
    completed: 0,
    cancelled: 0,
    no_show: 0,
  },
};

const initialFilters: ReservationFilters = {
  search: "",
  branch_id: "",
  status: "",
  date_from: "",
  date_to: "",
  page: 1,
  per_page: 10,
};

export default function useReservations() {
  const [data, setData] = useState<ReservationsData>(initialData);
  const [filters, setFilters] =
    useState<ReservationFilters>(initialFilters);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchReservations = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await reservationService.getAll(filters);

      setData(response.data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "تعذر تحميل الحجوزات."
      );
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    void fetchReservations();
  }, [fetchReservations]);

  const updateFilters = (
    values: Partial<ReservationFilters>
  ) => {
    setFilters((current) => ({
      ...current,
      ...values,
    }));
  };

  const createReservation = async (
    payload: ReservationPayload
  ) => {
    try {
      setSubmitting(true);
      setError(null);

      const response = await reservationService.create(payload);

      await fetchReservations();

      return response;
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "تعذر إنشاء الحجز.";

      setError(message);
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  const updateReservation = async (
    id: number,
    payload: ReservationPayload
  ) => {
    try {
      setSubmitting(true);
      setError(null);

      const response = await reservationService.update(id, payload);

      await fetchReservations();

      return response;
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "تعذر تعديل بيانات الحجز.";

      setError(message);
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  const deleteReservation = async (id: number) => {
    try {
      setSubmitting(true);
      setError(null);

      const response = await reservationService.delete(id);

      await fetchReservations();

      return response;
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "تعذر حذف الحجز.";

      setError(message);
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  return {
    reservations: data.items,
    pagination: data.pagination,
    stats: data.stats,
    filters,
    loading,
    error,
    submitting,
    updateFilters,
    refresh: fetchReservations,
    createReservation,
    updateReservation,
    deleteReservation,
  };
}
