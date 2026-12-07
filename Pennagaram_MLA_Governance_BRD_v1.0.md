# MAKKAL CONNECT | மக்கள் இணைப்பு
## Business Requirements Document (BRD)
### Pennagaram MLA Constituency Governance & Citizen Intelligence Platform

| Document control | Value |
|---|---|
| Version | 1.0 consolidated baseline |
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
│ மக்கள் இணைப்பு       தமிழ் | EN    │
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
│ MAKKAL CONNECT | Pennagaram 058 | FY / Date ▼ | Local body ▼ | Tamil / EN │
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
makkal-connect/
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
