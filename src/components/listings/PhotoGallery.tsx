"use client";

import { useState } from "react";
import Image from "next/image";
import { X, ChevronLeft, ChevronRight } from "lucide-react";

interface Props {
  photos: string[];
  title: string;
}

export default function PhotoGallery({ photos, title }: Props) {
  const [lightbox, setLightbox] = useState<number | null>(null);
  const images = photos.length > 0 ? photos : [];

  function prev() {
    setLightbox((i) => (i !== null ? (i - 1 + images.length) % images.length : 0));
  }

  function next() {
    setLightbox((i) => (i !== null ? (i + 1) % images.length : 0));
  }

  return (
    <>
      {/* Main photo */}
      <div
        className="relative w-full aspect-[16/9] sm:aspect-[2/1] bg-gray-100 overflow-hidden"
        onClick={() => images.length > 0 ? setLightbox(0) : undefined}
        style={{ cursor: images.length > 0 ? "pointer" : "default" }}
      >
        {images.length > 0 ? (
          <Image
            src={images[0]}
            alt={title}
            fill
            className="object-cover"
            priority
            unoptimized
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200">
            <span className="text-8xl opacity-20">🏠</span>
          </div>
        )}
        {images.length > 1 && (
          <div className="absolute bottom-3 end-3 bg-black/50 text-white text-xs px-2.5 py-1 rounded-full backdrop-blur-sm">
            {images.length} صور
          </div>
        )}
      </div>

      {/* Thumbnail strip */}
      {images.length > 1 && (
        <div className="flex gap-2 overflow-x-auto p-3 bg-gray-50 border-b border-gray-100">
          {images.map((src, i) => (
            <button
              key={i}
              onClick={() => setLightbox(i)}
              className={`relative shrink-0 w-20 h-16 rounded-lg overflow-hidden border-2 transition-all ${
                i === 0 ? "border-[#F5A623]" : "border-transparent hover:border-gray-300"
              }`}
            >
              <Image src={src} alt="" fill className="object-cover" unoptimized />
            </button>
          ))}
        </div>
      )}

      {/* Lightbox */}
      {lightbox !== null && images.length > 0 && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center"
          onClick={() => setLightbox(null)}
        >
          <button
            className="absolute top-4 end-4 text-white p-2 hover:bg-white/10 rounded-full"
            onClick={() => setLightbox(null)}
          >
            <X size={28} />
          </button>

          {images.length > 1 && (
            <>
              <button
                className="absolute start-4 top-1/2 -translate-y-1/2 text-white p-2 hover:bg-white/10 rounded-full"
                onClick={(e) => { e.stopPropagation(); prev(); }}
              >
                <ChevronRight size={32} />
              </button>
              <button
                className="absolute end-4 top-1/2 -translate-y-1/2 text-white p-2 hover:bg-white/10 rounded-full"
                onClick={(e) => { e.stopPropagation(); next(); }}
              >
                <ChevronLeft size={32} />
              </button>
            </>
          )}

          <div
            className="relative w-full max-w-4xl max-h-[80vh] aspect-video mx-8"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={images[lightbox]}
              alt={title}
              fill
              className="object-contain"
              unoptimized
            />
          </div>

          <div className="absolute bottom-4 text-white/60 text-sm">
            {lightbox + 1} / {images.length}
          </div>
        </div>
      )}
    </>
  );
}
