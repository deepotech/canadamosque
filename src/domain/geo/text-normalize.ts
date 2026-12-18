import { CANADIAN_CITIES } from "@/domain/city/city-config";

/**
 * Shared Unicode & accent-insensitive text normalization utilities for search
 * and city filter deduplication.
 */

/**
 * Normalizes a string for accent-insensitive, case-insensitive comparison.
 * Preserves ASCII letters/digits and collapses surrounding whitespace.
 */
export function normalizeSearchText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, " ");
}

/**
 * Precomputed lookup mapping (province, normalized municipality/borough) -> normalized parent city name.
 * Allows searching "Montreal" / "Montréal" to discover all 67 Montreal listings (including boroughs
 * such as Saint-Laurent, Saint-Léonard, LaSalle, Lachine, Pierrefonds, Verdun) without altering records.
 */
const MUNICIPALITY_TO_PARENT_CITY: Array<{
  province: string;
  municipalityNorm: string;
  parentCityNorm: string;
}> = Object.values(CANADIAN_CITIES).flatMap((city) => {
  const parentCityNorm = normalizeSearchText(city.name);
  return city.knownMunicipalities.map((muni) => ({
    province: city.province,
    municipalityNorm: normalizeSearchText(muni),
    parentCityNorm,
  }));
});

/**
 * Returns true if a mosque matches a normalized search query across name, address,
 * city, or its parent metropolitan city (for borough municipalities).
 */
export function matchesMosqueSearchQuery(
  mosque: { name: string; address: string; city: string; province: string },
  rawQuery: string
): boolean {
  const normalizedQuery = normalizeSearchText(rawQuery);
  if (!normalizedQuery) return true;

  if (
    normalizeSearchText(mosque.name).includes(normalizedQuery) ||
    normalizeSearchText(mosque.address).includes(normalizedQuery) ||
    normalizeSearchText(mosque.city).includes(normalizedQuery)
  ) {
    return true;
  }

  const mosqueCityNorm = normalizeSearchText(mosque.city);
  return MUNICIPALITY_TO_PARENT_CITY.some(
    (entry) =>
      entry.province === mosque.province &&
      entry.municipalityNorm === mosqueCityNorm &&
      entry.parentCityNorm === normalizedQuery
  );
}

/**
 * Deduplicates city display names in an accent-insensitive manner while
 * preserving the accented/canonical form (e.g., "Montréal" over "Montreal").
 */
export function deduplicateCityDisplayNames(cities: string[]): string[] {
  const byKey = new Map<string, string>();

  for (const rawCity of cities) {
    const trimmed = rawCity.trim();
    if (!trimmed) continue;

    const key = normalizeSearchText(trimmed);
    const existing = byKey.get(key);

    if (!existing) {
      byKey.set(key, trimmed);
      continue;
    }

    // Prefer the variant that carries diacritics (e.g., "Montréal" over "Montreal")
    const existingHasAccents = existing.normalize("NFD") !== existing;
    const currentHasAccents = trimmed.normalize("NFD") !== trimmed;
    if (!existingHasAccents && currentHasAccents) {
      byKey.set(key, trimmed);
    }
  }

  return Array.from(byKey.values()).sort((a, b) => a.localeCompare(b, "en-CA"));
}
