import fs from "fs";
import path from "path";
import { CanonicalMosqueRepository } from "@/domain/mosque/canonical-repository";
import { getAllRegistryCities } from "@/domain/city/city-registry";
import { filterMosquesByArea } from "@/domain/geo/area-slugs";

export interface PublishedSiteStats {
  cityCount: number;
  mosqueCount: number;
  cityNames: string[];
}

/**
 * Synchronous published site statistics computed directly from the canonical
 * published.json files for Next.js static `metadata` exports.
 * Counts only cities with >= 1 published record and never counts NEEDS_REVIEW or excluded records.
 */
export function getPublishedSiteStatsSync(): PublishedSiteStats {
  const registryCities = getAllRegistryCities();
  let mosqueCount = 0;
  const activeCityNames: string[] = [];

  for (const city of registryCities) {
    const filePath = path.join(process.cwd(), city.outputDir, "published.json");
    const raw = fs.readFileSync(filePath, "utf8");
    const records = JSON.parse(raw) as unknown[];
    if (records.length > 0) {
      mosqueCount += records.length;
      activeCityNames.push(city.name);
    }
  }

  return {
    cityCount: activeCityNames.length,
    mosqueCount,
    cityNames: activeCityNames,
  };
}

/**
 * Computes canonical published site statistics from the published dataset
 * repository and city registry. Counts only cities with >= 1 published record
 * and never counts NEEDS_REVIEW or excluded records.
 */
export async function getPublishedSiteStats(
  repo: CanonicalMosqueRepository = new CanonicalMosqueRepository()
): Promise<PublishedSiteStats> {
  const publishedMosques = await repo.list();
  const registryCities = getAllRegistryCities();
  const activeCityNames = registryCities
    .filter((city) => filterMosquesByArea(publishedMosques, city.slug).length > 0)
    .map((city) => city.name);

  return {
    cityCount: activeCityNames.length,
    mosqueCount: publishedMosques.length,
    cityNames: activeCityNames,
  };
}
