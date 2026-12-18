import React from "react";
import type { Metadata } from "next";
import { Container } from "@/components/common/Container";
import { Badge } from "@/components/common/Badge";
import { constructMetadata } from "@/domain/seo/metadata";
import { DataDistinctionNotice } from "@/components/common/DataDistinctionNotice";
import { CanonicalMosqueRepository } from "@/domain/mosque/canonical-repository";
import { getPublishedSiteStats, getPublishedSiteStatsSync } from "@/domain/city/site-stats";
import { defaultScheduleRepository } from "@/domain/schedule/repository";
import { MosqueFinder } from "@/components/finder/MosqueFinder";
import { WebPageSchema } from "@/components/seo/WebPageSchema";
import { BreadcrumbSchema } from "@/components/seo/BreadcrumbSchema";

const PAGE_TITLE = "Mosques in Canada | Canadian Mosque Finder & Directory";

function buildPageDescription(cityCount: number, mosqueCount: number, cityNames: string[]): string {
  const cityList =
    cityNames.length > 1
      ? `${cityNames.slice(0, -1).join(", ")}, and ${cityNames[cityNames.length - 1]}`
      : cityNames.join(", ");
  return `Find authentic mosques, Islamic centers, musallas, and prayer rooms across Canada. Browse ${mosqueCount} published mosque listings across ${cityCount} Canadian cities (${cityList}). View addresses, directions, facilities, and calculated prayer times.`;
}

const initialStats = getPublishedSiteStatsSync();

export const metadata: Metadata = constructMetadata({
  title: PAGE_TITLE,
  description: buildPageDescription(
    initialStats.cityCount,
    initialStats.mosqueCount,
    initialStats.cityNames
  ),
  canonicalPath: "/mosques",
});

export default async function MosquesPage() {
  const repo = new CanonicalMosqueRepository();
  const mosques = await repo.list();
  const cities = await repo.getAllCities();
  const { cityCount, mosqueCount, cityNames } = await getPublishedSiteStats(repo);
  const pageDescription = buildPageDescription(cityCount, mosqueCount, cityNames);

  const verifiedIqamahList = await defaultScheduleRepository.getAllVerifiedIqamah();
  const verifiedJummahList = await defaultScheduleRepository.getAllVerifiedJummah();

  const verifiedIqamahMosqueIds = verifiedIqamahList.map((i) => i.mosqueId);
  const verifiedJummahMosqueIds = verifiedJummahList.map((j) => j.mosqueId);

  const breadcrumbs = [
    { name: "Home", item: "/" },
    { name: "Mosques", item: "/mosques" },
  ];

  return (
    <div className="py-8 sm:py-12">
      <WebPageSchema title={PAGE_TITLE} description={pageDescription} url="/mosques" />
      <BreadcrumbSchema items={breadcrumbs} />
      <Container>
        {/* Page Header */}
        <div className="max-w-3xl mb-8">
          <Badge variant="primary" className="mb-3">
            🇨🇦 National Directory · {cityCount} Cities
          </Badge>
          <h1 className="text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
            Canadian Mosques & Prayer Locations
          </h1>
          <p className="mt-3 text-stone-600 leading-relaxed text-sm sm:text-base">
            Discover <strong>{mosqueCount} published mosque listings</strong> across {cityCount} Canadian cities ({cityNames.join(", ")}). Search by name, filter by place type (Mosque, Islamic Center, Musalla, Jummah venue), or sort by distance from your current location.
          </p>
        </div>

        {/* Real Interactive Mosque Finder */}
        <MosqueFinder
          initialMosques={mosques}
          availableCities={cities}
          verifiedIqamahMosqueIds={verifiedIqamahMosqueIds}
          verifiedJummahMosqueIds={verifiedJummahMosqueIds}
        />

        {/* Philosophy and Integrity Distinction */}
        <div className="mt-12">
          <DataDistinctionNotice />
        </div>
      </Container>
    </div>
  );
}
