# Phase 56 — Kitchener Data Provenance & Licensing Audit

- **Date:** 2026-12-19
- **Project:** Canada Mosque Near Me
- **Scope:** Provenance, coordinate semantics, field boundaries, and open data licensing for the 3 published Kitchener records

---

## 1. Record-Level Provenance Matrix

| Published ID | Staging ID | Primary Organization Source | Official Website | Verified Coordinates | ODA v1.0 Provenance (`ODA_ON_v1.csv`, released `2021-04-29`, dl `2021-01-15`) | Coordinate Type |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **`mosque-kit-1`** | `staging-kit-1` | Muslim Association of Canada (CRA `880495163RR0001`) | `https://centres.macnet.ca/kitchenermasjid/` | `43.46480, -80.46039` | `id: d53c302e41d76c81ca6f`, `group_id: 4688496`, `source_id: 946023` (`The Corporation of the City of Kitchener`) | Municipal address / parcel point (**not** confirmed building entrance) |
| **`mosque-kit-2`** | `staging-kit-2` | Al-Salaam Islamic Centre | `https://www.alsalaam.ca/` | `43.44307, -80.49543` | `id: c117dd6c50b49e73e08f`, `group_id: 4739397`, `source_id: 888800` (`The Corporation of the City of Kitchener`; unnumbered point from 7 clustered rows within `8.95 m`) | Municipal address / parcel point (**not** confirmed building entrance) |
| **`mosque-kit-3`** | `staging-kit-4` | Al Zahra Shia Association of Waterloo Region (CRA `790942874RR0001`) | `https://www.alzahra.ca/` | `43.44135, -80.48735` | `id: ccb634135da156d8fbca`, `group_id: 4708222`, `source_id: 879379` (`The Corporation of the City of Kitchener`) | Municipal address / parcel point (**not** confirmed building entrance) |

---

## 2. Licensing & Exact Attribution Preserved

Both rendered on every Kitchener mosque detail page ([MosqueLocationMap.tsx](file:///C:/Users/HP/Desktop/Canada%20Mosque%20Near%20Me/src/components/map/MosqueLocationMap.tsx)) and on `/cities/kitchener` ([page.tsx](file:///C:/Users/HP/Desktop/Canada%20Mosque%20Near%20Me/src/app/cities/[city]/page.tsx)):

1. **Statistics Canada `ODA_ON_v1` v1.0 (`Open Government Licence – Canada`):**
   > `Contains information licensed under the Open Government Licence – Canada.`
2. **The Corporation of the City of Kitchener (`Open Government Licence - The Corporation of the City of Kitchener`, v1):**
   > `Contains information licensed under the Open Government Licence - The Corporation of the City of Kitchener.`

- Commercial use, persistent storage, modification/adaptation, and redistribution: **Permitted** under both licences with **no Share-Alike obligation**.
- Quarantined OSM/Nominatim coordinates: **Not used.**
- Prohibited Google Places exports (`Kitchener.json`): **Not imported.**

---

## 3. Zero-Fabrication Verification

All unverified fields on `mosque-kit-1`, `mosque-kit-2`, and `mosque-kit-3` remain strictly `null`:
- `phone`: `null` (with `MISSING_PHONE` flag)
- `email`: `null`
- `openingHours`: `null` (with `MISSING_HOURS` flag)
- `iqamahSchedule`: `null`
- `jummahSchedule`: `null`
- `facilities.*`: all `null`
- `provenance.cid`: `null`, `provenance.placeId`: `null`
- `provenance.rating`: `null`, `provenance.reviewsCount`: `null`
- `sourceName`: `"official_verification"` (never mislabeled `"google_places"`)
- `coordinatePrecisionNote`: explicitly states `"Municipal address / parcel point (not confirmed building entrance)"`
