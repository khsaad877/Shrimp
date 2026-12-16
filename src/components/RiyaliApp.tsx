"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  Calendar,
  Camera,
  Check,
  ChevronDown,
  ChevronUp,
  Download,
  Edit3,
  Eye,
  LayoutDashboard,
  Moon,
  PieChart,
  PlusCircle,
  SlidersHorizontal,
  Sun,
  Trash2,
  TrendingUp,
  X,
} from "lucide-react";
import {
  BANKNOTE_THEMES,
  CATEGORIES,
  DEFAULT_SETTINGS,
  PAYMENT_METHODS,
  STORAGE_KEYS,
  formatArabicDate,
  formatArabicTime,
  formatSAR,
  getLocalDateKey,
  getTodayKey,
  type BanknoteTheme,
  type CategoryId,
  type Expense,
  type PaymentMethod,
  type UserSettings,
} from "@/lib/riyali";
import { RiyaliLogo } from "@/components/RiyaliLogo";
import { CategoryIcon, PaymentIcon } from "@/components/CategoryIcon";
import { ReportsView } from "@/components/ReportsView";

type ActiveTab = "dashboard" | "reports";
type SummaryPeriod = "day" | "month" | "year";

export function RiyaliApp() {
  const [hydrated, setHydrated] = useState(false);
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [activeTab, setActiveTab] = useState<ActiveTab>("dashboard");
  const [summaryPeriod, setSummaryPeriod] = useState<SummaryPeriod>("day");

  // Name & Limit inline editing
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(DEFAULT_SETTINGS.userName);
  const [editingLimit, setEditingLimit] = useState(false);
  const [limitInput, setLimitInput] = useState(
    String(DEFAULT_SETTINGS.dailyLimit)
  );

  // Quick Expense Form
  const [amountInput, setAmountInput] = useState("");
  const [selectedCategory, setSelectedCategory] =
    useState<CategoryId>("food");
  const [selectedPayment, setSelectedPayment] =
    useState<PaymentMethod>("card");
  const [noteInput, setNoteInput] = useState("");
  const [receiptDataUrl, setReceiptDataUrl] = useState<string | undefined>(
    undefined
  );
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // History & Receipt Modal
  const [expandedDays, setExpandedDays] = useState<Record<string, boolean>>({});
  const [previewReceipt, setPreviewReceipt] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const savedSettings = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      if (savedSettings) {
        const parsed = JSON.parse(savedSettings) as Partial<UserSettings>;
        const merged = { ...DEFAULT_SETTINGS, ...parsed };
        setSettings(merged);
        setNameInput(merged.userName);
        setLimitInput(String(merged.dailyLimit));
      }
      const savedExpenses = localStorage.getItem(STORAGE_KEYS.EXPENSES);
      if (savedExpenses) {
        setExpenses(JSON.parse(savedExpenses) as Expense[]);
      }
    } catch {
      // Ignore corrupted storage
    }
    setHydrated(true);
  }, []);

  // Sync dark mode & banknote theme to <html>
  useEffect(() => {
    if (!hydrated) return;
    const root = document.documentElement;
    if (settings.darkMode) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    root.setAttribute("data-theme", settings.theme);
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  }, [settings, hydrated]);

  // Persist expenses
  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE_KEYS.EXPENSES, JSON.stringify(expenses));
  }, [expenses, hydrated]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3500);
  };

  // Calculations
  const todayKey = getTodayKey();

  const todayExpenses = useMemo(
    () => expenses.filter((e) => getLocalDateKey(e.createdAt) === todayKey),
    [expenses, todayKey]
  );

  const todayTotal = useMemo(
    () => todayExpenses.reduce((sum, e) => sum + e.amount, 0),
    [todayExpenses]
  );

  const monthTotal = useMemo(() => {
    const now = new Date();
    return expenses
      .filter((e) => {
        const d = new Date(e.createdAt);
        return (
          d.getFullYear() === now.getFullYear() &&
          d.getMonth() === now.getMonth()
        );
      })
      .reduce((sum, e) => sum + e.amount, 0);
  }, [expenses]);

  const yearTotal = useMemo(() => {
    const y = new Date().getFullYear();
    return expenses
      .filter((e) => new Date(e.createdAt).getFullYear() === y)
      .reduce((sum, e) => sum + e.amount, 0);
  }, [expenses]);

  const dailyAverage = useMemo(() => {
    if (expenses.length === 0) return 0;
    const uniqueDays = new Set(expenses.map((e) => getLocalDateKey(e.createdAt)));
    const totalAll = expenses.reduce((sum, e) => sum + e.amount, 0);
    return totalAll / Math.max(uniqueDays.size, 1);
  }, [expenses]);

  // Daily limit progress
  const limitPct =
    settings.dailyLimit > 0 ? (todayTotal / settings.dailyLimit) * 100 : 0;
  const isOverLimit = settings.dailyLimit > 0 && todayTotal > settings.dailyLimit;
  const isNearLimit =
    settings.dailyLimit > 0 && !isOverLimit && limitPct >= 80;

  // Previous days grouped
  const previousDays = useMemo(() => {
    const groups = new Map<string, Expense[]>();
    for (const exp of expenses) {
      const key = getLocalDateKey(exp.createdAt);
      if (key === todayKey) continue;
      const list = groups.get(key) || [];
      list.push(exp);
      groups.set(key, list);
    }
    return Array.from(groups.entries())
      .sort((a, b) => b[0].localeCompare(a[0]))
      .map(([dateKey, items]) => ({
        dateKey,
        total: items.reduce((s, i) => s + i.amount, 0),
        items: items.sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        ),
      }));
  }, [expenses, todayKey]);

  // Handlers
  const handleSaveName = () => {
    const trimmed = nameInput.trim();
    if (trimmed) {
      setSettings((s) => ({ ...s, userName: trimmed }));
    } else {
      setNameInput(settings.userName);
    }
    setEditingName(false);
  };

  const handleSaveLimit = () => {
    const val = parseFloat(limitInput);
    if (!isNaN(val) && val > 0) {
      setSettings((s) => ({ ...s, dailyLimit: val }));
      showToast(`تم تحديث الحد اليومي إلى ${formatSAR(val)}`);
    } else {
      setLimitInput(String(settings.dailyLimit));
    }
    setEditingLimit(false);
  };

  const handleReceiptChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setReceiptDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(amountInput);
    if (isNaN(amount) || amount <= 0) {
      showToast("الرجاء إدخال مبلغ صحيح أكبر من صفر");
      return;
    }

    const newExpense: Expense = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      amount,
      category: selectedCategory,
      paymentMethod: selectedPayment,
      note: noteInput.trim() || undefined,
      receiptDataUrl,
      createdAt: new Date().toISOString(),
    };

    setExpenses((prev) => [newExpense, ...prev]);
    setAmountInput("");
    setNoteInput("");
    setReceiptDataUrl(undefined);
    if (fileInputRef.current) fileInputRef.current.value = "";
    showToast(`تم تسجيل مصروف بقيمة ${formatSAR(amount)}`);
  };

  const handleDeleteExpense = (id: string) => {
    setExpenses((prev) => prev.filter((e) => e.id !== id));
    showToast("تم حذف العملية");
  };

  const handleExportBackup = () => {
    const payload = {
      app: "RIYALI",
      exportedAt: new Date().toISOString(),
      settings,
      expenses,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `riyali-backup-${todayKey}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("تم تصدير النسخة الاحتياطية بنجاح");
  };

  const displayedSummaryAmount =
    summaryPeriod === "day"
      ? todayTotal
      : summaryPeriod === "month"
      ? monthTotal
      : yearTotal;

  const displayedSummaryLabel =
    summaryPeriod === "day"
      ? "المصروف اليوم"
      : summaryPeriod === "month"
      ? "المصروف هذا الشهر"
      : "المصروف هذه السنة";

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between gap-3 flex-wrap">
          {/* Logo & Brand */}
          <div className="flex items-center gap-3">
            <RiyaliLogo className="w-10 h-10 shrink-0 shadow-sm" />
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                  ريالي
                </h1>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                  RIYALI
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                كل ريال يُصرف بدقة
              </p>
            </div>
          </div>

          {/* Controls: Banknote Themes + Dark Mode + Backup */}
          <div className="flex items-center gap-2 flex-wrap">
            {/* Saudi Banknote Theme Switcher */}
            <div
              className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 px-2.5 py-1.5 rounded-xl"
              title="ثيمات فئات الريال السعودي"
            >
              {BANKNOTE_THEMES.map((t) => {
                const active = settings.theme === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() =>
                      setSettings((s) => ({ ...s, theme: t.id as BanknoteTheme }))
                    }
                    title={`فئة ${t.label}`}
                    className={`w-7 h-7 rounded-lg text-[10px] font-extrabold text-white flex items-center justify-center transition-transform cursor-pointer ${
                      active
                        ? "scale-110 ring-2 ring-offset-2 ring-slate-900 dark:ring-white dark:ring-offset-slate-900"
                        : "opacity-75 hover:opacity-100"
                    }`}
                    style={{ backgroundColor: t.swatch }}
                  >
                    {t.denomination}
                  </button>
                );
              })}
            </div>

            {/* Dark Mode Toggle */}
            <button
              type="button"
              onClick={() =>
                setSettings((s) => ({ ...s, darkMode: !s.darkMode }))
              }
              aria-label="تبديل الوضع الداكن"
              className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
            >
              {settings.darkMode ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>

            {/* Export Backup */}
            <button
              type="button"
              onClick={handleExportBackup}
              title="تصدير نسخة احتياطية"
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">نسخ احتياطي</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="max-w-5xl mx-auto px-4 flex gap-2 border-t border-slate-100 dark:border-slate-800/60">
          <button
            type="button"
            onClick={() => setActiveTab("dashboard")}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-bold border-b-2 transition-colors cursor-pointer ${
              activeTab === "dashboard"
                ? "border-[var(--brand-primary)] text-[var(--brand-primary)] dark:text-white dark:border-white"
                : "border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
            }`}
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>الرئيسية</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("reports")}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-bold border-b-2 transition-colors cursor-pointer ${
              activeTab === "reports"
                ? "border-[var(--brand-primary)] text-[var(--brand-primary)] dark:text-white dark:border-white"
                : "border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
            }`}
          >
            <PieChart className="w-4 h-4" />
            <span>التقارير والإحصائيات</span>
          </button>
        </div>
      </header>

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 left-5 right-5 sm:left-auto sm:right-6 z-50 max-w-sm bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-4 py-3 rounded-xl shadow-lg flex items-center justify-between gap-3 text-sm font-semibold">
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            className="opacity-70 hover:opacity-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-6 space-y-6">
        {activeTab === "reports" ? (
          <ReportsView expenses={expenses} />
        ) : (
          <>
            {/* Top Greeting + Daily Average */}
            <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    أهلاً بك في محفظتك الذكية
                  </p>
                  {editingName ? (
                    <div className="flex items-center gap-2 mt-1">
                      <input
                        type="text"
                        value={nameInput}
                        onChange={(e) => setNameInput(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleSaveName()}
                        className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-bold text-lg focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]"
                        autoFocus
                      />
                      <button
                        type="button"
                        onClick={handleSaveName}
                        className="p-2 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 mt-0.5">
                      <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                        مرحباً، {settings.userName}
                      </h2>
                      <button
                        type="button"
                        onClick={() => setEditingName(true)}
                        title="تعديل الاسم"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
                <div className="hidden sm:block text-left text-xs text-slate-500 dark:text-slate-400">
                  <p>{formatArabicDate(todayKey)}</p>
                </div>
              </div>

              {/* Daily Average Card */}
              <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    متوسط الصرف اليومي
                  </p>
                  <p className="text-2xl font-extrabold tabular-nums text-slate-900 dark:text-white mt-1">
                    {formatSAR(dailyAverage)}
                  </p>
                </div>
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center text-white shrink-0"
                  style={{ backgroundColor: "var(--brand-primary)" }}
                >
                  <TrendingUp className="w-5 h-5" />
                </div>
              </div>
            </section>

            {/* 80% Warning or 100%+ Exceeded Alert Banner */}
            {isOverLimit && (
              <div className="bg-red-600 text-white px-4 py-3.5 rounded-2xl shadow-md flex items-center gap-3">
                <AlertTriangle className="w-5 h-5 shrink-0" />
                <div className="text-sm font-bold">
                  تنبيه: لقد تجاوزت الحد اليومي المحدد ({formatSAR(settings.dailyLimit)})!
                  إجمالي صرفك اليوم وصل إلى {formatSAR(todayTotal)}.
                </div>
              </div>
            )}
            {isNearLimit && (
              <div className="bg-amber-500 text-slate-950 px-4 py-3.5 rounded-2xl shadow-md flex items-center gap-3">
                <AlertTriangle className="w-5 h-5 shrink-0" />
                <div className="text-sm font-bold">
                  تنبيه: اقتربت من الحد اليومي! استهلكت{" "}
                  {limitPct.toFixed(0)}% من ميزانيتك اليومية.
                </div>
              </div>
            )}

            {/* Main Spending Card + Daily Limit Progress */}
            <section
              className={`rounded-3xl p-6 text-white shadow-lg transition-colors duration-300 ${
                isOverLimit ? "bg-red-600" : ""
              }`}
              style={
                isOverLimit ? undefined : { background: "var(--brand-gradient)" }
              }
            >
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div>
                  <p className="text-sm text-white/80 font-medium">
                    {displayedSummaryLabel}
                  </p>
                  <p className="text-4xl sm:text-5xl font-extrabold tabular-nums mt-1.5">
                    {formatSAR(displayedSummaryAmount)}
                  </p>
                </div>

                {/* Period Switcher (اليومي / الشهري / السنوي) */}
                <div className="flex bg-black/20 backdrop-blur-sm p-1 rounded-xl">
                  {(
                    [
                      { id: "day", label: "اليومي" },
                      { id: "month", label: "الشهري" },
                      { id: "year", label: "السنوي" },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setSummaryPeriod(tab.id)}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        summaryPeriod === tab.id
                          ? "bg-white text-slate-900 shadow-sm"
                          : "text-white/80 hover:text-white"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Daily Limit Progress Bar */}
              <div className="mt-6 pt-5 border-t border-white/20 space-y-2.5">
                <div className="flex items-center justify-between text-xs sm:text-sm flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-white/85 font-medium">
                      الحد اليومي:
                    </span>
                    {editingLimit ? (
                      <div className="flex items-center gap-1.5">
                        <input
                          type="number"
                          min="1"
                          step="any"
                          value={limitInput}
                          onChange={(e) => setLimitInput(e.target.value)}
                          onKeyDown={(e) =>
                            e.key === "Enter" && handleSaveLimit()
                          }
                          className="w-24 px-2.5 py-1 rounded-lg bg-white text-slate-900 font-bold text-sm focus:outline-none"
                          autoFocus
                        />
                        <button
                          type="button"
                          onClick={handleSaveLimit}
                          className="p-1.5 rounded-lg bg-emerald-500 text-white hover:bg-emerald-600 cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setEditingLimit(true)}
                        className="inline-flex items-center gap-1.5 font-bold bg-white/15 hover:bg-white/25 px-2.5 py-1 rounded-lg transition-colors cursor-pointer tabular-nums"
                      >
                        <span>{formatSAR(settings.dailyLimit)}</span>
                        <SlidersHorizontal className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <span className="font-bold tabular-nums">
                    {limitPct.toFixed(0)}% مستهلك اليوم
                  </span>
                </div>

                <div className="h-3 bg-black/25 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      isOverLimit
                        ? "bg-red-200"
                        : isNearLimit
                        ? "bg-amber-300"
                        : "bg-white"
                    }`}
                    style={{ width: `${Math.min(limitPct, 100)}%` }}
                  />
                </div>
              </div>
            </section>

            {/* Quick Expense Form: كم صرفت الآن؟ */}
            <section className="bg-white dark:bg-slate-900 p-5 sm:p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="flex items-center gap-2.5 mb-5">
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center text-white"
                  style={{ backgroundColor: "var(--brand-primary)" }}
                >
                  <PlusCircle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                    كم صرفت الآن؟
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    يتم تسجيل التاريخ والوقت تلقائياً لحظة الحفظ
                  </p>
                </div>
              </div>

              <form onSubmit={handleAddExpense} className="space-y-5">
                {/* Amount Input */}
                <div className="relative">
                  <input
                    type="number"
                    inputMode="decimal"
                    step="any"
                    min="0.01"
                    required
                    placeholder="0.00"
                    value={amountInput}
                    onChange={(e) => setAmountInput(e.target.value)}
                    className="w-full text-3xl sm:text-4xl font-extrabold tabular-nums px-5 py-4 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border-2 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:border-[var(--brand-primary)] transition-colors"
                  />
                  <span className="absolute left-5 top-1/2 -translate-y-1/2 text-lg font-bold text-slate-400">
                    ر.س
                  </span>
                </div>

                {/* Categories */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                    فئة الصرف
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2">
                    {CATEGORIES.map((cat) => {
                      const active = selectedCategory === cat.id;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => setSelectedCategory(cat.id)}
                          className={`flex flex-col items-center justify-center gap-1.5 p-3 rounded-2xl border text-xs font-bold transition-all cursor-pointer ${
                            active
                              ? "border-transparent text-white shadow-md scale-[1.02]"
                              : "border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                          }`}
                          style={
                            active ? { backgroundColor: cat.color } : undefined
                          }
                        >
                          <CategoryIcon
                            category={cat.id}
                            className="w-5 h-5"
                          />
                          <span className="text-center leading-tight">
                            {cat.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Payment Method + Note + Receipt */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
                  {/* Payment Method */}
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                      طريقة الدفع
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {PAYMENT_METHODS.map((pm) => {
                        const active = selectedPayment === pm.id;
                        return (
                          <button
                            key={pm.id}
                            type="button"
                            onClick={() => setSelectedPayment(pm.id)}
                            className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                              active
                                ? "text-white border-transparent shadow-sm"
                                : "border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-slate-700 dark:text-slate-300"
                            }`}
                            style={
                              active
                                ? { backgroundColor: "var(--brand-primary)" }
                                : undefined
                            }
                          >
                            <PaymentIcon
                              method={pm.id}
                              className="w-3.5 h-3.5"
                            />
                            <span>{pm.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Optional Note */}
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                      ملاحظة (اختياري)
                    </label>
                    <input
                      type="text"
                      placeholder="مثال: قهوة، مقاضي البيت..."
                      value={noteInput}
                      onChange={(e) => setNoteInput(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[var(--brand-primary)]"
                    />
                  </div>

                  {/* Optional Receipt Upload */}
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                      الفاتورة / الإيصال (اختياري)
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        capture="environment"
                        onChange={handleReceiptChange}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border border-dashed border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800/50 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                      >
                        <Camera className="w-4 h-4" />
                        <span>
                          {receiptDataUrl ? "تغيير الفاتورة" : "إرفاق / تصوير"}
                        </span>
                      </button>
                      {receiptDataUrl && (
                        <div className="relative w-10 h-10 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 shrink-0">
                          <img
                            src={receiptDataUrl}
                            alt="معاينة الفاتورة"
                            className="w-full h-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              setReceiptDataUrl(undefined);
                              if (fileInputRef.current)
                                fileInputRef.current.value = "";
                            }}
                            className="absolute inset-0 bg-black/50 text-white flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity cursor-pointer"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  className="w-full py-3.5 rounded-2xl text-white font-extrabold text-base shadow-md hover:opacity-95 active:scale-[0.99] transition-all cursor-pointer"
                  style={{ background: "var(--brand-gradient)" }}
                >
                  حفظ المصروف
                </button>
              </form>
            </section>

            {/* Today's Transactions */}
            <section className="bg-white dark:bg-slate-900 p-5 sm:p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  عمليات اليوم ({todayExpenses.length})
                </h3>
                <span className="text-sm font-bold tabular-nums text-slate-600 dark:text-slate-300">
                  {formatSAR(todayTotal)}
                </span>
              </div>

              {todayExpenses.length === 0 ? (
                <p className="text-sm text-slate-400 dark:text-slate-500 text-center py-6">
                  لم تسجل أي مصروفات اليوم بعد.
                </p>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {todayExpenses.map((exp) => {
                    const cat = CATEGORIES.find((c) => c.id === exp.category);
                    const pm = PAYMENT_METHODS.find(
                      (p) => p.id === exp.paymentMethod
                    );
                    return (
                      <div
                        key={exp.id}
                        className="py-3.5 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className="w-10 h-10 rounded-xl flex items-center justify-center text-white shrink-0"
                            style={{ backgroundColor: cat?.color || "#64748b" }}
                          >
                            <CategoryIcon
                              category={exp.category}
                              className="w-5 h-5"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="font-bold text-sm text-slate-900 dark:text-white truncate">
                              {cat?.label}
                              {exp.note ? ` — ${exp.note}` : ""}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2 mt-0.5">
                              <span>{pm?.label}</span>
                              <span>•</span>
                              <span>{formatArabicTime(exp.createdAt)}</span>
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {exp.receiptDataUrl && (
                            <button
                              type="button"
                              onClick={() =>
                                setPreviewReceipt(exp.receiptDataUrl || null)
                              }
                              title="عرض الفاتورة"
                              className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                          )}
                          <span className="font-extrabold text-sm tabular-nums text-slate-900 dark:text-white">
                            {formatSAR(exp.amount)}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleDeleteExpense(exp.id)}
                            title="حذف"
                            className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Previous Days History */}
            <section className="bg-white dark:bg-slate-900 p-5 sm:p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-slate-500" />
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  سجل الأيام السابقة
                </h3>
              </div>

              {previousDays.length === 0 ? (
                <p className="text-sm text-slate-400 dark:text-slate-500 text-center py-6">
                  لا توجد سجلات لأيام سابقة حتى الآن.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {previousDays.map((day) => {
                    const isOpen = !!expandedDays[day.dateKey];
                    return (
                      <div
                        key={day.dateKey}
                        className="rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden"
                      >
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedDays((prev) => ({
                              ...prev,
                              [day.dateKey]: !prev[day.dateKey],
                            }))
                          }
                          className="w-full px-4 py-3.5 bg-slate-50 dark:bg-slate-800/50 flex items-center justify-between gap-3 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                        >
                          <div className="flex items-center gap-2.5 text-right">
                            {isOpen ? (
                              <ChevronUp className="w-4 h-4 text-slate-500" />
                            ) : (
                              <ChevronDown className="w-4 h-4 text-slate-500" />
                            )}
                            <div>
                              <p className="font-bold text-sm text-slate-900 dark:text-white">
                                {formatArabicDate(day.dateKey)}
                              </p>
                              <p className="text-xs text-slate-500 dark:text-slate-400">
                                {day.items.length} عمليات
                              </p>
                            </div>
                          </div>
                          <span className="font-extrabold text-sm tabular-nums text-slate-900 dark:text-white">
                            {formatSAR(day.total)}
                          </span>
                        </button>

                        {isOpen && (
                          <div className="divide-y divide-slate-100 dark:divide-slate-800 px-4 bg-white dark:bg-slate-900">
                            {day.items.map((exp) => {
                              const cat = CATEGORIES.find(
                                (c) => c.id === exp.category
                              );
                              const pm = PAYMENT_METHODS.find(
                                (p) => p.id === exp.paymentMethod
                              );
                              return (
                                <div
                                  key={exp.id}
                                  className="py-3 flex items-center justify-between gap-3"
                                >
                                  <div className="flex items-center gap-3 min-w-0">
                                    <div
                                      className="w-8 h-8 rounded-lg flex items-center justify-center text-white shrink-0"
                                      style={{
                                        backgroundColor:
                                          cat?.color || "#64748b",
                                      }}
                                    >
                                      <CategoryIcon
                                        category={exp.category}
                                        className="w-4 h-4"
                                      />
                                    </div>
                                    <div className="min-w-0">
                                      <p className="font-semibold text-sm text-slate-900 dark:text-white truncate">
                                        {cat?.label}
                                        {exp.note ? ` — ${exp.note}` : ""}
                                      </p>
                                      <p className="text-xs text-slate-500 dark:text-slate-400">
                                        {pm?.label} •{" "}
                                        {formatArabicTime(exp.createdAt)}
                                      </p>
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-2 shrink-0">
                                    {exp.receiptDataUrl && (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          setPreviewReceipt(
                                            exp.receiptDataUrl || null
                                          )
                                        }
                                        className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 cursor-pointer"
                                      >
                                        <Eye className="w-4 h-4" />
                                      </button>
                                    )}
                                    <span className="font-bold text-sm tabular-nums text-slate-900 dark:text-white">
                                      {formatSAR(exp.amount)}
                                    </span>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </>
        )}
      </main>

      {/* Receipt Preview Modal */}
      {previewReceipt && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setPreviewReceipt(null)}
        >
          <div
            className="relative max-w-lg w-full bg-white dark:bg-slate-900 rounded-2xl p-3 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setPreviewReceipt(null)}
              className="absolute top-3 left-3 p-2 rounded-full bg-slate-900/70 text-white hover:bg-slate-900 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <img
              src={previewReceipt}
              alt="صورة الفاتورة"
              className="w-full max-h-[75vh] object-contain rounded-xl"
            />
          </div>
        </div>
      )}
    </div>
  );
}
