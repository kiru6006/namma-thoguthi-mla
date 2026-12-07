# BRD v3.0 — District deployment override (read first)

Date: 2026-12-08 | React 19 only; no Angular. This chapter overrides conflicting geographic scope, selectors, permissions and data assumptions in the retained v2.0 specification below. All other modules remain in scope.

## 25. District master and scope

Dharmapuri district only. Assembly codes are strings: 057 Palacode, 058 Pennagaram, 059 Dharmapuri, 060 Pappireddipatti, 061 Harur (SC). No other MLA constituency is selectable. District site reports 10 blocks and 251 village panchayats, 2 municipalities and 9 town panchayats. Urban ward data must be imported as separate local bodies. The parliamentary constituency is NOT the application scope.

Sources: [district constituencies](https://dharmapuri.nic.in/constituencies/), [panchayat list](https://dharmapuri.nic.in/village-panchayats/), [district homepage](https://dharmapuri.nic.in/), [TNRD mapping database](https://tnrd.tn.gov.in/rdweb_newsite/project/reports/Public/database_view.php), [LGD](https://lgdirectory.gov.in/), [polling area lists](https://dharmapuri.nic.in/polling-station-and-booth-level-officer/), [2008 delimitation order mirror](https://aceproject.org/ero-en/regions/asia/IN/india-delimitation-2008-english/at_download/file#page=389).

**Data limitation:** The district list is dated 24 July 2020 and contains two Pulikal rows in Karimangalam. 251 source rows are not 251 independently validated LGD entities. The TNRD constituency crosswalk could not be retrieved; verified AC codes and LGD codes are deliberately null. Candidate 058 for Pennagaram/Eriyur is a block-based research hint, not a verified assignment; candidate 057 is based on matching historical revenue-village names in the delimitation order, not a whole-panchayat crosswalk. No candidate can grant access or route cases. The supplied names 177–251 are retained alongside source spellings; alias equivalence is subject to LGD confirmation. I/C is retained as raw input, not an official name. Rows 1–176 use locally generated ordering, not official serials.

### 25.1 Block counts (source rows)

| Block | Rows |
|---|---:|
| Dharmapuri | 28 |
| Eriyur | 10 |
| Harur | 34 |
| Kadathur | 25 |
| Karimangalam | 30 |
| Morappur | 18 |
| Nallampalli | 32 |
| Palacode | 32 |
| Pappireddipatti | 19 |
| Pennagaram | 23 |
| Total | 251 |

```mermaid
xychart-beta
 title "Panchayat source rows by block"
 x-axis [DPI, ERI, HAR, KAD, KAR, MOR, NAL, PAL, PAP, PEN]
 y-axis "Rows" 0 --> 40
 bar [28,10,34,25,30,18,32,32,19,23]
```

## 26. Complaint location selector

```mermaid
flowchart TD
 D[Dharmapuri district fixed] --> A[Choose authorised or public AC]
 A --> R{Local body type}
 R -->|Rural| B[Block filtered by verified coverage]
 B --> P[Village panchayat]
 P --> H[Habitation or ward]
 R -->|Urban| U[Municipality or town panchayat]
 U --> W[Ward and street]
 H --> V[Validate effective electoral mapping]
 W --> V
 V -->|Verified| C[Submit and route complaint]
 V -->|Missing or ambiguous| Q[District location review queue]
```

Citizen may select any of the five ACs, no login required. Search aliases and Tamil names; location first or constituency first supported. Filter by verified coverage intersections, not a guessed block-to-AC lookup. A split panchayat requires habitation/ward selection. For unavailable crosswalk data, allow district-wide block/panchayat search and citizen's claimed AC, clearly mark pending verification; do not disclose to MLA until assignment verified. Optional GPS, text/voice, photo, document remain optional as defined in v2.0. Never force GPS. Show tracking code on submission. Do not lose draft when changing selector; ask before clearing incompatible geographic fields.

## 27. Top-right role and constituency context

```text
+-------------------------------------------------------------+
| Namma Thoguthi MLA | Dharmapuri | Role [MLA v] | AC [058 v] | EN |
+-------------------------------------------------------------+
| Pennagaram 058: Overview | Complaints | Projects | Directory |
| Open [live] | Overdue [live] | Funds [live] | Schemes [live]  |
| Filters: Block > Panchayat > Habitation | Category | Status   |
+-------------------------------------------------------------+
```

Role selector displays only roles granted by server; AC selector displays only authorised ACs for that role. MLA and office staff default to own AC; single scope disabled selector or read-only label. District admin may select all five or district aggregate; department users restricted by jurisdiction and assigned case; public citizen may browse all public data but never another citizen's private ticket. Demo mode may switch all five using synthetic data only and persistent demo banner. Role switching is not privilege elevation. On context switch cancel in-flight queries, reset filters, clear scoped caches, refresh permissions and fetch live data; prevent stale data flash. All dashboards, funds, projects, schemes, institution directory, news, tourism, reports and maps respect active scope. Shared institutions can serve multiple ACs via explicit mapping; district aggregate counts unique records.

## 28. Geographic data model and import

```mermaid
erDiagram
 DISTRICT ||--o{ BLOCK : contains
 DISTRICT ||--o{ CONSTITUENCY : contains
 BLOCK ||--o{ LOCAL_BODY : rural_parent
 LOCAL_BODY ||--o{ LOCATION_UNIT : contains
 LOCATION_UNIT ||--o{ ELECTORAL_COVERAGE : maps
 CONSTITUENCY ||--o{ ELECTORAL_COVERAGE : covers
 ELECTORAL_COVERAGE ||--o{ COMPLAINT : assigned_scope
 USER ||--o{ ROLE_SCOPE : grants
 CONSTITUENCY ||--o{ ROLE_SCOPE : limits
```

Tables: district, constituency(ac_code text, effective dates), block, taluk, local_body(type, lgd_code nullable unique when verified), location_unit(type revenue_village/habitation/ward/street, official code), location_alias(language, raw name, review status), electoral_coverage(unit_id, ac_id, coverage full/partial, boundary_version, source, effective_from/to, verification state, reviewer), jurisdiction_map(asset/category/location, department), import_batch, import_review, user_role_scope. Preserve raw source snapshot and stable internal IDs; do not use source serial or name as LGD code. Record changes and reviewer; split coverage at smallest reliable unit, no overlapping active final assignments unless explicitly modelled. Complaint stores incident location and coverage version; historic assignment retained on boundary changes. GIS optional point-in-polygon with official versioned polygons, no fabricated boundaries.

Import CSV/JSON included alongside BRD into staging, not production verified master. Validate 251 raw rows; resolve duplicate Pulikal using LGD/TNRD. Compare user spellings against official names, retain aliases only after reviewer validation. Retrieve TNRD rural AC crosswalk, LGD current local bodies and habitation data, election polling-area/ward lists and applicable delimitation changes. Join official identifiers, review unmatched/split records manually, validate via district election and rural development officers. Publish verified rows with audit trail. Until then candidate suggestions are admin-only. Never silently default AC by block name.

## 29. API and authorisation contract

| Endpoint | Behaviour |
|---|---|
| GET /api/me/contexts | server-derived role/AC grants |
| GET /api/geo/constituencies | five district codes |
| GET /api/geo/blocks?ac=058 | verified intersection only |
| GET /api/geo/local-bodies?ac=058&block_id=... | verified or partial coverage, public directory fallback separate |
| GET /api/geo/units?local_body_id=...&ac=058 | eligible habitation/ward |
| GET /api/geo/search?q=... | public names and aliases, review status |
| POST /api/complaints | server validates location; unresolved to review queue |
| GET /api/dashboard?ac=058 | server checks role scope and filters all joins |
| POST /api/admin/geo/import | staging import, idempotent batch |
| POST /api/admin/geo/review | approve/reject mapping with evidence |

Use FastAPI dependencies and database scope predicates (RLS defence in depth); deny IDOR even if URL/AC headers altered. No private data in public API. Audit scope changes, exports, mapping approvals and access denials. React 19 context + query keys include role and AC; TanStack Query optional. Do not place personal records in shared localStorage.

## 30. Acceptance tests and Antigravity execution

| ID | Test |
|---|---|
| GEO-01 | Import 251 raw rows across ten blocks; preserve all supplied 177–251 names |
| GEO-02 | Duplicate Pulikal enters review; never auto-deduplicate |
| GEO-03 | AC codes retain leading zero; other districts rejected |
| GEO-04 | Split local body shows only matching wards/habitations after verification |
| GEO-05 | Unmapped complaint gets tracking code and review queue, no guessed routing |
| GEO-06 | Candidate mapping never grants data access |
| GEO-07 | Urban flow supports municipality/town panchayat/ward |
| GEO-08 | Alias search and Tamil search return correct scoped results |
| RBAC-01 | MLA 058 requesting private AC 057 data gets 403 |
| RBAC-02 | Role selector cannot grant new role; officer scope enforced |
| RBAC-03 | Context switch clears cached private data and incompatible filters |
| RBAC-04 | District aggregate counts unique shared projects and institutions |
| REG-01 | All v2.0 citizen, AI, funds, directory and tourism features retained |
| REG-02 | Guest complaint, optional OTP/GPS and private tracking remain functional |

Antigravity: read this override first, then retained v2.0. Inspect existing React 19/FastAPI repository. Create migration and staging import; seed using companion CSV/JSON. Implement role context and scope enforcement before UI. Build location review queue and public selectors, then retrofit all v2 dashboards and APIs. Add automated API tests and Playwright tests, run migrations and regression suite. Maintain docs/IMPLEMENTATION_STATUS.md with completed, partial, blocked and evidence. Do not mark official crosswalk complete until verified. No Angular, no fabricated LGD codes, no static-only dashboards. Production publication of verified AC filters is blocked by missing official crosswalk; fallback review flow may be piloted.

## 31. District panchayat source inventory

The companion JSON and CSV contain these same rows. Candidate AC is a research hint only; dash means unmapped. No rows have verified electoral coverage in this seed.

| Seed order | Block | District source name | User supplied name (177–251) | Candidate AC |
|---:|---|---|---|---|
| 1 | Dharmapuri | Adagappadi | — | — |
| 2 | Dharmapuri | Akkamanahalli | — | — |
| 3 | Dharmapuri | Aandihalli | — | — |
| 4 | Dharmapuri | A.Gollahalli | — | — |
| 5 | Dharmapuri | HaleDharmapuri | — | — |
| 6 | Dharmapuri | Kadagathur | — | — |
| 7 | Dharmapuri | Kondampatti | — | — |
| 8 | Dharmapuri | Kondagarahalli | — | — |
| 9 | Dharmapuri | Konanginaickanahalli | — | — |
| 10 | Dharmapuri | Koduhalli | — | — |
| 11 | Dharmapuri | Krishnapuram | — | — |
| 12 | Dharmapuri | Kuppur | — | — |
| 13 | Dharmapuri | Lakkiyampatti | — | — |
| 14 | Dharmapuri | Mookanur | — | — |
| 15 | Dharmapuri | Naickanahalli | — | — |
| 16 | Dharmapuri | K.Naduhalli | — | — |
| 17 | Dharmapuri | Nallasenahalli | — | — |
| 18 | Dharmapuri | Noolahalli | — | — |
| 19 | Dharmapuri | Puluthikarai | — | — |
| 20 | Dharmapuri | Semmandakuppam | — | — |
| 21 | Dharmapuri | Settikarai | — | — |
| 22 | Dharmapuri | Sogathur | — | — |
| 23 | Dharmapuri | Thippireddihalli | — | — |
| 24 | Dharmapuri | Unguranahalli | — | — |
| 25 | Dharmapuri | Vellalapatti | — | — |
| 26 | Dharmapuri | Vellolai | — | — |
| 27 | Dharmapuri | V.Muthampatti | — | — |
| 28 | Dharmapuri | Mukkalnaickanpatti | — | — |
| 29 | Eriyur | Ajjanahalli | — | 058 |
| 30 | Eriyur | Bathrahalli | — | 058 |
| 31 | Eriyur | Dhonnakuttahalli | — | 058 |
| 32 | Eriyur | Gendayanahalli | — | 058 |
| 33 | Eriyur | Kodihalli | — | 058 |
| 34 | Eriyur | Manjarahalli | — | 058 |
| 35 | Eriyur | Perumbalai | — | 058 |
| 36 | Eriyur | Ramagondahalli | — | 058 |
| 37 | Eriyur | Sunjalnatham | — | 058 |
| 38 | Eriyur | Nagamarai | — | 058 |
| 39 | Harur | Achalvadi | — | — |
| 40 | Harur | Agraharam | — | — |
| 41 | Harur | Bairnaickenpatti | — | — |
| 42 | Harur | Chellampatti | — | — |
| 43 | Harur | Chinnankuppam | — | — |
| 44 | Harur | Doddampatti | — | — |
| 45 | Harur | Ellapudaiyampatti | — | — |
| 46 | Harur | Gopalapuram | — | — |
| 47 | Harur | Gopinathampatti | — | — |
| 48 | Harur | Jammanahalli | — | — |
| 49 | Harur | Keelmorappur | — | — |
| 50 | Harur | Keeraipatti | — | — |
| 51 | Harur | Kokkarapatti | — | — |
| 52 | Harur | Kolagampatti | — | — |
| 53 | Harur | Kongavembu | — | — |
| 54 | Harur | Kottapatti | — | — |
| 55 | Harur | Mampatti | — | — |
| 56 | Harur | Maruthipatti | — | — |
| 57 | Harur | Matthiyampatti | — | — |
| 58 | Harur | Mobiripatti | — | — |
| 59 | Harur | Narripalli | — | — |
| 60 | Harur | Parayapatti | — | — |
| 61 | Harur | Periyapatti | — | — |
| 62 | Harur | Pethathampatti | — | — |
| 63 | Harur | Ponneri | — | — |
| 64 | Harur | Setrapatti | — | — |
| 65 | Harur | Sittlingi | — | — |
| 66 | Harur | Theerthamalai | — | — |
| 67 | Harur | Vadugapatti | — | — |
| 68 | Harur | Vedakattamaduvu | — | — |
| 69 | Harur | Velampatti | — | — |
| 70 | Harur | Veppampatti | — | — |
| 71 | Harur | Vetrapatti | — | — |
| 72 | Harur | Veerappanaickenapatti | — | — |
| 73 | Kadathur | Basuvapuram | — | — |
| 74 | Kadathur | Buddireddipatti | — | — |
| 75 | Kadathur | Chinthalpadi | — | — |
| 76 | Kadathur | Gopichettipalayam | — | — |
| 77 | Kadathur | Gurubarahalli | — | — |
| 78 | Kadathur | Osahalli | — | — |
| 79 | Kadathur | Karthanur | — | — |
| 80 | Kadathur | Kethureddipatti | — | — |
| 81 | Kadathur | Linckanaickanhalli | — | — |
| 82 | Kadathur | Maniyampadi | — | — |
| 83 | Kadathur | Mottankuruchi | — | — |
| 84 | Kadathur | Madathahalli | — | — |
| 85 | Kadathur | Nallakudalahalli | — | — |
| 86 | Kadathur | Oblinaickanahalli | — | — |
| 87 | Kadathur | Ramiyanahalli | — | — |
| 88 | Kadathur | Regadahalli | — | — |
| 89 | Kadathur | Sillarahalli | — | — |
| 90 | Kadathur | Sungarahalli | — | — |
| 91 | Kadathur | Santhapatti | — | — |
| 92 | Kadathur | Thalanatham | — | — |
| 93 | Kadathur | Thathanoor | — | — |
| 94 | Kadathur | Thenkarikottai | — | — |
| 95 | Kadathur | Vaguthupatti | — | — |
| 96 | Kadathur | Venkadatharahalli | — | — |
| 97 | Kadathur | Puliyampatti | — | — |
| 98 | Karimangalam | Adilam | — | 057 |
| 99 | Karimangalam | Annamalaihalli | — | 057 |
| 100 | Karimangalam | Baisuhalli | — | 057 |
| 101 | Karimangalam | Bandarahalli | — | 057 |
| 102 | Karimangalam | Begarahalli | — | — |
| 103 | Karimangalam | Bikkanahalli | — | 057 |
| 104 | Karimangalam | Bommahalli | — | 057 |
| 105 | Karimangalam | Bommandahalli | — | — |
| 106 | Karimangalam | Elumichanahalli | — | 057 |
| 107 | Karimangalam | Erraseegalahalli | — | — |
| 108 | Karimangalam | Hanumanthapuram | — | 057 |
| 109 | Karimangalam | Indamangalam | — | 057 |
| 110 | Karimangalam | Jakkasamuthiram | — | — |
| 111 | Karimangalam | Jittandahalli | — | 057 |
| 112 | Karimangalam | Kalappanahalli | — | — |
| 113 | Karimangalam | Kathanahalli | — | — |
| 114 | Karimangalam | Kendikanahalli | — | — |
| 115 | Karimangalam | Keragodahalli | — | — |
| 116 | Karimangalam | Kovilur | — | — |
| 117 | Karimangalam | Kumbarahalli | — | 057 |
| 118 | Karimangalam | Mahendramangalam | — | 057 |
| 119 | Karimangalam | Mallikuttai | — | — |
| 120 | Karimangalam | Mottalur | — | — |
| 121 | Karimangalam | Mukkulum | — | — |
| 122 | Karimangalam | Murukkampatty | — | — |
| 123 | Karimangalam | Naganampatti | — | — |
| 124 | Karimangalam | Periyampatti | — | — |
| 125 | Karimangalam | Pulikal | — | — |
| 126 | Karimangalam | Pulikal | — | — |
| 127 | Karimangalam | Thumbalahalli | — | — |
| 128 | Morappur | Bannikulam | — | — |
| 129 | Morappur | Dasirahalli | — | — |
| 130 | Morappur | K Eachampadi | — | — |
| 131 | Morappur | Gopinathampatti | — | — |
| 132 | Morappur | Irumathur | — | — |
| 133 | Morappur | Jakkupatti | — | — |
| 134 | Morappur | Kathirnaicknahalli | — | — |
| 135 | Morappur | Kelavalli | — | — |
| 136 | Morappur | Kosapatti | — | — |
| 137 | Morappur | Kongarapatti | — | — |
| 138 | Morappur | Keragodahalli | — | — |
| 139 | Morappur | Morappur | — | — |
| 140 | Morappur | Navalai | — | — |
| 141 | Morappur | Polayampalli | — | — |
| 142 | Morappur | Ranimookanur | — | — |
| 143 | Morappur | Samandahalli | — | — |
| 144 | Morappur | Thoppampatti | — | — |
| 145 | Morappur | Vagurappampatti | — | — |
| 146 | Nallampalli | Adhiyamankottai | — | — |
| 147 | Nallampalli | Balajangamanahalli | — | — |
| 148 | Nallampalli | Bandahalli | — | — |
| 149 | Nallampalli | Bedrahalli | — | — |
| 150 | Nallampalli | Bommasamuthiram | — | — |
| 151 | Nallampalli | Boothanahalli | — | — |
| 152 | Nallampalli | Dhalavaihalli | — | — |
| 153 | Nallampalli | Dhinnahalli | — | — |
| 154 | Nallampalli | Dokkubodhanahalli | — | — |
| 155 | Nallampalli | Eachanahalli | — | — |
| 156 | Nallampalli | Elagiri | — | — |
| 157 | Nallampalli | Errabaiyanahalli | — | — |
| 158 | Nallampalli | Indur | — | — |
| 159 | Nallampalli | Ajettihalli | — | — |
| 160 | Nallampalli | Kammampatti | — | — |
| 161 | Nallampalli | Konangihalli | — | — |
| 162 | Nallampalli | Laligam | — | — |
| 163 | Nallampalli | Madhemangalam | — | — |
| 164 | Nallampalli | Maniyathahalli | — | — |
| 165 | Nallampalli | Mittareddihalli | — | — |
| 166 | Nallampalli | Nagarkoodal | — | — |
| 167 | Nallampalli | Nallampalli | — | — |
| 168 | Nallampalli | Narthampatti | — | — |
| 169 | Nallampalli | Pagalahalli | — | — |
| 170 | Nallampalli | Palavadi | — | — |
| 171 | Nallampalli | Palayampudur | — | — |
| 172 | Nallampalli | Pangunatham | — | — |
| 173 | Nallampalli | Samichettippatti | — | — |
| 174 | Nallampalli | Sivadi | — | — |
| 175 | Nallampalli | Somenahalli | — | — |
| 176 | Nallampalli | Thadangam | — | — |
| 177 | Nallampalli | Thoppur | Thoppur | — |
| 178 | Palacode | A.Mallapuram | Ammanimallapuram | — |
| 179 | Palacode | Athimutlu | Athimutlu | 057 |
| 180 | Palacode | Belamaranahalli | Belamaranahalli | 057 |
| 181 | Palacode | Belarahalli | Bellarahalli | — |
| 182 | Palacode | Bevuhalli | Bevuhalli | 057 |
| 183 | Palacode | Booganahalli | Booganahalli | — |
| 184 | Palacode | Chikkamarnahalli | Chikkamarandahalli | — |
| 185 | Palacode | Bettam | Chikkathoranampettam | — |
| 186 | Palacode | Erranahalli | Erranahalli | 057 |
| 187 | Palacode | Ganapathi | Ganapathy | — |
| 188 | Palacode | Gendanahalli | Gendanahalli | 057 |
| 189 | Palacode | Golasanahalli | Golasanahalli | — |
| 190 | Palacode | Gudlanahalli | Gudlanahalli | — |
| 191 | Palacode | Gummanur | Gummanur | 057 |
| 192 | Palacode | Jerthalav | Jarthalav | — |
| 193 | Palacode | Kammalapatti | Kammalapatty | — |
| 194 | Palacode | Karagathahalli | Karagathahalli | — |
| 195 | Palacode | Kattampatti | Kattampatty | — |
| 196 | Palacode | Koravandahalli | Kuravandahalli | — |
| 197 | Palacode | M.Chettihalli | M.chettihalli | — |
| 198 | Palacode | Modugulahalli | Modugulahalli | — |
| 199 | Palacode | Nallur | Nallur | 057 |
| 200 | Palacode | P.Chettihalli | P.chettihalli | — |
| 201 | Palacode | P.Gollahalli | P.gollahalli | — |
| 202 | Palacode | Padi | Padi | — |
| 203 | Palacode | Panchapalli | Panjapalli | — |
| 204 | Palacode | Pulikarai | Pulikarai | — |
| 205 | Palacode | Samanur | Samanoor | — |
| 206 | Palacode | Sekkodi | Sekkodi | — |
| 207 | Palacode | Selliyampatti | Selliampatty | — |
| 208 | Palacode | Soodanur | Soddanur | — |
| 209 | Palacode | Dhandukaranahalli | Thandukaranahalli | — |
| 210 | Pappireddipatti | APallipatti | A. Pallipatti | — |
| 211 | Pappireddipatti | Adikarapatti | Adigarapatti | — |
| 212 | Pappireddipatti | Alapuram | Alapuram | — |
| 213 | Pappireddipatti | BPallipatti | B. Pallipatti | — |
| 214 | Pappireddipatti | Bairnatham | Bairanatham | — |
| 215 | Pappireddipatti | Bommidi | Bommidi | — |
| 216 | Pappireddipatti | Boothanatham | Boothinatham | — |
| 217 | Pappireddipatti | Boothakadu | Bothakadu | — |
| 218 | Pappireddipatti | Erulapatti | Irulapatti | — |
| 219 | Pappireddipatti | Goundampatti | Gavandampatti | — |
| 220 | Pappireddipatti | Manjavadi | Manjavadi | — |
| 221 | Pappireddipatti | Menasi | Menasi | — |
| 222 | Pappireddipatti | Molayanur | Molayanur | — |
| 223 | Pappireddipatti | Mookkareddipatti | Mookkareddipatti | — |
| 224 | Pappireddipatti | Pappampadi | Pappambadi | — |
| 225 | Pappireddipatti | Pattukonampatti | Pattukonampatti | — |
| 226 | Pappireddipatti | Pudupatti | Pudupatti | — |
| 227 | Pappireddipatti | Sitheri | Sitheri | — |
| 228 | Pappireddipatti | Venkatasamudram | Venkatesamuthiram | — |
| 229 | Pennagaram | Acharahalli | Acharahalli | 058 |
| 230 | Pennagaram | Anjehalli | Anjehalli | 058 |
| 231 | Pennagaram | Arakasanahalli | Arakasanahalli | 058 |
| 232 | Pennagaram | Biliyanoor | Billiyanoor | 058 |
| 233 | Pennagaram | Chinnampalli | Chinnampalli | 058 |
| 234 | Pennagaram | Giddanahalli | Giddanahalli | 058 |
| 235 | Pennagaram | Kalappampadi | Kalappambadi | 058 |
| 236 | Pennagaram | Koothapadi | Koothapadi | 058 |
| 237 | Pennagaram | Kookuttamaruthahalli | Kukuttamaruthahalli | 058 |
| 238 | Pennagaram | Manjanaickanahalli | Maanjinaickanahalli | 058 |
| 239 | Pennagaram | Madehalli | Madehalli | 058 |
| 240 | Pennagaram | Mangarai | Mangarai | 058 |
| 241 | Pennagaram | Onnappagoundanahalli | Onnappagoundanahalli | 058 |
| 242 | Pennagaram | Pallipatty | Pallipatti | 058 |
| 243 | Pennagaram | Panaikulam | Panaikulam | 058 |
| 244 | Pennagaram | Paruvathanahalli | Parvathanahalli | 058 |
| 245 | Pennagaram | Pikkili | Pikkili | 058 |
| 246 | Pennagaram | Sathiyanathapuram | Sathiyanathapuram (I/C) | 058 |
| 247 | Pennagaram | Senganoor | Senganur | 058 |
| 248 | Pennagaram | Thithiyopanahalli | Thithiyoppanahalli | 058 |
| 249 | Pennagaram | Vattuvanahalli | Vattuvanahalli | 058 |
| 250 | Pennagaram | Velampatti | Velampatti (I/C) | 058 |
| 251 | Pennagaram | Veppilaihalli | Veppalahalli | 058 |

---

# Retained BRD v2.0 baseline

# NAMMA THOGUTHI MLA | நம்ம தொகுதி MLA
## Business Requirements Document (BRD)
### Pennagaram MLA Constituency Governance & Citizen Intelligence Platform

| Document control | Value |
|---|---|
| Version | 2.0 consolidated baseline + Digital Atlas |
| Date | 7 December 2026 |
| Pilot | Assembly Constituency 058, Pennagaram, Dharmapuri, Tamil Nadu |
| Product | Tamil-first responsive web application / PWA |
| Frontend | React 19 + TypeScript + Vite; no Angular or Flutter |
| Backend | Python FastAPI; PostgreSQL + PostGIS |
| Status | Proposed requirements; not an official government system |
| Audience | MLA office, product, architecture, engineering, QA, security and participating authorities |

> **Document conventions:** MUST = mandatory; SHOULD = recommended; MAY = optional. P0 = MVP, P1 = advanced pilot, P2 = expansion. All dashboard figures and case examples are synthetic. Geographic lists are seed data from the supplied requirements and earlier planning; current official codes, boundaries and habitation relationships must be validated before deployment. Mermaid diagrams render in compatible Markdown viewers (including GitHub); ASCII mockups remain readable in plain text.

## Contents
1. Executive summary and business outcomes
2. Scope and principles
3. Geographic master data
4. Stakeholders and access
5. Citizen experience
6. Complaint taxonomy and jurisdiction
7. Workflow, escalation and accountability
8. MLA command centre and analytics
9. Development projects and finance
10. Government schemes and public showcase
11. Village intelligence and field operations
12. AI capabilities and controls
13. Screen mockups and sample charts
14. Architecture, data model and APIs
15. Security, privacy and non-functional requirements
16. Delivery roadmap, acceptance criteria and risks
17. Official data sources and launch checklist
18. Constituency Digital Atlas and Public Service Directory
19. Tourism, forest, culture and river economy
20. Agriculture, local produce and livelihood intelligence
21. MLA resource intelligence and public service gap analytics
22. Data architecture extension and APIs
23. Master data acquisition and publication operations
24. Antigravity implementation contract

---

# 1. Executive summary

Create a constituency-wide digital operating system that connects citizens, the MLA office, participating government authorities, public infrastructure, development works, public funds and government schemes. The system shall answer seven questions: what is wrong, where, who is responsible, what action is pending, what funding is required, what has been delivered, and what evidence establishes the outcome.

The MLA is an elected representative, not the administrative superior of every official. The platform supports recommendations, referrals, monitoring and escalation; it does not confer statutory approval, procurement, spending or enforcement powers. Before official onboarding, the MLA office records external correspondence and verified acknowledgements manually.

## 1.1 Problems and business outcomes

| Pain point | Proposed capability | Outcome / measure |
|---|---|---|
| Complaints scattered across calls, paper, messages | Single intake and tracking ID | Capture and traceability |
| Wrong department referrals | Jurisdiction and asset-based rules | Correct first routing rate |
| No village-level view | Geographic master and Village 360 | Coverage and service-gap visibility |
| No feedback after referral | Status history, evidence and notifications | Acknowledgement and closure time |
| Recurring failures | Deduplication and asset history | Repeat issue rate |
| Funding and works disconnected | Complaint-to-project-to-fund traceability | Physical and financial variance |
| Schemes poorly understood | Verified bilingual scheme catalogue | Awareness and assisted referrals |
| Unverified claims of achievement | Evidence-backed public reporting | Verified outcomes |
| Manual review burden | AI-assisted transcription and briefing | Reduced administrative handling time |

## 1.2 Product capability map

```mermaid
flowchart TD
 C[Citizen and assisted intake] --> G[Grievance and demand register]
 G --> R[Geographic and jurisdiction engine]
 R --> O[MLA office verification and referral]
 O --> D[Participating department work queue]
 D --> E[Action evidence and verification]
 E --> G
 G --> M[MLA command centre]
 G --> P[Development projects]
 P --> F[Sanctions and financial records]
 S[Verified schemes and public assets] --> M
 P --> M
 F --> M
 M --> T[Anonymised public transparency portal]
 A[AI assistance with human review] -.-> G
 A -.-> M
```

# 2. Scope and principles

## 2.1 In scope

| Priority | Capability |
|---|---|
| P0 | District/constituency/local-body/habitation master, guest and verified citizen intake, text/photo/document, optional GPS, tracking, staff authentication, routing, referral history, basic MLA and department dashboards, audit, Tamil/English |
| P0 | Manual project and scheme catalogue, verified public works, emergency referrals, assisted intake |
| P1 | Tamil voice recording/transcription, notifications, GIS clusters, SLA escalation, duplicate detection, projects/funds, Village 360, asset register, department onboarding |
| P2 | Advanced AI, offline field sync, official API integration subject to approval, statewide multi-tenancy, native mobile clients using same APIs |

Out of scope: replacing official grievance systems; government fund disbursement; collecting political preferences; campaigning or voter targeting; automatic statutory sanctions; emergency dispatch; unapproved government integrations; publishing citizen identities. No native mobile build initially; React PWA first. No automatic WhatsApp/SMS delivery without provider setup and consent where applicable.

## 2.2 Principles

- Tamil-first, English supported everywhere; plain language, accessible mobile UI, low-bandwidth operation.
- Location and complaint text **or** voice are required; phone/name/GPS/attachments are optional for ordinary guest complaints.
- Neutral access for every resident, no electoral eligibility or party-membership requirement.
- Deterministic routing first, AI advisory only, source-grounded reporting.
- Build reusable state/district/constituency configuration, never hardcode Pennagaram as the only tenant.
- Public status is aggregate/redacted; private case tracking requires secret token or authenticated ownership.

# 3. Geographic master data

## 3.1 Dharmapuri district seed baseline

Planning baseline: 7 revenue taluks, 5 assembly constituencies, 10 development blocks, approximately 251 village panchayats, 479 revenue villages and 23 firkas. Counts are not a live certified extract; revalidate against current official records.

| Taluk | Alias / notes |
|---|---|
| Dharmapuri | District headquarters |
| Nallampalli | Revenue taluk |
| Palacode | Palakkodu |
| Karimangalam | Revenue taluk |
| Pennagaram | Pilot focus |
| Harur | Revenue taluk |
| Pappireddipatti | Revenue taluk |

| Assembly constituency code | Name |
|---|---|
| 057 | Palacode |
| 058 | Pennagaram |
| 059 | Dharmapuri |
| 060 | Pappireddipatti |
| 061 | Harur (SC) |

| Development block / panchayat union |
|---|
| Dharmapuri |
| Nallampalli |
| Pennagaram |
| Harur |
| Morappur |
| Pappireddipatti |
| Karimangalam |
| Palacode |
| Kadathur |
| Eriyur |

## 3.2 Pennagaram Block: 23 village panchayats (seed list)

| # | Village panchayat | Alias from supplied material |
|---:|---|---|
| 1 | Acharahalli | |
| 2 | Anjehalli | Anchahalli |
| 3 | Arakasanahalli | |
| 4 | Biliyanoor | Billiyanoor |
| 5 | Chinnampalli | |
| 6 | Giddanahalli | |
| 7 | Kalappampadi | Kalappambadi |
| 8 | Koothapadi | |
| 9 | Kookuttamaruthahalli | |
| 10 | Manjanaickanahalli | Manjinaikanahalli |
| 11 | Onnappagoundanahalli | |
| 12 | Madehalli | Madhehalli |
| 13 | Mangarai | |
| 14 | Pallipatty | Pallipatti |
| 15 | Panaikulam | Panikulam |
| 16 | Paruvathanahalli | |
| 17 | Pikkili | |
| 18 | Sathiyanathapuram | |
| 19 | Senganoor | Senganur |
| 20 | Thithiyopanahalli | Thithiyoppanahalli |
| 21 | Vattuvanahalli | |
| 22 | Velampatti | |
| 23 | Veppilaihalli | |

## 3.3 Eriyur Block: 10 village panchayats (seed list)

| # | Village panchayat | Alias from supplied material |
|---:|---|---|
| 1 | Ajjanahalli | |
| 2 | Bathrahalli | Badrahalli |
| 3 | Dhonnakuttahalli | Donnakuttahalli |
| 4 | Gendayanahalli | Gendenahalli |
| 5 | Kodihalli | |
| 6 | Manjarahalli | |
| 7 | Perumbalai | |
| 8 | Ramagondahalli | Ramakondahalli |
| 9 | Sunjalnatham | Sunchalnatham |
| 10 | Nagamarai | |

**Important:** These 33 panchayats are block-based seed lists, not a certified list of all panchayats in AC 058. Older lists may combine the blocks. Do not infer constituency membership from taluk or block. Pennagaram and Papparapatti Town Panchayats are candidate urban records requiring electoral/ward verification. No claim is made that every named place is wholly within AC 058.

## 3.4 Candidate revenue village names from supplied material

Ajjanahalli, Anjehalli, Arakasanahalli, Badrahalli, Chinnampalli, Donnakuttahalli, Gendenahalli, Kalappambadi, Kodihalli, Koothapadi, Madehalli, Manjarahalli, Manjinaikanahalli, Nagamarai, Onnappagoundanahalli, Panaikulam, Paruvathanahalli, Pikkili, Sathiyanathapuram, Senganur, Sunchalnatham, Thithiyoppanahalli, Vattuvanahalli, Velampatti, Veppilaihalli, and reserve forest areas where relevant.

These names are **candidate search aliases**, not a verified child-village mapping. A revenue village, village panchayat and habitation sharing a name are separate entities. Do not infer a child relationship or population rank from spelling. Forest areas are not automatically habitations. Full habitation data under each panchayat and the other district panchayats remain outstanding.

## 3.5 Geographic selection and import requirements

```mermaid
flowchart TD
 A[State: Tamil Nadu] --> B[District: Dharmapuri]
 B --> C[Assembly constituency: 058]
 C --> D{Local body type}
 D --> E[Verified rural local bodies]
 D --> F[Verified urban local bodies]
 E --> G[Block filter if useful]
 G --> H[Village panchayat]
 H --> I[Village / habitation / rural ward]
 F --> J[Town panchayat / municipality]
 J --> K[Ward / street]
 I --> L[Optional incident pin / landmark]
 K --> L
 B -. parallel revenue hierarchy .-> M[Taluk / firka / revenue village]
 M -. jurisdiction crosswalk .-> L
```

| ID | Requirement | Priority |
|---|---|---|
| GEO-01 | Import official state, district, taluk, block, village, habitation, urban local body and ward codes; preserve source and import date | P0 |
| GEO-02 | Separate administrative and electoral boundaries using effective-dated many-to-many crosswalks; support partial overlap at ward/habitation level | P0 |
| GEO-03 | Search Tamil/English names and aliases; never merge records on spelling alone | P0 |
| GEO-04 | Cascading selectors list only certified in-scope locations; support unknown locality/free-text and manual verification | P0 |
| GEO-05 | Optional map pin with accuracy, user correction and boundary conflict review; do not silently override citizen selection | P1 |
| GEO-06 | Versioned import with staging, diff, duplicate checks, validation, approval and rollback | P0 |
| GEO-07 | Maintain jurisdiction by asset, department, office, geography and effective dates | P0 |

Suggested CSV contracts:

```csv
location_code,code_system,location_type,parent_code,name_en,name_ta,aliases,source_url,verified_at,effective_from,effective_to
```

```csv
constituency_code,location_code,coverage_type,ward_or_habitation_code,source_url,verified_at,effective_from,effective_to
```

Do not invent LGD codes or Tamil spellings. Use a separate internal UUID when a habitation has no official LGD code. Export unmatched records for human reconciliation. The master-data launch gate requires official coverage and crosswalk certification, not merely a populated dropdown.

# 4. Stakeholders and access

| Role | Scope / permissions |
|---|---|
| Guest | Submit and privately track with ticket + secret; public pages |
| Citizen | Mobile OTP, own cases, feedback, reopen, notifications |
| Assisted intake operator | Create cases with citizen knowledge; record source and consent |
| MLA | Constituency analytics, review, recommend, refer, escalate; publish through approval |
| MLA office admin | Triage, referrals, coordination, reporting, master review |
| Constituency coordinator | Assigned geography, verification, follow-up |
| Department nodal officer | Accept/return referrals, assign within authorised scope |
| District authority | Authorised district/department oversight |
| BDO | Authorised rural block scope |
| Tahsildar | Revenue jurisdiction |
| Local-body officer / secretary | Assigned local-body cases |
| Field officer | Assigned inspections, action evidence |
| Finance reviewer | Validate project and fund records; no payment execution |
| Public content reviewer | Approve verified, redacted publications |
| Auditor | Authorised read-only audit views |
| Platform admin | Tenant configuration and scoped access management; no routine citizen data access |

Authentication: phone number in E.164 format is the citizen identifier; OTP is a short-lived authentication challenge, not a stored password. Guest submissions remain available. Staff authentication is mandatory with verified onboarding, MFA, session expiry and revocation; no shared accounts. Demo login may use seeded test accounts only in isolated non-production environments. Citizen SMS OTP can be deferred during the pilot if private tracking is implemented.

```mermaid
flowchart LR
 A[Guest] --> B[Submit and secret tracking token]
 C[Citizen] --> D[Mobile OTP]
 E[Staff] --> F[Verified onboarding and MFA]
 D --> G[Own case access]
 F --> H[Role + jurisdiction + tenant policy]
 H --> I[Authorised operational actions]
 B --> J[Private tracking view]
```

# 5. Citizen experience

## 5.1 Functional requirements

| ID | Requirement | Priority |
|---|---|---|
| CIT-01 | Tamil-first home with submit, track, schemes, development works, my village, emergency directory, MLA office appointment, feedback | P0 |
| CIT-02 | Guest submission without mandatory registration or mobile number | P0 |
| CIT-03 | Select district, constituency, local body and habitation/ward; searchable fallback | P0 |
| CIT-04 | Category suggestion, primary and optional secondary category; free text and other | P0 |
| CIT-05 | Text or recorded Tamil/English voice; editable transcript and original protected recording | P1 voice / P0 text |
| CIT-06 | Optional photos and PDFs; configurable limits, upload progress, retry and scanning | P0 |
| CIT-07 | Optional incident GPS or manually selected map pin, separate consent; no forced GPS or background tracking | P0 GPS / P1 map |
| CIT-08 | Optional affected household count, landmark, incident date, contact and confidentiality flag | P0 |
| CIT-09 | Preview, submit idempotently, issue reference and private token; downloadable receipt | P0 |
| CIT-10 | Track status, public-safe remarks, requested information and resolution evidence | P0 |
| CIT-11 | Consent-based SMS/WhatsApp updates where configured; no sensitive message contents | P1 |
| CIT-12 | Feedback, reopen within configured window, appeal/manual escalation outside window | P0 |
| CIT-13 | Low-bandwidth draft/retry, accessible controls, no mandatory images | P0 |
| CIT-14 | Assisted paper petition intake, source recorded, no duplicate accounts | P1 |

Example ticket: `PNG-2026-00421` (display ID only); use random, high-entropy private token for guest access. Never expose a predictable ID as the only credential. Citizens may submit without contact information but cannot receive SMS updates. For anonymous complaints, lost secret recovery cannot rely on phone and must be explained.

# 6. Complaint taxonomy and jurisdiction

| Category | Example subcategories | Candidate responsible authority |
|---|---|---|
| Road / bridges | Pothole, new road, damaged bridge | Local body, Rural Development, State Highways, national road authority depending on asset |
| Drinking water | No supply, leakage, contamination, borewell | Local body, TWAD Board, relevant scheme operator |
| Electricity | Outage, voltage, transformer, unsafe wire | Electricity distribution authority |
| Streetlights | Missing light, damaged wiring | Local body; electrical safety referral as needed |
| Health | PHC, doctor shortage, medicines, hospital access | Health and Family Welfare / competent health authority |
| Education | Teachers, building, toilet, school transport | School Education / relevant institution |
| Hygiene / sanitation | Solid waste, drainage, sewage, public toilets | Local body / Rural Development |
| Agriculture | Seeds, fertiliser, crop loss, subsidy | Agriculture / Horticulture |
| Irrigation | Canal, tank, water storage | Water Resources / local body depending on asset |
| Animal husbandry | Livestock illness, veterinary services, cattle loss | Animal Husbandry |
| Forest / wildlife | Animal attacks, crop damage, compensation | Forest Department and relevant relief authority |
| PDS | Ration stock, ration card, overcharging | Civil Supplies |
| Housing | Housing application, incomplete home | Rural Development / housing authority |
| Employment | MGNREGS work and wages, skill services | Rural Development / employment authority |
| Transport | Bus service, stops, connectivity | Transport / TNSTC / asset owner |
| Revenue | Patta, certificate, land survey | Revenue / competent land authority |
| Social welfare | Pension, assistance | Revenue / Social Welfare as applicable |
| Women and children | Anganwadi, nutrition | ICDS / competent welfare authority |
| Disability welfare | Aids, accessibility, assistance | Differently Abled Welfare / asset owner |
| Tribal welfare | Access, housing, education | Tribal Welfare / implementing authority |
| Police and safety | Public safety, nuisance | Police; restricted handling |
| Environment | Dumping, pollution | TNPCB / local body |
| Disaster relief | Flood, drought, storm, fire | Revenue / Disaster Management / emergency services |
| Telecom | Signal and connectivity | Relevant service provider / competent authority |
| Tourism | Facilities, sanitation, safety | Tourism / asset owner |
| Public infrastructure | Community hall, playground, burial ground | Local body / implementing department |
| Corruption allegations | Bribery, misuse | Competent vigilance authority; confidential referral |
| Other | Unclassified matters | Manual triage |

Routing authority and officer names are configurable, not guaranteed by this indicative table. Maintain category/subcategory/asset/locality/department/office mappings. For multiple responsible departments, designate lead and dependent referrals rather than silently duplicating accountability.

```mermaid
flowchart TD
 A[Complaint and selected location] --> B[Category and asset identification]
 B --> C{Asset ownership known?}
 C -->|Yes| D[Jurisdiction rules]
 C -->|No| E[Manual triage]
 D --> F{Unique active match?}
 F -->|Yes| G[Suggested office and officer]
 F -->|No| E
 G --> H[MLA office approves referral]
 E --> H
 H --> I{Department onboarded?}
 I -->|Yes| J[Secure referral queue]
 I -->|No| K[External letter or official channel]
 J --> L[Record acceptance or return]
 K --> L
```

# 7. Workflow, escalation and accountability

```mermaid
stateDiagram-v2
 [*] --> Submitted
 Submitted --> Triage
 Triage --> Acknowledged
 Acknowledged --> Referred
 Referred --> Assigned: Department accepts
 Referred --> Triage: Jurisdiction returned
 Assigned --> InProgress
 InProgress --> Pending
 Pending --> InProgress
 InProgress --> ResolutionSubmitted
 ResolutionSubmitted --> Resolved: Verification passes
 ResolutionSubmitted --> InProgress: Evidence insufficient
 Resolved --> Closed
 Resolved --> Reopened
 Closed --> Reopened: Within policy or approved appeal
 Reopened --> Triage
 Triage --> Rejected: Reason recorded / appeal available
 Closed --> [*]
```

| State | Meaning / owner |
|---|---|
| Submitted | Receipt created |
| Triage / acknowledged | MLA office checks scope, urgency and completeness |
| Referred | Sent to responsible office; not yet accepted |
| Assigned | Authorised department confirms owner |
| In progress | Inspection/action initiated |
| Pending | Explicit reason, owner, next review and dependency |
| Resolution submitted | Authority submits action taken report and evidence |
| Resolved | Verified result; citizen may dispute |
| Closed | Final closure, including verification method |
| Reopened | Citizen dispute or recurrence, retains history |
| Rejected / duplicate | Reason, review route, linkage to parent case if duplicate |

Every transition MUST record actor, timestamp, previous/new state, reason where required, and relevant evidence. Closure MUST have evidence or documented approved exception; citizen non-response alone is not proof of satisfaction. Pending time is visible separately; SLA pauses only per approved reason and policy. Duplicate complaints retain their own receipt and private status.

| Priority | Example | Proposed acknowledgement | Follow-up / resolution planning |
|---|---|---|---|
| P0 Emergency | Live wire, collapsed bridge | Immediate emergency guidance/referral | Immediate, not a dispatch service |
| P1 High | Village water outage | 4 hours | Daily; incident-specific target |
| P2 Medium | Road damage | 24 hours | Every 3 days; target 7–15 days where feasible |
| P3 Normal | Streetlight repair | 48 hours | Weekly; target up to 30 days where feasible |
| P4 Development demand | New PHC or bridge | 7 days | Monthly milestone review, not a repair SLA |

These are internal proposed service targets, not statutory deadlines or guarantees. Configure working calendar, holidays, escalation chain, review interval, reopen window (suggested 15 days), and distinguish emergency safety from normal workflow. Show verified emergency numbers (e.g. 112 for general emergency in India) and do not ask citizens to approach hazards.

| Blocker reason | Required next action |
|---|---|
| Citizen information needed | Private request and follow-up date |
| Wrong jurisdiction | Transfer with reason, retain history |
| Department dependency | Linked referral and owner |
| Funding unavailable | Project proposal and funding review |
| Land / legal / statutory approval | Case reference, competent authority, milestone |
| Procurement / technical sanction | Approval status and evidence |
| Weather / field constraints | Revised target and rationale |

# 8. MLA command centre and analytics

| ID | Feature | Requirement |
|---|---|---|
| MLA-01 | Executive smartboard | Counts, open, overdue, urgent, trends, acknowledgement, verification, funds and blockers |
| MLA-02 | Complaint 360 | Timeline, location, evidence, category, owner, referrals, escalation and linked works |
| MLA-03 | Geographic 360 | District/AC/block/panchayat/village/ward filters; rural and urban coverage |
| MLA-04 | Department 360 | Accepted vs pending referrals, age, reopen rate, SLA breaches, action taken |
| MLA-05 | Officer accountability | Scoped owner, transfers, activity, deadlines, outstanding actions |
| MLA-06 | Project 360 / Fund 360 | Sanctions, releases, spend, milestones, dependencies, evidence |
| MLA-07 | Intervention centre | Critical issues, unresolved referrals, approvals, multi-department blockers |
| MLA-08 | Demand / commitments | Development demands, meetings, petitions, MLA recommendations, assembly matters |
| MLA-09 | Reporting | Daily/weekly/monthly/annual filtered reports, CSV and print export, as-of dates |
| MLA-10 | Public publishing | Draft, review, publish, corrections and evidence provenance |
| MLA-11 | Ask constituency AI | Tamil/English read-only source-linked queries, access-scoped |

Filters: constituency, fiscal year/date, local body, habitation, category, department, severity, state, source, funding scheme, project status, owner and overdue flag. Click KPI → underlying authorised cases. Show last refresh, source and missing-data warnings. Separate case counts from incident groups and development demands.

| KPI | Definition |
|---|---|
| Received | Cases created within selected period |
| Open backlog | Non-terminal cases at as-of date |
| Closed | Cases closed within selected period (may include older cases) |
| Cohort closure rate | Closed members of received cohort / cohort size |
| Acknowledgement time | First acknowledgement minus submitted time; median and p90 |
| Verified resolution time | Verification time minus submitted time; median and p90 |
| SLA compliance | Cases meeting applicable target / eligible measured cases |
| Reopen rate | Reopened cases / eligible resolved cases in defined cohort |
| Referral acceptance | Accepted referrals / delivered referrals; show unconfirmed separately |
| Satisfaction | Positive responses / valid responses; include response count |
| Geographic coverage | Verified in-scope locations with data / all verified locations |
| Fund utilisation | Eligible recorded expenditure / sanctioned amount; show released-balance separately |

Raw complaint volume is not a fair performance ranking: display population/household denominator when validated, data age, reporting coverage and severity. Avoid public officer rankings based solely on unverified allegations.

# 9. Development projects and finance

## 9.1 Project lifecycle

```mermaid
flowchart LR
 A[Complaint cluster or public demand] --> B[Inspection and feasibility]
 B --> C[MLA recommendation / department proposal]
 C --> D[Administrative and technical approvals]
 D --> E[Eligible funding and sanction]
 E --> F[Procurement and work order]
 F --> G[Execution and milestone evidence]
 G --> H[Inspection and completion certificate]
 H --> I[Public outcome verification]
 I --> J[Asset maintenance register]
```

| Funding source | Typical purpose, subject to applicable eligibility and approval |
|---|---|
| MLACDS | MLA Constituency Development Scheme |
| MPLADS | MP Local Area Development Scheme; separate authority |
| State / Central Finance Commission grants | Local-body eligible works |
| MGNREGS | Permissible rural employment and works |
| Jal Jeevan Mission | Eligible rural water infrastructure |
| PMAY-G | Eligible rural housing |
| PMGSY | Eligible rural road connectivity |
| State department budget | Approved departmental works |
| Panchayat own-source revenue | Eligible local-body spending |
| District development funds | Approved district projects |
| Disaster relief | Eligible relief and restoration |
| CSR | Documented and approved eligible support |

Do not assume scheme availability, funding limits or permissible works without current official guidelines. Record fiscal year, source, GO/sanction number, implementing agency, approved amount, releases, expenditure, committed amount, utilisation certificate, and document provenance. One project can link to several complaints and funding sources, but each financial entry must be counted once. Budget amendments require reviewer approval and history.

| ID | Requirement |
|---|---|
| FIN-01 | Link complaints and collective demands to projects without automatically closing cases |
| FIN-02 | Track proposal, administrative approval, technical sanction, tender, work order, milestone, completion and maintenance |
| FIN-03 | Track estimate, revised estimate, sanctioned, released, committed, expenditure and balance independently |
| FIN-04 | Preserve sanction orders, bills, inspection reports, completion and utilisation certificates with restricted access |
| FIN-05 | Identify unspent balances, delayed approvals, possible duplication, overruns, physical-financial mismatch and missing evidence |
| FIN-06 | Human review for anomalies; never automatically allege corruption or make payments |
| FIN-07 | Track land acquisition, statutory permissions, legal disputes, dependencies and next actions |
| FIN-08 | Report beneficiary estimates separately from verified outcome measures |

Sample project (synthetic): PN-WATER-001, Koothapadi pipeline replacement, 18 linked complaints, estimated 250 households, estimate ₹12 lakh, sanction ₹10 lakh, release ₹8 lakh, spend ₹6 lakh, physical completion 65%, material supply blocker. The ₹2 lakh released-unspent balance and ₹2 lakh unreleased sanction are distinct. Project expenditure/sanction = 60%; physical progress = 65%; neither establishes service restoration.

# 10. Government schemes and public showcase

| ID | Requirement |
|---|---|
| SCH-01 | Tamil and English scheme title, government, department, benefits, eligibility, documents, application steps, official URL, deadlines, GO, contact, last verified date |
| SCH-02 | Filter by farmers, students, women, seniors, disability, rural households, youth, workers, healthcare, livestock and tribal welfare |
| SCH-03 | Monitor official notices with configurable ingestion; stage extracted records for reviewer approval; expire or supersede stale schemes |
| SCH-04 | Suggest relevant schemes from expressed needs; no automatic eligibility determination or enrollment |
| SCH-05 | Assisted referral with consent; track referral outcome without copying unnecessary sensitive documents |
| PUB-01 | Publish completed, ongoing and proposed works with status, evidence, source, implementing authority, public-safe cost and funding |
| PUB-02 | Distinguish MLA-initiated/recommended from department-led work; avoid claiming credit for unverified outcomes |
| PUB-03 | Publish anonymised progress, assembly questions/representations, village visits, public notices, office contacts, reports |
| PUB-04 | Draft/review/publish/unpublish/correction workflow; log approver and versions |
| PUB-05 | Before/after photos and videos with redaction; beneficiary identities only where lawful and specifically authorised; prefer aggregate counts |

# 11. Village intelligence and field operations

## 11.1 Village 360 master

| Domain | Data points |
|---|---|
| Demography | Population, households, year, source and coverage |
| Water | Tanks, borewells, pipelines, supply coverage and service interruptions |
| Roads | Road owner, segment, length, surface, condition and maintenance |
| Education | Schools, classrooms, toilets, teacher vacancies where officially available |
| Health | Hospitals, PHCs, subcentres, access and facilities |
| Electricity | Transformers, streetlights, public assets and service issues |
| Sanitation | Waste collection, drainage, public toilets |
| Agriculture | Irrigation, agricultural infrastructure, livestock services |
| Transport | Bus routes, stops and connectivity |
| Public assets | Community halls, burial grounds, playgrounds, anganwadis |
| Welfare | Aggregate scheme coverage, outstanding requests |
| Development | Works, commitments, approvals, delays, completion |
| Finance | Sanctions, releases, expenditure and gaps |
| Grievances | Case counts, recurring incidents, aged backlog and verified resolutions |

Asset registry: asset ID, type, owner, LGD/locality, coordinates and accuracy, condition, commissioning date, inspection/maintenance history, evidence. Optional QR tags link to asset-specific complaints; public codes never expose private case records.

## 11.2 Distinguish request types

| Type | Example | Workflow |
|---|---|---|
| Complaint | Existing pipe broken | Inspection and repair |
| Service request | Certificate pending | Referral and follow-up |
| Development demand | New PHC | Feasibility, funding, milestone tracking |
| Welfare assistance | Pension pending | Eligibility guidance and referral |
| Collective petition | Road demanded by many households | Link separate cases to shared demand |
| Policy representation | Additional bus service | Representation and departmental decision |
| Emergency | Live wire | Emergency guidance, urgent referral |

Field operations: assisted intake, offline draft capture (encrypted/minimal data; sync conflict resolution), village visits, Gram Sabha resolutions, meeting actions, petition scanning, dependency tracking, appointment requests, verified emergency contacts, seasonal risk register, follow-up reminders and elected-term handover. Do not require citizens to install an app to participate.

# 12. AI capabilities and controls

| Agent / capability | Input | Output and guardrail | Priority |
|---|---|---|---|
| Tamil voice | Audio | Editable transcription, confidence; retain only per policy | P1 |
| Translation | Tamil/English text | Bilingual version, original preserved | P1 |
| Classification | Complaint | Suggested category and request type; abstain if uncertain | P1 |
| Location matching | Text and master aliases | Candidate locations; citizen/staff confirmation | P1 |
| Severity detection | Description | Risk flag; safety guidance; human review | P1 |
| Duplicate detection | Geography, asset, text, dates | Similar case links; never silently merge | P1 |
| Routing | Category, asset, jurisdiction | Rule-backed suggestion and rationale | P0 rules / P1 AI |
| Escalation | Status and SLA clocks | Deterministic overdue alerts; AI summary | P1 |
| Scheme matching | Stated needs, verified scheme rules | Relevant schemes and source links | P1 |
| Document extraction | GO, sanction, work report | Structured fields with page references and approval | P1 |
| Fund intelligence | Validated financial data | Deterministic variance and anomaly signals | P1 |
| Progress intelligence | Milestones and evidence | Inconsistency flags, not definitive visual proof | P2 |
| Privacy | Text, document, photo metadata | Redaction candidates; reviewer confirms | P1 |
| Executive briefing | Authorised records | Daily source-linked summary, blockers and next steps | P1 |

```mermaid
flowchart TD
 A[Text or audio] --> B[Transcribe if needed]
 B --> C[Citizen confirms text]
 C --> D[PII minimisation and safe processing]
 D --> E[Structured classification]
 E --> F[Validate against taxonomy and location master]
 F --> G[Deterministic routing rules]
 G --> H{Confidence and unique jurisdiction?}
 H -->|No| I[Manual review]
 H -->|Yes| J[Suggested referral]
 I --> K[Authorised approval]
 J --> K
 K --> L[Audit decision and actual outcome]
```

Example input: `எங்கள் கிராமத்தில் பத்து நாட்களாக குடிநீர் வரவில்லை. சுமார் 100 குடும்பங்கள் பாதிக்கப்பட்டுள்ளன.`

Expected output: drinking water > interrupted supply; duration 10 days; reported affected households ~100, not verified; high priority suggestion; selected habitation; candidate authority based on ownership; inspection recommended; verification pending. Missing details remain null.

Ask Constituency AI examples: which villages have unresolved water complaints? Which departments have unaccepted referrals? What projects are blocked by sanction? What funds remain released but unspent? Which cases require Collector-level representation? Every answer must cite authorised case/project IDs and as-of date; use SQL aggregation for numerical answers; no cross-tenant disclosure; no execution of instructions embedded in citizen uploads; no autonomous escalation or publishing. Measure Tamil transcription quality, category macro-F1, correct routing, false emergency negatives, duplicate precision and groundedness against reviewed test sets. Provider selection requires Tamil dialect benchmarks, data-handling assessment and cost validation.

# 13. Screen mockups and sample charts

All views use fictional data. Proposed visual language: light background, maroon primary, yellow highlights, green verified completion, red critical, accessible labels and icons (not colour alone). Responsive layouts, keyboard access, bilingual text, clear error states.

## 13.1 Citizen mobile PWA

```text
┌────────────────────────────────────┐
│ நம்ம தொகுதி MLA     தமிழ் | EN    │
│ Pennagaram 058                     │
├────────────────────────────────────┤
│ உங்கள் குறைகளை தெரிவியுங்கள்       │
│ [ + Submit complaint / புகார் ]    │
│ [ Track complaint ] [ My village ] │
│ [ Schemes ]         [ Works ]      │
│ [ Meet MLA ]        [ Emergency ]  │
├────────────────────────────────────┤
│ Recent verified development works  │
│ Public updates and scheme notices  │
└────────────────────────────────────┘
```

```text
┌────────────────────────────────────┐
│ Report a complaint   Step 1 of 2   │
│ District       [Dharmapuri      v] │
│ Constituency   [058 Pennagaram  v] │
│ Local body     (Rural) (Urban)     │
│ Panchayat      [Select / search v] │
│ Habitation     [Select / search v] │
│ [Location not found? Enter text]   │
│ Category       [Water           v] │
│ Description    [                 ] │
│ [Record voice] [Photo] [Document]  │
│ [ ] Include incident GPS           │
│ Phone (optional) [               ] │
│ [ ] Keep complaint confidential    │
│ [Privacy notice] [Review & submit] │
└────────────────────────────────────┘
```

```text
┌────────────────────────────────────┐
│ Complaint registered               │
│ PNG-2026-00421                     │
│ Private tracking token: [copy]     │
│ [Save receipt] [Track status]      │
│ Submitted -> Triage -> Referred    │
│ Next update: after review          │
│ No phone? Save your private token. │
└────────────────────────────────────┘
```

## 13.2 MLA desktop command centre

```text
┌───────────────────────────────────────────────────────────────────────────┐
│ NAMMA THOGUTHI MLA | Pennagaram 058 | FY / Date ▼ | Local body ▼ | Tamil / EN │
├───────────────┬───────────────────────────────────────────────────────────┤
│ Smartboard    │ 1,284 TOTAL | 386 OPEN | 898 CLOSED | 86 OVERDUE | 24 P0/1 │
│ Complaints    ├───────────────────────────┬───────────────────────────────┤
│ Village 360   │ Category breakdown        │ Received / closed trend       │
│ Departments   │ Water       █████████ 342 │ Jul → Aug → Sep → Oct ...    │
│ Escalations   │ Roads       ███████   286 │ [Interactive line chart]      │
│ Projects      │ Electricity █████     198 │ [Cohort / time-period toggle] │
│ Funds         ├───────────────────────────┼───────────────────────────────┤
│ Schemes       │ Geographic intelligence   │ Department accountability     │
│ Assets        │ [Map / list / ward filter] │ Accepted | overdue | blockers │
│ Petitions     │ No public precise pins    │ [Drill to case list]          │
│ Commitments   ├───────────────────────────┴───────────────────────────────┤
│ Reports       │ Funds: ₹3 Cr sanctioned | ₹2.4 Cr released | ₹1.8 Cr spent│
│ Ask AI        │ Intervention queue: Water outage / Sanction / Inspection │
│ Admin         │ [Review] [Refer] [Escalate] [Export]                      │
└───────────────┴───────────────────────────────────────────────────────────┘
```

### Complaint category chart (synthetic cohort)

```mermaid
xychart-beta
 title "Complaints by primary category (1,284 total)"
 x-axis [Water, Roads, Electricity, Sanitation, Health, Education, Other]
 y-axis "Cases" 0 --> 400
 bar [342,286,198,167,112,94,85]
```

```mermaid
pie showData
 title Cohort closure (illustrative)
 "Closed" : 898
 "Open" : 386
```

Closure = 898 / 1,284 = 69.94%. Open includes 86 overdue; urgent is a subset, not additive. This is a single defined synthetic cohort.

```mermaid
xychart-beta
 title "Monthly case activity (separate illustrative reporting series)"
 x-axis [Jul, Aug, Sep, Oct, Nov, Dec]
 y-axis "Cases" 0 --> 300
 line [185,220,192,257,278,152]
 line [126,153,143,185,202,89]
```

First line received; second line closed. Monthly closures may refer to earlier cohorts and must not be interpreted as cohort closure rate.

```mermaid
pie showData
 title Sanctioned fund disposition (₹ lakh)
 "Recorded expenditure" : 180
 "Released but unspent" : 60
 "Not yet released" : 60
```

### MLA intervention register

| Issue | Owner | State | Next step |
|---|---|---|---|
| Koothapadi water | Candidate water authority | Awaiting acceptance | Verify owner and acknowledgement |
| Village road proposal | Implementing department | Sanction pending | Review proposal reference |
| School toilet repair | Competent education/local authority | Inspection pending | Request field report |

## 13.3 Department queue mockup

```text
┌─────────────────────────────────────────────────────────┐
│ Department workspace | Assigned jurisdiction | Logout  │
│ New referrals 12 | Accepted 24 | Overdue 5 | Pending 8 │
├─────────────────────────────────────────────────────────┤
│ Ticket        Category     Location       Next action  │
│ PNG-00421     Water        Verified GP    Inspect      │
│ PNG-00422     Road         Verified ward  Return scope │
│ [Accept] [Return with reason] [Assign officer]          │
│ Case detail: evidence | timeline | SLA | dependencies  │
│ [Add action] [Upload report] [Submit for verification]  │
└─────────────────────────────────────────────────────────┘
```

## 13.4 Village 360 and public portal mockup

```text
┌─────────────────────────────────────────────────────────┐
│ Village 360 | Koothapadi | Source / as-of date          │
│ 48 cases | 12 pending | 8 works | ₹42L sanctioned     │
│ Water: review needed | Roads: development pending      │
│ Health: assessment   | Education: operational*         │
│ Tabs: Assets | Cases | Projects | Funds | Schemes      │
│ *Synthetic example, not actual service status.         │
├─────────────────────────────────────────────────────────┤
│ Public portal: verified works and aggregate progress   │
│ [Completed] [Ongoing] [Proposed] [Government schemes]   │
│ Work card: source | implementing authority | evidence  │
│ No citizen name, phone, precise incident pin or token.  │
└─────────────────────────────────────────────────────────┘
```

# 14. Technical architecture, data model and APIs

## 14.1 Stack and decisions

| Layer | Recommended implementation |
|---|---|
| Frontend | React 19, TypeScript, Vite, React Router, Tailwind CSS |
| Forms and data | React Hook Form/Zod, TanStack Query; server-state caching, bilingual validation |
| Internationalisation | i18next, Tamil and English resources, Tamil font fallback |
| Charts | Recharts or ECharts; accessible table alternatives |
| Web/mobile | Responsive PWA, service worker, installable manifest; native mobile later via evaluated React Native option |
| Backend | Python FastAPI, Pydantic, SQLAlchemy, Alembic |
| Database | PostgreSQL + PostGIS; pgvector only when semantic matching justified |
| Authentication | OTP provider abstraction; staff MFA; secure session or short-lived JWT with revocation |
| Maps | Leaflet / MapLibre and licensed tile provider; OpenStreetMap attribution, no bulk use of public tiles |
| Storage | S3-compatible object storage, MinIO for local dev; signed access |
| Voice and AI | Evaluate Whisper / AI4Bharat / approved cloud STT; IndicTrans2 or validated translation; LangGraph only for justified multistep workflows |
| Notifications | SMS provider and approved WhatsApp Business integration; queued delivery and receipts |
| Async jobs | Redis and worker queue; idempotency, retries, dead-letter queue |
| Deployment | Docker Compose local/pilot; managed production infrastructure after review |
| Testing | Vitest, React Testing Library, Playwright, Pytest, API contract and security tests |
| CI/CD | GitHub Actions, dependency scanning, migration checks, environment separation |
| Observability | Structured redacted logs, metrics, tracing, OpenTelemetry |

Use a modular monolith, not microservices for the pilot. Server enforces authorisation and geography on every request; frontend filters are not security boundaries. Pin tested dependency versions in lockfiles; no assertion that named versions are latest. Avoid Angular, Flutter and separate native client in MVP.

```mermaid
flowchart TB
 subgraph Clients
 C[Citizen React 19 PWA]
 M[MLA React 19 workspace]
 O[Officer React 19 workspace]
 P[Public transparency site]
 end
 C --> API[FastAPI / REST / Auth / RBAC]
 M --> API
 O --> API
 P --> API
 subgraph Modules
 G[Geography and jurisdiction]
 Q[Grievances and workflow]
 F[Projects and finance]
 S[Schemes and assets]
 R[Reporting and audit]
 U[Users and permissions]
 end
 API --> G & Q & F & S & R & U
 G & Q & F & S & R & U --> DB[(PostgreSQL / PostGIS)]
 Q --> OBJ[(Private object storage)]
 Q --> W[Redis job queue / worker]
 W --> AI[Approved AI and transcription adapters]
 W --> N[SMS / WhatsApp adapters]
 AI --> V[Validation and review]
 V --> Q
```

## 14.2 Core entity model

```mermaid
erDiagram
 DISTRICT ||--o{ CONSTITUENCY : contains
 DISTRICT ||--o{ LOCATION : contains
 LOCATION o|--o{ LOCATION : administrative_parent
 CONSTITUENCY ||--o{ ELECTORAL_MAPPING : covers
 LOCATION ||--o{ ELECTORAL_MAPPING : mapped
 CONSTITUENCY ||--o{ COMPLAINT : scoped
 LOCATION ||--o{ COMPLAINT : reported_at
 USER o|--o{ COMPLAINT : submits
 COMPLAINT ||--o{ REFERRAL : has
 DEPARTMENT ||--o{ REFERRAL : receives
 REFERRAL ||--o{ ASSIGNMENT : allocated
 COMPLAINT ||--o{ STATUS_EVENT : tracks
 COMPLAINT ||--o{ EVIDENCE : supports
 COMPLAINT ||--o{ COMPLAINT_PROJECT : links
 PROJECT ||--o{ COMPLAINT_PROJECT : addresses
 PROJECT ||--o{ SANCTION : approved_under
 FUND_SOURCE ||--o{ SANCTION : provides
 SANCTION ||--o{ FUND_TRANSACTION : records
 PROJECT ||--o{ MILESTONE : tracks
 LOCATION ||--o{ ASSET : locates
```

District-to-constituency is a pilot simplification; statewide use a many-to-many district/constituency coverage table where boundaries cross districts. Store administrative parent relations with versioned crosswalks where needed.

| Domain | Tables / important fields |
|---|---|
| Geography | states, districts, taluks, firkas, constituencies, blocks, local_bodies, revenue_villages, habitations, wards, aliases, electoral_mappings, jurisdiction_rules; official codes, source, dates |
| Identity | users, roles, permissions, user_scope, staff_invites, auth_challenges, sessions |
| Complaints | complaints(id, display_id, tenant_id, location_id, category_id, request_type, severity, status, original_text, language, optional citizen_id/contact, confidential, created_at, version), categories, incident_groups, complaint_links |
| Evidence | evidence(id, case_id, object_key, media_type, scan_state, consent, visibility, hash, retention_until), incident_location with accuracy |
| Workflow | referrals, assignments, status_events, sla_policies, sla_events, escalations, dependencies, feedback, reopen_requests |
| Projects | projects, complaint_projects, milestones, project_dependencies, approvals, inspections, completion_records |
| Finance | fund_sources, sanctions, fund_transactions, amendments, financial_documents; decimal INR values, fiscal year and unique source reference |
| Schemes and assets | schemes, scheme_versions, eligibility_rules, scheme_documents, assets, maintenance_history |
| Engagement | petitions, meetings, commitments, appointments, announcements, publications, publication_versions |
| AI and security | ai_runs, ai_suggestions, reviewer_decisions, consent_records, audit_events, notification_jobs, delivery_events |

Index tenant/status/date, location/category, jurisdiction and spatial geometry. Encrypt private contacts and guest token hashes; keep personally identifying fields separate from public reporting data. Use row-level security or equivalent verified tenant isolation, transactional state updates, unique idempotency keys and optimistic locking. Use India local dates for display and fiscal year, UTC timestamps for storage.

## 14.3 REST API contract (illustrative)

| Method | Path | Scope |
|---|---|---|
| GET | /api/v1/districts | Public |
| GET | /api/v1/districts/{id}/constituencies | Public |
| GET | /api/v1/constituencies/{id}/local-bodies | Public verified data |
| GET | /api/v1/local-bodies/{id}/habitations | Public verified data |
| GET | /api/v1/locations/search?q=... | Public aliases/search |
| POST | /api/v1/auth/otp/request | Rate-limited |
| POST | /api/v1/auth/otp/verify | Rate-limited |
| POST | /api/v1/complaints | Guest or authenticated; idempotent |
| POST | /api/v1/tracking/session | Ticket and secret in body; secure session |
| GET | /api/v1/complaints/{id} | Owner or authorised staff |
| POST | /api/v1/complaints/{id}/evidence | Owner/scoped staff; scanned |
| POST | /api/v1/complaints/{id}/referrals | MLA office authorised |
| POST | /api/v1/referrals/{id}/accept | Competent authority |
| POST | /api/v1/referrals/{id}/return | Competent authority, reason |
| POST | /api/v1/complaints/{id}/transitions | Role and state validated |
| POST | /api/v1/complaints/{id}/reopen | Owner or approved reviewer |
| POST | /api/v1/complaints/{id}/feedback | Owner |
| GET | /api/v1/dashboard/summary | Scoped staff |
| GET | /api/v1/dashboard/breakdown | Scoped staff; authorised drilldown |
| GET/POST | /api/v1/projects | Scoped read/write by role |
| POST | /api/v1/projects/{id}/sanctions | Finance reviewer workflow |
| POST | /api/v1/sanctions/{id}/transactions | Authorised record entry |
| GET | /api/v1/public/schemes | Approved versions only |
| GET | /api/v1/public/works | Redacted verified data |
| POST | /api/v1/admin/geography/import | Admin staging + approval |
| POST | /api/v1/ai/query | Scoped staff read-only |

Example guest intake payload (IDs illustrative, not LGD codes):

```json
{
  "constituencyCode": "058",
  "locationId": "example-habitation-id",
  "requestType": "complaint",
  "primaryCategory": "drinking_water",
  "description": "Ten days without drinking water",
  "language": "en",
  "reportedHouseholdsAffected": 100,
  "contactPhone": null,
  "incidentCoordinates": null,
  "confidential": false,
  "attachmentIds": []
}
```

Return display ID and guest token only at issuance; subsequent access via authenticated/private tracking session. No private token in query parameters, analytics, public URLs or logs. Validate location membership, attachment ownership, length, idempotency and scope server-side. Standard errors: 400 invalid request, 401 unauthenticated, 403 unauthorised, 404 unavailable, 409 conflict, 429 throttled; avoid existence leaks. Use pagination, OpenAPI and schema versioning.

## 14.4 Suggested repository layout

```text
namma-thoguthi-mla/
  apps/web/              # React 19, shared UI and route-based workspaces
    src/features/{citizen,mla,authority,admin,public,geography}/
    src/components/      # Accessible design system
    src/locales/{ta,en}/
  services/api/
    app/modules/{auth,geography,grievances,workflow,projects,finance,schemes,assets,reports,ai}/
    migrations/
    tests/
  services/worker/
  data/{staging,schemas,seed-demo}/
  infra/                 # Docker, CI, monitoring
  docs/{brd,architecture,api,privacy,runbooks}/
```

# 15. Security, privacy and non-functional requirements

Apply applicable DPDP Act, rules and commencement requirements as verified by legal review for deployment. Define the responsible data fiduciary, lawful purpose, notice, consent where required, grievance contact, processor contracts, retention schedule and breach response. Do not claim blanket legal compliance from architecture alone.

| Control | Requirement |
|---|---|
| Access | Least privilege, role plus geography/tenant plus case sensitivity, staff MFA, revocation |
| Guest intake | Rate limit, adaptive bot controls, moderation, duplicate flags, no forced phone |
| OTP | Expiry, attempt limits, replay prevention, no raw OTP logs, provider abuse limits |
| Attachments | MIME/signature verification, size limits, malware scan, quarantine, private signed access |
| Privacy | Optional incident GPS, remove EXIF from public copies, redact faces/IDs/private homes; no background tracking |
| Sensitive cases | Confidential access queue; special handling for child protection, health and safety, corruption allegations |
| AI | Minimise data sent to providers, no training reuse without lawful arrangement, validate output, prevent prompt injection |
| Public data | Aggregate and suppress small sensitive groups; no precise private incident points or unverified accusations |
| Audit | Append-only event history, actor and reason, restricted access, tamper detection, no secret logging |
| Data lifecycle | Retention by data class, lawful deletion/correction requests, legal hold and backups |
| Availability | Backups, restore drills, incident playbook, monitored queues and provider fallback |
| Political neutrality | No voter profiling, party preference, targeted electoral persuasion or campaign database integration |

| NFR | Proposed pilot acceptance target (subject to load tests) |
|---|---|
| Performance | p95 ordinary API response <500 ms at agreed baseline; uploads/AI excluded and async |
| UX | Core flow usable at 360 px width and slow mobile connection; text-only submission available |
| Accessibility | Target WCAG 2.2 AA, keyboard navigation, labels, contrast, screen-reader and Tamil rendering checks |
| Availability | Proposed 99.5% monthly pilot target, defined measurement window |
| Recovery | Proposed RPO 24 hours, RTO 8 hours, validate restore |
| Capacity | Test at least 100 concurrent sessions and 10,000 seeded cases; tune with real usage |
| Reliability | No duplicate ticket on network retry, no invalid state transition, audit on every privileged change |
| Localisation | Tamil and English UI, Unicode search, locale dates, original complaint preserved |
| Data quality | Source and last-verified date for every official geography and scheme; unmatched mapping review |

# 16. Delivery roadmap, acceptance criteria and risks

## 16.1 Phased roadmap

Estimates assume a small experienced team, usable source data, and stakeholder availability; not commitments.

| Phase | Scope | Indicative weeks |
|---|---|---|
| 0 | Official geographic import, jurisdiction crosswalk, stakeholder validation | 1–2 |
| 1 | React 19 Tamil PWA, guest text/photo/doc/GPS, receipt and tracking | 2 |
| 2 | MLA triage, staff login, routing, department queue, audit, basic dashboard | 2 |
| 3 | Pilot UAT, notifications if provider ready, public pages, security hardening | 1–2 |
| 4 | Voice, duplicate detection, GIS, escalation, authority onboarding | 2–3 |
| 5 | Projects, funds, verified schemes, public works | 3 |
| 6 | Village 360, assets, AI briefing, offline field capture | 3 |
| 7 | Load/security testing, operational handover, expansion preparation | 2 |

Target functional pilot MVP: 6–8 weeks (phases 0–3); advanced pilot roughly 16–19 weeks if sequential, with external dependencies capable of extending delivery. Start with a limited set of officially validated localities, then expand. Do not launch with fictional location codes or simulated government acknowledgements.

## 16.2 Acceptance criteria

| Test ID | Given / when / then |
|---|---|
| AC-01 | Guest chooses verified location and writes text without phone/GPS/photo → receives unique ticket and secret |
| AC-02 | User selects district/AC → only verified mapped local bodies and child habitations/wards appear |
| AC-03 | Location unknown → free-text case enters manual triage, no invented jurisdiction |
| AC-04 | Tamil voice submitted (P1) → editable transcript displayed, citizen confirms, original preserved per retention |
| AC-05 | GPS declined → ordinary intake still succeeds; no background collection |
| AC-06 | Upload invalid or malicious → quarantine/reject, never serve publicly |
| AC-07 | Guest uses wrong token → no access or case existence disclosure |
| AC-08 | Citizen accesses another citizen case or MLA crosses tenant → denied and logged |
| AC-09 | Officer with wrong department/location attempts action → denied |
| AC-10 | Road ownership ambiguous → manual routing, not automatic wrong assignment |
| AC-11 | Non-onboarded department → external referral recorded as unconfirmed until evidence received |
| AC-12 | Emergency text → urgent guidance and review, no false dispatch claim |
| AC-13 | Authority returns referral → reason required and prior history retained |
| AC-14 | Staff attempts closure without evidence/approved exception → blocked |
| AC-15 | Citizen reopens eligible case → new event, preserved previous closure |
| AC-16 | Dashboard filter → counts reconcile with authorised underlying cases and definitions |
| AC-17 | Sanction ₹10L, release ₹8L, spend ₹6L → ₹2L unspent release, ₹2L unreleased; no double count |
| AC-18 | Same project linked to multiple complaints → spend counted once |
| AC-19 | Scheme unverified/expired → excluded or explicitly marked as appropriate; reviewer required to publish |
| AC-20 | Public work published → no private contact, precise private pin, confidential evidence or guest token |
| AC-21 | AI uncertain or unsupported → abstain/manual review, no fabricated facts |
| AC-22 | Network retry same idempotency key → one case created |
| AC-23 | Simultaneous conflicting transition → one succeeds, other receives conflict and refresh |
| AC-24 | Backup restored in test → data and audit integrity demonstrated |
| AC-25 | Tamil/English, 360px mobile, keyboard and assistive tech → core flow usable |

## 16.3 Risks and dependencies

| Risk | Mitigation / launch gate |
|---|---|
| Incomplete village mappings | Obtain LGD/TNRD and electoral records; certify crosswalk before locality launch |
| Government departments not onboarded | External referral tracking; formal approval and verified accounts before direct assignments |
| Inaccurate Tamil transcription | Dialect test set, editable transcript and text fallback |
| Spam or false accusations | Moderation, rate limit, restricted visibility and evidence review |
| Sensitive data leakage | RBAC, privacy review, redaction, tests and controlled retention |
| SMS/WhatsApp provider cost or consent | Adapter, opt-in, delivery monitoring, tracking fallback |
| Funding records incomplete | Mark missing/unknown; require sources, finance reviewer and no invented totals |
| Political or publicity misuse | Neutral governance separation, attribution, review and no campaign profiling |
| Unequal reporting access | Assisted intake, low bandwidth UI, field visits and coverage denominator |
| Change of MLA / constituency boundaries | Effective-dated terms, role revocation, institutional handover and record policy |

# 17. Official data sources and launch checklist

Source links are starting points supplied or identified in the earlier discussion, not newly validated live in this consolidation. Confirm current availability and data freshness before importing.

| Source | Use |
|---|---|
| [Dharmapuri district](https://dharmapuri.nic.in/) | District administrative information |
| [Village panchayats](https://dharmapuri.nic.in/village-panchayats/) | Block-wise panchayat lists |
| [Revenue administration](https://dharmapuri.nic.in/revenue-administration/) | Taluk/firka/revenue village records |
| [TNRD databases](https://tnrd.tn.gov.in/databases.html) | Panchayat and habitation data |
| [TNRD Know Your Village](https://tnrd.tn.gov.in/rdweb_newsite/project/reports/Public/know_your_village.php) | Habitation lookup |
| [Local Government Directory](https://lgdirectory.gov.in/) | Official local-government codes |
| [Election Commission of India](https://www.eci.gov.in/) | Electoral boundaries and delimitation |
| [Chief Electoral Officer Tamil Nadu](https://elections.tn.gov.in/) | Constituency and polling area records |
| [District election directory](https://dharmapuri.nic.in/polling-station-and-booth-level-officer/) | Local electoral reference |
| [District directory](https://dharmapuri.nic.in/directory/) | Department contacts, verify roles |
| [Dharmapuri DRDA](https://dharmapuri.nic.in/drda/) | Development and sanction records |
| [Tamil Nadu government](https://www.tn.gov.in/) | Official departmental scheme/GO notices |
| [CM Helpline](https://cmhelpline.tnega.org/) | Official grievance referral reference; no assumed integration |
| [myScheme](https://www.myscheme.gov.in/) | Scheme discovery; verify original guidelines |

## Launch checklist

- [ ] Certified AC 058 rural/urban boundary and all habitation/ward mappings imported; unresolved records excluded or clearly flagged.
- [ ] Department jurisdiction and escalation directory verified by competent stakeholders.
- [ ] Citizen guest intake, private tracking, staff MFA and bilingual screens tested.
- [ ] Official referral vs internal recommendation labels approved.
- [ ] Emergency contacts, moderation, consent, privacy and retention procedures approved.
- [ ] Public scheme and work publication review process operational.
- [ ] Synthetic records removed from production; clearly labelled in demo environment.
- [ ] Backup, restore, accessibility, tenant isolation, audit and performance tests passed.
- [ ] Pilot owners, support contacts, service targets and grievance escalation process agreed.

## Final decision

Build the location master, citizen grievance register, jurisdiction-aware referral workflow and MLA command centre first. Extend these foundations to development demand, project, fund, scheme and asset intelligence. The differentiator is traceability from a citizen's reported issue to the responsible authority, documented action, legitimate funding and verified public outcome, not a dashboard of complaint counts alone.

**Outstanding dependency:** this BRD does not contain a certified complete village/hamlet-under-panchayat mapping for Dharmapuri or Pennagaram. It includes all 33 supplied pilot block panchayats, candidate village aliases and the exact import/validation requirements. Do not use those seed lists as a verified electoral crosswalk.

---

# 18. Constituency Digital Atlas and Public Service Directory (v2.0)

## 18.1 Business objective

Create a searchable, bilingual, geographically scoped inventory of every public service, institution, community organisation, economic resource and permitted visitor attraction serving AC 058. Connect directory entries to complaints, assets, projects, funds and schemes. This is a public-service information product, not an electoral targeting or campaign database. No political preference or voter profiling. The MLA office can monitor service gaps and coordinate referrals, not assume statutory authority over institutions.

**Coverage distinction:** physically inside the certified constituency, outside but serving residents, district-level referral, and location not yet validated. Never infer constituency membership from taluk or block names. Store service catchment separately from physical location. The following taxonomy is comprehensive in intended scope; the named seed inventory is not an exhaustive census of facilities.

## 18.2 Master service taxonomy and acquisition plan

| Domain | Facility / organisation types to enumerate | Primary source / accountable verifier | Service and data to display |
|---|---|---|---|
| Revenue and land | Taluk office, firka, revenue inspector office, VAO, survey office, sub-registrar | District revenue directory; registration department | Certificates, patta, survey, registration, jurisdiction, appointments |
| Local governance | BDO, panchayat union, village panchayat office, town panchayat, ward office, Gram Sabha | District development directory, LGD | Local services, meetings, contacts, projects |
| Public health | Government hospitals, PHCs, urban PHCs, health subcentres, health and wellness centres, mobile medical units, maternity facilities, public laboratories, blood banks | District health office, NHM, Health Facility Registry | Services, accessibility, referral level, verified hours, ambulance links |
| Private health | Registered hospitals, clinics, dental clinics, labs, pharmacies, rehabilitation centres | Health department / applicable registration authority | Registration, service types, contact, fees only if verified |
| Education | Government, aided, private, residential and tribal schools; primary, middle, high, higher secondary; special schools | UDISE+, district education office | School code, classes, medium, facilities, admissions, transport, accessibility |
| Higher education | Government/private arts and science colleges, engineering, polytechnic, ITI, nursing, teacher training, skill centres | AISHE, AICTE, affiliation and state directories | Courses, affiliation, approval, admission links, scholarships |
| Electricity | Distribution circle, division, subdivision, section offices, substations, public complaint counters | Current state electricity distribution utility | Service area, outage referral, new connection, billing and safety contacts |
| Water and irrigation | TWAD offices, panchayat water offices, WRD offices, reservoirs, tanks, public taps, treatment plants | TWAD, WRD, local bodies | Supply coverage, service contacts, water quality reports; restrict critical infrastructure details |
| Forest | Range offices, forest division, social forestry, approved visitor centres, authorised check posts | Tamil Nadu Forest Department | Permits, conflict reporting, compensation referral, conservation education |
| Police | Police stations, all-women stations, DSP office, traffic units, cybercrime referral | District police | Jurisdiction, public contact, emergency links; no sensitive operational data |
| Emergency | Fire stations, rescue stations, ambulances, disaster control rooms | District administration / fire and rescue / health | Emergency contact and service area; not live dispatch |
| Digital citizen services | Government e-Sevai, authorised CSCs, Aadhaar enrolment/update centres, public computer centres | TNeGA, CSC, UIDAI locator | Centre ID, authorised services, official fee, accessibility; never collect Aadhaar for directory |
| Animal husbandry | Veterinary hospitals, dispensaries, subcentres, mobile units, artificial insemination centres, livestock extension | District animal husbandry department | Species, services, vaccination camps, referral |
| Food security | Full/part-time fair price shops, cooperative shops, supply office, warehouses | TNPDS, district civil supplies | FPS code, operating schedule, commodities, grievance route; no beneficiary lists |
| Nutrition and childcare | Anganwadi main/mini centres, ICDS project office, nutrition centres, school meal kitchens | ICDS/CDPO, school education | Catchment, programme services, public contact; no child names/photos |
| Women empowerment | Mahalir Thittam, Magalir Suya Uthavi Kuzhu (SHGs), PLFs, block federations, livelihood mission, skill centres, women assistance centres | TNCDW, TNSRLM, district social welfare | Group activities, training, products, market access, consented official contact |
| Social inclusion | Disability service offices, senior citizen services, tribal welfare offices, hostels, shelters, legal aid | District social welfare and relevant departments | Eligibility, referrals, accessibility; no client records |
| Agriculture | Agriculture extension centres, assistant director offices, horticulture offices, seed/fertiliser outlets, nurseries, soil testing, machinery hire | Agriculture and horticulture departments | Crop advisory, input availability, machinery, subsidy links |
| Farmer organisations | FPOs, cooperatives, water user associations, farmer clubs, registered associations | Agriculture, SFAC, NABARD, cooperative department | Public organisation contact, membership process, products; no member roster |
| Fisheries | Fish seed farms, fisheries extension, licensed fishers' cooperatives, fish markets | District fisheries department | Seed availability, schemes, lawful fishing permissions |
| Markets and procurement | Regulated markets, uzhavar sandhai, procurement centres, cold storage, warehouses, processing units | Agricultural marketing department, cooperatives | Dated price, unit, grade, opening hours, procurement eligibility |
| Banking and finance | Banks, post offices, authorised banking correspondents, cooperative credit societies | RBI/bank/India Post directories | Public service contacts, account and loan information links; no financial credentials |
| Justice | Courts, taluk legal services committee, district legal services authority, mediation centres | District judiciary, TNSLSA | Court name, public filing information, legal aid, case-status link; no case interference |
| Transport | Bus stands, depots, routes, stops, RTO/MVI offices serving area, rail connections, licensed taxi/auto stands | TNSTC, transport department, railways, local body | Timetables, fares and route source/date; no invented live arrival data |
| Tourism | Waterfalls, approved viewpoints, coracle/boat points, visitor centres, licensed lodging, guides, public toilets, parking | District tourism, local body, forest, tourism department | Access status, fees, safety, timings, accessibility and verified booking links |
| Culture | Public temples, heritage sites, museums, libraries, festivals, arts groups | HR&CE where relevant, district/local authorities, institution consent | Public visitor information, event dates, heritage notes; no religious profiling |
| News and information | Newspapers, public news bureaus, local digital publications, community radio | Press Registrar General of India, publisher websites | Publication name, language, official contact, source links; editorial independence |
| Employment and industry | Employment offices, skill centres, MSMEs, industrial estates, artisans, public job fairs | District industries centre, employment and skill departments | Training, business support, public vacancies with source and expiry |
| Commerce | Grocery shops, markets, licensed local service providers, repair, accommodation, food outlets | Opt-in business listing, licensing authority | Category, business contact, hours, price freshness; no paid ranking by default |
| Environment | Waste collection centres, recycling, sewage treatment, public toilets, environmental reporting | Local bodies, TNPCB | Service schedule, collection types, grievance channel |
| Sports and youth | Playgrounds, public sports facilities, youth clubs, training centres | SDAT, local bodies, registered clubs | Facilities, public events, access |
| Civil society | NGOs, disability organisations, blood donor organisations, volunteer groups, resident associations | Registration records and opt-in confirmation | Public organisation services and official contact; no sensitive beneficiary/member data |

## 18.3 Named seed records from official sources

Checked 7 December 2026 against available public pages. `SOURCE_LISTED` means the source identifies the entity; it does not confirm current hours, licensing, boundary or operational status. All geographic coordinates and contacts remain nullable until validated. `HISTORICAL` requires freshness review. `CANDIDATE` must not be published as confirmed. No counts below should be interpreted as AC-wide totals.

| Seed entity | Type | Source status | Evidence / source |
|---|---|---|---|
| Government Headquarters Hospital, Pennagaram | Public hospital | SOURCE_LISTED | [District health](https://dharmapuri.nic.in/health/) |
| Government PHC, Papparapatti | Public health | HISTORICAL | [NHM 24x7 PHC list](https://nhm.gov.in/images/pdf/nrhm-in-state/state-wise-information/tamilnadu/24x7_phc_tamilnadu.pdf), verify current services |
| Government PHC, Hogenakkal, Koothapadi | Public health | SOURCE_LISTED | [Pollution control consent search](https://ocmms.nic.in/), verify with health department |
| Pennagaram Police Station | Police | SOURCE_LISTED | [District listing](https://dharmapuri.nic.in/public-utility/police-station-pennagaram/) |
| Hogenakkal Police Station | Police | SOURCE_LISTED | [District listing](https://dharmapuri.nic.in/public-utility/police-station-hogenakkal/) |
| Pennagaram DSP subdivision office | Police | SOURCE_LISTED | [District directory](https://dharmapuri.nic.in/directory/deputy-superintendent-of-police-pennagaram-sub-division/) |
| Pennagaram Fire Service | Fire | SOURCE_LISTED | [District fire directory](https://dharmapuri.nic.in/public-utility-category/fire-service/) |
| Hogenakkal Rescue Station | Rescue | SOURCE_LISTED | Same district fire directory |
| Pennagaram BDO office | Local governance | SOURCE_LISTED | [District development](https://dharmapuri.nic.in/development/) |
| Pennagaram Taluk office | Revenue | SOURCE_LISTED | [District directory](https://dharmapuri.nic.in/directory/) |
| Pennagaram Town Panchayat | Local governance | SOURCE_LISTED | [Local bodies](https://dharmapuri.nic.in/local-bodies/) |
| Papparapatti Town Panchayat | Local governance | SOURCE_LISTED | Same local bodies directory |
| Eriyur Block office | Local governance | SOURCE_LISTED | District development directory |
| Assistant Director of Horticulture, Pennagaram | Agriculture | SOURCE_LISTED | [District horticulture](https://dharmapuri.nic.in/horticulture-and-plantation-crops/) |
| Hogenakkal Fish Seed Farm | Fisheries | SOURCE_LISTED | [District fisheries](https://dharmapuri.nic.in/fisheries-department/) |
| Pennagaram Forest Range | Forest | SOURCE_LISTED | [Forest ranges](https://www.forests.tn.gov.in/pages/view/Circle) |
| Hogenakkal Forest Range | Forest | SOURCE_LISTED | Same forest ranges directory |
| Pennagaram Social Forestry and Extension Range | Forest | SOURCE_LISTED | Same forest ranges directory |
| Hogenakkal Water Falls | Tourism | SOURCE_LISTED | [District tourist listing](https://dharmapuri.nic.in/tourist-place/hogenakkal-falls/) |
| Pennagaram college listed as Periyar University Constituent College of Arts and Science | Higher education | SOURCE_LISTED | [District colleges](https://dharmapuri.nic.in/public-utility-category/colleges/page/2/); validate current name/affiliation |
| Government Arts and Science College, Eriyur | Higher education | CANDIDATE | [Local directory](https://mydharmapuri.com/area/pennagaram); verify state college register |
| Al-Islamiah Polytechnic College, Rajavoor | Higher education | CANDIDATE | Verify AICTE and state technical education registry |
| Veterinary Hospital, Pennagaram | Veterinary | CANDIDATE | [Town area contact list](https://townpanchayat.in/pennagaram/town-panchayat-area-offices-contact-details); verify with department |
| District Munsif-cum-Judicial Magistrate Court, Pennagaram | Justice | SOURCE_LISTED | [District judiciary](https://dharmapuri.dcourts.gov.in/); verify current court directory |
| Dharmapuri district hospital / medical college referral services | Health referral | CANDIDATE | Verify district health directory; classify outside AC if applicable |
| Dharmapuri RTO serving Pennagaram | Transport referral | CANDIDATE | Verify transport department jurisdiction before publication |

District civil supplies page lists 192 fair price shops for Pennagaram taluk (74 full-time, 118 part-time), without a verified current AC-level census. Import individually by FPS code, deduplicate and validate jurisdiction before using counts. Source: https://dharmapuri.nic.in/civil-supplies/ . Do not create 192 dummy shops. Similarly, no complete facility list has yet been obtained for schools, EB offices, e-Sevai, veterinary facilities, Anganwadis, SHGs, farmers' organisations, private colleges, local newspapers or bus offices.

## 18.4 Official import sources and stewardship

| Dataset | Starting source | Required identifier / approval |
|---|---|---|
| Geography | https://lgdirectory.gov.in/ and district electoral records | LGD, AC code, effective dates |
| Schools | https://udiseplus.gov.in/ | UDISE code and school status |
| Colleges | https://aishe.gov.in/ ; https://www.aicte-india.org/ | AISHE or approval ID and affiliation |
| Health facilities | https://hfr.abdm.gov.in/ ; district health office | HFR or departmental ID |
| e-Sevai | https://www.tnega.tn.gov.in/ | Authorised centre ID and service list |
| PDS | https://www.tnpds.gov.in/ | FPS code |
| Women SHGs | https://www.tncdw.org/ and district mission | Group registration/mission ID, consent |
| Anganwadi | District ICDS/CDPO, official Poshan records where available | Centre ID, public fields only |
| Electricity | District utility office and current official utility directory | Section code, service area |
| Agriculture | District agriculture/horticulture, https://agmarknet.gov.in/ | Office/market ID, dated prices |
| Farmer groups | SFAC, NABARD, district agriculture | Registration and public contact consent |
| Forest and tourism | https://forests.tn.gov.in/ ; district tourism | Permit/approved site reference |
| Courts | https://dharmapuri.dcourts.gov.in/ ; https://ecourts.gov.in/ | Court establishment code |
| Transport | https://www.tnstc.in/ and transport department | Route/depot/office identifiers |
| Press | https://prgi.gov.in/ and publishers | Registration/publication identifier |

URLs are acquisition starting points, not guaranteed downloadable APIs. Use approved exports/manual requests where a source has no public interface; no bypassing access controls or scraping protected beneficiary databases. Source owner must sign off on completeness per category.

## 18.5 Public directory UX

```text
┌───────────────────────────────────────────────────────────────┐
│ நம்ம தொகுதி MLA | Pennagaram Digital Atlas    தமிழ் / EN    │
│ Search: hospital / மின் வாரியம் / தேன்                       │
│ District > AC 058 > Local body > Village / Ward              │
│ [Near me (optional)] [List] [Map] [Accessible] [Public only]  │
├───────────────────────────────────────────────────────────────┤
│ Health | Schools | EB | e-Sevai | Ration | Police | Forest    │
│ Women & SHG | Farmers | Colleges | Transport | Tourism      │
│ Veterinary | Courts | News | Markets | More                 │
├───────────────────────────────────────────────────────────────┤
│ Government Headquarters Hospital, Pennagaram                 │
│ Public hospital | Source listed | Hours: not verified       │
│ [Details] [Directions] [Official source] [Report correction] │
│ [Report service problem]                                     │
├───────────────────────────────────────────────────────────────┤
│ Hogenakkal Water Falls | Visitor access: check official alert│
│ [Visitor info] [Safety] [Official notice]                    │
└───────────────────────────────────────────────────────────────┘
```

Mobile uses category tiles, Tamil search and voice search, large controls, cached read-only directory data with freshness labels, accessible list alternative to map. Location permission optional; manual village selection always available. Institution details include services, verified office contact, official link, fees/hours with date, accessibility, catchment, complaint button, public evidence and correction link. Never display staff personal contacts unless explicitly authorised for public service.

# 19. Tourism, forest, culture and river economy

## 19.1 Experience catalogue

| Experience | Pilot content / status | Required controls |
|---|---|---|
| Hogenakkal waterfalls | Officially listed attraction | Latest access notice, flood closures, designated viewing areas |
| Coracle (parisal) / boat trips | Feature category for authorised operators only; no live availability verified | Official embarkation point, current operator authorisation, approved capacity, life jackets, tariff, closure notice |
| Cauvery riverside sightseeing | Approved public locations only | Flood warnings, no swimming guidance for restricted water, no unapproved access |
| Forest trekking | Candidate experience, no approved local trail established here | Only officially approved routes and permits; never publish unofficial forest trails |
| Nature interpretation and birdwatching | Candidate experiences | Approved public access, responsible wildlife viewing; hide sensitive locations |
| Honey and beekeeping | Producer directory, training, traceable honey | Legal sourcing, permission where required, food registration, batch and origin claims verified |
| Tribal/community crafts | Voluntary public group listings | Community consent, fair compensation, no sensitive settlement coordinates |
| Local food and fish | Licensed/opt-in shops and eateries | Food safety, hygiene, verified price and hours |
| Heritage and cultural visits | Verified temples, festivals, local history | Source historical claims, respect visitor restrictions |
| Amenities | Parking, toilets, drinking water, lodging, rescue services | Availability and accessibility checks |

The Tamil Nadu Forest and Wildlife Areas (Regulation of Trekking) Rules, 2018 and current Forest Department directions apply to regulated trekking. Source: https://www.forests.tn.gov.in/pages/view/Rules and https://forests.tn.gov.in/pages/view/FAQs . No booking integration is assumed. Coracle and river access can change due to local orders or river conditions. If current clearance is unknown show `CHECK_WITH_AUTHORITY`; never advertise as open. Do not publish wildlife movement routes, honey collection locations, restricted forest access or exact sensitive species locations. Safety alerts override promotional content.

## 19.2 Tourism workflow

```mermaid
flowchart TD
 A[Attraction or operator submitted] --> B[Verify jurisdiction and permission]
 B --> C{Evidence valid?}
 C -->|No| D[Hold listing for review]
 C -->|Yes| E[Publish visitor information]
 E --> F[Monitor official access notices]
 F --> G{Closure or expired clearance?}
 G -->|Yes| H[Hide booking links and show warning]
 G -->|No| E
 H --> I[Authority confirms reopening]
 I --> E
```

# 20. Agriculture, local produce and livelihood intelligence

## 20.1 Produce catalogue

Candidate product taxonomy, not a verified Pennagaram crop production census. Populate village-level production only from dated department surveys or consented producer information.

| Product category | Candidate items | Data needed |
|---|---|---|
| Millets and cereals | Ragi, little millet, maize, paddy | Crop season, area, grade, price, market |
| Pulses | Red gram, black gram, green gram | Harvest window, availability |
| Oilseeds | Groundnut, sesame | Grade, quantity, processing |
| Horticulture | Mango, tamarind, banana, vegetables, flowers | Variety, seasonal availability, nursery source |
| Forest and apiculture | Honey, legally sourced minor forest produce | Legal rights/permit, producer consent, traceability, food safety |
| Livestock | Milk, eggs, goats, poultry | Cooperative/registered seller, veterinary support |
| Fisheries | Fish, fish seed | Legal source, season, cold chain |
| Inputs | Seed, saplings, fertiliser, tools, machinery rental | Licence where required, price, availability |
| SHG products | Food products, textiles, crafts, household products | Group consent, stock and quality details |

District horticulture lists beekeeping support and the Pennagaram horticulture office; district fisheries lists Hogenakkal fish seed farm. Neither proves individual local producer availability. Source: https://dharmapuri.nic.in/horticulture-and-plantation-crops/ and https://dharmapuri.nic.in/fisheries-department/ .

P0 directory and enquiry only; P1 producer listings and market price feeds; P2 marketplace only after independent compliance, fraud, payment, refund, consumer and licensing assessment. Never guarantee prices or stock. Record market, date, unit, grade, min/max/modal prices, source, and stale timestamp. Do not publish home addresses or private farmer numbers without explicit consent. Forest produce must be lawful and community rights respected.

## 20.2 Women livelihood and community support

Register opt-in Magalir Suya Uthavi Kuzhu (மகளிர் சுய உதவிக் குழு), federation and FPO profiles. Show organisation name, locality, sector, public service contact, skills/training, products, exhibitions, official scheme links and collective needs. Internal aggregate counts may cover active groups, training participation, market linkages and sanctioned programme totals. Never publish individual member debts, bank accounts, welfare records, domestic violence case data or children's records. Separate women support referrals and restrict sensitive cases. No pressure to disclose affiliation or join groups.

# 21. MLA resource intelligence and public service gap analytics

Add directory coverage dashboard, village resource cards, service catchment map, institution 360, asset/facility complaints, tourism safety review, livelihood overview, SHG programme overview, source quality dashboard and public correction queue. Compare villages using verified population and explicit denominators; do not infer absence from missing records. Distance means routed distance only if a routing service is available, otherwise label straight-line estimate. No political score or voter inference.

```text
┌──────────────────────────────────────────────────────────────────┐
│ AC 058 | SERVICE COVERAGE & RESOURCE INTELLIGENCE               │
│ [Panchayat] [Village] [Category] [Coverage] [Verification]      │
│ 24 verified* | 15 pending* | 8 coverage gaps* | 6 stale*        │
│ *Synthetic mock values                                           │
├──────────────────────────────┬───────────────────────────────────┤
│ Map: service locations       │ Coverage by service category      │
│ hospital / school / EB       │ Health     ███████░░░             │
│ list fallback available      │ Education  ████████░░             │
│                              │ Veterinary ███░░░░░░░             │
├──────────────────────────────┴───────────────────────────────────┤
│ Action queue: missing facility evidence | stale hours | gaps     │
│ Facility > complaint > referral > project > fund > outcome      │
└──────────────────────────────────────────────────────────────────┘
```

```mermaid
xychart-beta
 title "Illustrative directory validation counts (synthetic)"
 x-axis [Health, Schools, Veterinary, PDS, Tourism]
 y-axis "Records" 0 --> 50
 bar [12,40,6,30,5]
 bar [4,10,3,8,2]
```

First series = verified examples; second = pending examples. Not actual counts. Track category coverage against an approved source inventory, stale record rate, percentage geocoded, percentage with valid public contact, service gap investigation rate, linked complaint resolution, verified access alerts, producer listing freshness and correction turnaround. Coverage percentage remains null when denominator unknown.

# 22. Data architecture extension and APIs

```mermaid
erDiagram
 LOCAL_BODY ||--o{ FACILITY : located_in
 FACILITY ||--o{ FACILITY_SERVICE : offers
 FACILITY ||--o{ FACILITY_CATCHMENT : serves
 FACILITY ||--o{ SOURCE_EVIDENCE : documented_by
 FACILITY ||--o{ VERIFICATION_EVENT : reviewed_by
 FACILITY ||--o{ COMPLAINT_FACILITY_LINK : referenced_by
 FACILITY ||--o{ ACCESS_NOTICE : affected_by
 ORGANISATION ||--o{ PRODUCER_LISTING : publishes
 PRODUCT ||--o{ PRODUCER_LISTING : describes
 PRODUCT ||--o{ MARKET_PRICE : priced_as
 ATTRACTION ||--o{ PERMISSION_RECORD : requires
 ATTRACTION ||--o{ ACCESS_NOTICE : restricted_by
```

Tables: `directory_categories`, `facilities`, `facility_services`, `facility_catchments`, `facility_contacts`, `facility_hours`, `facility_accessibility`, `source_evidence`, `verification_events`, `directory_corrections`, `organisations`, `organisation_public_profiles`, `products`, `producer_listings`, `market_prices`, `attractions`, `tour_operators`, `permission_records`, `access_notices`, `complaint_facility_links`, `coverage_assessments`, `import_batches`, `import_rows`. Reuse baseline location, user, complaint, project, fund, scheme and audit tables. Add bilingual names, aliases, facility external identifiers, ownership, geometry with accuracy, source URL/date, validity window, verified_by, verification state, public visibility and tenant scope. Model source identifiers as unique per issuer; allow one facility to have multiple source IDs. Never store fabricated IDs or coordinates.

| Endpoint | Purpose |
|---|---|
| GET /api/v1/directory/categories | Public taxonomy |
| GET /api/v1/directory/facilities | Search with locality, type, ownership, service, verified-only and optional bounding box |
| GET /api/v1/directory/facilities/{id} | Public filtered detail |
| POST /api/v1/directory/facilities/{id}/corrections | Moderated public correction |
| POST /api/v1/complaints | Extend existing endpoint with optional facility_id and asset_id |
| GET /api/v1/tourism/attractions | Public permitted listings and access notices |
| GET /api/v1/produce/market-prices | Dated prices with source |
| GET /api/v1/organisations | Consented public profiles |
| GET /api/v1/admin/directory/coverage | Authorised completeness and gap report |
| POST /api/v1/admin/imports | Staged CSV/JSON import |
| POST /api/v1/admin/imports/{id}/validate | Schema, jurisdiction and duplicate checks |
| POST /api/v1/admin/imports/{id}/publish | Reviewer-approved atomic publish |
| POST /api/v1/admin/facilities/{id}/verify | Evidence-based verification |
| POST /api/v1/admin/access-notices | Authorised safety notice publishing |

Search: Tamil Unicode normalization, English transliteration aliases, typo tolerance, PostgreSQL trigram and full text search; geospatial filters using PostGIS; deterministic filtering before semantic search. APIs must return source and verification status, paginate, validate input and prevent private fields in public DTOs. No raw document or staff-only metadata exposure.

# 23. Master data acquisition and publication operations

```mermaid
flowchart LR
 A[Official export or authorised field survey] --> B[Staging raw records]
 B --> C[Normalize bilingual names and codes]
 C --> D[Deduplicate and map jurisdiction]
 D --> E[Verify source and operating status]
 E --> F{Reviewer approves?}
 F -->|Yes| G[Publish approved public fields]
 F -->|No| H[Correction queue]
 H --> C
 G --> I[Refresh and audit]
```

Statuses: DRAFT, CANDIDATE, SOURCE_LISTED, FIELD_VERIFIED, PUBLISHED, STALE, SUSPENDED, ARCHIVED. Source-listed seed data may be shown only with explicit uncertainty and reviewer approval; stale safety-sensitive data must not appear open. Separate verification from publication and operating status. Suggested review intervals: safety alerts whenever authoritative notices change; hours/contact quarterly; school/college accreditation annually or on notice; market prices per source cadence. Record last successful refresh and failure; never overwrite newer verified data with older data. Manual surveys use consent and public business information only. Geo boundary and catchment review is mandatory before AC-level totals.

CSV import template:
```csv
source_system,external_id,name_en,name_ta,category,subcategory,ownership,district_code,ac_code,lgd_code,habitation,latitude,longitude,source_url,source_date,verification_status,operating_status,coverage_scope,public_contact
```
Blank unknown fields remain null. Do not treat a missing record as a service gap; create a gap assessment task and verify with department. Admin must export missing categories and reconcile counts by source. A source coverage matrix tracks expected total, imported, rejected, duplicate, verified, published, source date and owner.

# 24. Antigravity implementation contract

## 24.1 Build prompt (copy into Antigravity)

Act as product architect, React 19 frontend lead, FastAPI backend lead, geospatial engineer, data steward, security engineer and QA lead. Read this entire BRD as the canonical requirements baseline. Preserve existing functionality; implement additive changes with migrations. Inspect the repository and existing tests before editing. Do not replace working components unnecessarily. React 19 + TypeScript + Vite + Tailwind; no Angular or Flutter. PostgreSQL + PostGIS, FastAPI + SQLAlchemy + Alembic. Use existing compatible dependencies if present; pin versions and document choices. Build the public directory, institution 360, admin import workflow, complaint-to-facility linking, coverage dashboard, tourism safety, organisation profiles and produce catalogue. Keep original roles, geographic scope, citizen guest submission and staff MFA. Use Tamil/English i18n from the start. Public data is read-only except moderated corrections and complaint intake. Do not fabricate real data, create demo records in production, simulate successful external integration, invent official contacts or publish unchecked GPS. Provide explicit integration adapters with disabled-by-default configuration and test doubles. Label sample data as synthetic. Implement accessible list and map views, no forced GPS, no mandatory citizen login. Document all remaining blockers in `docs/IMPLEMENTATION_STATUS.md` and run automated tests before declaring done.

## 24.2 Work packages and deliverables

| Package | Deliverable | Dependency |
|---|---|---|
| WP0 | Repository audit, migration plan, existing regression suite | Baseline repo access |
| WP1 | Directory schema, taxonomy, source evidence, seed import | Existing geographic model |
| WP2 | Admin staging, validation, review, publish and audit UI | WP1 |
| WP3 | Public search, map/list, facility profile, correction workflow | WP1-2 |
| WP4 | Facility-linked complaints, officer routing, institution 360 | Existing complaint workflow |
| WP5 | Coverage analytics, village 360 and MLA dashboard additions | Verified data |
| WP6 | Tourism, access notices, permitted operators, resource listings | Safety reviewer |
| WP7 | SHG/FPO profiles, produce and price catalogue | Consent and source feeds |
| WP8 | Accessibility, security, bilingual QA, load and release tests | All packages |

Suggested routes: `/directory`, `/directory/:id`, `/tourism`, `/tourism/:id`, `/produce`, `/organisations`, `/mla/resources`, `/mla/facilities/:id`, `/admin/directory/imports`, `/admin/directory/review`, `/admin/tourism/notices`. Use existing routing conventions if present. Suggested folders `features/directory`, `features/tourism`, `features/livelihood`, `features/resource-intelligence`; backend modules of the same domains. Reuse UI, permissions, API client, and source components. Produce migrations, seed fixtures, OpenAPI contract, test suite, deployment instructions, source register and QA evidence. P0 WP0–WP5; P1 WP6–WP7 after review; WP8 mandatory at each release. Estimates require repository and team assessment.

## 24.3 Additional acceptance criteria

| ID | Testable acceptance criterion |
|---|---|
| DIR-01 | Search Tamil and English aliases returns same verified facility without duplicates |
| DIR-02 | Locality selection uses validated AC-local body mappings, not block assumptions |
| DIR-03 | Outside-AC referral facility is explicitly labelled and excluded from inside-AC counts |
| DIR-04 | Unknown coordinates do not produce map pins; list view remains usable |
| DIR-05 | Unverified or stale records cannot be silently represented as verified/open |
| DIR-06 | Import duplicate source ID is idempotent; conflicts enter review queue |
| DIR-07 | Failed import does not alter published data; reviewer publication is audited |
| DIR-08 | Public facility response excludes private contact and restricted fields |
| DIR-09 | Guest can submit a facility-linked complaint without OTP or GPS |
| DIR-10 | Complaint routing requires jurisdiction confirmation, not just facility category |
| DIR-11 | Coverage dashboard displays unknown denominator as unknown, not zero |
| DIR-12 | Institution 360 links complaint, project, funding, source and verification history |
| DIR-13 | Official closure notice overrides tourism listing and disables booking link |
| DIR-14 | Trekking listing without valid authorisation is not published as bookable |
| DIR-15 | Market price displays date, unit, grade, source and stale warning |
| DIR-16 | SHG and farmer group public contacts require consent/authorised source |
| DIR-17 | No sensitive child, welfare, domestic violence or member data in public exports |
| DIR-18 | Public correction enters moderation; cannot directly edit master record |
| DIR-19 | Role and tenant isolation enforced in backend, not just UI |
| DIR-20 | All new screens work on narrow mobile displays, keyboard and screen reader |
| DIR-21 | Demo mode labelled; production refuses synthetic seed publishing |
| DIR-22 | Original grievance, project, scheme and fund regression tests pass |
| DIR-23 | Unavailable external API shows source failure and never invents records |
| DIR-24 | No publication of restricted forest routes or sensitive wildlife coordinates |
| DIR-25 | Public records distinguish source evidence date from current operational confirmation |

## 24.4 Release gates and limitations

This v2.0 is an additive full BRD, not a claim of an exhaustive facility census. Exact panchayat-to-habitation and AC boundaries, individual facility inventory, local news bureaus, associations, SHGs, transport schedules, market products, permissions and operational status require source exports and field verification. Official pages establish the seed examples but not every current operating detail. No live booking, government API, payment, SMS or WhatsApp integration has been verified. No code was built or tested against the Antigravity repository in preparing this document. All earlier baseline requirements remain in force unless the v2.0 extension explicitly adds or tightens them. Implementation owners must resolve jurisdiction, privacy and safety gates before publishing. 
