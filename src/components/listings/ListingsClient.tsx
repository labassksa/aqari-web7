"use client";

import { useState, useEffect, useCallback } from "react";
import SearchFilters, { type FilterValues } from "@/components/listings/SearchFilters";
import ListingCard from "@/components/listings/ListingCard";
import { ListingCardSkeleton } from "@/components/listings/ListingSkeleton";
import { searchListings } from "@/lib/api";
import type { Listing } from "@/types/listing";
import { ChevronLeft, ChevronRight, AlertCircle } from "lucide-react";

const LIMIT = 12;

export default function ListingsClient() {
  const [filters, setFilters] = useState<FilterValues>({
    query: "", city: "", listingType: "", propertyType: "",
    priceFrom: "", priceTo: "", bedrooms: "",
  });
  const [listings, setListings] = useState<Listing[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchListings = useCallback(async (currentPage = 1) => {
    setLoading(true);
    setError(null);
    try {
      const data = await searchListings({
        ...filters,
        page: currentPage,
        limit: LIMIT,
      });
      setListings(data.listings ?? []);
      setTotal(data.total ?? 0);
      setTotalPages(data.totalPages ?? 1);
      setPage(currentPage);
    } catch {
      setError("حدث خطأ في تحميل العقارات. يرجى المحاولة مرة أخرى.");
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchListings(1);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleSearch() {
    fetchListings(1);
  }

  function goToPage(p: number) {
    if (p < 1 || p > totalPages) return;
    fetchListings(p);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <>
      <SearchFilters
        values={filters}
        onChange={setFilters}
        onSearch={handleSearch}
        resultCount={!loading ? total : undefined}
        loading={loading}
      />

      <div className="flex-1 bg-[#F9F9F9]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

          {/* Error state */}
          {error && (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
              <div className="w-14 h-14 bg-red-50 rounded-2xl flex items-center justify-center">
                <AlertCircle size={28} className="text-red-400" />
              </div>
              <p className="text-[#717171] text-center">{error}</p>
              <button
                onClick={() => fetchListings(page)}
                className="px-6 py-2.5 bg-[#F5A623] text-white font-semibold rounded-xl text-sm hover:bg-[#E09400] transition-colors"
              >
                إعادة المحاولة
              </button>
            </div>
          )}

          {/* Loading skeletons */}
          {loading && !error && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {Array.from({ length: LIMIT }).map((_, i) => (
                <ListingCardSkeleton key={i} />
              ))}
            </div>
          )}

          {/* Empty state */}
          {!loading && !error && listings.length === 0 && (
            <div className="flex flex-col items-center justify-center py-24 gap-4 text-center">
              <span className="text-6xl">🏠</span>
              <h3 className="text-xl font-bold text-[#222222]">لا توجد نتائج</h3>
              <p className="text-[#717171] max-w-sm">
                لم نجد عقارات تطابق بحثك. جرّب تغيير الفلاتر أو ابحث بكلمات مختلفة.
              </p>
            </div>
          )}

          {/* Results grid */}
          {!loading && !error && listings.length > 0 && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {listings.map((listing) => (
                  <ListingCard key={listing.id} listing={listing} />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-12">
                  <button
                    onClick={() => goToPage(page - 1)}
                    disabled={page === 1}
                    className="p-2 rounded-xl border border-gray-200 disabled:opacity-40 hover:border-[#F5A623] hover:text-[#F5A623] transition-all"
                  >
                    <ChevronRight size={18} />
                  </button>

                  {Array.from({ length: Math.min(totalPages, 7) }).map((_, i) => {
                    const pageNum = i + 1;
                    return (
                      <button
                        key={pageNum}
                        onClick={() => goToPage(pageNum)}
                        className={`w-10 h-10 rounded-xl text-sm font-semibold transition-all ${
                          page === pageNum
                            ? "bg-[#F5A623] text-white shadow-md"
                            : "border border-gray-200 text-gray-600 hover:border-[#F5A623] hover:text-[#F5A623]"
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}

                  <button
                    onClick={() => goToPage(page + 1)}
                    disabled={page === totalPages}
                    className="p-2 rounded-xl border border-gray-200 disabled:opacity-40 hover:border-[#F5A623] hover:text-[#F5A623] transition-all"
                  >
                    <ChevronLeft size={18} />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}
