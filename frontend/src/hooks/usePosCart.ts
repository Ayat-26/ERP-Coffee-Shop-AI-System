
"use client";

import { useCallback, useMemo, useState } from "react";

import type {
  PosProduct,
  PosVariant,
} from "@/types/pos";

export interface PosCartItem {
  variant_id: number;
  product_id: number;
  product_name: string;
  variant_name: string;
  product_code: string;
  unit_price: number;
  quantity: number;
  notes: string;
}

export type PosOrderType = "DINE_IN" | "TAKEAWAY" | "DELIVERY";

function toNumber(value: string | number | null | undefined): number {
  const parsed = Number(value ?? 0);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function usePosCart() {
  const [items, setItems] = useState<PosCartItem[]>([]);
  const [orderType, setOrderType] =
    useState<PosOrderType>("TAKEAWAY");
  const [tableId, setTableId] = useState<number | null>(null);
  const [discount, setDiscount] = useState(0);
  const [deliveryFee, setDeliveryFee] = useState(0);
  const [notes, setNotes] = useState("");

  const changeOrderType = useCallback((type: PosOrderType) => {
    setOrderType(type);

    if (type !== "DINE_IN") {
      setTableId(null);
    }
  }, []);

  const addItem = useCallback(
    (product: PosProduct, variant: PosVariant) => {
      const price = toNumber(variant.unit_price);

      if (price < 0 || !variant.is_active) return;

      setItems((current) => {
        const existing = current.find(
          (item) => item.variant_id === variant.variant_id
        );

        if (existing) {
          return current.map((item) =>
            item.variant_id === variant.variant_id
              ? { ...item, quantity: item.quantity + 1 }
              : item
          );
        }

        return [
          ...current,
          {
            variant_id: variant.variant_id,
            product_id: product.product_id,
            product_name: product.product_name,
            variant_name: variant.variant_name,
            product_code: product.product_code,
            unit_price: price,
            quantity: 1,
            notes: "",
          },
        ];
      });
    },
    []
  );

  const increment = useCallback((variantId: number) => {
    setItems((current) =>
      current.map((item) =>
        item.variant_id === variantId
          ? { ...item, quantity: item.quantity + 1 }
          : item
      )
    );
  }, []);

  const decrement = useCallback((variantId: number) => {
    setItems((current) =>
      current
        .map((item) =>
          item.variant_id === variantId
            ? { ...item, quantity: item.quantity - 1 }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const setQuantity = useCallback(
    (variantId: number, quantity: number) => {
      if (!Number.isFinite(quantity)) return;

      setItems((current) =>
        current
          .map((item) =>
            item.variant_id === variantId
              ? {
                  ...item,
                  quantity: Math.max(0, Math.min(9999, quantity)),
                }
              : item
          )
          .filter((item) => item.quantity > 0)
      );
    },
    []
  );

  const updateNotes = useCallback(
    (variantId: number, itemNotes: string) => {
      setItems((current) =>
        current.map((item) =>
          item.variant_id === variantId
            ? { ...item, notes: itemNotes }
            : item
        )
      );
    },
    []
  );

  const removeItem = useCallback((variantId: number) => {
    setItems((current) =>
      current.filter((item) => item.variant_id !== variantId)
    );
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    setDiscount(0);
    setDeliveryFee(0);
    setNotes("");
    setOrderType("TAKEAWAY");
    setTableId(null);
  }, []);

  const subtotal = useMemo(
    () =>
      items.reduce(
        (sum, item) => sum + item.unit_price * item.quantity,
        0
      ),
    [items]
  );

  const itemCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const safeDiscount = Math.max(0, Math.min(subtotal, toNumber(discount)));
  const safeDeliveryFee =
    orderType === "DELIVERY" ? Math.max(0, toNumber(deliveryFee)) : 0;

  const total = Math.max(
    0,
    subtotal - safeDiscount + safeDeliveryFee
  );

  return {
    items,
    orderType,
    tableId,
    setTableId,
    discount: safeDiscount,
    deliveryFee: safeDeliveryFee,
    notes,
    subtotal,
    total,
    itemCount,
    isEmpty: items.length === 0,
    addItem,
    increment,
    decrement,
    setQuantity,
    updateNotes,
    removeItem,
    clearCart,
    setOrderType: changeOrderType,
    setDiscount,
    setDeliveryFee,
    setNotes,
  };
}
