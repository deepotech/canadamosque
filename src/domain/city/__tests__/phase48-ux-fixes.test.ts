import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  deduplicateCityDisplayNames,
  matchesMosqueSearchQuery,
  normalizeSearchText,
} from "@/domain/geo/text-normalize";
import { getPublishedSiteStats, getPublishedSiteStatsSync } from "@/domain/city/site-stats";
import { CanonicalMosqueRepository } from "@/domain/mosque/canonical-repository";
import { getAllRegistryCities } from "@/domain/city/city-registry";
import { filterMosquesByArea } from "@/domain/geo/area-slugs";
import { MosqueCard } from "@/components/finder/MosqueCard";
import { Mosque } from "@/domain/mosque/types";
import { MosqueCardItem } from "@/domain/mosque/card-model";

const SAMPLE_MOSQUE: Mosque = {
  id: "test-mosque-1",
  name: "Sample Mosque",
  slug: "sample-mosque-toronto",
  address: "100 Main St, Toronto, ON",
  city: "Toronto",
  province: "ON",
  postalCode: null,
  coordinates: { latitude: 43.6532, longitude: -79.3832 },
  timezone: "America/Toronto",
  phone: null,
  email: null,
  website: null,
  classification: "MOSQUE",
  status: "ACTIVE",
  openingHours: {
    days: [
      {
        day: "Friday",
        isClosed: false,
        isOpen24Hours: false,
        rawText: "5:00 AM to 10:00 PM",
        periods: [{ openTime: "05:00", closeTime: "22:00" }],
      },
    ],
  },
  iqamahSchedule: null,
  jummahSchedule: null,
  facilities: {
    wuduArea: null,
    womenPrayerSection: null,
    parkingAvailable: null,
    wheelchairAccessible: null,
    dailyPrayersHeld: null,
    notes: null,
  },
  sourceMetadata: {
    sourceName: "official_verification",
    rating: null,
    reviewCount: null,
    lastVerifiedAt: "2026-12-18T00:00:00.000Z",
    lastIngestedAt: "2026-12-18T00:00:00.000Z",
    confidenceScore: 1,
    coordinateSource: null,
    coordinatePrecisionNote: null,
  },
  createdAt: "2026-12-18T00:00:00.000Z",
  updatedAt: "2026-12-18T00:00:00.000Z",
};

describe("Phase 48 — Production UX & SEO Fixes Regression", () => {
  describe("Task 1: Hydration Safety & Behavioral Status Rendering on MosqueCard", () => {
    it("defers non-precomputed getFacilityOpenStatus to client useEffect without suppressHydrationWarning", () => {
      const cardSource = fs.readFileSync(
        path.join(process.cwd(), "src/components/finder/MosqueCard.tsx"),
        "utf8"
      );
      expect(cardSource).toContain('"use client"');
      expect(cardSource).toContain("useEffect");
      expect(cardSource).toContain("hasPrecomputedStatus");
      expect(cardSource).not.toContain("suppressHydrationWarning");
    });

    it("renders neutral Checking hours state (never Closed) during SSR for raw Mosque with openingHours", () => {
      const html = renderToStaticMarkup(React.createElement(MosqueCard, { mosque: SAMPLE_MOSQUE }));
      expect(html).toContain("Checking hours");
      expect(html).not.toContain("Closed");
      expect(html).not.toContain("Open now");
    });

    it("renders no status badge when openingHours is null", () => {
      const noHours: Mosque = { ...SAMPLE_MOSQUE, openingHours: null };
      const html = renderToStaticMarkup(React.createElement(MosqueCard, { mosque: noHours }));
      expect(html).not.toContain("Checking hours");
      expect(html).not.toContain("Closed");
      expect(html).not.toContain("Open now");
    });

    it("preserves precomputed isOpen values on MosqueCardItem (true, false, and null)", () => {
      const baseCard: MosqueCardItem = {
        id: "c1",
        name: "Card Mosque",
        slug: "card-mosque",
        address: "100 Main St",
        coordinates: { latitude: 43.65, longitude: -79.38 },
        classification: "MOSQUE",
        facilities: {
          wheelchairAccessible: null,
          parkingAvailable: null,
          womenPrayerSection: null,
        },
        isOpen: true,
      };

      expect(renderToStaticMarkup(React.createElement(MosqueCard, { mosque: baseCard }))).toContain("Open now");
      expect(
        renderToStaticMarkup(React.createElement(MosqueCard, { mosque: { ...baseCard, isOpen: false } }))
      ).toContain("Closed");
      const nullHtml = renderToStaticMarkup(
        React.createElement(MosqueCard, { mosque: { ...baseCard, isOpen: null } })
      );
      expect(nullHtml).not.toContain("Open now");
      expect(nullHtml).not.toContain("Closed");
    });
  });

  describe("Task 2: Accent-Insensitive Search & Montreal Metro Discoverability", () => {
    it("normalizes Montreal/Montréal, Quebec/Québec, Sherbrooke, case, whitespace, and empty strings", () => {
      expect(normalizeSearchText("Montreal")).toBe("montreal");
      expect(normalizeSearchText("Montréal")).toBe("montreal");
      expect(normalizeSearchText("Quebec")).toBe("quebec");
      expect(normalizeSearchText("Québec")).toBe("quebec");
      expect(normalizeSearchText("Sherbrooke")).toBe("sherbrooke");
      expect(normalizeSearchText("  MONTRÉAL  ")).toBe("montreal");
      expect(normalizeSearchText("   ")).toBe("");
    });

    it("deduplicates Montreal and Montréal into a single option while preserving Montréal", () => {
      const deduped = deduplicateCityDisplayNames([
        "Toronto",
        "Montreal",
        "Montréal",
        "Québec",
        "Quebec",
        "Sherbrooke",
        "Surrey",
        "Hamilton",
      ]);

      expect(deduped.filter((c) => normalizeSearchText(c) === "montreal")).toEqual(["Montréal"]);
      expect(deduped.filter((c) => normalizeSearchText(c) === "quebec")).toEqual(["Québec"]);
      expect(deduped).toContain("Sherbrooke");
    });

    it("matches all 67 Montreal published records (including boroughs) for both Montreal and Montréal with no duplicates or unrelated cities", async () => {
      const repo = new CanonicalMosqueRepository();
      const all = await repo.list();
      const montrealRecords = await repo.getMosquesByCity("montreal");
      expect(montrealRecords.length).toBe(67);

      const matchedPlain = all.filter((m) => matchesMosqueSearchQuery(m, "Montreal"));
      const matchedAccented = all.filter((m) => matchesMosqueSearchQuery(m, "Montréal"));

      const expectedIds = montrealRecords.map((m) => m.id).sort();
      const plainIds = matchedPlain.map((m) => m.id).sort();
      const accentedIds = matchedAccented.map((m) => m.id).sort();

      expect(plainIds).toEqual(expectedIds);
      expect(accentedIds).toEqual(expectedIds);
      expect(new Set(plainIds).size).toBe(expectedIds.length);
      for (const m of matchedPlain) {
        expect(m.province).toBe("QC");
      }
    });

    it("verifies all 6 Montreal borough queries (Saint-Laurent, Saint-Léonard, LaSalle, Lachine, Pierrefonds, Verdun)", async () => {
      const repo = new CanonicalMosqueRepository();
      const all = await repo.list();
      const boroughs = ["Saint-Laurent", "Saint-Léonard", "LaSalle", "Lachine", "Pierrefonds", "Verdun"];

      for (const borough of boroughs) {
        const results = all.filter((m) => matchesMosqueSearchQuery(m, borough));
        expect(results.length).toBeGreaterThanOrEqual(2);
        const normBorough = normalizeSearchText(borough);
        for (const m of results) {
          expect(m.province).toBe("QC");
          const hay = normalizeSearchText(`${m.name} ${m.address} ${m.city}`);
          expect(hay).toContain(normBorough);
        }
      }

      const shortQuery = all.filter((m) => matchesMosqueSearchQuery(m, "ontreal"));
      expect(shortQuery.some((m) => normalizeSearchText(m.city) === "saint-leonard")).toBe(false);
    });
  });

  describe("Task 3 & 6: Accessible Mobile Navigation & Responsive Header", () => {
    it("includes accessible toggle attributes, focus on open, Escape handling, and all 4 required links", () => {
      const headerSource = fs.readFileSync(
        path.join(process.cwd(), "src/components/layout/Header.tsx"),
        "utf8"
      );
      expect(headerSource).toContain("aria-expanded={isMenuOpen}");
      expect(headerSource).toContain('aria-controls="mobile-navigation"');
      expect(headerSource).toContain("firstMenuLinkRef.current?.focus()");
      expect(headerSource).toContain('event.key === "Escape"');
      expect(headerSource).toContain("Find Mosques");
      expect(headerSource).toContain("Provinces");
      expect(headerSource).toContain("Prayer Times");
      expect(headerSource).toContain("Jummah Times");
      expect(headerSource).toContain("whitespace-nowrap");
    });
  });

  describe("Task 4: Dynamic Site Statistics (No Hardcoded Counts)", () => {
    it("derives published mosque and active city counts dynamically and sync/async match", async () => {
      const repo = new CanonicalMosqueRepository();
      const published = await repo.list();
      const activeRegistryCities = getAllRegistryCities().filter(
        (city) => filterMosquesByArea(published, city.slug).length > 0
      );

      const asyncStats = await getPublishedSiteStats(repo);
      const syncStats = getPublishedSiteStatsSync();

      // Independent reconciliation directly from published.json files on disk
      let diskPublishedCount = 0;
      let diskActiveCityCount = 0;
      for (const city of getAllRegistryCities()) {
        const diskPath = path.join(process.cwd(), city.outputDir, "published.json");
        const diskRecords = JSON.parse(fs.readFileSync(diskPath, "utf8")) as unknown[];
        if (diskRecords.length > 0) {
          diskActiveCityCount += 1;
          diskPublishedCount += diskRecords.length;
        }
      }

      expect(asyncStats.mosqueCount).toBe(published.length);
      expect(asyncStats.mosqueCount).toBe(diskPublishedCount);
      expect(asyncStats.cityCount).toBe(activeRegistryCities.length);
      expect(asyncStats.cityCount).toBe(diskActiveCityCount);
      expect(syncStats).toEqual(asyncStats);

      const homeSource = fs.readFileSync(path.join(process.cwd(), "src/app/page.tsx"), "utf8");
      const mosquesPageSource = fs.readFileSync(
        path.join(process.cwd(), "src/app/mosques/page.tsx"),
        "utf8"
      );

      expect(homeSource).not.toContain("331");
      expect(homeSource).not.toContain("9 Metropolises");
      expect(mosquesPageSource).not.toContain("331");
      expect(mosquesPageSource).not.toContain("9 Metropolises");
    });

    it("excludes a city with zero published records in an isolated repository fixture", async () => {
      const repo = new CanonicalMosqueRepository();
      const published = await repo.list();
      const withoutSurrey = published.filter((m) => m.city.toLowerCase() !== "surrey");

      const fakeRepo = {
        list: async () => withoutSurrey,
      } as unknown as CanonicalMosqueRepository;

      const fullStats = await getPublishedSiteStats(repo);
      const filteredStats = await getPublishedSiteStats(fakeRepo);

      expect(filteredStats.cityCount).toBe(fullStats.cityCount - 1);
      expect(filteredStats.cityNames).not.toContain("Surrey");
      expect(filteredStats.mosqueCount).toBe(withoutSurrey.length);
    });
  });

  describe("Task 5: Touch Targets (>= 44px)", () => {
    it("enforces min-h-[44px] on city jump pills, List/Map toggle, and Load Interactive Map button", () => {
      const homeSource = fs.readFileSync(path.join(process.cwd(), "src/app/page.tsx"), "utf8");
      const finderSource = fs.readFileSync(
        path.join(process.cwd(), "src/components/finder/MosqueFinder.tsx"),
        "utf8"
      );
      const mapSource = fs.readFileSync(
        path.join(process.cwd(), "src/components/map/MosqueLocationMap.tsx"),
        "utf8"
      );

      expect(homeSource).toContain("min-h-[44px]");
      expect(finderSource).toContain("min-h-[44px] min-w-[44px]");
      expect(mapSource).toContain("min-h-[44px]");
    });
  });
});
