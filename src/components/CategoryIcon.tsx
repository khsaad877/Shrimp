import React from "react";
import {
  ArrowLeftRight,
  ShoppingCart,
  Utensils,
  Gamepad2,
  Fuel,
  Receipt,
  MoreHorizontal,
  CreditCard,
  Banknote,
  Landmark,
} from "lucide-react";
import type { CategoryId, PaymentMethod } from "@/lib/riyali";

export function CategoryIcon({
  category,
  className = "w-4 h-4",
}: {
  category: CategoryId;
  className?: string;
}) {
  switch (category) {
    case "transfer":
      return <ArrowLeftRight className={className} />;
    case "grocery":
      return <ShoppingCart className={className} />;
    case "food":
      return <Utensils className={className} />;
    case "entertainment":
      return <Gamepad2 className={className} />;
    case "fuel":
      return <Fuel className={className} />;
    case "bills":
      return <Receipt className={className} />;
    case "other":
    default:
      return <MoreHorizontal className={className} />;
  }
}

export function PaymentIcon({
  method,
  className = "w-4 h-4",
}: {
  method: PaymentMethod;
  className?: string;
}) {
  switch (method) {
    case "card":
      return <CreditCard className={className} />;
    case "cash":
      return <Banknote className={className} />;
    case "transfer":
      return <Landmark className={className} />;
  }
}
