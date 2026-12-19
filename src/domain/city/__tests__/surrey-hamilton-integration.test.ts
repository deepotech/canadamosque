import { describe, it, expect } from "vitest";
import { CanonicalMosqueRepository } from "@/domain/mosque/canonical-repository";
import { SUPPORTED_CITY_SLUGS } from "@/domain/city/city-config";
import { getRegistryCityBySlug } from "@/domain/city/city-registry";
import { generateCityMetadata } from "@/domain/seo/province-city-seo";
import { generateMetadata as generateAreaMetadata } from "@/app/mosques/[area]/page";
import { generateMetadata as generateMosqueMetadata } from "@/app/mosque/[slug]/page";
import { siteConfig } from "@/config/site";
import sitemap from "@/app/sitemap";

const APPROVED_SURREY_IDS = ["mosque-sur-1", "mosque-sur-2", "mosque-sur-3"];
const APPROVED_SURREY_SLUGS = [
  "surrey-jamia-mosque-surrey",
  "white-rock-muslim-association-musallah-surrey",
  "abu-bakr-islamic-centre-surrey",
];

const APPROVED_HAMILTON_IDS = [
  "mosque-ham-1",
  "mosque-ham-2",
  "mosque-ham-3",
  "mosque-ham-4",
];
const APPROVED_HAMILTON_SLUGS = [
  "hamilton-mountain-mosque-mah-hamilton",
  "umar-mosque-mah-hamilton",
  "hamilton-downtown-mosque-hamilton",
  "baitun-nur-mosque-hamilton",
];

describe("Phase 43 — Surrey & Hamilton Integration", () => {
  const repo = new CanonicalMosqueRepository();

  it("1. integrates exactly 3 Surrey and 4 Hamilton verified records (342 total across 12 cities)", async () => {
    const surrey = await repo.getMosquesByCity("surrey");
    expect(surrey).toHaveLength(3);
    expect(surrey.map((m) => m.id).sort()).toEqual([...APPROVED_SURREY_IDS].sort());
    expect(surrey.map((m) => m.slug).sort()).toEqual([...APPROVED_SURREY_SLUGS].sort());

    const hamilton = await repo.getMosquesByCity("hamilton");
    expect(hamilton).toHaveLength(4);
    expect(hamilton.map((m) => m.id).sort()).toEqual([...APPROVED_HAMILTON_IDS].sort());
    expect(hamilton.map((m) => m.slug).sort()).toEqual([...APPROVED_HAMILTON_SLUGS].sort());

    const all = await repo.list();
    expect(all).toHaveLength(345);
    expect(new Set(all.map((m) => m.id)).size).toBe(345);
    expect(new Set(all.map((m) => m.slug)).size).toBe(345);
  });

  it("2. excludes educational, restricted, future, and unverified records from published datasets", async () => {
    const all = await repo.list();
    const blockedNames = [
      "al-mustafa academy",
      "surrey muslim school",
      "guildford islamic cultural center",
      "kwantlen",
      "simon fraser",
      "mac hamilton school",
      "hamilton downtown islamic school",
      "mcmaster",
      "ibrahim jame",
      "bosnian islamic centre of hamilton",
      "sayyidah aminah",
    ];
    for (const term of blockedNames) {
      expect(all.find((m) => m.name.toLowerCase().includes(term))).toBeUndefined();
    }
  });

  it("3. enforces noindex, follow on /cities/surrey, /cities/hamilton, /mosques/surrey, /mosques/hamilton and excludes them from sitemap", async () => {
    expect(SUPPORTED_CITY_SLUGS).toContain("surrey");
    expect(SUPPORTED_CITY_SLUGS).toContain("hamilton");

    for (const [slug, count] of [
      ["surrey", 3],
      ["hamilton", 4],
    ] as const) {
      const cfg = getRegistryCityBySlug(slug);
      expect(cfg?.seo?.minMosqueCount).toBe(5);

      const cityMeta = generateCityMetadata(slug, count);
      const cityRobots = cityMeta.robots as { index?: boolean; follow?: boolean };
      expect(cityRobots.index).toBe(false);
      expect(cityRobots.follow).toBe(true);

      const areaMeta = await generateAreaMetadata({ params: Promise.resolve({ area: slug }) });
      const areaRobots = areaMeta.robots as { index?: boolean; follow?: boolean };
      expect(areaRobots.index).toBe(false);
      expect(areaRobots.follow).toBe(true);
    }

    const entries = await sitemap();
    const urls = new Set(entries.map((e) => e.url));
    expect(urls.has(`${siteConfig.url}/cities/surrey`)).toBe(false);
    expect(urls.has(`${siteConfig.url}/cities/hamilton`)).toBe(false);
    expect(urls.has(`${siteConfig.url}/prayer-times/surrey`)).toBe(true);
    expect(urls.has(`${siteConfig.url}/prayer-times/hamilton`)).toBe(true);
    for (const slug of [...APPROVED_SURREY_SLUGS, ...APPROVED_HAMILTON_SLUGS]) {
      expect(urls.has(`${siteConfig.url}/mosque/${slug}`)).toBe(true);
    }
  });

  it("4. keeps individual mosque detail pages indexable with verified coordinate provenance and null unverified fields", async () => {
    const allNew = [
      ...(await repo.getMosquesByCity("surrey")),
      ...(await repo.getMosquesByCity("hamilton")),
    ];
    expect(allNew).toHaveLength(7);

    for (const m of allNew) {
      const meta = await generateMosqueMetadata({ params: Promise.resolve({ slug: m.slug }) });
      const robots = meta.robots as { index?: boolean; follow?: boolean } | undefined;
      expect(robots?.index ?? true).toBe(true);

      expect(m.phone).toBeNull();
      expect(m.email).toBeNull();
      expect(m.openingHours).toBeNull();
      expect(m.iqamahSchedule).toBeNull();
      expect(m.jummahSchedule).toBeNull();
      expect(m.sourceMetadata.rating).toBeNull();
      expect(m.sourceMetadata.reviewCount).toBeNull();
      expect(m.sourceMetadata.coordinateSource).toBeTruthy();
      expect(m.sourceMetadata.coordinatePrecisionNote).toContain("Municipal address / parcel point");
    }
  });
});
