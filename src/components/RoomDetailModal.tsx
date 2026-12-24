"use client";

import React, { useEffect, useState } from "react";
import { Check, Eye, Maximize2, Users, X } from "lucide-react";
import { formatPLN, type CrmService } from "@/lib/crm";
import { getRoomDetails } from "@/lib/photos";

export function RoomDetailModal({
  room,
  checkInTime,
  checkOutTime,
  onClose,
  onBook,
}: {
  room: CrmService | null;
  checkInTime: string;
  checkOutTime: string;
  onClose: () => void;
  onBook: (roomId: string) => void;
}) {
  const [photoIdx, setPhotoIdx] = useState(0);

  useEffect(() => {
    setPhotoIdx(0);
  }, [room?.id]);

  useEffect(() => {
    if (!room) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [room, onClose]);

  if (!room) return null;
  const details = getRoomDetails(room.name);
  const activePhoto = details.photos[photoIdx] ?? details.photos[0];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={room.name}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 sm:p-6 animate-backdrop-in"
      onClick={onClose}
    >
      <div
        className="animate-modal-in relative w-full max-w-[920px] max-h-[90vh] overflow-y-auto rounded-[12px] bg-[#f7f5f0] border border-black/[0.08] shadow-[0_30px_80px_-20px_rgba(0,0,0,0.45)] grid grid-cols-1 md:grid-cols-12"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Zamknij szczegóły pokoju"
          className="absolute right-3.5 top-3.5 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#1c1917] shadow-sm hover:bg-white cursor-pointer"
        >
          <X className="h-4.5 w-4.5" strokeWidth={1.75} />
        </button>

        {/* Left: multi-photo viewer */}
        <div className="md:col-span-7 bg-[#e2ded3] flex flex-col">
          <div className="relative aspect-[4/3] md:aspect-auto md:flex-1 overflow-hidden">
            <img
              src={activePhoto.src}
              alt={activePhoto.alt}
              className="h-full w-full object-cover"
            />
          </div>
          <div className="grid grid-cols-3 gap-1.5 bg-white p-2 border-t border-black/[0.06]">
            {details.photos.map((photo, idx) => (
              <button
                key={photo.src}
                type="button"
                onClick={() => setPhotoIdx(idx)}
                className={`overflow-hidden rounded-[6px] aspect-[4/3] cursor-pointer transition-opacity ${
                  idx === photoIdx
                    ? "ring-2 ring-[#1b3b36] opacity-100"
                    : "opacity-65 hover:opacity-100"
                }`}
              >
                <img
                  src={photo.src}
                  alt={photo.alt}
                  className="h-full w-full object-cover"
                />
              </button>
            ))}
          </div>
        </div>

        {/* Right: specs + amenities */}
        <div className="md:col-span-5 p-6 sm:p-7 flex flex-col justify-between gap-6 bg-white">
          <div className="space-y-4">
            <div>
              <p className="text-[12px] text-[#78716c]">{room.category}</p>
              <h3 className="mt-1 font-serif text-[30px] leading-[1.1] text-[#1c1917]">
                {room.name}
              </h3>
              <p className="mt-2.5 text-[14px] leading-relaxed text-[#57534e]">
                {room.description}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5 rounded-[8px] bg-[#f7f5f0] p-3.5 text-[13px] border border-black/[0.06]">
              <div className="flex items-center gap-2 text-[#1c1917]">
                <Maximize2 className="h-3.5 w-3.5 text-[#9e7c4e]" strokeWidth={1.6} />
                <span className="tabular-nums">{details.area}</span>
              </div>
              <div className="flex items-center gap-2 text-[#1c1917]">
                <Users className="h-3.5 w-3.5 text-[#9e7c4e]" strokeWidth={1.6} />
                <span className="tabular-nums">do {room.capacity} os.</span>
              </div>
              <div className="col-span-2 flex items-center gap-2 text-[#57534e]">
                <Eye className="h-3.5 w-3.5 shrink-0 text-[#9e7c4e]" strokeWidth={1.6} />
                <span>{details.view}</span>
              </div>
            </div>

            <div>
              <p className="text-[12px] font-medium text-[#1c1917] mb-2">
                W pokoju znajdziesz
              </p>
              <ul className="space-y-1.5 text-[13px] text-[#57534e]">
                {details.amenities.map((a) => (
                  <li key={a} className="flex items-start gap-2">
                    <Check
                      className="h-3.5 w-3.5 mt-0.5 shrink-0 text-[#1b3b36]"
                      strokeWidth={2}
                    />
                    <span>{a}</span>
                  </li>
                ))}
              </ul>
            </div>

            <p className="text-[12px] text-[#78716c] tabular-nums">
              Zameldowanie od {checkInTime} · wymeldowanie do {checkOutTime}
            </p>
          </div>

          <div className="border-t border-black/[0.08] pt-4 flex items-center justify-between gap-4">
            <div>
              <span className="text-[12px] text-[#78716c] block">Cena za dobę</span>
              <span className="text-[22px] font-medium text-[#1c1917] tabular-nums">
                {formatPLN(room.priceCents)}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                onClose();
                onBook(room.id);
              }}
              className="h-11 rounded-[6px] bg-[#1b3b36] px-5 text-[14px] font-medium text-white transition-[background-color,transform] duration-150 hover:bg-[#132c28] active:scale-[0.98] cursor-pointer"
            >
              Zarezerwuj
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
