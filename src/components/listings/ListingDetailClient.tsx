"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import PhotoGallery from "@/components/listings/PhotoGallery";
import OpenInApp from "@/components/listings/OpenInApp";
import DescriptionClient from "@/components/listings/DescriptionClient";
import { ListingDetailSkeleton } from "@/components/listings/ListingSkeleton";
import type { Listing } from "@/types/listing";
import { formatPrice, formatListingType, formatAdNumber, timeAgo } from "@/lib/format";
import { Bed, Bath, Home, Maximize2, MapPin, Star, Phone, MessageCircle, AlertCircle } from "lucide-react";

const FEATURE_LABELS: Record<string, string> = {
  water: "مياه", electricity: "كهرباء", elevator: "مصعد", furnished: "مفروش",
  kitchen: "مطبخ", parking: "موقف سيارة", pool: "مسبح", gym: "صالة رياضية",
  security: "حراسة أمنية", ac: "تكييف مركزي",
};
const FEATURE_ICONS: Record<string, string> = {
  water: "💧", electricity: "⚡", elevator: "🛗", furnished: "🛋️",
  kitchen: "🍳", parking: "🚗", pool: "🏊", gym: "💪", security: "🔐", ac: "❄️",
};

export default function ListingDetailClient({ id }: { id: string }) {
  const [listing, setListing] = useState<Listing | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    // Try sessionStorage first (set when clicking a card on /listings)
    try {
      const cached = sessionStorage.getItem(`listing_${id}`);
      if (cached) {
        setListing(JSON.parse(cached));
        return;
      }
    } catch {}
    // Fallback: fetch from API for direct URL access
    fetch(`https://api.aqora.sa/api/v1/listings/${id}`, {
      headers: { "Content-Type": "application/json" },
    })
      .then((res) => {
        if (!res.ok) throw new Error("not found");
        return res.json();
      })
      .then((json) => {
        if (!json.success) throw new Error("api error");
        const data = json.data;
        const mapped: Listing = {
          id: data.id ?? id,
          title: data.title ?? "",
          description: data.description,
          price: String(data.totalPrice ?? data.price ?? 0),
          area: data.area,
          bedrooms: data.bedrooms,
          bathrooms: data.bathrooms,
          livingRooms: data.livingRooms,
          city: data.city ?? "",
          district: data.district !== "string" ? data.district : undefined,
          category: data.categoryName ?? data.category ?? "",
          listingType: data.listingType ?? "",
          propertyType: data.propertyType,
          coverPhoto: data.coverPhoto,
          photos: data.photos,
          isGolden: data.isGolden ?? false,
          isPromoted: data.isPromoted ?? false,
          adNumber: data.adNumber,
          pricePerMeter: data.pricePerMeter ? String(data.pricePerMeter) : undefined,
          createdAt: data.createdAt,
          lat: data._geoloc?.lat ?? data.lat,
          lng: data._geoloc?.lng ?? data.lng,
          owner: {
            id: data.ownerId ?? data.owner?.id ?? "",
            name: data.ownerName ?? data.owner?.name,
            photo: data.ownerPhoto ?? data.owner?.photo,
            phone: data.ownerPhone ?? data.owner?.phone,
            rating: data.ownerRating ?? data.owner?.rating,
            reviewCount: data.ownerReviewCount ?? data.owner?.reviewCount,
          },
          features: {
            furnished: data.isFurnished ?? data.features?.furnished,
            elevator: data.hasElevator ?? data.features?.elevator,
            water: data.hasWater ?? data.features?.water,
            electricity: data.hasElectricity ?? data.features?.electricity,
            parking: data.hasParking ?? data.features?.parking,
            pool: data.hasPool ?? data.features?.pool,
            gym: data.hasGym ?? data.features?.gym,
            ac: data.hasAC ?? data.features?.ac,
            kitchen: data.hasKitchen ?? data.features?.kitchen,
          },
        };
        setListing(mapped);
      })
      .catch(() => setError(true));
  }, [id]);

  if (error) {
    return (
      <main className="flex-1 flex flex-col items-center justify-center py-32 px-4 text-center">
        <div className="w-16 h-16 bg-red-50 rounded-2xl flex items-center justify-center mb-5">
          <AlertCircle size={28} className="text-red-400" />
        </div>
        <h1 className="text-xl font-bold text-[#222222] mb-3">تعذّر تحميل العقار</h1>
        <p className="text-[#717171] mb-8 max-w-sm text-sm">
          يرجى العودة للقائمة والمحاولة مجدداً.
        </p>
        <Link
          href="/listings"
          className="bg-[#F5A623] hover:bg-[#E09400] text-white font-bold px-8 py-3 rounded-2xl transition-colors"
        >
          تصفح العقارات
        </Link>
      </main>
    );
  }

  if (!listing) {
    return <ListingDetailSkeleton />;
  }

  const photos = listing.photos?.filter(Boolean).length
    ? listing.photos.filter(Boolean)
    : listing.coverPhoto
    ? [listing.coverPhoto]
    : [];
  const enabledFeatures = listing.features
    ? Object.entries(listing.features).filter(([, v]) => v === true)
    : [];
  const ownerPhone = listing.owner?.phone;

  return (
    <>
      <main className="min-h-screen bg-white pb-28 sm:pb-8">
        <PhotoGallery photos={photos} title={listing.title} />

        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-8">

          {/* Header */}
          <div>
            {listing.adNumber && (
              <p className="text-xs text-gray-400 mb-1">{formatAdNumber(listing.adNumber)}</p>
            )}
            <h1 className="text-2xl sm:text-3xl font-black text-[#222222] leading-snug mb-3">
              {listing.title}
            </h1>
            <p className="flex items-center gap-1.5 text-sm text-[#717171]">
              <MapPin size={14} className="text-[#F5A623]" />
              {listing.city}
              {listing.district ? ` · ${listing.district}` : ""}
              {listing.category ? ` · ${listing.category}` : ""}
              {` · ${formatListingType(listing.listingType)}`}
            </p>
          </div>

          {/* Price */}
          <div>
            <p className="text-3xl font-black text-[#F5A623]">
              {formatPrice(listing.price)}
            </p>
            {listing.pricePerMeter && (
              <p className="text-sm text-[#717171] mt-1">
                {formatPrice(listing.pricePerMeter)} / م²
              </p>
            )}
          </div>

          {/* Stats */}
          {(listing.area || listing.bedrooms !== undefined || listing.bathrooms !== undefined || listing.livingRooms !== undefined) && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {listing.area && (
                <div className="bg-[#F9F9F9] rounded-2xl p-4 text-center">
                  <Maximize2 size={20} className="text-[#F5A623] mx-auto mb-1.5" />
                  <p className="text-lg font-bold">{listing.area}</p>
                  <p className="text-xs text-[#717171]">م²</p>
                </div>
              )}
              {listing.bedrooms !== undefined && (
                <div className="bg-[#F9F9F9] rounded-2xl p-4 text-center">
                  <Bed size={20} className="text-[#F5A623] mx-auto mb-1.5" />
                  <p className="text-lg font-bold">{listing.bedrooms}</p>
                  <p className="text-xs text-[#717171]">غرف نوم</p>
                </div>
              )}
              {listing.bathrooms !== undefined && (
                <div className="bg-[#F9F9F9] rounded-2xl p-4 text-center">
                  <Bath size={20} className="text-[#F5A623] mx-auto mb-1.5" />
                  <p className="text-lg font-bold">{listing.bathrooms}</p>
                  <p className="text-xs text-[#717171]">دورات مياه</p>
                </div>
              )}
              {listing.livingRooms !== undefined && (
                <div className="bg-[#F9F9F9] rounded-2xl p-4 text-center">
                  <Home size={20} className="text-[#F5A623] mx-auto mb-1.5" />
                  <p className="text-lg font-bold">{listing.livingRooms}</p>
                  <p className="text-xs text-[#717171]">غرف معيشة</p>
                </div>
              )}
            </div>
          )}

          {/* Description */}
          {listing.description && (
            <>
              <hr className="border-gray-100" />
              <DescriptionClient text={listing.description} />
            </>
          )}

          {/* Features */}
          {enabledFeatures.length > 0 && (
            <>
              <hr className="border-gray-100" />
              <div>
                <h2 className="text-lg font-bold text-[#222222] mb-4">المميزات</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {enabledFeatures.map(([key]) => (
                    <div key={key} className="flex items-center gap-2.5 bg-[#F9F9F9] rounded-xl px-3 py-2.5">
                      <span className="text-lg">{FEATURE_ICONS[key] ?? "✓"}</span>
                      <span className="text-sm font-medium">{FEATURE_LABELS[key] ?? key}</span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* Map */}
          {listing.lat && listing.lng && listing.lat !== 0 && listing.lng !== 0 && (
            <>
              <hr className="border-gray-100" />
              <div>
                <h2 className="text-lg font-bold text-[#222222] mb-4">الموقع</h2>
                <div className="rounded-2xl overflow-hidden border border-gray-100 shadow-sm">
                  <iframe
                    src={`https://maps.google.com/maps?q=${listing.lat},${listing.lng}&z=15&output=embed`}
                    width="100%" height="280" style={{ border: 0 }}
                    loading="lazy" referrerPolicy="no-referrer-when-downgrade"
                    title="موقع العقار"
                  />
                </div>
                <p className="text-sm text-[#717171] mt-2 flex items-center gap-1">
                  <MapPin size={13} />
                  {listing.city}{listing.district ? ` · ${listing.district}` : ""}
                </p>
              </div>
            </>
          )}

          {/* Owner */}
          {listing.owner?.name && (
            <>
              <hr className="border-gray-100" />
              <div>
                <h2 className="text-lg font-bold text-[#222222] mb-4">المعلن</h2>
                <div className="flex items-center gap-4 bg-[#F9F9F9] rounded-2xl p-5">
                  <div className="relative w-14 h-14 rounded-2xl overflow-hidden bg-gray-200 shrink-0">
                    {listing.owner.photo ? (
                      <Image src={listing.owner.photo} alt={listing.owner.name ?? ""} fill className="object-cover" unoptimized />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-2xl text-gray-400">👤</div>
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-[#222222]">{listing.owner.name}</p>
                    {listing.owner.rating !== undefined && (
                      <div className="flex items-center gap-1 mt-0.5">
                        <Star size={13} className="text-yellow-400 fill-yellow-400" />
                        <span className="text-sm text-[#717171]">
                          {listing.owner.rating.toFixed(1)}
                          {listing.owner.reviewCount !== undefined && ` (${listing.owner.reviewCount})`}
                        </span>
                      </div>
                    )}
                    {listing.owner.lastActive && (
                      <p className="text-xs text-gray-400 mt-1">آخر ظهور: {timeAgo(listing.owner.lastActive)}</p>
                    )}
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Desktop contact buttons */}
          <div className="hidden sm:flex gap-3 pt-4">
            {ownerPhone && (
              <>
                <a href={`https://wa.me/${ownerPhone.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer"
                  className="flex-1 flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 text-white font-bold py-3.5 rounded-2xl transition-colors">
                  <MessageCircle size={18} /> واتساب
                </a>
                <a href={`tel:${ownerPhone}`}
                  className="flex-1 flex items-center justify-center gap-2 bg-[#F5A623] hover:bg-[#E09400] text-white font-bold py-3.5 rounded-2xl transition-colors">
                  <Phone size={18} /> اتصال
                </a>
              </>
            )}
            <div className="flex-1"><OpenInApp listingId={id} /></div>
          </div>
        </div>
      </main>

      {/* Mobile fixed bottom bar */}
      <div className="fixed bottom-0 start-0 end-0 z-40 bg-white border-t border-gray-100 shadow-lg px-4 py-3 sm:hidden">
        <div className="flex gap-2 max-w-lg mx-auto">
          {ownerPhone && (
            <>
              <a href={`https://wa.me/${ownerPhone.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer"
                className="flex-1 flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 text-white font-bold py-3.5 rounded-2xl transition-colors">
                <MessageCircle size={18} /> واتساب
              </a>
              <a href={`tel:${ownerPhone}`}
                className="flex-1 flex items-center justify-center gap-2 bg-[#F5A623] hover:bg-[#E09400] text-white font-bold py-3.5 rounded-2xl transition-colors">
                <Phone size={18} /> اتصال
              </a>
            </>
          )}
          <div className={ownerPhone ? "w-12 shrink-0" : "flex-1"}>
            <OpenInApp listingId={id} />
          </div>
        </div>
      </div>
    </>
  );
}
