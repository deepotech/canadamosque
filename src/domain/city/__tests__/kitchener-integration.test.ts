import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";
import { CanonicalMosqueRepository } from "@/domain/mosque/canonical-repository";
import { SUPPORTED_CITY_SLUGS } from "@/domain/city/city-config";
import { getAllRegistryCities, getRegistryCityBySlug } from "@/domain/city/city-registry";
import { generateCityMetadata } from "@/domain/seo/province-city-seo";
import { generateMetadata as generateAreaMetadata } from "@/app/mosques/[area]/page";
import { generateMetadata as generateMosqueMetadata } from "@/app/mosque/[slug]/page";
import { getPublishedSiteStats } from "@/domain/city/site-stats";
import { siteConfig } from "@/config/site";
import sitemap from "@/app/sitemap";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MosqueLocationMap } from "@/components/map/MosqueLocationMap";

const APPROVED_KITCHENER_IDS = ["mosque-kit-1", "mosque-kit-2", "mosque-kit-3"];
const APPROVED_KITCHENER_SLUGS = [
  "kitchener-masjid-mac-kitchener",
  "al-salaam-islamic-centre-kitchener",
  "al-zahra-shia-association-of-waterloo-region-kitchener",
];

describe("Phase 56 — Verified Kitchener Integration", () => {
  const repo = new CanonicalMosqueRepository();

  it("1. integrates exactly 3 verified Kitchener records (345 total across 13 active cities)", async () => {
    const kitchener = await repo.getMosquesByCity("kitchener");
    expect(kitchener).toHaveLength(3);
    expect(kitchener.map((m) => m.id).sort()).toEqual([...APPROVED_KITCHENER_IDS].sort());
    expect(kitchener.map((m) => m.slug).sort()).toEqual([...APPROVED_KITCHENER_SLUGS].sort());

    const all = await repo.list();
    expect(all).toHaveLength(345);
    expect(new Set(all.map((m) => m.id)).size).toBe(345);
    expect(new Set(all.map((m) => m.slug)).size).toBe(345);

    const stats = await getPublishedSiteStats(repo);
    expect(stats.mosqueCount).toBe(345);
    expect(stats.cityCount).toBe(13);
    expect(getAllRegistryCities()).toHaveLength(13);
  });

  it("2. verifies exact addresses, resolved postal codes, and absence of retired/conflicting data", async () => {
    const kit1 = await repo.getById("mosque-kit-1");
    expect(kit1?.name).toBe("Kitchener Masjid (MAC)");
    expect(kit1?.address).toBe("1017 Victoria St N, Kitchener, ON N2B 3C7");
    expect(kit1?.postalCode).toBe("N2B 3C7");
    expect(kit1?.coordinates).toEqual({ latitude: 43.4648, longitude: -80.46039 });
    expect(kit1?.website).toBe("https://centres.macnet.ca/kitchenermasjid/");

    const kit2 = await repo.getById("mosque-kit-2");
    expect(kit2?.name).toBe("Al-Salaam Islamic Centre");
    expect(kit2?.address).toBe("585 Queen St S, Kitchener, ON N2G 4S4");
    expect(kit2?.postalCode).toBe("N2G 4S4");
    expect(kit2?.address).not.toContain("300 Mill");
    expect(kit2?.address).not.toMatch(/unit|#|\b201\b|\b202\b|\b301\b|\b302\b|\b303\b/i);
    expect(kit2?.coordinates).toEqual({ latitude: 43.44307, longitude: -80.49543 });
    expect(kit2?.website).toBe("https://www.alsalaam.ca/");

    const kit3 = await repo.getById("mosque-kit-3");
    expect(kit3?.name).toBe("Al Zahra Shia Association of Waterloo Region");
    expect(kit3?.address).toBe("204 Madison Ave S, Kitchener, ON N2G 3M8");
    expect(kit3?.postalCode).toBe("N2G 3M8");
    expect(kit3?.postalCode).not.toBe("N2G 3M7");
    expect(kit3?.coordinates).toEqual({ latitude: 43.44135, longitude: -80.48735 });
    expect(kit3?.website).toBe("https://www.alzahra.ca/");
  });

  it("3. keeps review-required and excluded Kitchener records unpublished", async () => {
    const revPath = path.join(process.cwd(), "src/data/cities/kitchener/review-required.json");
    const excPath = path.join(process.cwd(), "src/data/cities/kitchener/excluded.json");
    const rev = JSON.parse(fs.readFileSync(revPath, "utf8")) as Array<{ canonicalId: string }>;
    const exc = JSON.parse(fs.readFileSync(excPath, "utf8")) as Array<{ canonicalId: string }>;

    expect(rev).toHaveLength(2);
    expect(exc).toHaveLength(2);
    expect(rev.map((r) => r.canonicalId).sort()).toEqual(["staging-kit-3", "staging-kit-5"]);
    expect(exc.map((e) => e.canonicalId).sort()).toEqual(["staging-kit-6", "staging-kit-7"]);

    const all = await repo.list();
    for (const blockedTerm of [
      "al-falah islamic centre (kitchener)",
      "umul qura",
      "al-huda kitchener-waterloo",
      "wilmot muslim centre",
      "300 mill",
      "844 frederick",
    ]) {
      expect(
        all.find(
          (m) =>
            m.name.toLowerCase().includes(blockedTerm) ||
            m.address.toLowerCase().includes(blockedTerm)
        )
      ).toBeUndefined();
    }
  });

  it("4. enforces noindex, follow on /cities/kitchener and /mosques/kitchener and excludes both from sitemap", async () => {
    expect(SUPPORTED_CITY_SLUGS).toContain("kitchener");
    const cfg = getRegistryCityBySlug("kitchener");
    expect(cfg?.seo?.minMosqueCount).toBe(5);
    expect(cfg?.canonicalMosqueRoute).toBe("/mosques/kitchener");

    const cityMeta = generateCityMetadata("kitchener", 3);
    const cityRobots = cityMeta.robots as { index?: boolean; follow?: boolean };
    expect(cityRobots.index).toBe(false);
    expect(cityRobots.follow).toBe(true);
    expect(String(cityMeta.alternates?.canonical)).toBe(`${siteConfig.url}/cities/kitchener`);

    const areaMeta = await generateAreaMetadata({ params: Promise.resolve({ area: "kitchener" }) });
    const areaRobots = areaMeta.robots as { index?: boolean; follow?: boolean };
    expect(areaRobots.index).toBe(false);
    expect(areaRobots.follow).toBe(true);
    expect(String(areaMeta.alternates?.canonical)).toBe(`${siteConfig.url}/cities/kitchener`);

    const entries = await sitemap();
    const urls = new Set(entries.map((e) => e.url));
    expect(urls.has(`${siteConfig.url}/cities/kitchener`)).toBe(false);
    expect(urls.has(`${siteConfig.url}/mosques/kitchener`)).toBe(false);
    expect(urls.has(`${siteConfig.url}/prayer-times/kitchener`)).toBe(true);
    for (const slug of APPROVED_KITCHENER_SLUGS) {
      expect(urls.has(`${siteConfig.url}/mosque/${slug}`)).toBe(true);
    }
  });

  it("5. keeps individual Kitchener detail pages indexable with correct canonical URLs, provenance, licensing, and null unverified fields", async () => {
    const kitchener = await repo.getMosquesByCity("kitchener");
    for (const m of kitchener) {
      const meta = await generateMosqueMetadata({ params: Promise.resolve({ slug: m.slug }) });
      const robots = meta.robots as { index?: boolean; follow?: boolean } | undefined;
      expect(robots?.index).toBe(true);
      expect(robots?.follow).toBe(true);
      expect(String(meta.alternates?.canonical)).toBe(`${siteConfig.url}/mosque/${m.slug}`);

      expect(m.phone).toBeNull();
      expect(m.email).toBeNull();
      expect(m.openingHours).toBeNull();
      expect(m.iqamahSchedule).toBeNull();
      expect(m.jummahSchedule).toBeNull();
      expect(m.sourceMetadata.sourceName).toBe("official_verification");
      expect(m.sourceMetadata.rating).toBeNull();
      expect(m.sourceMetadata.reviewCount).toBeNull();
      expect(m.sourceMetadata.coordinateSource).toBe(
        "Statistics Canada ODA_ON_v1 v1.0 (The Corporation of the City of Kitchener)"
      );
      expect(m.sourceMetadata.coordinatePrecisionNote).toContain(
        "Municipal address / parcel point (not confirmed building entrance)"
      );

      const mapHtml = renderToStaticMarkup(
        React.createElement(MosqueLocationMap, {
          coordinates: m.coordinates,
          name: m.name,
          address: m.address,
          coordinateSource: m.sourceMetadata.coordinateSource,
          coordinatePrecisionNote: m.sourceMetadata.coordinatePrecisionNote,
        })
      );
      expect(mapHtml).toContain("Contains information licensed under the Open Government Licence – Canada.");
      expect(mapHtml).toContain(
        "Contains information licensed under the Open Government Licence - The Corporation of the City of Kitchener."
      );
    }
  });

  it("6. preserves all 342 existing records (including Surrey, Hamilton, and London) unchanged", async () => {
    expect(await repo.getMosquesByCity("surrey")).toHaveLength(3);
    expect(await repo.getMosquesByCity("hamilton")).toHaveLength(4);
    expect(await repo.getMosquesByCity("london")).toHaveLength(4);
    expect(await repo.getMosquesByCity("toronto")).toHaveLength(96);
    expect(await repo.getMosquesByCity("montreal")).toHaveLength(67);
    expect(await repo.getMosquesByCity("edmonton")).toHaveLength(34);
    expect(await repo.getMosquesByCity("mississauga")).toHaveLength(31);
    expect(await repo.getMosquesByCity("calgary")).toHaveLength(28);
    expect(await repo.getMosquesByCity("ottawa")).toHaveLength(27);
    expect(await repo.getMosquesByCity("brampton")).toHaveLength(24);
    expect(await repo.getMosquesByCity("winnipeg")).toHaveLength(15);
    expect(await repo.getMosquesByCity("vancouver")).toHaveLength(9);
  });
});
