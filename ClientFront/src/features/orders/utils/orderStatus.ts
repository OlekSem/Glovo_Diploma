import type { ComponentProps } from "react";
import type { Ionicons } from "@expo/vector-icons";
import { THEME } from "@/constants/theme";
import type { ClientOrder, ClientOrderStatus } from "@/store/service/apiCompanies";

export type IoniconsName = ComponentProps<typeof Ionicons>["name"];

export interface OrderStatusMeta {
  key: ClientOrderStatus | "Unknown";
  label: string;
  description: string;
  color: string;
  backgroundColor: string;
  icon: IoniconsName;
  isActive: boolean;
  /** Progress step 0..3 for active/delivered flow, null for cancelled/refunded */
  progressStep: number | null;
}

const NUMERIC_STATUS_MAP: Record<number, ClientOrderStatus> = {
  0: "Pending",
  1: "AwaitingPayment",
  2: "Paid",
  3: "Preparing",
  4: "ReadyForPickup",
  5: "CourierAssigned",
  6: "InDelivery",
  7: "Delivered",
  8: "Cancelled",
  9: "Refunded",
};

const NORMALIZED_NAME_MAP: Record<string, ClientOrderStatus> = {
  pending: "Pending",
  awaitingpayment: "AwaitingPayment",
  paid: "Paid",
  preparing: "Preparing",
  readyforpickup: "ReadyForPickup",
  courierassigned: "CourierAssigned",
  indelivery: "InDelivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
  refunded: "Refunded",
};

const STATUS_META_BY_KEY: Record<ClientOrderStatus, OrderStatusMeta> = {
  Pending: {
    key: "Pending",
    label: "Очікує підтвердження",
    description: "Заклад отримав ваше замовлення",
    color: "#9A5B00",
    backgroundColor: "#FFF7E6",
    icon: "time-outline",
    isActive: true,
    progressStep: 0,
  },
  AwaitingPayment: {
    key: "AwaitingPayment",
    label: "Очікує оплати",
    description: "Замовлення створено та очікує підтвердження оплати",
    color: "#9A5B00",
    backgroundColor: "#FFF7E6",
    icon: "card-outline",
    isActive: true,
    progressStep: 0,
  },
  Paid: {
    key: "Paid",
    label: "Оплачено",
    description: "Оплату підтверджено, передаємо на кухню",
    color: THEME.colors.headingGreen,
    backgroundColor: "#EFF7EC",
    icon: "checkmark-circle-outline",
    isActive: true,
    progressStep: 0,
  },
  Preparing: {
    key: "Preparing",
    label: "Готується",
    description: "Заклад готує ваші страви",
    color: THEME.colors.primary,
    backgroundColor: "#FDF1EA",
    icon: "flame-outline",
    isActive: true,
    progressStep: 1,
  },
  ReadyForPickup: {
    key: "ReadyForPickup",
    label: "Готово до видачі",
    description: "Замовлення спаковано та чекає на курʼєра",
    color: THEME.colors.primary,
    backgroundColor: "#FDF1EA",
    icon: "bag-check-outline",
    isActive: true,
    progressStep: 1,
  },
  CourierAssigned: {
    key: "CourierAssigned",
    label: "Курʼєр прямує до закладу",
    description: "Курʼєр прийняв замовлення та їде за ним",
    color: "#1B5E7A",
    backgroundColor: "#E8F4F8",
    icon: "bicycle-outline",
    isActive: true,
    progressStep: 2,
  },
  InDelivery: {
    key: "InDelivery",
    label: "У дорозі",
    description: "Курʼєр уже везе замовлення до вас",
    color: "#1B5E7A",
    backgroundColor: "#E8F4F8",
    icon: "navigate-outline",
    isActive: true,
    progressStep: 2,
  },
  Delivered: {
    key: "Delivered",
    label: "Доставлено",
    description: "Замовлення успішно виконано",
    color: THEME.colors.headingGreen,
    backgroundColor: "#EFF7EC",
    icon: "checkmark-done-circle-outline",
    isActive: false,
    progressStep: 3,
  },
  Cancelled: {
    key: "Cancelled",
    label: "Скасовано",
    description: "Замовлення було скасовано",
    color: THEME.colors.error,
    backgroundColor: "#FDECEC",
    icon: "close-circle-outline",
    isActive: false,
    progressStep: null,
  },
  Refunded: {
    key: "Refunded",
    label: "Кошти повернено",
    description: "Оплату за замовлення повернено",
    color: THEME.colors.textPlaceholder,
    backgroundColor: THEME.colors.inputBg,
    icon: "return-down-back-outline",
    isActive: false,
    progressStep: null,
  },
};

export function normalizeOrderStatus(
  status: ClientOrder["status"]
): ClientOrderStatus | null {
  if (typeof status === "number") {
    return NUMERIC_STATUS_MAP[status] ?? null;
  }
  if (typeof status === "string") {
    const trimmed = status.trim();
    if (/^\d+$/.test(trimmed)) {
      return NUMERIC_STATUS_MAP[Number(trimmed)] ?? null;
    }
    return NORMALIZED_NAME_MAP[trimmed.toLowerCase()] ?? null;
  }
  return null;
}

export function getOrderStatusMeta(
  status: ClientOrder["status"]
): OrderStatusMeta {
  const normalized = normalizeOrderStatus(status);
  if (normalized) {
    return STATUS_META_BY_KEY[normalized];
  }

  return {
    key: "Unknown",
    label: typeof status === "string" && status.trim() ? status : "В обробці",
    description: "Статус замовлення оновлюється",
    color: THEME.colors.textPlaceholder,
    backgroundColor: THEME.colors.inputBg,
    icon: "receipt-outline",
    isActive: true,
    progressStep: 0,
  };
}

export function isOrderActive(status: ClientOrder["status"]): boolean {
  return getOrderStatusMeta(status).isActive;
}

export function getOrderTotalPrice(order: ClientOrder): number {
  if (typeof order.totalPrice === "number" && Number.isFinite(order.totalPrice)) {
    return order.totalPrice;
  }
  return (order.items ?? []).reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );
}

export function getOrderItemsCount(order: ClientOrder): number {
  return (order.items ?? []).reduce((sum, item) => sum + item.quantity, 0);
}

export function formatOrderPrice(price: number): string {
  return Number.isInteger(price) ? `${price} ₴` : `${price.toFixed(2)} ₴`;
}

export function formatShortOrderNumber(id: string): string {
  const cleaned = id.replace(/-/g, "").trim();
  if (!cleaned) return "—";
  return `#${cleaned.slice(0, 6).toUpperCase()}`;
}

const UKRAINIAN_MONTHS_SHORT = [
  "січ.",
  "лют.",
  "бер.",
  "квіт.",
  "трав.",
  "черв.",
  "лип.",
  "серп.",
  "вер.",
  "жовт.",
  "лист.",
  "груд.",
];

export function formatOrderDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const timePart = `${hours}:${minutes}`;

  const now = new Date();
  const isSameDay =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate();

  if (isSameDay) {
    return `Сьогодні, ${timePart}`;
  }

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const isYesterday =
    date.getFullYear() === yesterday.getFullYear() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getDate() === yesterday.getDate();

  if (isYesterday) {
    return `Вчора, ${timePart}`;
  }

  const day = date.getDate();
  const month = UKRAINIAN_MONTHS_SHORT[date.getMonth()] ?? "";
  const yearPart =
    date.getFullYear() !== now.getFullYear() ? ` ${date.getFullYear()}` : "";

  return `${day} ${month}${yearPart}, ${timePart}`;
}

export const ORDER_PROGRESS_STEPS = [
  "Оформлено",
  "Готується",
  "Доставка",
  "Доставлено",
] as const;
