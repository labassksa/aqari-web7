"use client";

import Image from "next/image";
import Link from "next/link";
import { useLocale } from "next-intl";
import { Bed, Bath, Maximize2 } from "lucide-react";
import type { Listing } from "@/types/listing";
import { formatPrice, formatListingType, formatAdNumber } from "@/lib/format";

interface Props {
  listing: Listing;
}

export default function ListingCard({ listing }: Props) {
  const locale = useLocale();

  function cacheListing() {
    try {
      sessionStorage.setItem(`listing_${listing.id}`, JSON.stringify(listing));
    } catch {}
  }

  return (
    <Link
      onClick={cacheListing}
      href={`/${locale}/listings/${listing.id}`}
      className="group bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all overflow-hidden flex flex-col"
    >
      {/* Photo */}
      <div className="relative aspect-[4/3] bg-gray-100 overflow-hidden">
        {listing.coverPhoto ? (
          <Image
            src={listing.coverPhoto}
            alt={listing.title}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
            unoptimized
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200">
            <span className="text-5xl opacity-30">🏠</span>
          </div>
        )}

        {/* Badges */}
        <div className="absolute top-3 start-3 flex flex-col gap-1.5">
          {listing.isGolden && (
            <span className="inline-flex items-center gap-1 bg-yellow-400 text-yellow-900 text-[11px] font-bold px-2 py-0.5 rounded-full shadow">
              ⭐ ذهبي
            </span>
          )}
          {listing.isPromoted && !listing.isGolden && (
            <span className="inline-flex items-center gap-1 bg-[#F5A623] text-white text-[11px] font-bold px-2 py-0.5 rounded-full shadow">
              ✦ مميز
            </span>
          )}
        </div>

        {/* Listing type */}
        <div className="absolute top-3 end-3">
          <span className="bg-black/60 text-white text-[11px] font-semibold px-2 py-0.5 rounded-full backdrop-blur-sm">
            {formatListingType(listing.listingType)}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 flex flex-col gap-2 flex-1">
        {/* Location */}
        <p className="text-xs text-[#717171]">
          {listing.city}
          {listing.district ? ` · ${listing.district}` : ""}
          {" · "}
          {listing.category}
        </p>

        {/* Title */}
        <h3 className="text-sm font-semibold text-[#222222] line-clamp-2 leading-snug">
          {listing.title}
        </h3>

        {/* Price */}
        <p className="text-base font-black text-[#F5A623] mt-auto">
          {formatPrice(listing.price)}
        </p>

        {/* Stats */}
        {(listing.area || listing.bedrooms || listing.bathrooms) && (
          <div className="flex items-center gap-3 text-xs text-[#717171]">
            {listing.area && (
              <span className="flex items-center gap-1">
                <Maximize2 size={12} />
                {listing.area} م²
              </span>
            )}
            {listing.bedrooms !== undefined && listing.bedrooms > 0 && (
              <span className="flex items-center gap-1">
                <Bed size={12} />
                {listing.bedrooms}
              </span>
            )}
            {listing.bathrooms !== undefined && listing.bathrooms > 0 && (
              <span className="flex items-center gap-1">
                <Bath size={12} />
                {listing.bathrooms}
              </span>
            )}
          </div>
        )}

        {/* Ad number */}
        {listing.adNumber && (
          <p className="text-[10px] text-gray-400">{formatAdNumber(listing.adNumber)}</p>
        )}
      </div>
    </Link>
  );
}
