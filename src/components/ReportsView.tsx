"use client";

import React, { useMemo, useState } from "react";
import {
  CATEGORIES,
  PAYMENT_METHODS,
  formatSAR,
  getLocalDateKey,
  getTodayKey,
  type Expense,
} from "@/lib/riyali";
import { CategoryIcon, PaymentIcon } from "@/components/CategoryIcon";
import { BarChart3, PieChart, Wallet } from "lucide-react";

type Period = "day" | "month" | "year";

export function ReportsView({ expenses }: { expenses: Expense[] }) {
  const [period, setPeriod] = useState<Period>("month");

  const filtered = useMemo(() => {
    const now = new Date();
    const todayKey = getTodayKey();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth();

    return expenses.filter((e) => {
      if (period === "day") {
        return getLocalDateKey(e.createdAt) === todayKey;
      }
      const d = new Date(e.createdAt);
      if (period === "month") {
        return d.getFullYear() === currentYear && d.getMonth() === currentMonth;
      }
      return d.getFullYear() === currentYear;
    });
  }, [expenses, period]);

  const total = useMemo(
    () => filtered.reduce((sum, e) => sum + e.amount, 0),
    [filtered]
  );

  const byCategory = useMemo(() => {
    const map = new Map<string, number>();
    for (const e of filtered) {
      map.set(e.category, (map.get(e.category) || 0) + e.amount);
    }
    return CATEGORIES.map((cat) => {
      const amount = map.get(cat.id) || 0;
      const pct = total > 0 ? (amount / total) * 100 : 0;
      return { ...cat, amount, pct };
    }).sort((a, b) => b.amount - a.amount);
  }, [filtered, total]);

  const byPayment = useMemo(() => {
    const map = new Map<string, number>();
    for (const e of filtered) {
      map.set(e.paymentMethod, (map.get(e.paymentMethod) || 0) + e.amount);
    }
    return PAYMENT_METHODS.map((pm) => {
      const amount = map.get(pm.id) || 0;
      const pct = total > 0 ? (amount / total) * 100 : 0;
      return { ...pm, amount, pct };
    }).sort((a, b) => b.amount - a.amount);
  }, [filtered, total]);

  return (
    <div className="space-y-5">
      {/* Period Switcher */}
      <div className="flex items-center justify-between gap-3 flex-wrap bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="flex items-center gap-2.5">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center text-white"
            style={{ background: "var(--brand-gradient)" }}
          >
            <BarChart3 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-bold text-base text-slate-900 dark:text-white">
              التقارير والإحصائيات
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              توزيع المصروفات حسب الفئات وطرق الدفع
            </p>
          </div>
        </div>

        <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
          {(
            [
              { id: "day", label: "اليوم" },
              { id: "month", label: "الشهر" },
              { id: "year", label: "السنة" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setPeriod(tab.id)}
              className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
                period === tab.id
                  ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Summary Banner */}
      <div
        className="rounded-2xl p-5 text-white shadow-md flex items-center justify-between"
        style={{ background: "var(--brand-gradient)" }}
      >
        <div>
          <p className="text-xs text-white/80 font-medium">
            إجمالي المصروفات ({period === "day" ? "اليوم" : period === "month" ? "هذا الشهر" : "هذه السنة"})
          </p>
          <p className="text-3xl font-extrabold tabular-nums mt-1">
            {formatSAR(total)}
          </p>
        </div>
        <div className="text-left bg-white/15 backdrop-blur-sm px-4 py-2.5 rounded-xl">
          <p className="text-xs text-white/80">عدد العمليات</p>
          <p className="text-xl font-bold tabular-nums">{filtered.length}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Category Breakdown */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <PieChart className="w-5 h-5 text-slate-600 dark:text-slate-300" />
            <h3 className="font-bold text-slate-900 dark:text-white">
              توزيع الفئات
            </h3>
          </div>

          {filtered.length === 0 ? (
            <p className="text-sm text-slate-400 dark:text-slate-500 py-8 text-center">
              لا توجد مصروفات مسجلة في هذه الفترة
            </p>
          ) : (
            <div className="space-y-3.5">
              {byCategory.map((cat) => (
                <div key={cat.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2 font-medium text-slate-700 dark:text-slate-200">
                      <span
                        className="w-7 h-7 rounded-lg flex items-center justify-center text-white"
                        style={{ backgroundColor: cat.color }}
                      >
                        <CategoryIcon category={cat.id} className="w-3.5 h-3.5" />
                      </span>
                      <span>{cat.label}</span>
                    </div>
                    <div className="flex items-center gap-2 tabular-nums">
                      <span className="font-bold text-slate-900 dark:text-white">
                        {formatSAR(cat.amount)}
                      </span>
                      <span className="text-xs text-slate-400 w-10 text-left">
                        {cat.pct.toFixed(0)}%
                      </span>
                    </div>
                  </div>
                  <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${cat.pct}%`,
                        backgroundColor: cat.color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Payment Method Breakdown */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Wallet className="w-5 h-5 text-slate-600 dark:text-slate-300" />
            <h3 className="font-bold text-slate-900 dark:text-white">
              طرق الدفع
            </h3>
          </div>

          {filtered.length === 0 ? (
            <p className="text-sm text-slate-400 dark:text-slate-500 py-8 text-center">
              لا توجد عمليات مسجلة في هذه الفترة
            </p>
          ) : (
            <div className="space-y-4">
              {byPayment.map((pm) => (
                <div
                  key={pm.id}
                  className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5 font-semibold text-slate-800 dark:text-slate-100">
                      <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-white"
                        style={{ backgroundColor: "var(--brand-primary)" }}
                      >
                        <PaymentIcon method={pm.id} className="w-4 h-4" />
                      </div>
                      <span>{pm.label}</span>
                    </div>
                    <div className="text-left tabular-nums">
                      <p className="font-bold text-slate-900 dark:text-white">
                        {formatSAR(pm.amount)}
                      </p>
                      <p className="text-xs text-slate-400">
                        {pm.pct.toFixed(1)}%
                      </p>
                    </div>
                  </div>
                  <div className="h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${pm.pct}%`,
                        backgroundColor: "var(--brand-accent)",
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
