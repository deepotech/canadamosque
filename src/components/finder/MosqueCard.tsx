"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Mosque } from "@/domain/mosque/types";
import { MosqueCardItem } from "@/domain/mosque/card-model";
import { MosqueTypeBadge } from "@/components/mosque/MosqueTypeBadge";
import { formatDistanceKm } from "@/domain/geo/distance";
import { getFacilityOpenStatus } from "@/domain/opening-hours/status";

export interface MosqueCardProps {
  mosque: MosqueCardItem | Mosque;
  distanceKm?: number | null;
  onSelectOnMap?: () => void;
  isSelected?: boolean;
  hasVerifiedIqamah?: boolean;
  hasVerifiedJummah?: boolean;
}

export function MosqueCard({
  mosque,
  distanceKm,
  onSelectOnMap,
  isSelected = false,
  hasVerifiedIqamah = false,
  hasVerifiedJummah = false,
}: MosqueCardProps) {
  const hasPrecomputedStatus = "isOpen" in mosque && mosque.isOpen !== undefined;
  const hasOpeningHours =
    "openingHours" in mosque &&
    mosque.openingHours !== null &&
    Array.isArray(mosque.openingHours.days) &&
    mosque.openingHours.days.length > 0;
  const [clientIsOpen, setClientIsOpen] = useState<boolean | null>(null);

  useEffect(() => {
    if (hasPrecomputedStatus || !hasOpeningHours) return;
    const result = getFacilityOpenStatus(
      mosque.openingHours,
      "timezone" in mosque ? mosque.timezone : "America/Toronto"
    );
    setClientIsOpen(result.isOpen);
  }, [hasPrecomputedStatus, hasOpeningHours, mosque]);

  const openStatus = hasPrecomputedStatus
    ? { isOpen: mosque.isOpen }
    : { isOpen: clientIsOpen };
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${mosque.coordinates.latitude},${mosque.coordinates.longitude}`;

  return (
    <div
      className={`rounded-xl border transition-all p-4 sm:p-5 bg-white ${
        isSelected
          ? "border-emerald-600 ring-2 ring-emerald-600/20 shadow-md"
          : "border-stone-200 hover:border-stone-300 hover:shadow-sm"
      }`}
    >
      <div className="flex items-center gap-2 mb-1.5 flex-wrap">
        <MosqueTypeBadge classification={mosque.classification} />

        {/* Distance badge if available */}
        {distanceKm !== undefined && distanceKm !== null && (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-800 border border-emerald-200">
            📍 {formatDistanceKm(distanceKm)}
          </span>
        )}

        {/* Facility open/closed status badge based solely on canonical hours */}
        {openStatus.isOpen !== null ? (
          <span
            className={`inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full ${
              openStatus.isOpen
                ? "bg-emerald-50 text-emerald-700"
                : "bg-stone-100 text-stone-600"
            }`}
          >
            {openStatus.isOpen ? "● Open now" : "○ Closed"}
          </span>
        ) : (
          !hasPrecomputedStatus &&
          hasOpeningHours && (
            <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-stone-100 text-stone-600">
              ○ Checking hours
            </span>
          )
        )}

        {/* Schedule indicators ONLY when verified */}
        {hasVerifiedIqamah && (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-800 bg-emerald-100/70 border border-emerald-200 px-2 py-0.5 rounded-full">
            🕌 Iqamah verified
          </span>
        )}

        {hasVerifiedJummah && (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-teal-800 bg-teal-100/70 border border-teal-200 px-2 py-0.5 rounded-full">
            👥 Jummah available
          </span>
        )}
      </div>

      <h3 className="text-base font-bold text-stone-900 line-clamp-1">
        <Link
          href={`/mosque/${mosque.slug}`}
          className="hover:text-emerald-700 transition"
        >
          {mosque.name}
        </Link>
      </h3>

      <p className="mt-1 text-xs text-stone-500 line-clamp-1">
        {mosque.address}
      </p>

      {/* Facilities quick tags */}
      <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] text-stone-600">
        {mosque.facilities.wheelchairAccessible && (
          <span className="inline-flex items-center gap-1 rounded bg-stone-50 px-2 py-0.5 border border-stone-200">
            ♿ Accessible
          </span>
        )}
        {mosque.facilities.parkingAvailable && (
          <span className="inline-flex items-center gap-1 rounded bg-stone-50 px-2 py-0.5 border border-stone-200">
            🅿️ Parking
          </span>
        )}
        {mosque.facilities.womenPrayerSection && (
          <span className="inline-flex items-center gap-1 rounded bg-stone-50 px-2 py-0.5 border border-stone-200">
            🧕 Women&apos;s Area
          </span>
        )}
      </div>

      {/* Bottom actions */}
      <div className="mt-4 pt-3 border-t border-stone-100 flex items-center justify-between gap-2">
        {onSelectOnMap ? (
          <div className="flex items-center gap-2">
            <Link
              href={`/mosque/${mosque.slug}`}
              className="min-h-[44px] inline-flex items-center justify-center rounded-lg bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 transition shadow-2xs"
            >
              View Profile →
            </Link>
            <button
              type="button"
              onClick={onSelectOnMap}
              className="min-h-[44px] inline-flex items-center justify-center rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs font-medium text-stone-600 hover:bg-stone-50 transition"
              aria-label={`Highlight ${mosque.name} on map`}
            >
              🗺️ Map
            </button>
          </div>
        ) : (
          <Link
            href={`/mosque/${mosque.slug}`}
            className="min-h-[44px] inline-flex items-center justify-center rounded-lg bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 transition shadow-2xs"
          >
            View Profile →
          </Link>
        )}

        <a
          href={directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[44px] inline-flex items-center justify-center px-3 py-2 text-xs font-medium text-stone-600 hover:text-stone-900 underline underline-offset-2"
        >
          Directions ↗
        </a>
      </div>
    </div>
  );
}
