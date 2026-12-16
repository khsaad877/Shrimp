export type BanknoteTheme = "500" | "100" | "50" | "10" | "5";

export type CategoryId =
  | "transfer"
  | "grocery"
  | "food"
  | "entertainment"
  | "fuel"
  | "bills"
  | "other";

export type PaymentMethod = "card" | "cash" | "transfer";

export interface Expense {
  id: string;
  amount: number;
  category: CategoryId;
  paymentMethod: PaymentMethod;
  note?: string;
  receiptDataUrl?: string;
  createdAt: string; // ISO string
}

export interface UserSettings {
  userName: string;
  dailyLimit: number;
  theme: BanknoteTheme;
  darkMode: boolean;
}

export const DEFAULT_SETTINGS: UserSettings = {
  userName: "عبدالله",
  dailyLimit: 300,
  theme: "500",
  darkMode: false,
};

export const BANKNOTE_THEMES: {
  id: BanknoteTheme;
  label: string;
  denomination: string;
  swatch: string;
}[] = [
  { id: "500", label: "500 ريال", denomination: "500", swatch: "#4c1d95" },
  { id: "100", label: "100 ريال", denomination: "100", swatch: "#991b1b" },
  { id: "50", label: "50 ريال", denomination: "50", swatch: "#065f46" },
  { id: "10", label: "10 ريال", denomination: "10", swatch: "#9a3412" },
  { id: "5", label: "5 ريال", denomination: "5", swatch: "#7e22ce" },
];

export const CATEGORIES: {
  id: CategoryId;
  label: string;
  color: string;
}[] = [
  { id: "transfer", label: "تحويل", color: "#2563eb" },
  { id: "grocery", label: "سوبر ماركت", color: "#16a34a" },
  { id: "food", label: "أكل ومطاعم", color: "#ea580c" },
  { id: "entertainment", label: "ترفيه", color: "#9333ea" },
  { id: "fuel", label: "وقود/مواصلات", color: "#0284c7" },
  { id: "bills", label: "فواتير", color: "#dc2626" },
  { id: "other", label: "أخرى", color: "#64748b" },
];

export const PAYMENT_METHODS: {
  id: PaymentMethod;
  label: string;
}[] = [
  { id: "card", label: "بطاقة" },
  { id: "cash", label: "كاش" },
  { id: "transfer", label: "تحويل" },
];

export const STORAGE_KEYS = {
  EXPENSES: "riyali_expenses_v1",
  SETTINGS: "riyali_settings_v1",
} as const;

export function formatSAR(amount: number): string {
  const formatted = amount.toLocaleString("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
  return `${formatted} ر.س`;
}

export function getLocalDateKey(isoString: string): string {
  const d = new Date(isoString);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getTodayKey(): string {
  return getLocalDateKey(new Date().toISOString());
}

export function formatArabicDate(dateKey: string): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  return new Intl.DateTimeFormat("ar-SA", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export function formatArabicTime(isoString: string): string {
  return new Intl.DateTimeFormat("ar-SA", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(new Date(isoString));
}
