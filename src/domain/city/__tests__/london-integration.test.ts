import { describe, it, expect } from "vitest";
import { CanonicalMosqueRepository } from "@/domain/mosque/canonical-repository";
import {
  CANADIAN_CITIES,
  SUPPORTED_CITY_SLUGS,
  getCityConfigBySlug,
} from "@/domain/city/city-config";
import { generateCityMetadata } from "@/domain/seo/province-city-seo";
import { generateMetadata as generateAreaMetadata } from "@/app/mosques/[area]/page";
import { generateMetadata as generateMosqueMetadata } from "@/app/mosque/[slug]/page";
import { siteConfig } from "@/config/site";
import sitemap from "@/app/sitemap";

const EXPECTED_EXISTING_CITY_COUNTS: Record<string, number> = {
  toronto: 96,
  ottawa: 27,
  mississauga: 31,
  brampton: 24,
  vancouver: 9,
  calgary: 28,
  edmonton: 34,
  montreal: 67,
  winnipeg: 15,
};

const APPROVED_LONDON_IDS = [
  "mosque-lon-1",
  "mosque-lon-2",
  "mosque-lon-3",
  "mosque-lon-4",
];

const APPROVED_LONDON_SLUGS = [
  "london-muslim-mosque-london",
  "islamic-centre-of-southwest-ontario-london",
  "hyatt-mosque-and-center-london",
  "al-mahdi-islamic-community-centre-london",
];

describe("Phase 25 — Controlled London Four-Record Integration", () => {
  const repo = new CanonicalMosqueRepository();

  it("1. integrates exactly four London records", async () => {
    const londonMosques = await repo.getMosquesByCity("london");
    expect(londonMosques).toHaveLength(4);
    expect(londonMosques.map((m) => m.id).sort()).toEqual([...APPROVED_LONDON_IDS].sort());
    expect(londonMosques.map((m) => m.slug).sort()).toEqual([...APPROVED_LONDON_SLUGS].sort());
  });

  it("2. excludes staging-lon-5 and any fifth unverified London record", async () => {
    const all = await repo.list();
    const londonMosques = all.filter((m) => m.city.toLowerCase() === "london");
    expect(londonMosques).toHaveLength(4);
    expect(all.find((m) => m.id === "staging-lon-5")).toBeUndefined();
    expect(londonMosques.find((m) => m.name.toLowerCase().includes("bosnian"))).toBeUndefined();
    expect(londonMosques.find((m) => m.address.toLowerCase().includes("holborn"))).toBeUndefined();
  });

  it("3. ensures all 342 IDs and slugs are globally unique", async () => {
    const all = await repo.list();
    expect(all).toHaveLength(345);
    const ids = new Set(all.map((m) => m.id));
    const slugs = new Set(all.map((m) => m.slug));
    expect(ids.size).toBe(345);
    expect(slugs.size).toBe(345);
  });

  it("4. keeps all existing 331 published records unchanged across the 9 existing cities", async () => {
    let existingTotal = 0;
    for (const [slug, expectedCount] of Object.entries(EXPECTED_EXISTING_CITY_COUNTS)) {
      const cityMosques = await repo.getMosquesByCity(slug);
      expect(cityMosques.length).toBe(expectedCount);
      existingTotal += cityMosques.length;
    }
    expect(existingTotal).toBe(331);
  });

  it("5. keeps existing city routes, canonical URLs, and indexability unchanged", async () => {
    for (const slug of Object.keys(EXPECTED_EXISTING_CITY_COUNTS)) {
      expect(SUPPORTED_CITY_SLUGS).toContain(slug);
      const cfg = getCityConfigBySlug(slug);
      expect(cfg).not.toBeNull();
      expect(cfg?.canonicalMosqueRoute).toBe(`/mosques/${slug}`);
      expect(cfg?.canonicalPrayerRoute).toBe(`/prayer-times/${slug}`);

      const count = EXPECTED_EXISTING_CITY_COUNTS[slug];
      const meta = generateCityMetadata(slug, count);
      expect(String(meta.alternates?.canonical)).toBe(`${siteConfig.url}/cities/${slug}`);
      const robots = meta.robots as { index?: boolean; follow?: boolean };
      expect(robots.index).toBe(true);
      expect(robots.follow).toBe(true);
    }
  });

  it("6. enforces noindex, follow and self-canonical on London city metadata and /mosques/london", async () => {
    const londonMeta = generateCityMetadata("london", 4);
    const londonRobots = londonMeta.robots as {
      index?: boolean;
      follow?: boolean;
      googleBot?: { index?: boolean; follow?: boolean };
    };
    expect(londonRobots.index).toBe(false);
    expect(londonRobots.follow).toBe(true);
    expect(londonRobots.googleBot?.index).toBe(false);
    expect(londonRobots.googleBot?.follow).toBe(true);
    expect(String(londonMeta.alternates?.canonical)).toBe(`${siteConfig.url}/cities/london`);

    const areaMeta = await generateAreaMetadata({ params: Promise.resolve({ area: "london" }) });
    const areaRobots = areaMeta.robots as { index?: boolean; follow?: boolean };
    expect(areaRobots.index).toBe(false);
    expect(areaRobots.follow).toBe(true);
    expect(String(areaMeta.alternates?.canonical)).toBe(`${siteConfig.url}/cities/london`);
  });

  it("7. excludes /cities/london from the sitemap while keeping the 4 London mosque profiles", async () => {
    const entries = await sitemap();
    const urls = new Set(entries.map((e) => e.url));

    expect(urls.has(`${siteConfig.url}/cities/london`)).toBe(false);
    expect(urls.has(`${siteConfig.url}/mosques/london`)).toBe(false);
    for (const slug of APPROVED_LONDON_SLUGS) {
      expect(urls.has(`${siteConfig.url}/mosque/${slug}`)).toBe(true);
    }
    for (const slug of Object.keys(EXPECTED_EXISTING_CITY_COUNTS)) {
      expect(urls.has(`${siteConfig.url}/cities/${slug}`)).toBe(true);
    }
    expect(CANADIAN_CITIES.london).toBeDefined();
  });

  it("8. retains index, follow on the four individual London mosque detail pages", async () => {
    for (const slug of APPROVED_LONDON_SLUGS) {
      const meta = await generateMosqueMetadata({ params: Promise.resolve({ slug }) });
      const robots = meta.robots as {
        index?: boolean;
        follow?: boolean;
        googleBot?: { index?: boolean; follow?: boolean };
      };
      expect(robots.index).toBe(true);
      expect(robots.follow).toBe(true);
      expect(robots.googleBot?.index).toBe(true);
      expect(robots.googleBot?.follow).toBe(true);
      expect(String(meta.alternates?.canonical)).toBe(`${siteConfig.url}/mosque/${slug}`);
    }
  });

  it("9. preserves accurate ODA/official coordinate provenance for London without google_places mislabeling", async () => {
    const londonMosques = await repo.getMosquesByCity("london");
    for (const m of londonMosques) {
      expect(m.sourceMetadata.sourceName).toBe("official_verification");
      expect(m.sourceMetadata.sourceName).not.toBe("google_places");
      expect(m.sourceMetadata.googleCid).toBeNull();
      expect(m.sourceMetadata.placeId).toBeNull();
      expect(m.sourceMetadata.coordinateSource).toBe("Statistics Canada ODA_ON_v1 (City of London)");
      expect(m.sourceMetadata.coordinatePrecisionNote).toContain("Municipal address / parcel point");
    }
  });

  it("10. keeps existing Google Places provenance backward-compatible for the 331 existing records", async () => {
    const all = await repo.list();
    const googlePlacesCities = all.filter(
      (m) => !["london", "surrey", "hamilton", "kitchener"].includes(m.city.toLowerCase())
    );
    expect(googlePlacesCities).toHaveLength(331);
    for (const m of googlePlacesCities) {
      expect(m.sourceMetadata.sourceName).toBe("google_places");
    }
  });

  it("11. never fabricates unverified services, ratings, opening hours, or prayer schedules for London", async () => {
    const londonMosques = await repo.getMosquesByCity("london");
    for (const m of londonMosques) {
      expect(m.phone).toBeNull();
      expect(m.email).toBeNull();
      expect(m.openingHours).toBeNull();
      expect(m.iqamahSchedule).toBeNull();
      expect(m.jummahSchedule).toBeNull();
      expect(m.sourceMetadata.rating).toBeNull();
      expect(m.sourceMetadata.reviewCount).toBeNull();
      expect(m.facilities.wuduArea).toBeNull();
      expect(m.facilities.womenPrayerSection).toBeNull();
      expect(m.facilities.parkingAvailable).toBeNull();
      expect(m.facilities.wheelchairAccessible).toBeNull();
      expect(m.facilities.dailyPrayersHeld).toBeNull();
    }
  });
});
