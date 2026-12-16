import { CanadianProvince } from "@/domain/mosque/types";
import {
  GeoBoundingBox,
  getAllRegistryCities,
} from "@/domain/city/city-registry";

export type { GeoBoundingBox };

export interface CityConfig {
  city: string;
  slug: string;
  province: CanadianProvince;
  provinceFullName: string;
  idPrefix: string;
  rawFilePath: string;
  outputDir: string;
  geoBounds: GeoBoundingBox;
  knownMunicipalities: string[];
}

export const SUPPORTED_CITIES: Record<string, CityConfig> = Object.fromEntries(
  getAllRegistryCities().map((cfg) => [
    cfg.slug,
    {
      city: cfg.name,
      slug: cfg.slug,
      province: cfg.province,
      provinceFullName: cfg.provinceFullName,
      idPrefix: cfg.idPrefix,
      rawFilePath: cfg.rawFilePath,
      outputDir: cfg.outputDir,
      geoBounds: cfg.geoBounds,
      knownMunicipalities: cfg.pipelineMunicipalities || cfg.knownMunicipalities,
    },
  ])
);

export function getCityConfig(cityKey: string): CityConfig {
  const normalized = cityKey.toLowerCase().trim();
  const config = SUPPORTED_CITIES[normalized];
  if (!config) {
    throw new Error(
      `Unsupported city key: "${cityKey}". Supported cities: ${Object.keys(SUPPORTED_CITIES).join(", ")}`
    );
  }
  return config;
}
