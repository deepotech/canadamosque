import { ProcessedMosqueRecord } from "@/pipeline/types";
import { getPublishedCitySlugs } from "@/domain/city/city-registry";

export type CityDatasetLoader = () => Promise<ProcessedMosqueRecord[]>;

/**
 * Build-time static dataset loaders indexed by city slug.
 * Static import() expressions ensure Next.js and Vitest bundle JSON datasets
 * deterministically at build time with zero runtime external fetching.
 */
export const CITY_DATASET_LOADERS: Record<string, CityDatasetLoader> = {
  toronto: async () =>
    ((await import("@/data/toronto/published.json")).default ||
      (await import("@/data/toronto/published.json"))) as unknown as ProcessedMosqueRecord[],
  ottawa: async () =>
    ((await import("@/data/cities/ottawa/published.json")).default ||
      (await import("@/data/cities/ottawa/published.json"))) as unknown as ProcessedMosqueRecord[],
  mississauga: async () =>
    ((await import("@/data/cities/mississauga/published.json")).default ||
      (await import("@/data/cities/mississauga/published.json"))) as unknown as ProcessedMosqueRecord[],
  brampton: async () =>
    ((await import("@/data/cities/brampton/published.json")).default ||
      (await import("@/data/cities/brampton/published.json"))) as unknown as ProcessedMosqueRecord[],
  vancouver: async () =>
    ((await import("@/data/cities/vancouver/published.json")).default ||
      (await import("@/data/cities/vancouver/published.json"))) as unknown as ProcessedMosqueRecord[],
  calgary: async () =>
    ((await import("@/data/cities/calgary/published.json")).default ||
      (await import("@/data/cities/calgary/published.json"))) as unknown as ProcessedMosqueRecord[],
  edmonton: async () =>
    ((await import("@/data/cities/edmonton/published.json")).default ||
      (await import("@/data/cities/edmonton/published.json"))) as unknown as ProcessedMosqueRecord[],
  montreal: async () =>
    ((await import("@/data/cities/montreal/published.json")).default ||
      (await import("@/data/cities/montreal/published.json"))) as unknown as ProcessedMosqueRecord[],
  winnipeg: async () =>
    ((await import("@/data/cities/winnipeg/published.json")).default ||
      (await import("@/data/cities/winnipeg/published.json"))) as unknown as ProcessedMosqueRecord[],
  london: async () =>
    ((await import("@/data/cities/london/published.json")).default ||
      (await import("@/data/cities/london/published.json"))) as unknown as ProcessedMosqueRecord[],
  surrey: async () =>
    ((await import("@/data/cities/surrey/published.json")).default ||
      (await import("@/data/cities/surrey/published.json"))) as unknown as ProcessedMosqueRecord[],
  hamilton: async () =>
    ((await import("@/data/cities/hamilton/published.json")).default ||
      (await import("@/data/cities/hamilton/published.json"))) as unknown as ProcessedMosqueRecord[],
  kitchener: async () =>
    ((await import("@/data/cities/kitchener/published.json")).default ||
      (await import("@/data/cities/kitchener/published.json"))) as unknown as ProcessedMosqueRecord[],
};

/**
 * Loads all published city datasets registered in CANADIAN_CITY_REGISTRY.
 * Fails fast if a published city is missing its dataset loader.
 */
export async function loadAllPublishedCityRecords(): Promise<ProcessedMosqueRecord[]> {
  const publishedSlugs = getPublishedCitySlugs();
  const batches = await Promise.all(
    publishedSlugs.map(async (slug) => {
      const loader = CITY_DATASET_LOADERS[slug];
      if (!loader) {
        throw new Error(
          `Missing dataset loader in CITY_DATASET_LOADERS for published city "${slug}".`
        );
      }
      return loader();
    })
  );

  return batches.flat();
}
