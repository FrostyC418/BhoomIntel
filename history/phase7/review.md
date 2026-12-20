# Phase 7 notice-first Kerala declaration review

The [frozen selection](selection.json) was made from original-notice leads, not from matched declarations. The [evaluator input](cohort.json) includes **all 62 admitted proceedings**, including those without progress or outcomes and the two earlier Metro rows kept out of training by group isolation. This review is separate from the ten-case readiness sample and from the local ledger or full handover.

Selection SHA-256 (UTF-8, LF): `d4249d20560d3f068a1d5c97528bae6d12499aacd3fd82944a085d51fd183dce`.

## Search scope

- Notice frame: 187 official listing pages across 19 streams in 13 districts, 2,261 distinct PDF URLs. The date bounds, title/link-label screen, source streams and per-candidate exclusion decisions are in the selection. The 24-page cap was reached for Ernakulam General Projects, Malappuram, Palakkad and Thiruvananthapuram.
- Follow-up: screened 808 linked PDFs selected by project/section/form signals in those district listings and the bundled Alappuzha acquisition archive (first three PDF pages for text screening, scope pages/selected scans manually). One [Ernakulam minor-minerals survey](https://cdn.s3waas.gov.in/s3621bf66ddb7c962aa0d22ac97d69b793/uploads/2025/09/17568966177992.pdf), not a cohort proceeding, did not pass the PDF format/size check. Then ran 75 same-case official district document searches, finding 53 additional PDF URLs relative to the follow-up screen, including copies of selected originals. These searches located the scanned Raja Road Form 10 but did not expand membership. The statewide Compose Gazette portal was not available over verified HTTPS in this run; the search is not exhaustive.
- Gazette dates come from mastheads and are used even when the district website lists an issue later. For non-Gazette evidence the recorded district listing, not the signature date, supplies availability. Document dates and matched references were checked on the cited pages. Listing dates are archive metadata, not independent proof that an earlier district site carried the same PDF edition. Some archive rows predate the document printed inside; these were not used as early non-Gazette evidence. General district listings, title matches, a related acquisition, or a later award/Section 21 notice are not declaration outcomes.
- The benchmark is the day before the first anniversary of the preliminary Gazette. Its 30-day checkpoint is fixed even if a subsequent extension was granted. Revised dates in the evaluator input are calendar-month calculations from the cited orders (or a subsequent order’s stated expiry), not substituted benchmarks. For the one-day original-expiry discrepancies noted below, the order date and common Gazette benchmark are both recorded; neither alternative changes a paired outcome or whether its accepted record had at least 30 days’ lead.
- A verified label requires the operative declaration tied to the original issue and same scope. Survey-measurement differences are not by themselves a different proceeding when the parcel/project scope reconciles. Unreconciled schedules and mismatched issue references stay unresolved. Signed copies without primary Gazette editions do not enter the evaluator.

## Coverage and reasons

| Gate disposition | Training-side | Evaluation-side | Earlier related |
| --- | ---: | ---: | ---: |
| Eligible (on time) | 0 | 0 | 0 |
| Eligible (late) | 4 | 0 | 0 |
| Already declared | 4 | 4 | 0 |
| Outcome not known at cutoff | 3 | 0 | 0 |
| Timely input, no verified outcome | 6 | 4 | 0 |
| Verified outcome, no timely input | 11 | 0 | 0 |
| Neither timely input nor verified outcome | 12 | 12 | 0 |
| Related to evaluation group | 0 | 0 | 2 |

The [gate result](readiness.json) has **4 eligible training groups** and **0 eligible evaluation groups**. No model was fitted. The case rows below record what could be verified in this source frame, not what never occurred.

| ID | Proceeding | Checkpoint / original benchmark | Disposition | Reviewed declaration evidence |
| --- | --- | --- | --- | --- |
| N002 | Malampuzha drinking water | 2022-12-13 / 2023-01-12 | Already declared | Declaration: [EOG 2022/3827, p. 1](https://cdn.s3waas.gov.in/s384d9ee44e457ddef7f2c4f25dc8fa865/uploads/2022/11/2022111516.pdf#page=1) (2022-11-14) |
| N009 | Vallapuzha railway overbridge | 2023-02-12 / 2023-03-14 | Already declared | Declaration: [EOG 2022/3465, p. 1](https://cdn.s3waas.gov.in/s384d9ee44e457ddef7f2c4f25dc8fa865/uploads/2022/10/2022101394.pdf#page=1) (2022-10-11) |
| N010 | Kaippalakkadavu Bridge | 2023-02-20 / 2023-03-22 | Neither timely input nor verified outcome | No qualifying follow-up verified |
| N013 | Kochi Metro Phase 2, Seaport–Airport Road | 2023-04-09 / 2023-05-09 | Related to evaluation group | Context only: [EOG 2026/309, p. 2](https://cdn.s3waas.gov.in/s3621bf66ddb7c962aa0d22ac97d69b793/uploads/2026/01/17695101988441.pdf#page=2) |
| N014 | Ernakulam–Kumbalam railway doubling | 2023-04-12 / 2023-05-12 | Eligible (late) | Progress: [district PDF, p. 1](https://cdn.s3waas.gov.in/s3621bf66ddb7c962aa0d22ac97d69b793/uploads/2022/09/2022092272.pdf#page=1) (2022-09-15); Progress: [EOG 2023/1485, p. 1](https://cdn.s3waas.gov.in/s3621bf66ddb7c962aa0d22ac97d69b793/uploads/2023/05/2023050935.pdf#page=1) (2023-05-02); additional progress sources below; Declaration: [EOG 2023/2673, p. 1](https://cdn.s3waas.gov.in/s3621bf66ddb7c962aa0d22ac97d69b793/uploads/2023/08/2023081692.pdf#page=1) (2023-08-10) |
| N015 | Muvattupuzha Murickal Bypass | 2023-04-12 / 2023-05-12 | Eligible (late) | Progress: [district PDF, p. 1](https://cdn.s3waas.gov.in/s3621bf66ddb7c962aa0d22ac97d69b793/uploads/2023/02/2023021319.pdf#page=1) (2023-01-25); Declaration: [EOG 2023/2845, p. 2](https://cdn.s3waas.gov.in/s3621bf66ddb7c962aa0d22ac97d69b793/uploads/2023/09/2023091214.pdf#page=2) (2023-09-01); Context only: [EOG 2025/3303, p. 1](https://cdn.s3waas.gov.in/s3621bf66ddb7c962aa0d22ac97d69b793/uploads/2025/09/17585227125020.pdf#page=1) |
| N016 | Uppala railway overbridge, LC 288 | 2023-04-27 / 2023-05-27 | Timely input, no verified outcome | Progress: [EOG 2023/93, p. 1](https://cdn.s3waas.gov.in/s38dd48d6a2e2cad213179a3992c0be53c/uploads/2023/01/2023011238.pdf#page=1) (2023-01-10); Progress: [district PDF, p. 1](https://cdn.s3waas.gov.in/s38dd48d6a2e2cad213179a3992c0be53c/uploads/2023/12/2023122113.pdf#page=1) (2023-12-21); additional progress sources below |
| N017 | Kumbalangi–Keltron Ferry Bridge | 2023-04-29 / 2023-05-29 | Verified outcome, no timely input | Progress: [EOG 2023/1591, p. 1](https://cdn.s3waas.gov.in/s3621bf66ddb7c962aa0d22ac97d69b793/uploads/2023/05/2023051058.pdf#page=1) (2023-05-09); Progress: [EOG 2023/1782, p. 2](https://cdn.s3waas.gov.in/s3621bf66ddb7c962aa0d22ac97d69b793/uploads/2023/06/2023060127.pdf#page=2) (2023-05-27); Declaration: [EOG 2023/1785, p. 2](https://cdn.s3waas.gov.in/s3621bf66ddb7c962aa0d22ac97d69b793/uploads/2023/06/2023060124.pdf#page=2) (2023-05-29) |
| N019 | Oottara railway overbridge and river bridge | 2023-05-18 / 2023-06-17 | Verified outcome, no timely input | Progress: [district PDF, p. 1](https://cdn.s3waas.gov.in/s384d9ee44e457ddef7f2c4f25dc8fa865/uploads/2023/06/2023061475.pdf#page=1) (2023-06-14); Declaration: [EOG 2023/2016, p. 1](https://cdn.s3waas.gov.in/s384d9ee44e457ddef7f2c4f25dc8fa865/uploads/2023/06/2023062022.pdf#page=1) (2023-06-15); Context only: [district PDF, p. 1](https://cdn.s3waas.gov.in/s384d9ee44e457ddef7f2c4f25dc8fa865/uploads/2022/11/2022111429.pdf#page=1) |
| N020 | Parali–Mankara railway overbridge | 2023-05-18 / 2023-06-17 | Eligible (late) | Progress: [district PDF, p. 1](https://cdn.s3waas.gov.in/s384d9ee44e457ddef7f2c4f25dc8fa865/uploads/2023/02/2023020996.pdf#page=1) (2023-02-09); Progress: [EOG 2023/1707, p. 2](https://cdn.s3waas.gov.in/s384d9ee44e457ddef7f2c4f25dc8fa865/uploads/2023/05/2023052288.pdf#page=2) (2023-05-20); additional progress sources below; Declaration: [EOG 2025/1813, p. 1](https://cdn.s3waas.gov.in/s384d9ee44e457ddef7f2c4f25dc8fa865/uploads/2025/05/2025051669.pdf#page=1) (2025-05-14) |
| N021 | Alathur drinking water | 2023-05-17 / 2023-06-16 | Verified outcome, no timely input | Declaration: [EOG 2023/2011, p. 1](https://cdn.s3waas.gov.in/s384d9ee44e457ddef7f2c4f25dc8fa865/uploads/2023/06/2023061764.pdf#page=1) (2023-06-15) |
| N024 | KBIC Pudussery Phase 3 | 2023-06-29 / 2023-07-29 | Neither timely input nor verified outcome | No qualifying follow-up verified |
| N026 | Nedumbrakkad Bridge | 2023-07-31 / 2023-08-30 | Already declared | Progress: [district PDF, p. 1](https://cdn.s3waas.gov.in/s3fe9fc289c3ff0af142b6d3bead98a923/uploads/2023/02/2023020851.pdf#page=1) (2023-02-08); Declaration: [EOG 2023/2290, p. 1](https://cdn.s3waas.gov.in/s3fe9fc289c3ff0af142b6d3bead98a923/uploads/2023/07/2023072060.pdf#page=1) (2023-07-12) |
| N027 | Vypin fish landing centre access and parking | 2023-08-19 / 2023-09-18 | Verified outcome, no timely input | Declaration: [EOG 2024/794, p. 2](https://cdn.s3waas.gov.in/s3621bf66ddb7c962aa0d22ac97d69b793/uploads/2024/03/2024030491.pdf#page=2) (2024-03-02) |
| N028 | Olavara railway overbridge, LC 262 | 2023-08-22 / 2023-09-21 | Outcome not known at cutoff | Progress: [EOG 2022/3524, p. 1](https://cdn.s3waas.gov.in/s38dd48d6a2e2cad213179a3992c0be53c/uploads/2022/10/2022101979.pdf#page=1) (2022-10-14); Progress: [district PDF, p. 1](https://cdn.s3waas.gov.in/s38dd48d6a2e2cad213179a3992c0be53c/uploads/2024/01/2024013074.pdf#page=1) (2024-01-30); Declaration: [EOG 2026/1261, p. 1](https://cdn.s3waas.gov.in/s38dd48d6a2e2cad213179a3992c0be53c/uploads/2026/03/17740857459153.pdf#page=1) (2026-03-17) |
| N029 | Koduvayur Bypass | 2023-08-30 / 2023-09-29 | Outcome not known at cutoff | Progress: [district PDF, p. 1](https://cdn.s3waas.gov.in/s384d9ee44e457ddef7f2c4f25dc8fa865/uploads/2024/02/2024020878.pdf#page=1) (2024-02-08); Declaration: [EOG 2026/1286, p. 1](https://cdn.s3waas.gov.in/s384d9ee44e457ddef7f2c4f25dc8fa865/uploads/2026/05/17785767261467.pdf#page=1) (2026-03-19) |
| N030 | Nileshwar Raja Road widening | 2023-09-10 / 2023-10-10 | Outcome not known at cutoff | Progress: [EOG 2023/3883, p. 1](https://cdn.s3waas.gov.in/s38dd48d6a2e2cad213179a3992c0be53c/uploads/2023/12/2023120686.pdf#page=1) (2023-11-29); Progress: [district PDF, p. 1](https://cdn.s3waas.gov.in/s38dd48d6a2e2cad213179a3992c0be53c/uploads/2024/01/2024013133.pdf#page=1) (2024-01-30); Declaration: [EOG 2026/1650, p. 8](https://cdn.s3waas.gov.in/s38dd48d6a2e2cad213179a3992c0be53c/uploads/2026/06/17819319977978.pdf#page=8) (2026-05-23) |
| N034 | Mannathikadavu Bridge | 2023-11-11 / 2023-12-11 | Neither timely input nor verified outcome | No qualifying follow-up verified |
| N035 | Moolampilly–Pizhala link road | 2023-11-16 / 2023-12-16 | Verified outcome, no timely input | Declaration: [EOG 2024/825, p. 1](https://cdn.s3waas.gov.in/s3621bf66ddb7c962aa0d22ac97d69b793/uploads/2024/03/2024031161.pdf#page=1) (2024-03-05); Context only: [EOG 2023/3451, p. 1](https://cdn.s3waas.gov.in/s3621bf66ddb7c962aa0d22ac97d69b793/uploads/2023/10/2023102834.pdf#page=1) |
| N037 | South Trikaripur railway overbridge, LC 264 | 2023-12-25 / 2024-01-24 | Neither timely input nor verified outcome | Context only: [EOG 2026/1261, p. 1](https://cdn.s3waas.gov.in/s38dd48d6a2e2cad213179a3992c0be53c/uploads/2026/03/17740857459153.pdf#page=1) |
| N038 | Infopark Phase 2 four-lane access road | 2024-01-03 / 2024-02-02 | Already declared | Declaration: [EOG 2023/3747, p. 2](https://cdn.s3waas.gov.in/s3621bf66ddb7c962aa0d22ac97d69b793/uploads/2023/11/20231124100.pdf#page=2) (2023-11-22) |
| N039 | Kanacheri Bridge | 2024-01-21 / 2024-02-20 | Timely input, no verified outcome | Progress: [district PDF, p. 1](https://cdn.s3waas.gov.in/s3fe9fc289c3ff0af142b6d3bead98a923/uploads/2023/09/2023093023.pdf#page=1) (2023-09-30); Progress: [EOG 2024/3212, p. 2](https://cdn.s3waas.gov.in/s3fe9fc289c3ff0af142b6d3bead98a923/uploads/2024/10/2024101854.pdf#page=2) (2024-10-10); Context only: [EOG 2024/3332, p. 2](https://cdn.s3waas.gov.in/s3fe9fc289c3ff0af142b6d3bead98a923/uploads/2024/11/2024110481.pdf#page=2) |
| N042 | Mudikode Bridge | 2024-03-17 / 2024-04-16 | Neither timely input nor verified outcome | Context only: [district PDF, p. 1](https://cdn.s3waas.gov.in/s382aa4b0af34c2313a562076992e50aa3/uploads/2023/05/2023051116.pdf#page=1) |
| N046 | Vayalar Junction–Pallippuram Infopark road/bridge | 2024-07-23 / 2024-08-22 | Timely input, no verified outcome | Progress: [EOG 2023/2847, p. 1](https://cdn.s3waas.gov.in/s3fe9fc289c3ff0af142b6d3bead98a923/uploads/2023/09/2023090431.pdf#page=1) (2023-09-01); Context only: [EOG 2026/2666, p. 2](https://cdn.s3waas.gov.in/s3fe9fc289c3ff0af142b6d3bead98a923/uploads/2026/10/17917852579802.pdf#page=2) |
| N048 | KBIC Pudussery Central | 2024-07-21 / 2024-08-20 | Neither timely input nor verified outcome | No qualifying follow-up verified |
| N049 | Chalechira Bridge | 2024-08-21 / 2024-09-20 | Timely input, no verified outcome | Progress: [district PDF, p. 1](https://cdn.s3waas.gov.in/s3fe9fc289c3ff0af142b6d3bead98a923/uploads/2024/01/2024010920.pdf#page=1) (2024-01-09); Progress: [district PDF, p. 1](https://cdn.s3waas.gov.in/s3fe9fc289c3ff0af142b6d3bead98a923/uploads/2025/04/2025042453.pdf#page=1) (2025-04-24); additional progress sources below; Context only: [district PDF, p. 1](https://cdn.s3waas.gov.in/s3fe9fc289c3ff0af142b6d3bead98a923/uploads/2023/12/2023122331.pdf#page=1) |
| N050 | Chendamangalam–Mattupuram Bridge approach | 2024-09-26 / 2024-10-26 | Verified outcome, no timely input | Declaration: [EOG 2025/2607, p. 1](https://cdn.s3waas.gov.in/s3621bf66ddb7c962aa0d22ac97d69b793/uploads/2025/07/17527523349715.pdf#page=1) (2025-07-15) |
| N051 | Rowing track and sports hostel | 2024-09-20 / 2024-10-20 | Neither timely input nor verified outcome | Progress: [EOG 2025/1286, p. 2](https://cdn.s3waas.gov.in/s3fe9fc289c3ff0af142b6d3bead98a923/uploads/2025/04/2025041532.pdf#page=2) (2025-04-01) |
| N052 | Kochi Metro Phase 2, J.L.N. Stadium–Kakkanad Infopark | 2024-09-30 / 2024-10-30 | Related to evaluation group | Progress: [EOG 2024/2391, p. 1](https://cdn.s3waas.gov.in/s3621bf66ddb7c962aa0d22ac97d69b793/uploads/2024/07/2024072688.pdf#page=1) (2024-07-25); Context only: [EOG 2024/4030, p. 1](https://cdn.s3waas.gov.in/s3621bf66ddb7c962aa0d22ac97d69b793/uploads/2024/12/2024122378.pdf#page=1) |
| N054 | Kootamvathukal Bridge | 2024-10-09 / 2024-11-08 | Timely input, no verified outcome | Progress: [district PDF, p. 1](https://cdn.s3waas.gov.in/s3fe9fc289c3ff0af142b6d3bead98a923/uploads/2024/08/2024080965.pdf#page=1) (2024-08-09); Progress: [EOG 2024/3493, p. 2](https://cdn.s3waas.gov.in/s3fe9fc289c3ff0af142b6d3bead98a923/uploads/2024/11/2024111938-1.pdf#page=2) (2024-11-02) |
| N055 | Nairthodu Bridge | 2024-10-18 / 2024-11-17 | Verified outcome, no timely input | Progress: [district PDF, p. 1](https://cdn.s3waas.gov.in/s382aa4b0af34c2313a562076992e50aa3/uploads/2025/07/17537674989960.pdf#page=1) (2025-07-29); Declaration: [EOG 2025/3267, p. 1](https://cdn.s3waas.gov.in/s382aa4b0af34c2313a562076992e50aa3/uploads/2025/09/17581052047794.pdf#page=1) (2025-09-15) |
| N056 | Panambalam Bridge | 2024-10-18 / 2024-11-17 | Neither timely input nor verified outcome | No qualifying follow-up verified |
| N059 | Chakkulathukadav Bridge | 2024-10-31 / 2024-11-30 | Timely input, no verified outcome | Progress: [district PDF, p. 1](https://cdn.s3waas.gov.in/s3fe9fc289c3ff0af142b6d3bead98a923/uploads/2024/09/2024091884.pdf#page=1) (2024-09-18); Progress: [EOG 2025/1644, p. 2](https://cdn.s3waas.gov.in/s3fe9fc289c3ff0af142b6d3bead98a923/uploads/2025/05/2025051338.pdf#page=2) (2025-04-30); Context only: [EOG 2025/2134, p. 1](https://cdn.s3waas.gov.in/s3fe9fc289c3ff0af142b6d3bead98a923/uploads/2025/06/2025061137.pdf#page=1) |
| N061 | Anjudi–Kundungal Bridge | 2024-11-07 / 2024-12-07 | Verified outcome, no timely input | Progress: [district PDF, p. 1](https://cdn.s3waas.gov.in/s382aa4b0af34c2313a562076992e50aa3/uploads/2025/08/17555189778819.pdf#page=1) (2025-08-18); Declaration: [EOG 2025/3235, p. 1](https://cdn.s3waas.gov.in/s382aa4b0af34c2313a562076992e50aa3/uploads/2025/09/17579276892610.pdf#page=1) (2025-09-11) |
| N062 | Nilambur Bypass | 2024-12-06 / 2025-01-05 | Verified outcome, no timely input | Progress: [district PDF, p. 1](https://cdn.s3waas.gov.in/s382aa4b0af34c2313a562076992e50aa3/uploads/2025/11/17634656923909.pdf#page=1) (2025-11-18); Declaration: [EOG 2025/4286, p. 1](https://cdn.s3waas.gov.in/s382aa4b0af34c2313a562076992e50aa3/uploads/2025/12/17667324483309.pdf#page=1) (2025-12-19) |
| N071 | Nilambur Government Arts and Science College | 2025-05-22 / 2025-06-21 | Verified outcome, no timely input | Declaration: [EOG 2025/2756, p. 1](https://cdn.s3waas.gov.in/s382aa4b0af34c2313a562076992e50aa3/uploads/2025/07/17537667791787.pdf#page=1) (2025-07-25) |
| N072 | Edathala–Pongattussery road | 2025-06-17 / 2025-07-17 | Neither timely input nor verified outcome | No qualifying follow-up verified |
| N073 | Kureekad railway overbridge | 2025-06-17 / 2025-07-17 | Neither timely input nor verified outcome | Progress: [district PDF, p. 1](https://cdn.s3waas.gov.in/s3621bf66ddb7c962aa0d22ac97d69b793/uploads/2025/08/17546458993725.pdf#page=1) (2025-08-08) |
| N074 | Oradampalam–Vylongara Bypass | 2025-07-05 / 2025-08-04 | Verified outcome, no timely input | Declaration: [EOG 2025/3042, p. 1](https://cdn.s3waas.gov.in/s382aa4b0af34c2313a562076992e50aa3/uploads/2025/08/17564674574591.pdf#page=1) (2025-08-22); Context only: [EOG 2025/2434, p. 1](https://cdn.s3waas.gov.in/s382aa4b0af34c2313a562076992e50aa3/uploads/2025/07/17522267326432.pdf#page=1) |
| N075 | Mankombu Flyover | 2025-07-08 / 2025-08-07 | Eligible (late) | Progress: [district PDF, p. 1](https://cdn.s3waas.gov.in/s3fe9fc289c3ff0af142b6d3bead98a923/uploads/2025/05/2025051262.pdf#page=1) (2025-05-12); Progress: [EOG 2025/2743, p. 2](https://cdn.s3waas.gov.in/s3fe9fc289c3ff0af142b6d3bead98a923/uploads/2025/07/17536934897547.pdf#page=2) (2025-07-25); Declaration: [EOG 2025/4110, p. 1](https://cdn.s3waas.gov.in/s3fe9fc289c3ff0af142b6d3bead98a923/uploads/2025/11/17643240003011.pdf#page=1) (2025-11-25) |
| N078 | Pookaithakadavu Bridge | 2025-09-29 / 2025-10-29 | Neither timely input nor verified outcome | Progress: [district PDF, p. 1](https://cdn.s3waas.gov.in/s382aa4b0af34c2313a562076992e50aa3/uploads/2026/11/17935971172128.pdf#page=1) (2026-11-02); Context only: [EOG 2025/2850, p. 1](https://cdn.s3waas.gov.in/s382aa4b0af34c2313a562076992e50aa3/uploads/2025/08/17546504878732.pdf#page=1) |
| N082 | Kundannur Junction | 2025-12-08 / 2026-01-07 | Neither timely input nor verified outcome | Progress: [EOG 2026/139, p. 2](https://cdn.s3waas.gov.in/s3621bf66ddb7c962aa0d22ac97d69b793/uploads/2026/04/17769410367382.pdf#page=2) (2026-01-13) |
| N083 | Calicut International Airport runway lights | 2026-01-28 / 2026-02-27 | Neither timely input nor verified outcome | Context only: [district PDF, p. 1](https://cdn.s3waas.gov.in/s382aa4b0af34c2313a562076992e50aa3/uploads/2025/01/2025011782.pdf#page=1) |
| N084 | Kannadi–Pannikkode road widening | 2026-02-18 / 2026-03-20 | Neither timely input nor verified outcome | Context only: [EOG 2026/1837, p. 1](https://cdn.s3waas.gov.in/s384d9ee44e457ddef7f2c4f25dc8fa865/uploads/2026/06/17817716962383.pdf#page=1) |
| N087 | Nellapara–Madakkathanam road | 2026-03-08 / 2026-04-07 | Neither timely input nor verified outcome | No qualifying follow-up verified |
| N089 | Changaramkulam 33/11 kV substation | 2026-04-05 / 2026-05-05 | Already declared | Declaration: [EOG 2026/1098, p. 1](https://cdn.s3waas.gov.in/s382aa4b0af34c2313a562076992e50aa3/uploads/2026/06/17828075408828.pdf#page=1) (2026-03-11) |
| N090 | Moruglass | 2026-04-20 / 2026-05-20 | Already declared | Declaration: [EOG 2026/1285, p. 1](https://cdn.s3waas.gov.in/s384d9ee44e457ddef7f2c4f25dc8fa865/uploads/2026/05/17784991517285.pdf#page=1) (2026-03-19) |
| N095 | Kattakkada Junction and Ring Road Reach 3 | 2026-05-19 / 2026-06-18 | Timely input, no verified outcome | Progress: [district PDF, p. 1](https://cdn.s3waas.gov.in/s313fe9d84310e77f13a6d184dbf1232f3/uploads/2026/01/17678537893872.pdf#page=1) (2026-01-08); Context only: [EOG 2026/2571, p. 2](https://cdn.s3waas.gov.in/s313fe9d84310e77f13a6d184dbf1232f3/uploads/2026/09/17906821535987.pdf#page=2) |
| N096 | Madhupaalam Bridge | 2026-05-21 / 2026-06-20 | Neither timely input nor verified outcome | No qualifying follow-up verified |
| N099 | Kochi Metro Phase 2, Padamugal LHS and Chembumukku RHS | 2026-06-13 / 2026-07-13 | Already declared | Progress: [district PDF, p. 1](https://cdn.s3waas.gov.in/s3621bf66ddb7c962aa0d22ac97d69b793/uploads/2025/09/17582739541821.pdf#page=1) (2025-09-19); Progress: [district PDF, p. 1](https://cdn.s3waas.gov.in/s3621bf66ddb7c962aa0d22ac97d69b793/uploads/2026/02/17701164106737.pdf#page=1) (2026-02-03); Declaration: [EOG 2026/1681, p. 1](https://cdn.s3waas.gov.in/s3621bf66ddb7c962aa0d22ac97d69b793/uploads/2026/05/17801292608532.pdf#page=1) (2026-05-26); Context only: [EOG 2026/72, p. 1](https://cdn.s3waas.gov.in/s3621bf66ddb7c962aa0d22ac97d69b793/uploads/2026/01/17678664378954.pdf#page=1) |
| N100 | Pattambi Bridge | 2026-06-27 / 2026-07-27 | Neither timely input nor verified outcome | No qualifying follow-up verified |
| N104 | Kunnamkulam municipal road junction improvement | 2026-07-06 / 2026-08-05 | Neither timely input nor verified outcome | No qualifying follow-up verified |
| N105 | Sivagiri Thoduve Bridge | 2026-07-07 / 2026-08-06 | Timely input, no verified outcome | Progress: [district PDF, p. 1](https://cdn.s3waas.gov.in/s313fe9d84310e77f13a6d184dbf1232f3/uploads/2025/11/17629427642410.pdf#page=1) (2025-11-12); Progress: [EOG 2026/2209, p. 2](https://cdn.s3waas.gov.in/s313fe9d84310e77f13a6d184dbf1232f3/uploads/2026/08/17866038851255.pdf#page=2) (2026-08-03) |
| N109 | Parvathy Puthanar development | 2026-07-22 / 2026-08-21 | Neither timely input nor verified outcome | Progress: [EOG 2026/2340, p. 2](https://cdn.s3waas.gov.in/s313fe9d84310e77f13a6d184dbf1232f3/uploads/2026/09/17893640313395.pdf#page=2) (2026-08-22); Context only: [district PDF, p. 1](https://cdn.s3waas.gov.in/s313fe9d84310e77f13a6d184dbf1232f3/uploads/2026/09/17906579598818.pdf#page=1) |
| N112 | Athani–Vedimara road, Puthenthodu–Chunkam | 2026-08-17 / 2026-09-16 | Neither timely input nor verified outcome | Context only: [district PDF, p. 1](https://cdn.s3waas.gov.in/s3621bf66ddb7c962aa0d22ac97d69b793/uploads/2025/03/2025032515.pdf#page=1) |
| N114 | Palluruthy 40-foot road | 2026-08-26 / 2026-09-25 | Neither timely input nor verified outcome | No qualifying follow-up verified |
| N115 | Varkala–Venkulam railway overbridge | 2026-08-25 / 2026-09-24 | Timely input, no verified outcome | Progress: [district PDF, p. 1](https://cdn.s3waas.gov.in/s313fe9d84310e77f13a6d184dbf1232f3/uploads/2026/02/17708754292106.pdf#page=1) (2026-02-11); Progress: [EOG 2026/2752, p. 2](https://cdn.s3waas.gov.in/s313fe9d84310e77f13a6d184dbf1232f3/uploads/2026/10/17920631569329.pdf#page=2) (2026-10-15) |
| N116 | Moothakunnam GLPS | 2026-09-05 / 2026-10-05 | Neither timely input nor verified outcome | No qualifying follow-up verified |
| N118 | Kochi Metro Phase 2, Infopark station | 2026-09-20 / 2026-10-20 | Already declared | Declaration: [EOG 2026/2509, p. 1](https://cdn.s3waas.gov.in/s3621bf66ddb7c962aa0d22ac97d69b793/uploads/2026/09/17898121684144.pdf#page=1) (2026-09-18) |
| N119 | Parli–Odannur Bridge | 2026-10-03 / 2026-11-02 | Timely input, no verified outcome | Progress: [EOG 2026/1594, p. 3](https://cdn.s3waas.gov.in/s384d9ee44e457ddef7f2c4f25dc8fa865/uploads/2026/06/17816934881625.pdf#page=3) (2026-05-18) |
| N120 | Kochi Metro Phase 2, Chembumukku LHS | 2026-10-07 / 2026-11-06 | Neither timely input nor verified outcome | Context only: [EOG 2026/1593, p. 1](https://cdn.s3waas.gov.in/s3621bf66ddb7c962aa0d22ac97d69b793/uploads/2026/05/17792657916275.pdf#page=1) |
| N123 | Kothad–Chenur Bridge | 2026-11-19 / 2026-12-19 | Neither timely input nor verified outcome | Context only: [district PDF, p. 1](https://cdn.s3waas.gov.in/s3621bf66ddb7c962aa0d22ac97d69b793/uploads/2026/12/17972340983197.pdf#page=1) |

## Source notes

Page numbers below are PDF pages. `cohort.json` contains SHA-256 for every admitted primary notice, feature and label. District listing page links and dates below are separate from the Gazette record. Context-only sources are edition-pinned here too; their appearance in this review does not make them model inputs or label evidence.

### N002 · Malampuzha drinking water

- [EOG 2022/3827, p. 1](https://cdn.s3waas.gov.in/s384d9ee44e457ddef7f2c4f25dc8fa865/uploads/2022/11/2022111516.pdf#page=1) (Gazette 2022-11-14) — [district listing](https://palakkad.nic.in/en/document/191-declaration-malampuzha-dws/) 2022-11-15. Gazette 3827 p. 1 cites 158 and the same case file.

### N009 · Vallapuzha railway overbridge

- [EOG 2022/3465, p. 1](https://cdn.s3waas.gov.in/s384d9ee44e457ddef7f2c4f25dc8fa865/uploads/2022/10/2022101394.pdf#page=1) (Gazette 2022-10-11) — [district listing](https://palakkad.nic.in/en/document/191-declaration-vallapuzha-rob/) 2022-10-13. Gazette 3465 p. 1 cites 830 and the same case file.

### N013 · Kochi Metro Phase 2, Seaport–Airport Road

- [EOG 2026/309, p. 2](https://cdn.s3waas.gov.in/s3621bf66ddb7c962aa0d22ac97d69b793/uploads/2026/01/17695101988441.pdf#page=2) (Gazette 2026-01-24) — [district listing](https://ernakulam.nic.in/en/document/la-kochi-metro-rail-project-phase-ii-land-acquisition-for-seaport-airport-road-development-works-191-gazette-notification-regarding/) 2026-01-27. Gazette 309 p. 1 cites 1498, but p. 2 declares only the single 0.0023 ha survey 339/11 subdivision. The original p. 3 alone has multiple parcels. The group is held out. SHA-256 `de64c45464cb714016ef1741cb934c46a936b7b2149a37e4371a3bfbe796a48e`.

### N014 · Ernakulam–Kumbalam railway doubling

- [district PDF, p. 1](https://cdn.s3waas.gov.in/s3621bf66ddb7c962aa0d22ac97d69b793/uploads/2022/09/2022092272.pdf#page=1) — [district listing](https://ernakulam.nic.in/en/document/c2-6240-20-dcekm-ernakulam-kumbalam-railway-doubling-ernakulam-ambalapuzha-project-rr-package-draft-published/) 2022-09-15. District listed the R&R draft for C2-6240/20. The scanned first-page header identifies the same Ernakulam–Kumbalam railway acquisition.
- [EOG 2023/1485, p. 1](https://cdn.s3waas.gov.in/s3621bf66ddb7c962aa0d22ac97d69b793/uploads/2023/05/2023050935.pdf#page=1) (Gazette 2023-05-02) — [district listing](https://ernakulam.nic.in/en/document/c2-6240-20-dcekm-ernakulam-kumbalam-railway-doubling-ernakulam-ambalapuzha-project-addendum-to-111-notification/) 2023-05-02. Gazette 1485 explicitly cites 1573; published after the checkpoint.
- [EOG 2023/1586, p. 2](https://cdn.s3waas.gov.in/s3621bf66ddb7c962aa0d22ac97d69b793/uploads/2023/05/2023051185.pdf#page=2) (Gazette 2023-05-09) — [district listing](https://ernakulam.nic.in/en/document/c2-6240-20-dcekm-ernakulam-kumbalam-railway-doubling-ernakulam-ambalapuzha-project-time-extension-received-go/) 2023-05-09. Three months from the order’s stated 13 May 2023 original expiry (one day after the common benchmark). This distinction does not change the 30-day input or the late label.
- [EOG 2023/2673, p. 1](https://cdn.s3waas.gov.in/s3621bf66ddb7c962aa0d22ac97d69b793/uploads/2023/08/2023081692.pdf#page=1) (Gazette 2023-08-10) — [district listing](https://ernakulam.nic.in/en/document/gop-no-190-2023-rd-191-declaration-of-proposed-doubling-of-track-between-ernakulam-kumbalam/) 2023-08-02. Gazette 2673 pp. 1–2 expressly includes original issue 1573 and both addenda; the declared railway-doubling schedule covers Ernakulam, Elamkulam, Maradu and Kumbalam.

### N015 · Muvattupuzha Murickal Bypass

- [district PDF, p. 1](https://cdn.s3waas.gov.in/s3621bf66ddb7c962aa0d22ac97d69b793/uploads/2023/02/2023021319.pdf#page=1) — [district listing](https://ernakulam.nic.in/en/document-category/general-projects/page/19/) 2023-01-25. Scanned R&R beneficiary schedule p. 1 names the original C1-5068/2021 Muvattupuzha bypass proceeding; the dated district listing predates the checkpoint.
- [EOG 2023/2845, p. 2](https://cdn.s3waas.gov.in/s3621bf66ddb7c962aa0d22ac97d69b793/uploads/2023/09/2023091214.pdf#page=2) (Gazette 2023-09-01) — [district listing](https://ernakulam.nic.in/en/document/draft-declaration-muvattupuzha-murickal-bypass/) 2023-09-01. Gazette 2845 pp. 1–2 is a published Form 10, despite the district title ‘Draft Declaration’. It cites 1571 and corrigendum 957. The later Gazette 3303 instead cites notice 1251/2024.
- [EOG 2025/3303, p. 1](https://cdn.s3waas.gov.in/s3621bf66ddb7c962aa0d22ac97d69b793/uploads/2025/09/17585227125020.pdf#page=1) (Gazette 2025-09-17) — [district listing](https://ernakulam.nic.in/en/document/muvattupuzha-murickal-bypass-road-construction-land-acquisition-191-notification-reg/) 2025-09-22. Same project and file, but the later declaration cites a different preliminary Gazette, 1251/2024. SHA-256 `9a53e395c17a002d0e27d29aa14d367159ed94166793b7ad878fd69727fb0a5b`.

### N016 · Uppala railway overbridge, LC 288

- [EOG 2023/93, p. 1](https://cdn.s3waas.gov.in/s38dd48d6a2e2cad213179a3992c0be53c/uploads/2023/01/2023011238.pdf#page=1) (Gazette 2023-01-10) — [district listing](https://kasargod.nic.in/en/document-category/published-documents/page/7/) 2023-01-12. Gazette 93 p. 1 cites Gazette 1754 for LC 288, revising the parcel schedule on p. 2.
- [district PDF, p. 1](https://cdn.s3waas.gov.in/s38dd48d6a2e2cad213179a3992c0be53c/uploads/2023/12/2023122113.pdf#page=1) — [district listing](https://kasargod.nic.in/en/document/l-c-no-288-uppala-manjeshwaram-rob-rr-package/) 2023-12-21. Form 9 explicitly cites the LC 288 notice; the district listing was after the checkpoint.
- [EOG 2023/2131, p. 2](https://cdn.s3waas.gov.in/s38dd48d6a2e2cad213179a3992c0be53c/uploads/2023/06/2023062669.pdf#page=2) (Gazette 2023-06-24) — [district listing](https://kasargod.nic.in/en/document/11-1-extension-order-of-land-acquisition-for-uppala-gate-railway-overbridge-rob-288/) 2023-06-26. Six months from the stated expiry on 27 May 2023; this was published after the original benchmark.

### N017 · Kumbalangi–Keltron Ferry Bridge

- [EOG 2023/1591, p. 1](https://cdn.s3waas.gov.in/s3621bf66ddb7c962aa0d22ac97d69b793/uploads/2023/05/2023051058.pdf#page=1) (Gazette 2023-05-09) — [district listing](https://ernakulam.nic.in/en/document/kumbalangi-keltron-ferry-bridge-111-addendum/) 2023-04-28. Gazette 1591 cites 1765; Gazette date (9 May), not the listing date (28 April), is the public-Gazette event date.
- [EOG 2023/1782, p. 2](https://cdn.s3waas.gov.in/s3621bf66ddb7c962aa0d22ac97d69b793/uploads/2023/06/2023060127.pdf#page=2) (Gazette 2023-05-27) — [district listing](https://ernakulam.nic.in/en/document/c5-5805-2020-kumbalangi-keltron-ferry-bridge-construction/) 2023-05-27. Gazette 1782 gives original expiry 29 May 2023 and a six-month extension from that date.
- [EOG 2023/1785, p. 2](https://cdn.s3waas.gov.in/s3621bf66ddb7c962aa0d22ac97d69b793/uploads/2023/06/2023060124.pdf#page=2) (Gazette 2023-05-29) — [district listing](https://ernakulam.nic.in/en/document/c5-5805-2020-kumbalangi-keltron-ferry-bridge-construction-2/) 2023-05-29. Form 10 issue 1785 pp. 1–3 cites 1765 and covers both Kumbalangi and Aroor. Published on the original benchmark date.

### N019 · Oottara railway overbridge and river bridge

- [district PDF, p. 1](https://cdn.s3waas.gov.in/s384d9ee44e457ddef7f2c4f25dc8fa865/uploads/2023/06/2023061475.pdf#page=1) — [district listing](https://palakkad.nic.in/en/document/publication-of-approved-r-r-package-of-oottara-rob-in-dcs-website-reg/) 2023-06-14. Approved R&R explicitly cites 2018, but the district listing was only 14 June 2023. Expert reports reposted in November 2022 concern the pre-notice appraisal.
- [EOG 2023/2016, p. 1](https://cdn.s3waas.gov.in/s384d9ee44e457ddef7f2c4f25dc8fa865/uploads/2023/06/2023062022.pdf#page=1) (Gazette 2023-06-15) — [district listing](https://palakkad.nic.in/en/documents/page/15/) 2023-06-20. Form 10 issue 2016 pp. 1–2 cites 2018 and the same Oottara road/railway proceeding.
- [district PDF, p. 1](https://cdn.s3waas.gov.in/s384d9ee44e457ddef7f2c4f25dc8fa865/uploads/2022/11/2022111429.pdf#page=1) — [district listing](https://palakkad.nic.in/en/document/oottara-river-bridge-and-rob-publication-of-expert-committee-report-reg/) 2022-11-14. Reposted expert report describes February 2022 pre-notice committee work; not new progress. SHA-256 `a28717b50cc707bdf8624b415ab4abdec616ddccb809a730f3c25ba0bd4258e7`.

### N020 · Parali–Mankara railway overbridge

- [district PDF, p. 1](https://cdn.s3waas.gov.in/s384d9ee44e457ddef7f2c4f25dc8fa865/uploads/2023/02/2023020996.pdf#page=1) — [district listing](https://palakkad.nic.in/en/documents/page/17/) 2023-02-09. Approved R&R for LC 164; p. 1 cites Gazette 2014 and file C2/6093/2019. District posting in February predated the checkpoint.
- [EOG 2023/1707, p. 2](https://cdn.s3waas.gov.in/s384d9ee44e457ddef7f2c4f25dc8fa865/uploads/2023/05/2023052288.pdf#page=2) (Gazette 2023-05-20) — [district listing](https://palakkad.nic.in/en/documents/page/16/) 2023-05-22. Gazette 1707 starts its six-month extension from the stated 18 June 2023 expiry, one day after the common benchmark. It was published after either 30-day checkpoint.
- [EOG 2023/4065, p. 2](https://cdn.s3waas.gov.in/s384d9ee44e457ddef7f2c4f25dc8fa865/uploads/2023/12/2023121811.pdf#page=2) (Gazette 2023-12-13) — [district listing](https://palakkad.nic.in/en/document/parali-mankara-byepass-extension-of-111-notification/) 2023-12-18. Gazette 4065 extends six months from the prior 18 December 2023 expiry.
- [EOG 2024/2670, p. 2](https://cdn.s3waas.gov.in/s384d9ee44e457ddef7f2c4f25dc8fa865/uploads/2024/09/2024092677.pdf#page=2) (Gazette 2024-08-17) — [district listing](https://palakkad.nic.in/en/document/notification-of-parali-mankara-rob/) 2024-09-26. Gazette 2670 extends six months from the prior 18 June 2024 expiry.
- [EOG 2025/1813, p. 1](https://cdn.s3waas.gov.in/s384d9ee44e457ddef7f2c4f25dc8fa865/uploads/2025/05/2025051669.pdf#page=1) (Gazette 2025-05-14) — [district listing](https://palakkad.nic.in/en/document/parali-mankara-191/) 2025-05-16. Form 10 issue 1813 pp. 1–4 cites 2014; the Mankara schedule retains the original parent survey numbers after measurement (57.32 to 49.62 ares).

### N021 · Alathur drinking water

- [EOG 2023/2011, p. 1](https://cdn.s3waas.gov.in/s384d9ee44e457ddef7f2c4f25dc8fa865/uploads/2023/06/2023061764.pdf#page=1) (Gazette 2023-06-15) — [district listing](https://palakkad.nic.in/en/document/191-declaration-alathur-lac-drinking-water-scheme/) 2023-06-17. Form 10 issue 2011 p. 1 cites 2006 and the same Alathur file.

### N026 · Nedumbrakkad Bridge

- [district PDF, p. 1](https://cdn.s3waas.gov.in/s3fe9fc289c3ff0af142b6d3bead98a923/uploads/2023/02/2023020851.pdf#page=1) — [district listing](https://alappuzha.nic.in/en/document/nedumbrakkad-bridge-construction-3/) 2023-02-08. Scanned Collector decision p. 1 cites Gazette 2973 and is dated 7 February 2023; the district listing is 8 February.
- [EOG 2023/2290, p. 1](https://cdn.s3waas.gov.in/s3fe9fc289c3ff0af142b6d3bead98a923/uploads/2023/07/2023072060.pdf#page=1) (Gazette 2023-07-12) — [district listing](https://alappuzha.nic.in/en/document/nedumbrakkad-vilakkumaram-bridge-construction-gazette-notification-forum-number-10/) 2023-07-20. Scanned Gazette 2290 pp. 1–2 cites 2973 and declares land for the same Nedumbrakkad–Vilakkumaram bridge in Pallippuram and Kokothamangalam; published before the checkpoint.

### N027 · Vypin fish landing centre access and parking

- [EOG 2024/794, p. 2](https://cdn.s3waas.gov.in/s3621bf66ddb7c962aa0d22ac97d69b793/uploads/2024/03/2024030491.pdf#page=2) (Gazette 2024-03-02) — [district listing](https://ernakulam.nic.in/en/document/gazette-no-794-dtd-02-03-2024-c7-9221-17-vypin-fish-landing-centre-191-declaration/) 2024-03-02. Gazette 794 pp. 1–2 cites 3192 and declares Vypin fish landing centre access and parking.

### N028 · Olavara railway overbridge, LC 262

- [EOG 2022/3524, p. 1](https://cdn.s3waas.gov.in/s38dd48d6a2e2cad213179a3992c0be53c/uploads/2022/10/2022101979.pdf#page=1) (Gazette 2022-10-14) — [district listing](https://kasargod.nic.in/en/document-category/published-documents/page/8/) 2022-10-18. Gazette 3524 corrects the SIA-summary village in issue 3250, file B 426/2021.
- [district PDF, p. 1](https://cdn.s3waas.gov.in/s38dd48d6a2e2cad213179a3992c0be53c/uploads/2024/01/2024013074.pdf#page=1) — [district listing](https://kasargod.nic.in/en/document/form-9-l-c-no-262olavara-rob-land-acquisition-rr-package/) 2024-01-30. Form 9 for LC 262 cites Gazette 3250; posted after the 30-day checkpoint.
- [EOG 2026/1261, p. 1](https://cdn.s3waas.gov.in/s38dd48d6a2e2cad213179a3992c0be53c/uploads/2026/03/17740857459153.pdf#page=1) (Gazette 2026-03-17) — [district listing](https://kasargod.nic.in/en/document/land-acquisition-kasaragod-dist-hosdurg-taluk-south-trikaripur-village-191-notice-olavara-gate-reg/) 2026-03-21. Gazette 1261 pp. 1–2 cites 3250 and declares the LC 262 Olavara scope (0.3946 ha excluding puramboke). Published after the training cutoff.

### N029 · Koduvayur Bypass

- [district PDF, p. 1](https://cdn.s3waas.gov.in/s384d9ee44e457ddef7f2c4f25dc8fa865/uploads/2024/02/2024020878.pdf#page=1) — [district listing](https://palakkad.nic.in/en/documents/page/13/) 2024-02-08. Approved R&R cites issue 3358. The first reviewed district posting of a draft (5 September 2023) is also after the 30 August checkpoint.
- [EOG 2026/1286, p. 1](https://cdn.s3waas.gov.in/s384d9ee44e457ddef7f2c4f25dc8fa865/uploads/2026/05/17785767261467.pdf#page=1) (Gazette 2026-03-19) — [district listing](https://palakkad.nic.in/en/document/koduvayur-bypass-191-notification/) 2026-05-12. Gazette 1286 pp. 1–2 cites 3358 and declares Koduvayur Bypass across the listed villages. Published after the training cutoff.

### N030 · Nileshwar Raja Road widening

- [EOG 2023/3883, p. 1](https://cdn.s3waas.gov.in/s38dd48d6a2e2cad213179a3992c0be53c/uploads/2023/12/2023120686.pdf#page=1) (Gazette 2023-11-29) — [district listing](https://kasargod.nic.in/en/document-category/published-documents/page/4/) 2023-12-06. Gazette 3883 is the same-file correction subsequently cited by Gazette 1650.
- [district PDF, p. 1](https://cdn.s3waas.gov.in/s38dd48d6a2e2cad213179a3992c0be53c/uploads/2024/01/2024013133.pdf#page=1) — [district listing](https://kasargod.nic.in/en/document/nileshwaram-rajaroad-rr-package/) 2024-01-30. R&R for the same Raja Road notice 3468; listed after the checkpoint.
- [EOG 2026/1650, p. 8](https://cdn.s3waas.gov.in/s38dd48d6a2e2cad213179a3992c0be53c/uploads/2026/06/17819319977978.pdf#page=8) (Gazette 2026-05-23) — [district listing](https://kasargod.nic.in/en/document/kerala-government-extraordinary-gazette-no-1807-volume-15-nileshwaram-raja-road-development-regarding-land-acquisition/) 2026-06-20. Scanned Gazette 1650 (masthead on PDF p. 1) cites 3468 and corrigendum 3883. The operative Form 10 on PDF p. 8 declares the Raja Road schedule. The bundled June correction, Gazette 1807 on p. 14, corrects the area to 0.3998 ha without resetting publication. The outcome was public after the training cutoff.

### N035 · Moolampilly–Pizhala link road

- [EOG 2024/825, p. 1](https://cdn.s3waas.gov.in/s3621bf66ddb7c962aa0d22ac97d69b793/uploads/2024/03/2024031161.pdf#page=1) (Gazette 2024-03-05) — [district listing](https://ernakulam.nic.in/en/document/c4-2596-2021-moolambilly-pizhala-350-meter-connectivity-road-19-1-declaration/) 2024-03-04. Gazette 825 pp. 1–2 cites 4295 and the 350-metre link road file, not the separate bridge or Pizhala–Cheriya Kadamakkudi road.
- [EOG 2023/3451, p. 1](https://cdn.s3waas.gov.in/s3621bf66ddb7c962aa0d22ac97d69b793/uploads/2023/10/2023102834.pdf#page=1) (Gazette 2023-10-26) — [district listing](https://ernakulam.nic.in/en/document/c6-10574-2021-dcekm-construction-of-pizhala-cheriya-kadamakkudi-approach-road-41-notification/) 2023-10-26. Pizhala–Cheriya Kadamakkudi is another project and a pre-notice SIA filing, not progress for the 350-metre link. SHA-256 `a88baa81d818ebe41c4edde5476d8a7878f5a69bb8856b50a2639bed5b054eea`.

### N037 · South Trikaripur railway overbridge, LC 264

- [EOG 2026/1261, p. 1](https://cdn.s3waas.gov.in/s38dd48d6a2e2cad213179a3992c0be53c/uploads/2026/03/17740857459153.pdf#page=1) (Gazette 2026-03-17) — [district listing](https://kasargod.nic.in/en/document/land-acquisition-kasaragod-dist-hosdurg-taluk-south-trikaripur-village-191-notice-olavara-gate-reg/) 2026-03-21. Gazette 1261 cites issue 3250 for LC 262, not LC 264. SHA-256 `bc5f0f30edd8d8534bbc78ca8a400571fee3f8937850ec32b70627f29c3b9605`.

### N038 · Infopark Phase 2 four-lane access road

- [EOG 2023/3747, p. 2](https://cdn.s3waas.gov.in/s3621bf66ddb7c962aa0d22ac97d69b793/uploads/2023/11/20231124100.pdf#page=2) (Gazette 2023-11-22) — [district listing](https://ernakulam.nic.in/en/document-category/general-projects/page/13/) 2023-11-22. Gazette 3747 pp. 1–2 cites 410 for four-lane access to the Infopark Phase 2 site, not the Metro stations.

### N039 · Kanacheri Bridge

- [district PDF, p. 1](https://cdn.s3waas.gov.in/s3fe9fc289c3ff0af142b6d3bead98a923/uploads/2023/09/2023093023.pdf#page=1) — [district listing](https://alappuzha.nic.in/en/document/construction-of-kanachery-bridge-road-rehabilitation-package-approved-lrc-proceedings/) 2023-09-30. Land Revenue Commissioner approval LR/10679/2023-LR(C3) cites Gazette 625 and the Kainakary North bridge/approach.
- [EOG 2024/3212, p. 2](https://cdn.s3waas.gov.in/s3fe9fc289c3ff0af142b6d3bead98a923/uploads/2024/10/2024101854.pdf#page=2) (Gazette 2024-10-10) — [district listing](https://alappuzha.nic.in/en/document/kanachery-bridge-approach-road-construction-gazette-notification/) 2024-10-18. Gazette 3212 explicitly cites original 625 and earlier extension Gazette 1000. It adds six months from that order’s 20 August 2024 expiry.
- [EOG 2024/3332, p. 2](https://cdn.s3waas.gov.in/s3fe9fc289c3ff0af142b6d3bead98a923/uploads/2024/11/2024110481.pdf#page=2) (Gazette 2024-10-21) — [district listing](https://alappuzha.nic.in/en/document/kanachery-bridge-construction-gazette-notification/) 2024-11-04. Gazette 3332 cites 625 but describes 0.2584 ha of bridge approaches versus 0.3238 ha in the original bridge/approach schedule. Not all parent survey entries reconciled. Retained as a scope lead, not a verified full-scope label. SHA-256 `119ffa8f928f45a415ee45ba70934a6ab2b2db43599faf3ebe2faea6bbb2e0a8`.

### N042 · Mudikode Bridge

- [district PDF, p. 1](https://cdn.s3waas.gov.in/s382aa4b0af34c2313a562076992e50aa3/uploads/2023/05/2023051116.pdf#page=1) — [district listing](https://malappuram.nic.in/en/document-category/notification/page/20/) 2023-05-11. Another scan of original Gazette 1348, not post-notice progress. SHA-256 `55e7a483438568755fecf87bfd46b2f8b9b26ea205206c7b58d810d53302afca`.

### N046 · Vayalar Junction–Pallippuram Infopark road/bridge

- [EOG 2023/2847, p. 1](https://cdn.s3waas.gov.in/s3fe9fc289c3ff0af142b6d3bead98a923/uploads/2023/09/2023090431.pdf#page=1) (Gazette 2023-09-01) — [district listing](https://alappuzha.nic.in/en/document/cherthala-taluk-vayalar-junction-to-pallipuram-infopark-road-bridge-construction-initial-notification-form-no-7/) 2023-09-04. Gazette 2847 corrects Gazette 2787 for the same DCALP/7434/2023-G4 file.
- [EOG 2026/2666, p. 2](https://cdn.s3waas.gov.in/s3fe9fc289c3ff0af142b6d3bead98a923/uploads/2026/10/17917852579802.pdf#page=2) (Gazette 2026-10-05) — [district listing](https://alappuzha.nic.in/en/document/la-road-bridge-construction-from-vayalar-junction-to-pallippuram-infopark-notification-regarding-withdrawal-being-published/) 2026-10-12. Gazette 2666 cites 2787 and withdraws the acquisition. Withdrawal is not a declaration or a late outcome. SHA-256 `c93b6ef80fd4b9f9a0931a8559cf82a9a9e9b894c7b90f8d4174255930276d37`.

### N049 · Chalechira Bridge

- [district PDF, p. 1](https://cdn.s3waas.gov.in/s3fe9fc289c3ff0af142b6d3bead98a923/uploads/2024/01/2024010920.pdf#page=1) — [district listing](https://alappuzha.nic.in/en/document/kuttanad-taluk-construction-of-chalechira-bridge-approach-road-objection-on-preliminary-notification-dc-proceedings/) 2024-01-09. Collector’s decision explicitly cites issue 3104.
- [district PDF, p. 1](https://cdn.s3waas.gov.in/s3fe9fc289c3ff0af142b6d3bead98a923/uploads/2025/04/2025042453.pdf#page=1) — [district listing](https://alappuzha.nic.in/en/document/chalechira-bridge-and-approach-road-construction-rehabilitation-package/) 2025-04-24. Later R&R record cites issue 3104; posted after the checkpoint.
- [EOG 2025/1285, p. 2](https://cdn.s3waas.gov.in/s3fe9fc289c3ff0af142b6d3bead98a923/uploads/2025/04/2025040748.pdf#page=2) (Gazette 2025-04-01) — [district listing](https://alappuzha.nic.in/en/document/land-acquisition-chalechira-bridge-approach-road-construction-191-time-extension-notification/) 2025-04-07. Gazette 1285 cites original 3104 and extends from the 20 March 2025 previous expiry.
- [EOG 2025/3385, p. 2](https://cdn.s3waas.gov.in/s3fe9fc289c3ff0af142b6d3bead98a923/uploads/2025/10/17594884041577.pdf#page=2) (Gazette 2025-09-23) — [district listing](https://alappuzha.nic.in/en/document/land-acquisition-chalechira-bridge-and-approach-road-construction-order-extending-the-period-for-issuance-of-191-notification/) 2025-10-03. Gazette 3385 extends from the 20 September 2025 expiry.
- [EOG 2026/655, p. 2](https://cdn.s3waas.gov.in/s3fe9fc289c3ff0af142b6d3bead98a923/uploads/2026/03/17724344986325.pdf#page=2) (Gazette 2026-02-18) — [district listing](https://alappuzha.nic.in/en/document/land-acquisition-construction-of-chalechira-bridge-service-road-191-order-extending-the-period-for-issuing-notifications/) 2026-03-02. Gazette 655 extends from the 20 March 2026 expiry.
- [district PDF, p. 1](https://cdn.s3waas.gov.in/s3fe9fc289c3ff0af142b6d3bead98a923/uploads/2023/12/2023122331.pdf#page=1) — [district listing](https://alappuzha.nic.in/en/document/chalechira-bridge-rehabilitation-package-form-no-9-notice/) 2023-12-23. Form 9 for the same named bridge cites the Section 4(1) study Gazette 914, not preliminary issue 3104. The later Collector decision supplies the direct notice link. SHA-256 `f110e8e8f1659ce25af944a2310914c47c2b416690c350de7ae038c75969f7ce`.

### N050 · Chendamangalam–Mattupuram Bridge approach

- [EOG 2025/2607, p. 1](https://cdn.s3waas.gov.in/s3621bf66ddb7c962aa0d22ac97d69b793/uploads/2025/07/17527523349715.pdf#page=1) (Gazette 2025-07-15) — [district listing](https://ernakulam.nic.in/en/document/15-07-2025-chendamangalam-mattuppuram-bridge-approach-road-191-declaration-reg/) 2025-07-17. Form 10 issue 2607 pp. 1–2 cites 3460 and records the separate nine-month extension under Gazette 1229.

### N051 · Rowing track and sports hostel

- [EOG 2025/1286, p. 2](https://cdn.s3waas.gov.in/s3fe9fc289c3ff0af142b6d3bead98a923/uploads/2025/04/2025041532.pdf#page=2) (Gazette 2025-04-01) — [district listing](https://alappuzha.nic.in/en/document/rowing-track-renewal-sports-hostel-construction-111-notification/) 2025-04-15. Gazette 1286 cites original 3416; it records the 20 October 2024 original expiry and grants six months.

### N052 · Kochi Metro Phase 2, J.L.N. Stadium–Kakkanad Infopark

- [EOG 2024/2391, p. 1](https://cdn.s3waas.gov.in/s3621bf66ddb7c962aa0d22ac97d69b793/uploads/2024/07/2024072688.pdf#page=1) (Gazette 2024-07-25) — [district listing](https://ernakulam.nic.in/en/document-category/metro-projects/page/9/) 2024-07-25. KINFRA station schedule correction cites Gazette 3507; one of several Metro station components.
- [EOG 2024/4030, p. 1](https://cdn.s3waas.gov.in/s3621bf66ddb7c962aa0d22ac97d69b793/uploads/2024/12/2024122378.pdf#page=1) (Gazette 2024-12-20) — [district listing](https://ernakulam.nic.in/en/document-category/metro-projects/page/7/) 2024-12-23. Gazette 4030 declares the KINFRA station only; individual station declarations do not verify the entire initial schedule. SHA-256 `532dd8d2c1eb2bbbb13e8fc45cc600099741499750ecff0b8b84488a1d092aa7`.

### N054 · Kootamvathukal Bridge

- [district PDF, p. 1](https://cdn.s3waas.gov.in/s3fe9fc289c3ff0af142b6d3bead98a923/uploads/2024/08/2024080965.pdf#page=1) — [district listing](https://alappuzha.nic.in/en/document/koottam-vathukkal-bridge-construction-approach-road-construction/) 2024-08-09. The Collector’s dated decision on the objection stage explicitly cites Gazette 3617 (no written objections received).
- [EOG 2024/3493, p. 2](https://cdn.s3waas.gov.in/s3fe9fc289c3ff0af142b6d3bead98a923/uploads/2024/11/2024111938-1.pdf#page=2) (Gazette 2024-11-02) — [district listing](https://alappuzha.nic.in/en/document/construction-of-koottam-vathukkal-bridge-extension-order-gazette-notification/) 2024-11-19. Gazette 3493 records original expiry 8 November 2024, then six additional months.

### N055 · Nairthodu Bridge

- [district PDF, p. 1](https://cdn.s3waas.gov.in/s382aa4b0af34c2313a562076992e50aa3/uploads/2025/07/17537674989960.pdf#page=1) — [district listing](https://malappuram.nic.in/en/document/land-acquisition-tirur-taluk-nairthode-bridge-and-approach-road-approved-rehabilitation-and-resettlement-package/) 2025-07-29. R&R approval cites 3726 and the same bridge/approach; posted after the checkpoint.
- [EOG 2025/3267, p. 1](https://cdn.s3waas.gov.in/s382aa4b0af34c2313a562076992e50aa3/uploads/2025/09/17581052047794.pdf#page=1) (Gazette 2025-09-15) — [district listing](https://malappuram.nic.in/en/document/la-malappuram-district-tirur-taluk-nairthode-bridge-and-approach-road-across-tirur-ponnani-puzha/) 2025-09-17. Gazette 3267 pp. 1–2 cites 3726 and declares the Nairthodu bridge/approach acquisition, not the later reconstruction study.

### N059 · Chakkulathukadav Bridge

- [district PDF, p. 1](https://cdn.s3waas.gov.in/s3fe9fc289c3ff0af142b6d3bead98a923/uploads/2024/09/2024091884.pdf#page=1) — [district listing](https://alappuzha.nic.in/en/document/chakkulathukkadavu-bridge-construction-dc-proceedings/) 2024-09-18. Collector’s decision cites Gazette 3907 and covers the Vettiyar and Venmony scope.
- [EOG 2025/1644, p. 2](https://cdn.s3waas.gov.in/s3fe9fc289c3ff0af142b6d3bead98a923/uploads/2025/05/2025051338.pdf#page=2) (Gazette 2025-04-30) — [district listing](https://alappuzha.nic.in/en/document/land-acquisition-chakkulathukkadavu-bridge-construction-191-time-extension-notification/) 2025-05-13. Gazette 1644 records original expiry 30 November 2024 and extends six months; the extension names Vettiyar.
- [EOG 2025/2134, p. 1](https://cdn.s3waas.gov.in/s3fe9fc289c3ff0af142b6d3bead98a923/uploads/2025/06/2025061137.pdf#page=1) (Gazette 2025-06-10) — [district listing](https://alappuzha.nic.in/en/document/chakkulathukkadavu-bridge-construction-form-number-10-gazette-notification/) 2025-06-11. Gazette 2134 cites 3907 but declares 0.3045 ha against the original 0.4047 ha and omits parent survey entries including 97/7 and 99/22. Remaining scope not reconciled. SHA-256 `05965d3de84bbf7cdbbe7f279bbef6f0be78974848d53e5b3a767d9ecc1294dd`.

### N061 · Anjudi–Kundungal Bridge

- [district PDF, p. 1](https://cdn.s3waas.gov.in/s382aa4b0af34c2313a562076992e50aa3/uploads/2025/08/17555189778819.pdf#page=1) — [district listing](https://malappuram.nic.in/en/document/la-malappuram-district-tirur-taluk-anjudi-kundungal-bridge-and-approach-road-rr-package-approval-order/) 2025-08-18. R&R approval cites issue 4000; posted well after the checkpoint.
- [EOG 2025/3235, p. 1](https://cdn.s3waas.gov.in/s382aa4b0af34c2313a562076992e50aa3/uploads/2025/09/17579276892610.pdf#page=1) (Gazette 2025-09-11) — [district listing](https://malappuram.nic.in/en/document/la-malappuram-district-tirur-taluk-anjudi-kundungal-bridge-and-approach-road-191-declaration/) 2025-09-15. Form 10 issue 3235 pp. 1–2 cites 4000 and the Anjudi–Kundungal bridge/approach.

### N062 · Nilambur Bypass

- [district PDF, p. 1](https://cdn.s3waas.gov.in/s382aa4b0af34c2313a562076992e50aa3/uploads/2025/11/17634656923909.pdf#page=1) — [district listing](https://malappuram.nic.in/en/document-category/notification/page/5/) 2025-11-18. District R&R publication LR/11575/2025-LR(C4) for the bypass, covering both original notice 86 and the later correction 2398; posted after the checkpoint.
- [EOG 2025/4286, p. 1](https://cdn.s3waas.gov.in/s382aa4b0af34c2313a562076992e50aa3/uploads/2025/12/17667324483309.pdf#page=1) (Gazette 2025-12-19) — [district listing](https://malappuram.nic.in/en/document-category/notification/page/5/) 2025-12-26. Gazette 4286 pp. 1–2 cites 86 and G.O.(P) 8/2024/RD for the Nilambur Bypass; its Gazette and district dates are separate.

### N071 · Nilambur Government Arts and Science College

- [EOG 2025/2756, p. 1](https://cdn.s3waas.gov.in/s382aa4b0af34c2313a562076992e50aa3/uploads/2025/07/17537667791787.pdf#page=1) (Gazette 2025-07-25) — [district listing](https://malappuram.nic.in/en/document-category/notification/page/8/) 2025-07-29. Gazette 2756 pp. 1–2 cites 1975 and G.O.(P) 135/2024/RD for the Amarambalam college schedule.

### N073 · Kureekad railway overbridge

- [district PDF, p. 1](https://cdn.s3waas.gov.in/s3621bf66ddb7c962aa0d22ac97d69b793/uploads/2025/08/17546458993725.pdf#page=1) — [district listing](https://ernakulam.nic.in/en/document-category/general-projects/page/6/) 2025-08-08. Draft R&R is for the Kureekad ROB, with corresponding survey numbers; its district posting is after the checkpoint.

### N074 · Oradampalam–Vylongara Bypass

- [EOG 2025/3042, p. 1](https://cdn.s3waas.gov.in/s382aa4b0af34c2313a562076992e50aa3/uploads/2025/08/17564674574591.pdf#page=1) (Gazette 2025-08-22) — [district listing](https://malappuram.nic.in/en/document-category/notification/page/7/) 2025-08-29. Gazette 3042 pp. 1–3 cites 2530 for the original bypass proceeding; the separate extra-parcel notice 2434 is not the original input or outcome.
- [EOG 2025/2434, p. 1](https://cdn.s3waas.gov.in/s382aa4b0af34c2313a562076992e50aa3/uploads/2025/07/17522267326432.pdf#page=1) (Gazette 2025-07-02) — [district listing](https://malappuram.nic.in/en/document/land-aquisition-construction-of-oradampalam-vylongara-bypass-publication-of-additional-111-notification/) 2025-07-11. Gazette 2434 is an additional-parcel notice under the same file, not a correction or progress record establishing the status of original Gazette 2530. SHA-256 `bf1497a7d2015bd71afad2e31ca7742a960b3359f187c530d3733232992021dc`.

### N075 · Mankombu Flyover

- [district PDF, p. 1](https://cdn.s3waas.gov.in/s3fe9fc289c3ff0af142b6d3bead98a923/uploads/2025/05/2025051262.pdf#page=1) — [district listing](https://alappuzha.nic.in/en/document/land-acquisition-kuttanad-taluk-construction-of-the-mankombu-flyover-objection-to-the-preliminary-notification/) 2025-05-12. Collector’s 11 May 2025 decision cites 2587, G3-12114/2023 and the 0.85-are Champakulam scope; listed 12 May.
- [EOG 2025/2743, p. 2](https://cdn.s3waas.gov.in/s3fe9fc289c3ff0af142b6d3bead98a923/uploads/2025/07/17536934897547.pdf#page=2) (Gazette 2025-07-25) — [district listing](https://alappuzha.nic.in/en/document/land-acquisition-mankombumel-bridge-service-road-construction-191-order-extending-the-period-for-issuing-notifications/) 2025-07-28. Gazette 2743 records original expiry 7 August 2025 and six more months; published after the checkpoint.
- [EOG 2025/4110, p. 1](https://cdn.s3waas.gov.in/s3fe9fc289c3ff0af142b6d3bead98a923/uploads/2025/11/17643240003011.pdf#page=1) (Gazette 2025-11-25) — [district listing](https://alappuzha.nic.in/en/document/land-acquisition-mankombu-flyover-service-road-construction-announcement-on-farm-no-10-is-published/) 2025-11-28. Gazette 4110 pp. 1–4 cites 2587 and declares the 0.0085 ha Champakulam schedule for the Mankombu flyover service road, matching the notice.

### N078 · Pookaithakadavu Bridge

- [district PDF, p. 1](https://cdn.s3waas.gov.in/s382aa4b0af34c2313a562076992e50aa3/uploads/2026/11/17935971172128.pdf#page=1) — [district listing](https://malappuram.nic.in/en/document-category/notification/) 2026-11-02. Commissioner’s final approval cites Gazette 3464 and same case file. The district posting falls after the checkpoint.
- [EOG 2025/2850, p. 1](https://cdn.s3waas.gov.in/s382aa4b0af34c2313a562076992e50aa3/uploads/2025/08/17546504878732.pdf#page=1) (Gazette 2025-08-02) — [district listing](https://malappuram.nic.in/en/document/la-malappuram-district-ponnani-taluk-ponnani-nagaram-veliyamkode-villages-pookaithakadavu-bridge-across-the-river-ezham-puzha-and-approach-road-additional-111-gazette-notification/) 2025-08-08. Gazette 2850 covers additional parcels, not the status of the original scope at the checkpoint. SHA-256 `435b39a2b4cb350f45d1f124982f4282b42e8f5e0b5ab4cc368c2880ed294db2`.

### N082 · Kundannur Junction

- [EOG 2026/139, p. 2](https://cdn.s3waas.gov.in/s3621bf66ddb7c962aa0d22ac97d69b793/uploads/2026/04/17769410367382.pdf#page=2) (Gazette 2026-01-13) — [district listing](https://ernakulam.nic.in/en/document-category/general-projects/page/2/) 2026-04-23. Gazette 139 records original expiry 7 January 2026 and a twelve-month extension.

### N083 · Calicut International Airport runway lights

- [district PDF, p. 1](https://cdn.s3waas.gov.in/s382aa4b0af34c2313a562076992e50aa3/uploads/2025/01/2025011782.pdf#page=1) — [district listing](https://malappuram.nic.in/en/document-category/notification/page/10/) 2025-01-17. Updated government decision predates original Gazette 751; no later qualifying source was verified. SHA-256 `ea83af05b326fa9ebaf232298b6f6a667de5f079c16f9bfa8df7a463e55dd568`.

### N084 · Kannadi–Pannikkode road widening

- [EOG 2026/1837, p. 1](https://cdn.s3waas.gov.in/s384d9ee44e457ddef7f2c4f25dc8fa865/uploads/2026/06/17817716962383.pdf#page=1) (Gazette 2026-06-17) — [district listing](https://palakkad.nic.in/en/document/la-kannadi-pannikkode-additional-41/) 2026-06-18. Gazette 1837 is a new/additional SIA notification under Section 4(1), not a declaration. SHA-256 `4a76a6cc592d3af0b9901356decfdeb7cdb5cf70f9536f87ec15f4397bf3ff16`.

### N089 · Changaramkulam 33/11 kV substation

- [EOG 2026/1098, p. 1](https://cdn.s3waas.gov.in/s382aa4b0af34c2313a562076992e50aa3/uploads/2026/06/17828075408828.pdf#page=1) (Gazette 2026-03-11) — [district listing](https://malappuram.nic.in/en/document/la-malappuram-ponnani-taluk-alamkode-village-changaramkulam-33-11kv-substation-191-declaration/) 2026-06-30. Gazette 1098 pp. 1–2 cites 1696 and declares the Alamkode substation; Gazette publication predates the checkpoint, although the district listing was in June.

### N090 · Moruglass

- [EOG 2026/1285, p. 1](https://cdn.s3waas.gov.in/s384d9ee44e457ddef7f2c4f25dc8fa865/uploads/2026/05/17784991517285.pdf#page=1) (Gazette 2026-03-19) — [district listing](https://palakkad.nic.in/en/document/moruglass-rob-191-gazette-publication/) 2026-05-11. Gazette 1285 pp. 1–2 cites 1912 and the same file/railway overbridge; Gazette publication predates the checkpoint, although the district listing was in May.

### N095 · Kattakkada Junction and Ring Road Reach 3

- [district PDF, p. 1](https://cdn.s3waas.gov.in/s313fe9d84310e77f13a6d184dbf1232f3/uploads/2026/01/17678537893872.pdf#page=1) — [district listing](https://trivandrum.nic.in/en/document/land-acquisition-kattakada-junction-road-development-related-reach-3-rehabilitation-package-public-hearing-publishing-reg/) 2026-01-08. The Reach 3 R&R public-hearing notice names the same roads, citing Gazette 2244. Reach 1/2 records are not attributed to this row.
- [EOG 2026/2571, p. 2](https://cdn.s3waas.gov.in/s313fe9d84310e77f13a6d184dbf1232f3/uploads/2026/09/17906821535987.pdf#page=2) (Gazette 2026-09-26) — [district listing](https://trivandrum.nic.in/en/document/land-acquisition-development-of-kattakkada-junction-market-junction-perumkulathoor-road-reach-2-111-extension-notification-publishing-reg/) 2026-09-29. Gazette 2571 extends Reach 2, not Reach 3. SHA-256 `fa70d430979f600f3edb485069d8e890a1ffe18ea5a8571cef5e8e49fdc2059e`.

### N099 · Kochi Metro Phase 2, Padamugal LHS and Chembumukku RHS

- [district PDF, p. 1](https://cdn.s3waas.gov.in/s3621bf66ddb7c962aa0d22ac97d69b793/uploads/2025/09/17582739541821.pdf#page=1) — [district listing](https://ernakulam.nic.in/en/document/kochi-metro-rail-project-phase-2-land-acquisition-for-the-stations-from-j-l-n-stadium-to-kakkanad-infopark-construction-of-padamugal-rhs-metro-station-reha/) 2025-09-19. Form 9 hearing notice cites 2596 and the Padamugal LHS component.
- [district PDF, p. 1](https://cdn.s3waas.gov.in/s3621bf66ddb7c962aa0d22ac97d69b793/uploads/2026/02/17701164106737.pdf#page=1) — [district listing](https://ernakulam.nic.in/en/document/land-acquisition-kochi-metro-rail-project-phase-ii-metro-stations-from-jln-stadium-to-kakkanad-infopark-construction-of-padamugal-ihs-station-approv/) 2026-02-03. Commissioner’s scanned approval dated 23 December 2025 cites 2596 and Padamugal LHS; district-listed 3 February 2026.
- [EOG 2026/1681, p. 1](https://cdn.s3waas.gov.in/s3621bf66ddb7c962aa0d22ac97d69b793/uploads/2026/05/17801292608532.pdf#page=1) (Gazette 2026-05-26) — [district listing](https://ernakulam.nic.in/en/document/kochi-metro-rail-project-phase-2-land-acquisition-for-stations-from-jln-sewana-to-kakkanad-infopark-padamakul-metro-station-191-announcement-certificate-issued-regarding/) 2026-05-29. Gazette 1681 pp. 1–2 and 7 covers Padamugal LHS (parent surveys 298/2, 299/5 and 299/6); Gazette 72 pp. 1–2 covers Chembumukku RHS (parent survey 1/2). Both cite original issue 2596; both were public before the checkpoint.
- [EOG 2026/72, p. 1](https://cdn.s3waas.gov.in/s3621bf66ddb7c962aa0d22ac97d69b793/uploads/2026/01/17678664378954.pdf#page=1) (Gazette 2026-01-07) — [district listing](https://ernakulam.nic.in/en/document/kochi-metro-rail-project-phase-2-land-acquisition-for-construction-of-chembumukku-rhs-metro-rail-station-191-notification-reg/) 2026-01-08. Gazette 72 dated 7 January 2026, pp. 1–2, cites 2596 for the Chembumukku RHS component of the paired declaration. SHA-256 `c8d34c35e69fafba4fe5584c840186551c39591dd043421eea165f069db9c12f`.
- [EOG 2026/1593, p. 1](https://cdn.s3waas.gov.in/s3621bf66ddb7c962aa0d22ac97d69b793/uploads/2026/05/17792657916275.pdf#page=1) (Gazette 2026-05-18) — [district listing](https://ernakulam.nic.in/en/document/kochi-metro-rail-project-land-acquisition-for-construction-of-chembumukku-lhs-metro-station-191-notification-regarding/) 2026-05-20. Gazette 1593 is Chembumukku LHS, a different side from the scope in 2596. SHA-256 `c9488fde0bd9debe4c074ecd586c20007442d351d91413df1fcb6d0a1ce2f403`.

### N105 · Sivagiri Thoduve Bridge

- [district PDF, p. 1](https://cdn.s3waas.gov.in/s313fe9d84310e77f13a6d184dbf1232f3/uploads/2025/11/17629427642410.pdf#page=1) — [district listing](https://trivandrum.nic.in/en/document/land-acquisition-construction-of-sivagiri-thoduve-bridge-approach-road-rfctlarr-act-section-153-appropriate-govt-order-publishing-reg/) 2025-11-12. Section 15(3) Collector order cites Gazette 2905 and records the objections stage after notice; listed 12 November 2025.
- [EOG 2026/2209, p. 2](https://cdn.s3waas.gov.in/s313fe9d84310e77f13a6d184dbf1232f3/uploads/2026/08/17866038851255.pdf#page=2) (Gazette 2026-08-03) — [district listing](https://trivandrum.nic.in/en/document/land-acquisition-construction-of-sivagiri-thoduve-bridge-and-approach-road-111-extension-notification-publishing-reg/) 2026-08-13. Gazette 2209 records original expiry 6 August 2026; six months from 7 August (first extension day).

### N109 · Parvathy Puthanar development

- [EOG 2026/2340, p. 2](https://cdn.s3waas.gov.in/s313fe9d84310e77f13a6d184dbf1232f3/uploads/2026/09/17893640313395.pdf#page=2) (Gazette 2026-08-22) — [district listing](https://trivandrum.nic.in/en/document/land-acquisition-development-of-parvathy-puthanaar-111-extension-notification-publishing-reg/) 2026-09-14. Gazette 2340 records original expiry 21 August 2026; six months from 22 August.
- [district PDF, p. 1](https://cdn.s3waas.gov.in/s313fe9d84310e77f13a6d184dbf1232f3/uploads/2026/09/17906579598818.pdf#page=1) — [district listing](https://trivandrum.nic.in/en/document/land-acquisition-canal-re-alignment-construction-in-the-panathura-area-of-parvathy-puthanar-191-extension-declaration-reg/) 2026-09-28. Panathura canal realignment is a differently scoped order, not a declaration for Gazette 3043. SHA-256 `9d96e2d5f842d0a42826aab90d4ae294056d0e1dbf3f63a70903adbaf12f281b`.

### N112 · Athani–Vedimara road, Puthenthodu–Chunkam

- [district PDF, p. 1](https://cdn.s3waas.gov.in/s3621bf66ddb7c962aa0d22ac97d69b793/uploads/2025/03/2025032515.pdf#page=1) — [district listing](https://ernakulam.nic.in/en/document-category/general-projects/page/8/) 2025-03-05. Matching project approval preceded notice 3313; it is not post-notice progress. SHA-256 `9322acefb09d96025ac9d82cb343ebaaea9c9cb3b45ab141f1195598863c21ca`.

### N115 · Varkala–Venkulam railway overbridge

- [district PDF, p. 1](https://cdn.s3waas.gov.in/s313fe9d84310e77f13a6d184dbf1232f3/uploads/2026/02/17708754292106.pdf#page=1) — [district listing](https://trivandrum.nic.in/en/document/land-acquisition-venkulam-rob-153-appropriate-govt-order-publishing-reg/) 2026-02-11. Scanned Section 15(3) Collector order dated 10 February 2026 cites Gazette 3412 and this railway overbridge.
- [EOG 2026/2752, p. 2](https://cdn.s3waas.gov.in/s313fe9d84310e77f13a6d184dbf1232f3/uploads/2026/10/17920631569329.pdf#page=2) (Gazette 2026-10-15) — [district listing](https://trivandrum.nic.in/en/document/land-acquisition-varkala-venkulam-rob-111-extension-notification-publishing-reg/) 2026-10-15. Gazette 2752 records original expiry 24 September 2026 and grants six further months.

### N118 · Kochi Metro Phase 2, Infopark station

- [EOG 2026/2509, p. 1](https://cdn.s3waas.gov.in/s3621bf66ddb7c962aa0d22ac97d69b793/uploads/2026/09/17898121684144.pdf#page=1) (Gazette 2026-09-18) — [district listing](https://ernakulam.nic.in/en/document/l-a-kochi-metro-rail-project-construction-of-infopark-metro-station-section-191-gazette-notification-regarding/) 2026-09-19. Gazette 2509 pp. 1–2 cites 3708 for the Infopark station; the 18 September masthead is before the 20 September checkpoint.

### N119 · Parli–Odannur Bridge

- [EOG 2026/1594, p. 3](https://cdn.s3waas.gov.in/s384d9ee44e457ddef7f2c4f25dc8fa865/uploads/2026/06/17816934881625.pdf#page=3) (Gazette 2026-05-18) — [district listing](https://palakkad.nic.in/en/document/la-parali-odannur-111/) 2026-06-17. Gazette 1594 corrects survey 268/6 to 265/6 in original Gazette 3896; p. 1 is the masthead, p. 3 gives the cross-reference.

### N120 · Kochi Metro Phase 2, Chembumukku LHS

- [EOG 2026/1593, p. 1](https://cdn.s3waas.gov.in/s3621bf66ddb7c962aa0d22ac97d69b793/uploads/2026/05/17792657916275.pdf#page=1) (Gazette 2026-05-18) — [district listing](https://ernakulam.nic.in/en/document/kochi-metro-rail-project-land-acquisition-for-construction-of-chembumukku-lhs-metro-station-191-notification-regarding/) 2026-05-20. Gazette 1593 names Chembumukku LHS but prints original issue 3591, not 3951, and a different file number. No correction/reconciliation verified. SHA-256 `c9488fde0bd9debe4c074ecd586c20007442d351d91413df1fcb6d0a1ce2f403`.

### N123 · Kothad–Chenur Bridge

- [district PDF, p. 1](https://cdn.s3waas.gov.in/s3621bf66ddb7c962aa0d22ac97d69b793/uploads/2026/12/17972340983197.pdf#page=1) — [district listing](https://ernakulam.nic.in/en/document/land-acquisition-construction-of-the-approach-road-to-kothad-chennur-bridge-regarding-2/) 2026-12-14. Section 21(1) notice, signed 10 December 2026 and listed 14 December, is a follow-up lead after the checkpoint, not a Section 19(1) declaration. SHA-256 `2c47d46c8493d9b03920704be2ea47359235892a7d11dbfd926e2a389213bc78`.
