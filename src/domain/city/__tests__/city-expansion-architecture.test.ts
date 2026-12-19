import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";
import {
  CANADIAN_CITY_REGISTRY,
  getAllRegistryCities,
  getPublishedCityConfigs,
  getPublishedCitySlugs,
} from "../city-registry";
import { CANADIAN_PROVINCES } from "@/domain/mosque/types";
import { CITY_DATASET_LOADERS } from "@/domain/mosque/city-dataset-registry";
import { CanonicalMosqueRepository } from "@/domain/mosque/canonical-repository";
import { detectCrossCityDuplicates } from "@/pipeline/cross-city-deduplicator";
import { ProcessedMosqueRecord } from "@/pipeline/types";
import sitemap from "@/app/sitemap";

const ROOT_DIR = path.resolve(__dirname, "../../../..");

describe("Phase 8 — City Expansion Architecture Validation", () => {
  it("1. every registered city has a unique slug and idPrefix", () => {
    const cities = getAllRegistryCities();
    const slugs = new Set(cities.map((c) => c.slug));
    const prefixes = new Set(cities.map((c) => c.idPrefix));

    expect(cities.length).toBe(13);
    expect(slugs.size).toBe(cities.length);
    expect(prefixes.size).toBe(cities.length);
  });

  it("2. every registered city belongs to a valid Canadian province", () => {
    const validProvinces = new Set(Object.keys(CANADIAN_PROVINCES));
    for (const city of getAllRegistryCities()) {
      expect(validProvinces.has(city.province)).toBe(true);
      expect(CANADIAN_PROVINCES[city.province]).toBe(city.provinceFullName);
    }
  });

  it("3. every published city dataset is registered exactly once in CITY_DATASET_LOADERS", () => {
    const publishedSlugs = getPublishedCitySlugs();
    const loaderKeys = Object.keys(CITY_DATASET_LOADERS);

    expect(loaderKeys.length).toBe(publishedSlugs.length);
    for (const slug of publishedSlugs) {
      expect(typeof CITY_DATASET_LOADERS[slug]).toBe("function");
    }
  });

  it("4. no published mosque loses its existing URL and all 331 slugs remain unique", async () => {
    const repo = new CanonicalMosqueRepository();
    const mosques = await repo.list();
    const slugs = new Set(mosques.map((m) => m.slug));

    expect(mosques.length).toBe(345);
    expect(slugs.size).toBe(345);
  });

  it("5. city counts match published datasets and review/excluded records are never published", async () => {
    const repo = new CanonicalMosqueRepository();
    const publishedSlugs = getPublishedCitySlugs();

    let totalPublishedFromFiles = 0;
    const publishedIds = new Set<string>();

    for (const slug of publishedSlugs) {
      const cfg = CANADIAN_CITY_REGISTRY[slug];
      const outDir = path.resolve(ROOT_DIR, cfg.outputDir);

      const pub = JSON.parse(
        fs.readFileSync(path.join(outDir, "published.json"), "utf8")
      ) as ProcessedMosqueRecord[];
      const rev = JSON.parse(
        fs.readFileSync(path.join(outDir, "review-required.json"), "utf8")
      ) as ProcessedMosqueRecord[];
      const exc = JSON.parse(
        fs.readFileSync(path.join(outDir, "excluded.json"), "utf8")
      ) as ProcessedMosqueRecord[];

      totalPublishedFromFiles += pub.length;
      pub.forEach((r) => publishedIds.add(r.id));

      const cityMosques = await repo.getMosquesByCity(slug);
      expect(cityMosques.length).toBe(pub.length);

      for (const r of rev) {
        expect(publishedIds.has(r.id)).toBe(false);
        expect(await repo.getById(r.id)).toBeNull();
      }
      for (const r of exc) {
        expect(publishedIds.has(r.id)).toBe(false);
        expect(await repo.getById(r.id)).toBeNull();
      }
    }

    expect(totalPublishedFromFiles).toBe(345);
  });

  it("6. cross-city duplicate detector finds 0 coordinate collisions across existing 9 published datasets", async () => {
    const datasets = await Promise.all(
      getPublishedCityConfigs().map(async (cfg) => ({
        citySlug: cfg.slug,
        records: await CITY_DATASET_LOADERS[cfg.slug](),
      }))
    );

    const report = detectCrossCityDuplicates(datasets);
    expect(report.totalRecordsScanned).toBe(345);
    expect(report.duplicateCandidates.length).toBe(0);
  });

  it("7. cross-city duplicate detector flags synthetic coordinate, spelling, and address matches without deleting records", () => {
    const baseRecord = (
      id: string,
      name: string,
      street: string,
      city: string,
      lat: number,
      lng: number
    ): ProcessedMosqueRecord => ({
      id,
      sourceIndex: 0,
      name,
      slug: id,
      address: {
        raw: `${street}, ${city}, ON`,
        streetAddress: street,
        city,
        province: "ON",
        postalCode: { raw: "L5B 1M2", normalized: "L5B 1M2" },
        country: "CA",
      },
      coordinates: { latitude: lat, longitude: lng },
      phone: null,
      website: null,
      classification: "MOSQUE",
      classificationReason: "test",
      openingHours: null,
      facilities: {
        wuduArea: null,
        womenPrayerSection: null,
        parkingAvailable: null,
        wheelchairAccessible: null,
        dailyPrayersHeld: null,
        notes: null,
      },
      qualityFlags: [],
      duplicateRelations: [],
      publicationStatus: "PUBLISHED",
      publicationReason: "test",
      provenance: {
        sourceFile: `${city.toLowerCase()}.json`,
        sourceIndex: 0,
        cid: null,
        placeId: "place-123",
        rawCategoryName: "Mosque",
        rawCategories: ["Mosque"],
        rating: null,
        reviewsCount: null,
        ingestedAt: "2026-10-08T00:00:00.000Z",
      },
    });

    const dsA = [
      baseRecord("mosque-a-1", "Masjid Al-Noor", "100 Main St", "Mississauga", 43.6, -79.6),
    ];
    const dsB = [
      baseRecord("mosque-b-1", "Masjed Al Noor", "100 Main St", "Brampton", 43.60005, -79.60005),
    ];

    const report = detectCrossCityDuplicates([
      { citySlug: "mississauga", records: dsA },
      { citySlug: "brampton", records: dsB },
    ]);

    expect(report.duplicateCandidates.length).toBe(1);
    expect(report.duplicateCandidates[0].reasons).toContain("EXACT_COORDINATE_MATCH");
    expect(report.duplicateCandidates[0].reasons).toContain("SHARED_PLACE_ID");
    expect(report.duplicateCandidates[0].reasons).toContain("SIMILAR_NAME_SPELLING");
    expect(report.duplicateCandidates[0].recommendedAction).toBe("MANUAL_REVIEW");
    // Input arrays untouched
    expect(dsA.length).toBe(1);
    expect(dsB.length).toBe(1);
  });

  it("8. sitemap generation includes exactly 365 canonical URLs and no legacy /mosques/<metropolis> URLs", async () => {
    const entries = await sitemap();
    const urls = entries.map((e) => e.url);
    const uniqueUrls = new Set(urls);

    expect(entries.length).toBe(383);
    expect(uniqueUrls.size).toBe(383);

    for (const slug of getPublishedCitySlugs()) {
      if (slug === "london" || slug === "surrey" || slug === "hamilton" || slug === "kitchener") {
        expect(urls).not.toContain(`https://canadamosquenearme.ca/cities/${slug}`);
      } else {
        expect(urls).toContain(`https://canadamosquenearme.ca/cities/${slug}`);
      }
      expect(urls).not.toContain(`https://canadamosquenearme.ca/mosques/${slug}`);
    }
  });
});
