import { calculateHaversineDistanceKm } from "@/domain/geo/distance";
import {
  getAllRegistryCities,
  UnifiedCityConfig,
} from "@/domain/city/city-registry";
import {
  calculateNameSimilarity,
  levenshteinDistance,
} from "./duplicate-analyzer";
import { ProcessedMosqueRecord } from "./types";

export type CrossCityMatchReason =
  | "EXACT_COORDINATE_MATCH"
  | "CLOSE_COORDINATES"
  | "MATCHING_NAME_AND_ADDRESS"
  | "SIMILAR_NAME_SPELLING"
  | "SHARED_PLACE_ID";

export interface RecordProvenanceRef {
  datasetSlug: string;
  id: string;
  slug: string;
  name: string;
  address: string;
  city: string;
  province: string;
  latitude: number;
  longitude: number;
  sourceFile: string;
  sourceIndex: number;
  placeId: string | null;
}

export interface CrossCityDuplicateCandidate {
  recordA: RecordProvenanceRef;
  recordB: RecordProvenanceRef;
  distanceMeters: number;
  nameSimilarity: number;
  reasons: CrossCityMatchReason[];
  evidence: string;
  recommendedAction: "MANUAL_REVIEW";
}

export interface BoundaryOverlapCandidate {
  record: RecordProvenanceRef;
  assignedCitySlug: string;
  overlappingCitySlugs: string[];
  evidence: string;
  recommendedAction: "MANUAL_REVIEW";
}

export interface CrossCityDuplicateReport {
  scannedDatasets: string[];
  totalRecordsScanned: number;
  duplicateCandidates: CrossCityDuplicateCandidate[];
  boundaryOverlaps: BoundaryOverlapCandidate[];
}

export interface CityDatasetEntry {
  citySlug: string;
  records: ProcessedMosqueRecord[];
}

/**
 * Documented policy for assigning a mosque to a single city when geographic
 * bounding boxes overlap (e.g. Toronto/Mississauga/Brampton or Vancouver/Surrey).
 *
 * 1. Municipal Address Authority: Assign to the city matching the verified
 *    mailing/municipal address (`address.city`) and postal forward sortation area.
 * 2. Primary Metropolis Catchment: If `address.city` is a historical borough or
 *    sub-municipality listed in `knownMunicipalities`, assign to that parent city.
 * 3. Single Canonical Ownership: A physical mosque may be published in at most
 *    one city dataset; cross-city candidates are never auto-merged or auto-deleted
 *    and must be routed to human review.
 */
export const CITY_BOUNDARY_ASSIGNMENT_POLICY = {
  version: "1.0.0",
  autoMergeAllowed: false,
  autoDeleteAllowed: false,
  precedenceRules: [
    "1. Match verified municipal address (address.city) to primary city or its knownMunicipalities.",
    "2. Prefer the more specific municipal dataset over a broader metropolitan bounding box.",
    "3. Never publish the same physical facility (matching placeId or <30m coordinates) in two city datasets.",
    "4. Route all cross-city candidates to manual review with full provenance.",
  ],
} as const;

function toProvenanceRef(
  datasetSlug: string,
  rec: ProcessedMosqueRecord
): RecordProvenanceRef {
  return {
    datasetSlug,
    id: rec.id,
    slug: rec.slug,
    name: rec.name,
    address: rec.address.raw,
    city: rec.address.city,
    province: rec.address.province,
    latitude: rec.coordinates.latitude,
    longitude: rec.coordinates.longitude,
    sourceFile: rec.provenance.sourceFile,
    sourceIndex: rec.provenance.sourceIndex,
    placeId: rec.provenance.placeId,
  };
}

function normalizeForComparison(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]/g, "");
}

function isWithinBounds(
  lat: number,
  lng: number,
  city: UnifiedCityConfig
): boolean {
  return (
    lat >= city.geoBounds.minLat &&
    lat <= city.geoBounds.maxLat &&
    lng >= city.geoBounds.minLng &&
    lng <= city.geoBounds.maxLng
  );
}

/**
 * Scans multiple city datasets for cross-city duplicate candidates and
 * overlapping geographic boundaries. Never mutates, deletes, or merges records.
 */
export function detectCrossCityDuplicates(
  datasets: CityDatasetEntry[],
  options: {
    closeCoordinateThresholdMeters?: number;
    spellingRadiusMeters?: number;
  } = {}
): CrossCityDuplicateReport {
  const closeThresholdM = options.closeCoordinateThresholdMeters ?? 150;
  const spellingRadiusM = options.spellingRadiusMeters ?? 500;

  const tagged: Array<{ datasetSlug: string; rec: ProcessedMosqueRecord }> = [];
  for (const ds of datasets) {
    for (const rec of ds.records) {
      tagged.push({ datasetSlug: ds.citySlug, rec });
    }
  }

  const duplicateCandidates: CrossCityDuplicateCandidate[] = [];

  for (let i = 0; i < tagged.length; i++) {
    const a = tagged[i];
    for (let j = i + 1; j < tagged.length; j++) {
      const b = tagged[j];
      if (a.datasetSlug === b.datasetSlug) continue;

      const distanceMeters = Math.round(
        calculateHaversineDistanceKm(a.rec.coordinates, b.rec.coordinates) * 1000
      );
      const nameSim = calculateNameSimilarity(a.rec.name, b.rec.name);
      const normNameA = normalizeForComparison(a.rec.name);
      const normNameB = normalizeForComparison(b.rec.name);
      const normStreetA = normalizeForComparison(a.rec.address.streetAddress || "");
      const normStreetB = normalizeForComparison(b.rec.address.streetAddress || "");

      const reasons: CrossCityMatchReason[] = [];

      if (distanceMeters <= 10) {
        reasons.push("EXACT_COORDINATE_MATCH");
      } else if (distanceMeters <= closeThresholdM) {
        reasons.push("CLOSE_COORDINATES");
      }

      if (
        a.rec.provenance.placeId &&
        b.rec.provenance.placeId &&
        a.rec.provenance.placeId === b.rec.provenance.placeId
      ) {
        reasons.push("SHARED_PLACE_ID");
      }

      if (
        normNameA &&
        normNameA === normNameB &&
        normStreetA &&
        normStreetA === normStreetB
      ) {
        reasons.push("MATCHING_NAME_AND_ADDRESS");
      }

      const lev = levenshteinDistance(normNameA, normNameB);
      if (
        distanceMeters <= spellingRadiusM &&
        (nameSim >= 0.6 || (normNameA.length >= 6 && lev <= 3))
      ) {
        reasons.push("SIMILAR_NAME_SPELLING");
      }

      if (reasons.length > 0) {
        duplicateCandidates.push({
          recordA: toProvenanceRef(a.datasetSlug, a.rec),
          recordB: toProvenanceRef(b.datasetSlug, b.rec),
          distanceMeters,
          nameSimilarity: Number(nameSim.toFixed(2)),
          reasons,
          evidence: `Cross-city match between ${a.datasetSlug} (${a.rec.id}) and ${b.datasetSlug} (${b.rec.id}) at ${distanceMeters}m (${reasons.join(", ")})`,
          recommendedAction: "MANUAL_REVIEW",
        });
      }
    }
  }

  // Detect records whose coordinates fall inside another registered city's geoBounds
  const allCities = getAllRegistryCities();
  const boundaryOverlaps: BoundaryOverlapCandidate[] = [];

  for (const item of tagged) {
    const { latitude, longitude } = item.rec.coordinates;
    const overlapping = allCities
      .filter(
        (c) =>
          c.slug !== item.datasetSlug && isWithinBounds(latitude, longitude, c)
      )
      .map((c) => c.slug);

    if (overlapping.length > 0) {
      boundaryOverlaps.push({
        record: toProvenanceRef(item.datasetSlug, item.rec),
        assignedCitySlug: item.datasetSlug,
        overlappingCitySlugs: overlapping,
        evidence: `Coordinates (${latitude}, ${longitude}) in ${item.datasetSlug} also fall within geoBounds of: ${overlapping.join(", ")}`,
        recommendedAction: "MANUAL_REVIEW",
      });
    }
  }

  return {
    scannedDatasets: datasets.map((d) => d.citySlug),
    totalRecordsScanned: tagged.length,
    duplicateCandidates,
    boundaryOverlaps,
  };
}
