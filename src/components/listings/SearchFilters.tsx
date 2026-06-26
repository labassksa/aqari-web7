"use client";

import { useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";

const CITIES = [
  "الرياض", "جدة", "مكة المكرمة", "المدينة المنورة", "الدمام",
  "الخبر", "الظهران", "أبها", "تبوك", "القصيم", "الطائف",
  "حائل", "نجران", "جازان", "الجوف", "الباحة", "عرعر",
];

const LISTING_TYPES = [
  { value: "", label: "جميع الأنواع" },
  { value: "sale", label: "للبيع" },
  { value: "rent", label: "للإيجار" },
  { value: "daily", label: "إيجار يومي" },
];

const PROPERTY_TYPES = [
  { value: "", label: "جميع العقارات" },
  { value: "شقة", label: "شقة" },
  { value: "فيلا", label: "فيلا" },
  { value: "أرض", label: "أرض" },
  { value: "دور", label: "دور" },
  { value: "استراحة", label: "استراحة" },
  { value: "مكتب", label: "مكتب" },
  { value: "محل", label: "محل تجاري" },
  { value: "مستودع", label: "مستودع" },
];

const BEDROOMS = [
  { value: "", label: "أي عدد" },
  { value: "1", label: "1" },
  { value: "2", label: "2" },
  { value: "3", label: "3" },
  { value: "4", label: "4" },
  { value: "5", label: "5+" },
];

export interface FilterValues {
  query: string;
  city: string;
  listingType: string;
  propertyType: string;
  priceFrom: string;
  priceTo: string;
  bedrooms: string;
}

interface Props {
  values: FilterValues;
  onChange: (values: FilterValues) => void;
  onSearch: () => void;
  resultCount?: number;
  loading?: boolean;
}

export default function SearchFilters({ values, onChange, onSearch, resultCount, loading }: Props) {
  const [showAdvanced, setShowAdvanced] = useState(false);

  function update(key: keyof FilterValues, val: string) {
    onChange({ ...values, [key]: val });
  }

  function reset() {
    onChange({ query: "", city: "", listingType: "", propertyType: "", priceFrom: "", priceTo: "", bedrooms: "" });
  }

  const hasFilters = Object.values(values).some(Boolean);

  return (
    <div className="bg-white border-b border-gray-100 sticky top-16 z-40 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 space-y-3">
        {/* Main search row */}
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search size={18} className="absolute top-1/2 -translate-y-1/2 start-3 text-gray-400" />
            <input
              type="text"
              placeholder="ابحث في العقارات..."
              value={values.query}
              onChange={(e) => update("query", e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && onSearch()}
              className="w-full ps-10 pe-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:border-[#F5A623] focus:ring-2 focus:ring-[#F5A623]/20 text-sm"
            />
          </div>

          <button
            onClick={() => setShowAdvanced(!showAdvanced)}
            className={`flex items-center gap-1.5 px-3 py-2.5 rounded-xl border text-sm font-medium transition-all ${
              showAdvanced
                ? "bg-[#F5A623] border-[#F5A623] text-white"
                : "border-gray-200 text-gray-600 hover:border-[#F5A623] hover:text-[#F5A623]"
            }`}
          >
            <SlidersHorizontal size={16} />
            <span className="hidden sm:inline">فلاتر</span>
          </button>

          <button
            onClick={onSearch}
            disabled={loading}
            className="px-5 py-2.5 bg-[#F5A623] hover:bg-[#E09400] disabled:opacity-60 text-white font-bold rounded-xl text-sm transition-colors"
          >
            بحث
          </button>
        </div>

        {/* Quick filters row */}
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
          <select
            value={values.city}
            onChange={(e) => update("city", e.target.value)}
            className="shrink-0 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-[#F5A623] bg-white"
          >
            <option value="">كل المدن</option>
            {CITIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          {LISTING_TYPES.slice(1).map((t) => (
            <button
              key={t.value}
              onClick={() => update("listingType", values.listingType === t.value ? "" : t.value)}
              className={`shrink-0 px-4 py-2 rounded-full text-sm font-medium border transition-all ${
                values.listingType === t.value
                  ? "bg-[#F5A623] border-[#F5A623] text-white"
                  : "border-gray-200 text-gray-600 hover:border-[#F5A623] hover:text-[#F5A623]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Advanced filters */}
        {showAdvanced && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-gray-100">
            <select
              value={values.propertyType}
              onChange={(e) => update("propertyType", e.target.value)}
              className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-[#F5A623] bg-white"
            >
              {PROPERTY_TYPES.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>

            <select
              value={values.bedrooms}
              onChange={(e) => update("bedrooms", e.target.value)}
              className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-[#F5A623] bg-white"
            >
              <option value="">عدد الغرف</option>
              {BEDROOMS.slice(1).map((b) => (
                <option key={b.value} value={b.value}>{b.label} غرف</option>
              ))}
            </select>

            <input
              type="number"
              placeholder="السعر من"
              value={values.priceFrom}
              onChange={(e) => update("priceFrom", e.target.value)}
              className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-[#F5A623]"
            />

            <input
              type="number"
              placeholder="السعر إلى"
              value={values.priceTo}
              onChange={(e) => update("priceTo", e.target.value)}
              className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-[#F5A623]"
            />
          </div>
        )}

        {/* Result count + reset */}
        {(resultCount !== undefined || hasFilters) && (
          <div className="flex items-center justify-between text-sm">
            {resultCount !== undefined && !loading && (
              <span className="text-[#717171]">
                {resultCount.toLocaleString("ar-SA")} نتيجة
              </span>
            )}
            {hasFilters && (
              <button
                onClick={reset}
                className="flex items-center gap-1 text-red-400 hover:text-red-600 text-xs ms-auto"
              >
                <X size={12} />
                مسح الفلاتر
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
