import { CanadianProvince } from "@/domain/mosque/types";
import { Coordinates } from "@/domain/geo/coordinates";
import {
  GeoBoundingBox,
  getPublishedCityConfigs,
} from "./city-registry";

export type { GeoBoundingBox };

export interface DomainCityConfig {
  slug: string;
  name: string;
  province: CanadianProvince;
  provinceFullName: string;
  timezone: string;
  representativeCoordinates: Coordinates;
  geoBounds: GeoBoundingBox;
  knownMunicipalities: string[];
  canonicalMosqueRoute: string;
  canonicalPrayerRoute: string;
}

export const CANADIAN_CITIES: Record<string, DomainCityConfig> = Object.fromEntries(
  getPublishedCityConfigs().map((cfg) => [
    cfg.slug,
    {
      slug: cfg.slug,
      name: cfg.name,
      province: cfg.province,
      provinceFullName: cfg.provinceFullName,
      timezone: cfg.timezone,
      representativeCoordinates: cfg.representativeCoordinates,
      geoBounds: cfg.geoBounds,
      knownMunicipalities: cfg.knownMunicipalities,
      canonicalMosqueRoute: cfg.canonicalMosqueRoute,
      canonicalPrayerRoute: cfg.canonicalPrayerRoute,
    },
  ])
);

export const SUPPORTED_CITY_SLUGS = Object.keys(CANADIAN_CITIES);

export function getCityConfigBySlug(slug: string): DomainCityConfig | null {
  const norm = slug.toLowerCase().trim();
  return CANADIAN_CITIES[norm] || null;
}

export function getCityConfigByName(name: string): DomainCityConfig | null {
  const norm = name.toLowerCase().trim();
  const found = Object.values(CANADIAN_CITIES).find(
    (c) =>
      c.name.toLowerCase() === norm ||
      c.slug.toLowerCase() === norm ||
      c.knownMunicipalities.some((m) => m.toLowerCase() === norm)
  );
  return found || null;
}

export function getAllCityConfigs(): DomainCityConfig[] {
  return Object.values(CANADIAN_CITIES);
}

export function isSupportedCitySlug(slug: string): boolean {
  return slug.toLowerCase().trim() in CANADIAN_CITIES;
}
