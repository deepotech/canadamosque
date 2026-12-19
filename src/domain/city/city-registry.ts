import { Coordinates } from "@/domain/geo/coordinates";
import { CanadianProvince } from "@/domain/mosque/types";

export interface GeoBoundingBox {
  minLat: number;
  maxLat: number;
  minLng: number;
  maxLng: number;
}

export type CityPublicationStatus = "PUBLISHED" | "PILOT" | "DRAFT";

export interface CitySeoMetadataConfig {
  minMosqueCount: number;
}

export interface UnifiedCityConfig {
  slug: string;
  name: string;
  displayName: string;
  province: CanadianProvince;
  provinceFullName: string;
  timezone: string;
  idPrefix: string;
  rawFilePath: string;
  outputDir: string;
  publicationStatus: CityPublicationStatus;
  canonicalCityUrl: string;
  /**
   * Preserved legacy route reference (/mosques/<slug>) for backward compatibility
   * with NearbyMosquesSection and existing Phase 9/10 tests until approved for migration.
   */
  canonicalMosqueRoute: string;
  canonicalPrayerRoute: string;
  representativeCoordinates: Coordinates;
  geoBounds: GeoBoundingBox;
  knownMunicipalities: string[];
  /**
   * Optional superset of municipalities used by the ingestion pipeline when
   * normalizing raw addresses for metropolitan datasets (e.g., Toronto GTA).
   */
  pipelineMunicipalities?: string[];
  metroRegion?: string;
  seo?: CitySeoMetadataConfig;
}

/**
 * Unified, typed registry of all Canadian cities configured in the platform.
 * Single source of truth for domain routing, pipeline ingestion, area discovery,
 * and build-time dataset loading.
 */
export const CANADIAN_CITY_REGISTRY: Record<string, UnifiedCityConfig> = {
  toronto: {
    slug: "toronto",
    name: "Toronto",
    displayName: "Toronto, ON",
    province: "ON",
    provinceFullName: "Ontario",
    timezone: "America/Toronto",
    idPrefix: "to",
    rawFilePath: "src/data/raw/toronto.json",
    outputDir: "src/data/toronto",
    publicationStatus: "PUBLISHED",
    canonicalCityUrl: "/cities/toronto",
    canonicalMosqueRoute: "/mosques/toronto",
    canonicalPrayerRoute: "/prayer-times/toronto",
    representativeCoordinates: {
      latitude: 43.6532,
      longitude: -79.3832,
    },
    geoBounds: {
      minLat: 43.4,
      maxLat: 44.2,
      minLng: -80.1,
      maxLng: -78.8,
    },
    knownMunicipalities: [
      "Toronto",
      "Scarborough",
      "North York",
      "Etobicoke",
      "East York",
      "York",
    ],
    pipelineMunicipalities: [
      "Toronto",
      "Scarborough",
      "North York",
      "Etobicoke",
      "East York",
      "York",
      "Mississauga",
      "Brampton",
      "Markham",
      "Vaughan",
      "Richmond Hill",
      "Oakville",
      "Pickering",
      "Ajax",
      "Whitby",
      "Oshawa",
      "Milton",
      "Burlington",
      "Newmarket",
      "Aurora",
    ],
    metroRegion: "Greater Toronto Area",
  },
  ottawa: {
    slug: "ottawa",
    name: "Ottawa",
    displayName: "Ottawa, ON",
    province: "ON",
    provinceFullName: "Ontario",
    timezone: "America/Toronto",
    idPrefix: "ott",
    rawFilePath: "src/data/raw/ottawa.json",
    outputDir: "src/data/cities/ottawa",
    publicationStatus: "PUBLISHED",
    canonicalCityUrl: "/cities/ottawa",
    canonicalMosqueRoute: "/mosques/ottawa",
    canonicalPrayerRoute: "/prayer-times/ottawa",
    representativeCoordinates: {
      latitude: 45.4215,
      longitude: -75.6972,
    },
    geoBounds: {
      minLat: 45.0,
      maxLat: 45.7,
      minLng: -76.5,
      maxLng: -75.1,
    },
    knownMunicipalities: [
      "Ottawa",
      "Nepean",
      "Gloucester",
      "Orléans",
      "Edwards",
      "Cumberland",
      "Kanata",
      "Stittsville",
      "Vanier",
    ],
    pipelineMunicipalities: [
      "Ottawa",
      "Nepean",
      "Gloucester",
      "Orléans",
      "Kanata",
      "Stittsville",
      "Edwards",
      "Richmond",
      "Cumberland",
      "Vanier",
      "Rockcliffe Park",
    ],
    metroRegion: "National Capital Region",
  },
  mississauga: {
    slug: "mississauga",
    name: "Mississauga",
    displayName: "Mississauga, ON",
    province: "ON",
    provinceFullName: "Ontario",
    timezone: "America/Toronto",
    idPrefix: "mis",
    rawFilePath: "src/data/raw/mississauga.json",
    outputDir: "src/data/cities/mississauga",
    publicationStatus: "PUBLISHED",
    canonicalCityUrl: "/cities/mississauga",
    canonicalMosqueRoute: "/mosques/mississauga",
    canonicalPrayerRoute: "/prayer-times/mississauga",
    representativeCoordinates: {
      latitude: 43.589,
      longitude: -79.6441,
    },
    geoBounds: {
      minLat: 43.4,
      maxLat: 43.8,
      minLng: -79.8,
      maxLng: -79.4,
    },
    knownMunicipalities: [
      "Mississauga",
      "Streetsville",
      "Port Credit",
      "Malton",
      "Meadowvale",
      "Cooksville",
    ],
    pipelineMunicipalities: [
      "Mississauga",
      "Streetsville",
      "Port Credit",
      "Malton",
      "Meadowvale",
      "Erindale",
      "Cooksville",
      "Clarkson",
      "Lorne Park",
    ],
    metroRegion: "Peel Region",
  },
  brampton: {
    slug: "brampton",
    name: "Brampton",
    displayName: "Brampton, ON",
    province: "ON",
    provinceFullName: "Ontario",
    timezone: "America/Toronto",
    idPrefix: "brm",
    rawFilePath: "src/data/raw/brampton.json",
    outputDir: "src/data/cities/brampton",
    publicationStatus: "PUBLISHED",
    canonicalCityUrl: "/cities/brampton",
    canonicalMosqueRoute: "/mosques/brampton",
    canonicalPrayerRoute: "/prayer-times/brampton",
    representativeCoordinates: {
      latitude: 43.7315,
      longitude: -79.7624,
    },
    geoBounds: {
      minLat: 43.6,
      maxLat: 43.9,
      minLng: -79.9,
      maxLng: -79.6,
    },
    knownMunicipalities: [
      "Brampton",
      "Bramalea",
      "Mount Pleasant",
      "Castlemore",
      "Springdale",
    ],
    pipelineMunicipalities: [
      "Brampton",
      "Bramalea",
      "Mount Pleasant",
      "Castlemore",
      "Springdale",
      "Goreway",
    ],
    metroRegion: "Peel Region",
  },
  vancouver: {
    slug: "vancouver",
    name: "Vancouver",
    displayName: "Vancouver, BC",
    province: "BC",
    provinceFullName: "British Columbia",
    timezone: "America/Vancouver",
    idPrefix: "van",
    rawFilePath: "src/data/raw/vancouver.json",
    outputDir: "src/data/cities/vancouver",
    publicationStatus: "PUBLISHED",
    canonicalCityUrl: "/cities/vancouver",
    canonicalMosqueRoute: "/mosques/vancouver",
    canonicalPrayerRoute: "/prayer-times/vancouver",
    representativeCoordinates: {
      latitude: 49.2827,
      longitude: -123.1207,
    },
    geoBounds: {
      minLat: 49.0,
      maxLat: 49.5,
      minLng: -123.4,
      maxLng: -122.8,
    },
    knownMunicipalities: [
      "Vancouver",
      "Downtown Vancouver",
      "Kitsilano",
      "West End",
      "Strathcona",
      "Mount Pleasant",
    ],
    pipelineMunicipalities: [
      "Vancouver",
      "Downtown Vancouver",
      "Kitsilano",
      "West End",
      "Strathcona",
      "Mount Pleasant",
      "Grandview-Woodland",
    ],
    metroRegion: "Metro Vancouver",
  },
  calgary: {
    slug: "calgary",
    name: "Calgary",
    displayName: "Calgary, AB",
    province: "AB",
    provinceFullName: "Alberta",
    timezone: "America/Edmonton",
    idPrefix: "cal",
    rawFilePath: "src/data/raw/calgary.json",
    outputDir: "src/data/cities/calgary",
    publicationStatus: "PUBLISHED",
    canonicalCityUrl: "/cities/calgary",
    canonicalMosqueRoute: "/mosques/calgary",
    canonicalPrayerRoute: "/prayer-times/calgary",
    representativeCoordinates: {
      latitude: 51.0447,
      longitude: -114.0719,
    },
    geoBounds: {
      minLat: 50.8,
      maxLat: 51.3,
      minLng: -114.4,
      maxLng: -113.8,
    },
    knownMunicipalities: [
      "Calgary",
      "Downtown Calgary",
      "Forest Lawn",
      "Bowness",
      "Beltline",
    ],
    pipelineMunicipalities: [
      "Calgary",
      "Downtown Calgary",
      "Forest Lawn",
      "Bowness",
      "Sunalta",
      "Beltline",
    ],
    metroRegion: "Calgary Metropolitan Region",
  },
  edmonton: {
    slug: "edmonton",
    name: "Edmonton",
    displayName: "Edmonton, AB",
    province: "AB",
    provinceFullName: "Alberta",
    timezone: "America/Edmonton",
    idPrefix: "edm",
    rawFilePath: "src/data/raw/edmonton.json",
    outputDir: "src/data/cities/edmonton",
    publicationStatus: "PUBLISHED",
    canonicalCityUrl: "/cities/edmonton",
    canonicalMosqueRoute: "/mosques/edmonton",
    canonicalPrayerRoute: "/prayer-times/edmonton",
    representativeCoordinates: {
      latitude: 53.5461,
      longitude: -113.4938,
    },
    geoBounds: {
      minLat: 53.3,
      maxLat: 53.8,
      minLng: -113.8,
      maxLng: -113.2,
    },
    knownMunicipalities: [
      "Edmonton",
      "Downtown Edmonton",
      "Strathcona",
      "Mill Woods",
      "Castledowns",
    ],
    pipelineMunicipalities: [
      "Edmonton",
      "Downtown Edmonton",
      "Strathcona",
      "Mill Woods",
      "West Edmonton",
      "Castledowns",
    ],
    metroRegion: "Edmonton Metropolitan Region",
  },
  montreal: {
    slug: "montreal",
    name: "Montreal",
    displayName: "Montreal, QC",
    province: "QC",
    provinceFullName: "Quebec",
    timezone: "America/Toronto",
    idPrefix: "mtl",
    rawFilePath: "src/data/raw/montreal.json",
    outputDir: "src/data/cities/montreal",
    publicationStatus: "PUBLISHED",
    canonicalCityUrl: "/cities/montreal",
    canonicalMosqueRoute: "/mosques/montreal",
    canonicalPrayerRoute: "/prayer-times/montreal",
    representativeCoordinates: {
      latitude: 45.5017,
      longitude: -73.5673,
    },
    geoBounds: {
      minLat: 45.3,
      maxLat: 45.8,
      minLng: -74.0,
      maxLng: -73.4,
    },
    knownMunicipalities: [
      "Montreal",
      "Montréal",
      "Saint-Laurent",
      "Lachine",
      "LaSalle",
      "Verdun",
      "Ahuntsic",
      "Outremont",
      "Saint-Léonard",
      "Pierrefonds",
    ],
    pipelineMunicipalities: [
      "Montreal",
      "Montréal",
      "Montréal-Nord",
      "Montreal-North",
      "Saint-Laurent",
      "Saint-Leonard",
      "Saint-Léonard",
      "Lachine",
      "Lasalle",
      "LaSalle",
      "Verdun",
      "Pierrefonds",
      "Outremont",
      "Côte-des-Neiges",
      "Ahuntsic",
      "Villeray",
      "Rosemont",
      "Anjou",
      "Westmount",
      "Dollard-des-Ormeaux",
    ],
    metroRegion: "Greater Montreal",
  },
  winnipeg: {
    slug: "winnipeg",
    name: "Winnipeg",
    displayName: "Winnipeg, MB",
    province: "MB",
    provinceFullName: "Manitoba",
    timezone: "America/Winnipeg",
    idPrefix: "wpg",
    rawFilePath: "src/data/raw/winnipeg.json",
    outputDir: "src/data/cities/winnipeg",
    publicationStatus: "PUBLISHED",
    canonicalCityUrl: "/cities/winnipeg",
    canonicalMosqueRoute: "/mosques/winnipeg",
    canonicalPrayerRoute: "/prayer-times/winnipeg",
    representativeCoordinates: {
      latitude: 49.8951,
      longitude: -97.1384,
    },
    geoBounds: {
      minLat: 49.7,
      maxLat: 50.1,
      minLng: -97.4,
      maxLng: -96.9,
    },
    knownMunicipalities: [
      "Winnipeg",
      "Downtown Winnipeg",
      "St. Boniface",
      "St. Vital",
      "Fort Garry",
    ],
    pipelineMunicipalities: [
      "Winnipeg",
      "Downtown Winnipeg",
      "St. Boniface",
      "St. Vital",
      "Transcona",
      "Fort Garry",
      "St. James",
    ],
    metroRegion: "Winnipeg Metropolitan Region",
  },
  london: {
    slug: "london",
    name: "London",
    displayName: "London, ON",
    province: "ON",
    provinceFullName: "Ontario",
    timezone: "America/Toronto",
    idPrefix: "lon",
    rawFilePath: "data/staging/phase-10-six-cities/london.json",
    outputDir: "src/data/cities/london",
    publicationStatus: "PUBLISHED",
    canonicalCityUrl: "/cities/london",
    canonicalMosqueRoute: "/mosques/london",
    canonicalPrayerRoute: "/prayer-times/london",
    representativeCoordinates: {
      latitude: 42.9849,
      longitude: -81.2453,
    },
    geoBounds: {
      minLat: 42.82,
      maxLat: 43.08,
      minLng: -81.42,
      maxLng: -81.08,
    },
    knownMunicipalities: ["London"],
    pipelineMunicipalities: ["London"],
    metroRegion: "Southwestern Ontario",
    seo: {
      minMosqueCount: 5,
    },
  },
  surrey: {
    slug: "surrey",
    name: "Surrey",
    displayName: "Surrey, BC",
    province: "BC",
    provinceFullName: "British Columbia",
    timezone: "America/Vancouver",
    idPrefix: "sur",
    rawFilePath: "data/staging/phase-10-six-cities/surrey.json",
    outputDir: "src/data/cities/surrey",
    publicationStatus: "PUBLISHED",
    canonicalCityUrl: "/cities/surrey",
    canonicalMosqueRoute: "/mosques/surrey",
    canonicalPrayerRoute: "/prayer-times/surrey",
    representativeCoordinates: {
      latitude: 49.1913,
      longitude: -122.849,
    },
    geoBounds: {
      minLat: 49.0,
      maxLat: 49.23,
      minLng: -122.95,
      maxLng: -122.65,
    },
    knownMunicipalities: ["Surrey"],
    pipelineMunicipalities: ["Surrey"],
    metroRegion: "Metro Vancouver",
    seo: {
      minMosqueCount: 5,
    },
  },
  hamilton: {
    slug: "hamilton",
    name: "Hamilton",
    displayName: "Hamilton, ON",
    province: "ON",
    provinceFullName: "Ontario",
    timezone: "America/Toronto",
    idPrefix: "ham",
    rawFilePath: "data/staging/phase-10-six-cities/hamilton.json",
    outputDir: "src/data/cities/hamilton",
    publicationStatus: "PUBLISHED",
    canonicalCityUrl: "/cities/hamilton",
    canonicalMosqueRoute: "/mosques/hamilton",
    canonicalPrayerRoute: "/prayer-times/hamilton",
    representativeCoordinates: {
      latitude: 43.2557,
      longitude: -79.8711,
    },
    geoBounds: {
      minLat: 43.1,
      maxLat: 43.4,
      minLng: -80.1,
      maxLng: -79.6,
    },
    knownMunicipalities: ["Hamilton"],
    pipelineMunicipalities: ["Hamilton"],
    metroRegion: "Greater Toronto and Hamilton Area",
    seo: {
      minMosqueCount: 5,
    },
  },
  kitchener: {
    slug: "kitchener",
    name: "Kitchener",
    displayName: "Kitchener, ON",
    province: "ON",
    provinceFullName: "Ontario",
    timezone: "America/Toronto",
    idPrefix: "kit",
    rawFilePath: "data/staging/phase-10-six-cities/kitchener.json",
    outputDir: "src/data/cities/kitchener",
    publicationStatus: "PUBLISHED",
    canonicalCityUrl: "/cities/kitchener",
    canonicalMosqueRoute: "/mosques/kitchener",
    canonicalPrayerRoute: "/prayer-times/kitchener",
    representativeCoordinates: {
      latitude: 43.4516,
      longitude: -80.4925,
    },
    geoBounds: {
      minLat: 43.36,
      maxLat: 43.52,
      minLng: -80.58,
      maxLng: -80.4,
    },
    knownMunicipalities: ["Kitchener"],
    pipelineMunicipalities: ["Kitchener"],
    metroRegion: "Region of Waterloo",
    seo: {
      minMosqueCount: 5,
    },
  },
};

export function getAllRegistryCities(): UnifiedCityConfig[] {
  return Object.values(CANADIAN_CITY_REGISTRY);
}

export function getPublishedCityConfigs(): UnifiedCityConfig[] {
  return Object.values(CANADIAN_CITY_REGISTRY).filter(
    (c) => c.publicationStatus === "PUBLISHED"
  );
}

export function getPublishedCitySlugs(): string[] {
  return getPublishedCityConfigs().map((c) => c.slug);
}

export function getRegistryCityBySlug(slug: string): UnifiedCityConfig | null {
  const norm = slug.toLowerCase().trim();
  return CANADIAN_CITY_REGISTRY[norm] || null;
}
