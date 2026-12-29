
"use client";

import { useEffect, useState } from "react";

import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";

import { deliveryService } from "@/services/delivery.service";

import type {
  Delivery,
  DeliveryAddress,
  DeliveryPayload,
  DeliveryPersonnel,
  AvailableDeliveryOrder,
} from "@/types/delivery";

interface DeliveryFormProps {
  values: DeliveryPayload;
  onChange: (values: DeliveryPayload) => void;
  submitting?: boolean;
  mode?: "create" | "edit" | "view";
  delivery?: Delivery | null;
}

export default function DeliveryForm({
  values,
  onChange,
  submitting = false,
  mode = "create",
  delivery = null,
}: DeliveryFormProps) {
  const [orders, setOrders] = useState<AvailableDeliveryOrder[]>([]);
  const [addresses, setAddresses] = useState<DeliveryAddress[]>([]);
  const [personnel, setPersonnel] = useState<DeliveryPersonnel[]>([]);

  const [loadingOrders, setLoadingOrders] = useState(false);
  const [loadingAddresses, setLoadingAddresses] = useState(false);
  const [loadingPersonnel, setLoadingPersonnel] = useState(false);

  const [ordersError, setOrdersError] = useState("");
  const [addressesError, setAddressesError] = useState("");
  const [personnelError, setPersonnelError] = useState("");

  const isEdit = mode === "edit";
  const readOnly = mode === "view";

  // تحميل الطلبات المؤهلة للتوصيل
  useEffect(() => {
    let mounted = true;

    async function loadOrders() {
      try {
        setLoadingOrders(true);
        setOrdersError("");

        const response = await deliveryService.getAvailableOrders(
          "",
          "",
          1,
          100
        );

        if (mounted) {
          const availableOrders = response.data.items;

          // في وضع التعديل، نضيف الطلب الحالي إن لم يكن ضمن الطلبات المتاحة.
          if (
            delivery?.order &&
            !availableOrders.some(
              (order) => order.order_id === delivery.order_id
            )
          ) {
            availableOrders.unshift(delivery.order);
          }

          setOrders(availableOrders);
        }
      } catch (error) {
        if (mounted) {
          setOrdersError(
            error instanceof Error
              ? error.message
              : "تعذر تحميل الطلبات المتاحة."
          );
        }
      } finally {
        if (mounted) {
          setLoadingOrders(false);
        }
      }
    }

    void loadOrders();

    return () => {
      mounted = false;
    };
  }, [delivery]);

  // تحميل عناوين العميل المرتبط بالطلب المختار
  useEffect(() => {
    let mounted = true;

    async function loadAddresses() {
      const selectedOrder = orders.find(
        (order) => order.order_id === values.order_id
      );

      const customerId = selectedOrder?.customer?.customer_id;

      if (!customerId) {
        setAddresses([]);
        return;
      }

      try {
        setLoadingAddresses(true);
        setAddressesError("");

        const response =
          await deliveryService.getAddresses(customerId);

        if (mounted) {
          setAddresses(response.data);
        }
      } catch (error) {
        if (mounted) {
          setAddressesError(
            error instanceof Error
              ? error.message
              : "تعذر تحميل عناوين العميل."
          );
          setAddresses([]);
        }
      } finally {
        if (mounted) {
          setLoadingAddresses(false);
        }
      }
    }

    void loadAddresses();

    return () => {
      mounted = false;
    };
  }, [values.order_id, orders]);

  // تحميل مناديب التوصيل النشطين
  useEffect(() => {
    let mounted = true;

    async function loadPersonnel() {
      try {
        setLoadingPersonnel(true);
        setPersonnelError("");

        const response =
          await deliveryService.getAvailablePersonnel("");

        if (mounted) {
          setPersonnel(response.data);
        }
      } catch (error) {
        if (mounted) {
          setPersonnelError(
            error instanceof Error
              ? error.message
              : "تعذر تحميل مناديب التوصيل."
          );
        }
      } finally {
        if (mounted) {
          setLoadingPersonnel(false);
        }
      }
    }

    void loadPersonnel();

    return () => {
      mounted = false;
    };
  }, []);

  function updateField<K extends keyof DeliveryPayload>(
    key: K,
    value: DeliveryPayload[K]
  ) {
    onChange({
      ...values,
      [key]: value,
    });
  }

  const orderOptions = orders.map((order) => ({
    label: `${order.order_no} - ${
      order.customer?.full_name ?? "عميل غير محدد"
    }`,
    value: String(order.order_id),
  }));

  const addressOptions = addresses.map((address) => ({
    label: [
      address.label,
      address.address_text,
      address.is_default ? "(العنوان الافتراضي)" : "",
    ]
      .filter(Boolean)
      .join(" - "),
    value: String(address.address_id),
  }));

  const personnelOptions = [
    { label: "بدون تعيين مندوب", value: "" },
    ...personnel.map((person) => ({
      label: [
        person.full_name,
        person.phone,
        person.vehicle_plate,
      ]
        .filter(Boolean)
        .join(" - "),
      value: String(person.delivery_person_id),
    })),
  ];

  const selectedOrder = orders.find(
    (order) => order.order_id === values.order_id
  );

  return (
    <div className="space-y-5">
      <Select
        id="order_id"
        name="order_id"
        label="طلب التوصيل"
        value={values.order_id ? String(values.order_id) : ""}
        onChange={(event) => {
          onChange({
            ...values,
            order_id: event.target.value
              ? Number(event.target.value)
              : 0,
            address_id: 0,
          });
        }}
        options={orderOptions}
        placeholder={
          loadingOrders
            ? "جارٍ تحميل الطلبات..."
            : "اختر الطلب"
        }
        disabled={submitting || readOnly || isEdit || loadingOrders}
        required
        error={ordersError}
      />

      {selectedOrder && (
        <div className="rounded-xl border border-border bg-surface-secondary p-4 space-y-2">
          <h4 className="text-sm font-semibold text-foreground">
            بيانات الطلب والعميل
          </h4>

          <div className="flex items-center justify-between gap-3 text-sm">
            <span className="text-text-muted">رقم الطلب</span>
            <span className="font-medium text-foreground" dir="rtl">
              {selectedOrder.order_no}
            </span>
          </div>

          <div className="flex items-center justify-between gap-3 text-sm">
            <span className="text-text-muted">اسم العميل</span>
            <span className="font-medium text-foreground">
              {selectedOrder.customer?.full_name ?? "غير محدد"}
            </span>
          </div>

          {selectedOrder.customer?.phone && (
            <div className="flex items-center justify-between gap-3 text-sm">
              <span className="text-text-muted">رقم الهاتف</span>
              <span className="font-medium text-foreground" dir="rtl">
                {selectedOrder.customer.phone}
              </span>
            </div>
          )}

          {selectedOrder.branch && (
            <div className="flex items-center justify-between gap-3 text-sm">
              <span className="text-text-muted">الفرع</span>
              <span className="font-medium text-foreground">
                {selectedOrder.branch.branch_name}
              </span>
            </div>
          )}
        </div>
      )}

      <Select
        id="address_id"
        name="address_id"
        label="عنوان التوصيل"
        value={values.address_id ? String(values.address_id) : ""}
        onChange={(event) =>
          updateField(
            "address_id",
            event.target.value ? Number(event.target.value) : 0
          )
        }
        options={addressOptions}
        placeholder={
          !values.order_id
            ? "اختر الطلب أولاً"
            : loadingAddresses
              ? "جارٍ تحميل العناوين..."
              : "اختر عنوان التوصيل"
        }
        disabled={
          submitting ||
          readOnly ||
          !values.order_id ||
          loadingAddresses
        }
        required
        error={addressesError}
      />

      {values.order_id > 0 &&
        !loadingAddresses &&
        !addressesError &&
        addresses.length === 0 && (
          <p className="text-xs text-warning">
            لا توجد عناوين مسجلة لهذا العميل.
          </p>
        )}

      <Select
        id="delivery_person_id"
        name="delivery_person_id"
        label="مندوب التوصيل"
        value={
          values.delivery_person_id
            ? String(values.delivery_person_id)
            : ""
        }
        onChange={(event) =>
          updateField(
            "delivery_person_id",
            event.target.value
              ? Number(event.target.value)
              : null
          )
        }
        options={personnelOptions}
        placeholder={
          loadingPersonnel
            ? "جارٍ تحميل المناديب..."
            : "اختر مندوب التوصيل"
        }
        disabled={submitting || readOnly || loadingPersonnel}
        error={personnelError}
      />

      <Input
        id="notes"
        name="notes"
        label="ملاحظات التوصيل"
        type="text"
        value={values.notes ?? ""}
        onChange={(event) =>
          updateField("notes", event.target.value)
        }
        placeholder="أدخل أي ملاحظات إضافية..."
        disabled={submitting || readOnly}
      />
    </div>
  );
}
