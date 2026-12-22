# BhoomIntel

BhoomIntel is a local dashboard for tracking land acquisition deadlines and reviewing the public evidence behind them.

- **Deadline dashboard:** See what is due soon, what is confirmed overdue, and what still needs verification. Acquisition milestones and full land handover are tracked separately.
- **Project ledger:** Import projects or add one from a public record, then log dated progress reports and export the history. Saving a report updates the dashboard and alerts.
- **Public notice desk:** While the backend is running, it checks selected district websites about every five minutes. New notices appear for review; they do not automatically change project records.

Built with React, Vite, FastAPI, and SQLite. No paid services or government credentials are needed. This is a local tracker, not a hosted service or a prediction tool: deadline probabilities are disabled because the research cohort did not meet the validation requirements.

Use only non-confidential project-level records. Keep both services on loopback. Default mode trusts local users; optional accounts are described below. The ledger is not encrypted at rest, and its audit history is not tamper-proof.

## Run

From this folder, in separate PowerShell terminals. The local release checks used Python 3.13 and Node.js 24.

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn predict_risk:app --host 127.0.0.1 --port 8000 --no-proxy-headers
```

For the evidence reproduction commands below, use the same virtual environment: replace `python` with `.\.venv\Scripts\python.exe` or activate the environment first.

```powershell
Set-Location frontend
npm.cmd ci
npm.cmd run dev -- --port 5173 --strictPort
```

Open [BhoomIntel](http://localhost:5173/) or [API documentation](http://127.0.0.1:8000/docs). Public snapshots work without the API. The ledger requires the API. The API also serves the built frontend at http://127.0.0.1:8000/ after a frontend build and server restart. GET /api/notices reads the first public document pages of Alappuzha, Kozhikode, Idukki, Pune and Nashik and filters the first announcement pages of Kannur and Kottayam by acquisition keywords. Checks are cached for five minutes; on failure the last successful district data is explicitly marked cached. Coverage is partial. Publication and removal dates are not plan deadlines.

## Evidence and limitations

- [Kerala: Lok Sabha 279, Annexure III, 18 Dec 2025](https://sansad.in/getFile/lsapps/loksabhaquestions/annex/186/AS279_0Gemvd.pdf?source=lsapps#page=13): acquisition requirements; not possession observations. Serial numbers jump from 4 to 7. No original handover deadlines. The 3H column is not used as possession.
- [Delhi CAG 2016 Annexure I-B](https://cag.gov.in/uploads/download_audit_report/2016/Annexure_Union_Report_31_2016_Land_Management_in_DDA_PA.pdf#page=4): nine manually reviewed single award-to-possession pairs. These are durations, not late/on-time labels.
- [NHAI 1 Dec 2026 register](https://nhai.gov.in/nhai/sites/default/files/mix_file/Under_Implementation_01-Dec-2026.pdf): contractor award/start intervals, not acquisition deadlines. The independent 180-day benchmark cannot estimate land delay. It is affected by selection of still-active projects, possible related contracts and variation in contract types.
- All public sources are dated snapshots. To reproduce, use the referenced reports as kerala.pdf, dda.pdf and nhai.pdf. Run python import_acquisitions.py, python import_nhai.py nhai.pdf, then python evaluate_starts.py. Review new source layouts, dates, serial numbers and data checks before importing a different release. 

## Review desk and access

The API checks the first pages of seven district sources about every five minutes while running, including when no browser is open. GET /api/desk combines those listings with preserved PDF URLs in SQLite and archived district metadata. The Refresh button reads this shared cache. The latest listings are not complete district inventories. Rerun python archive_notices.py to backfill up to 40 pages per supported archive (Alappuzha and Kozhikode); existing links are preserved. Then python extract_orders.py indexes the first four pages of newly discovered extension PDFs up to 8 MB. That index does not run OCR; the separate Evidence lab workflow is described below. Dates and file numbers are unverified text matches; scans and Malayalam encoding can cause omissions. Review the linked source before acting. The index is keyed by URL; to reprocess a replaced PDF, remove its corresponding index entry before rerunning. Do not use these dates as automatic labels. Titles and file references suggest related records; they do not identify parcels or prove handover outcomes.

Save for review uses this browser's local storage. Desktop alerts are opt-in per open Overview session for new or changed project alerts, not an email service. Exported project history retains linked district PDFs but not the original user audit metadata. Back up the local database separately.

To enable named access, run python accounts.py NAME editor in an interactive terminal, choose a unique password, then repeat with other names and role viewer as needed. Reusing a name replaces its role and password. Restart the backend and use the same-origin built app on 127.0.0.1:8000, not the Vite development server. The browser prompts for HTTP Basic credentials. Protect .operators.json with OS permissions. Named accounts do not allow non-loopback clients. Run directly on loopback with proxy headers disabled as shown above; this is not a public deployment.

Viewers can read the ledger but cannot import projects or append reports. Editors can do both, subject to normal validation and the write header. Each saved report logs the authenticated account in the same transaction, or `local` when named access is off. Legacy reports without an actor remain unattributed. The log does not record denied requests or browser-only alert reviews.

## Local ledger

Choose Track on a public record or use Add project. Verify the total area **to acquire** and record the original handover deadline, start date and source. One reference per project; use progress updates rather than creating duplicate references. Progress and handover dates are dates of evidence, not upload dates. All percentages are 0–100. Possession is cumulative in hectares. Report full possession with its actual date. A final report alone cannot establish what was knowable before the deadline.

History is appended in acquisitions.sqlite3 (override BHOOMINTEL_DB). Export history as JSON before switching machines. Import accepts a JSON array of objects with plan and observations matching POST /api/acquisitions in the API docs. Duplicate references or bad records reject the batch. Export includes filtered records only; import does not preserve database IDs or upload timestamps. POST requests require X-BhoomIntel: local, a browser request guard, **not authentication**.

### Deadline follow-up (Phase 8)

The existing Overview counts and filters individual deadlines, not projects. Each row identifies a planned acquisition milestone or full land handover and shows its original deadline, the latest dated report and source (with any evidence gap), and one next action. **Review in tracker** opens that project’s alert review with the same evidence.

- **Due soon:** Still open and due today or within the next seven calendar days, using the current date in India.
- **Confirmed overdue:** A dated report records the specific target as still open after its deadline. A later completion is recorded as completed late, not still overdue.
- **Needs verification:** The deadline has passed, but there is neither a verified completion date nor a report confirming the target was still open after the deadline. This is an unverified outcome, not a confirmed miss.

Mark a project’s alerts reviewed after checking its reports. Review lasts for the open tracker, does not resolve an alert or edit the ledger, and resets when a new report or a changed alert arrives. In-app alerts refresh on focus and about every minute; desktop alerts remain opt-in on Overview. The tracker compares states, districts and deadline quarters using known handover outcomes, and possession pace compares the last report with a straight-line plan. Neither is a forecast.

The tracker works without model validation. Remaining local-release work is packaging and rerunning the clean-checkout checks on the eventual release revision; see the [release plan](PLAN.md#release-work-that-does-not-require-probabilities).

A report source entered as a standalone HTTP or HTTPS URL is clickable in alert review and report history. Plain-text citations are preserved.

Optional plan fields: families, latitude and longitude (supply both coordinates or neither), and targets keyed by Notification, Survey, Objections, Declaration or Compensation. For every planned stage, every observation must include the same key under milestones, with an actual date or null if explicitly still open. Observations can include pending approvals as approvals. Only open projects with supplied locations appear on the optional OpenStreetMap view. Opening the map requests tiles for the viewed area from a third party.

The ledger reports documented outcomes with an earlier observation, but does not fit models or publish probabilities. These counts are not the number of cases eligible for independent validation.

### Back up and restore the ledger

1. Use SQLite's backup facility to save the database identified by BHOOMINTEL_DB (default: acquisitions.sqlite3 in the project folder) to a new dated file. It includes committed changes in a write-ahead log. For a plain file copy instead, stop the API and any other writers first; if journal sidecars remain, use SQLite backup rather than copying just the main file. If you use named access, keep a separate protected copy of .operators.json; it is not part of the database backup.
2. Restore to a **new database path** from the backup, not over the live ledger or backup. Check `PRAGMA integrity_check;` returns `ok` on the restored copy. Set BHOOMINTEL_DB to that copy and start the API on loopback. Check project IDs, reports, upload timestamps, and actors. With named access enabled, check that a viewer can read but not write.
3. If you choose to switch to the restored copy after verification, stop the API first and retain the original database and backup. JSON export transfers project history but does not preserve audit actors or upload timestamps.

The Phase 9 loopback smoke test passed using temporary ledgers and fixture accounts. It verified denied viewer writes, editor attribution, and preservation of project IDs, reports, timestamps and actors after a SQLite backup with committed WAL writes and a separate restore. Reproduce it with `.\.venv\Scripts\python.exe -m unittest -v test_http`; it does not read or write the live ledger.

## Offline deadline validation (Phase 7)

**Paused, not complete.** The broader notice-first review produced only **1 of 30 required training groups** (late) and **0 of 10 required evaluation groups**. The district, ten-case and earlier COMPOSE reviews remain separate. No model was fitted and live probabilities stay disabled. Reopen Phase 7 only with a newly source-reviewed cohort for one target: verified original deadlines, dated observations available at the 30-day checkpoint, and verified outcomes for the same scope. It must meet the chronological and related-group rules and have at least 30 eligible training groups and 10 eligible untouched evaluation groups, with both labels on each side. Retain unresolved cases for coverage. This would justify offline evaluation, not deployment. See [the Phase 7 checklist](PLAN.md#progress-checklist).

The target is late completion against the **original** deadline, inclusive: actual completion on or before it is on time; later completion or a dated report explicitly still open after it is late. A lapsed deadline with no later evidence is unresolved. Evaluate each milestone and full handover separately. The statutory declaration research pilot does not substitute for a ledger milestone or handover cohort.

For a reviewed ledger-format cohort, freeze its membership, target population, split date and last date for outcome evidence before inspecting the holdout. Include unresolved cases, including proceedings with no progress reports. Do not tune on the holdout; after inspecting results, use a new independent cohort for another validation. The tool cannot certify that input evidence has been reviewed or that an evaluation set is untouched.

```powershell
python validate_deadlines.py reviewed-cohort.json --target Handover --cutoff YYYY-MM-DD --close YYYY-MM-DD
```

The input is a JSON array. Each row contains `group` (the same ID for all related proceedings), `plan` (the ledger plan, including its source), `plan_available_on` (when the original plan was available), and `reports` (an array of objects with `observation` in ledger format and `available_on` on the reviewed source timeline). Keep the ledger evidence field tied to the cited source page. An original plan or progress fact cannot be backdated from a later outcome document. A raw ledger export lacks reviewed availability dates and group IDs and cannot be used directly.

Protocol v1 takes one snapshot per proceeding, 30 days before its original deadline, using the latest observation available on that date. Later anchor dates form the holdout; related groups present in the holdout are kept out of training, and training outcomes must be available strictly before the cutoff. At least 30 training groups and 10 evaluated holdout groups, with both labels on each side, are minimum screening thresholds. The JSON reports input, known-outcome and evaluation coverage, Brier scores for logistic regression and the historical training rate on identical cases, count and observed rate per populated calibration bin, and median days of lead before the earlier of completion or the original deadline (floored at zero). Metrics weight each proceeding equally and omit unresolved outcomes rather than treating them as misses.

The evaluator never enables live forecasts. The three selected Idukki proceedings are insufficient for independent testing; Brier score, calibration and validation lead time are therefore unavailable for that pilot. Review coverage, selection bias and the resulting evidence before any future release.

### Public Gazette declaration evaluation

Gazette proceedings cannot use the ledger format without inventing values for land possession, compensation, or a handover target. The public evaluator instead uses reviewed Section 11(1) preliminary Gazettes, later dated progress documents, and a matched Section 19(1) declaration for the same scope. It uses the original unextended benchmark (the day before the first Gazette anniversary), not a finding of legal compliance. Review cases with a conflicting expiry or scope separately. Missing declarations remain unresolved, and handover is not the target.

From the repository root, reproduce the published evidence gate:

```powershell
python validate_public_declarations.py frontend/src/publicDeclarationCohort.json --cutoff 2026-01-01 --close 2026-12-21 --check frontend/src/publicDeclarationReadiness.json
```

Review the [public cohort](frontend/src/publicDeclarationCohort.json) for the source URLs, pages, Gazette and district dates, and PDF edition hashes. Optional `--pdf-dir` verifies cached editions and page ranges; name each local file with the SHA-256 of its source URL plus `.pdf`, as in the stage PDF cache. Matching the cited issue, proceeding and scope still requires review of the source pages.

The protocol uses the latest eligible observation's age at the 30-day checkpoint and the types of evidence already available (objection decisions, rehabilitation records, extensions and amendments). Gazette dates establish publication; an un-gazetted document uses its district listing date. There is no feature record if no eligible observation exists or the declaration was already public. Group isolation, the chronological cutoff, the paired historical-rate baseline and the 30/10 independent-group floors are the same as for the ledger evaluator. Later extensions never replace the original benchmark. This tool can produce offline Brier, calibration and lead-time results once its gates pass; it cannot enable a live forecast.

**Result:** The reviewed sample has ten proceedings and three qualifying training groups, including Kalady Bridge, Ramanchira Bridge and Koottilathara–Manjakkadavu Bridge (one on time and two late against the original benchmark). Pozhiyoor–Kovalam's addendum was timely but its declaration was not known before the split. Of the four post-cutoff proceedings, Benglamkunnu–Ovungal has timely records but no verified declaration; the two known declarations were public before their checkpoints. There were **zero eligible evaluation pairs**. The [checked result](frontend/src/publicDeclarationReadiness.json) is a readiness decision, not an independent model comparison.

The search considered 508 PDF links chosen by preliminary-notice, declaration and progress-document title rules across [Ernakulam General Projects](https://ernakulam.nic.in/en/document-category/general-projects/), [Ernakulam Metro Projects](https://ernakulam.nic.in/en/document-category/metro-projects/), [Kasaragod](https://kasargod.nic.in/en/document-category/published-documents/), [Malappuram](https://malappuram.nic.in/en/document-category/notification/), [Palakkad](https://palakkad.nic.in/en/documents/), [Thiruvananthapuram](https://trivandrum.nic.in/en/document-category/land-acquisition-details/), and [Thrissur](https://thrissur.nic.in/en/document-category/notification/). An automated Gazette issue/date pass yielded declaration links to 34 candidate initial issues in 2022–2025. Even before checking observation timing, these leads alone cannot meet the 40-group floor; some are corrections or limited-scope declarations. The search did not cover all Gazette issues, all archive pages, or alternative titles. The ten manually reviewed cases are a subset for exercising the gate, not a representative cohort.

### Independent notice-first review (21 December 2026)

The [selection manifest](history/phase7/selection.json) fixes the original-notice criteria and case membership before outcome matching. Across 187 official listing pages, 123 candidate PDFs were reviewed. The 61 exclusions were 35 prior-reviewed cases or related-project candidates, 9 documents that were not original notices, 7 additional-scope notices, 5 with no verified primary Gazette anchor, 4 older Gazette editions reposted in the listing window, and 1 repost of the same notice. The remaining 62 proceedings include unresolved cases. This is a bounded district archive review, not a census of Kerala acquisitions.

The original Gazette benchmark sets the 30-day checkpoint. The chronological cutoff is **1 January 2026** and the outcome close is **19 December 2026**. Related acquisitions share a group: two earlier Kochi Metro proceedings were held out of training because that group has evaluation-side proceedings. Training uses only outcomes public strictly before the cutoff, and extensions never replace the original benchmark.

| Split | Proceedings in the frozen review | Eligible proceedings / groups | Outcomes among eligible cases |
| --- | ---: | ---: | --- |
| Training side | 40 | 4 / 4 | 0 on time, 4 late |
| Evaluation side | 20 | 0 / 0 | None |
| Earlier rows related to an evaluation group | 2 | 0 / 0 | Excluded from training |

Of the other 36 training-side proceedings, 4 were already declared at the checkpoint, 3 outcomes were not known at the cutoff, 11 had a verified outcome but no timely input, 6 had timely input but no verified outcome, and 12 had neither. All 4 verified evaluation-side declarations were already public at the checkpoint; another 4 proceedings had timely inputs with no verified outcome, and 12 had neither. Evaluation coverage is **0/20**, including unresolved cases in the denominator. The [case-by-case source review](history/phase7/review.md) explains individual exclusions, including partial schedules and a wrong Gazette citation. It separates Gazette publication dates, district listing dates and revised deadlines.

From the repository root, reproduce the no-fit result with the existing evaluator:

```powershell
python validate_public_declarations.py history/phase7/cohort.json --cutoff 2026-01-01 --close 2026-12-19 --check history/phase7/readiness.json
```

The [evaluator input](history/phase7/cohort.json) pins every admitted notice, progress PDF and matched declaration by URL, PDF page and SHA-256. To recheck the source editions, cache the cited PDFs under the SHA-256 of each source URL plus `.pdf` and add `--pdf-dir PATH` to the command. Edition and page checks are not substitutes for reading the cited provisions and schedules. Raw PDFs are not in Git.

**Release decision:** Phase 7 remains open. Neither split meets the independent-group requirement, and the four training pairs are all late. No model was fitted, so there is no held-out baseline comparison, Brier score, calibration or useful lead-time estimate. Forecasts remain disabled. These files are offline statutory declaration research, not evidence of ledger milestone completion or full land handover.

## Verify

### Local release verification

The application source at commit `a805b01` was verified from a clean Windows checkout using Python 3.13, Node.js 24, and Edge. Dependency consistency, 28 backend tests, 20 frontend tests, lint, the production build, and the bundled source inventory check passed.

Browser and API checks used temporary ledgers. They covered valid, invalid, and duplicate imports; deadline status updates and alert resets; stale data and reconnect; viewer/editor permissions and report attribution; and backup restoration. Forecasts stayed disabled. Live district refresh and four model-fitting tests were not run in that release check.

```powershell
.\.venv\Scripts\python.exe -m unittest discover -v
Set-Location frontend
node --test src/*.test.js
npm.cmd run lint
npm.cmd run build
```

Tests isolate temporary databases and do not add fixture records to the local ledger.

### Browser release check

After building the frontend, open a separate terminal at the repository root and run the API on loopback with a new temporary ledger:

```powershell
$env:BHOOMINTEL_DB = Join-Path ([System.IO.Path]::GetTempPath()) ("bhoomintel-smoke-" + [guid]::NewGuid() + ".sqlite3")
.\.venv\Scripts\python.exe -m uvicorn predict_risk:app --host 127.0.0.1 --port 4192 --no-proxy-headers
```

Open [the isolated tracker](http://127.0.0.1:4192/?tracker=1). Confirm it starts empty. In this test-only ledger, create or import a project with a Survey target four days ago, a Declaration target two days ago, and a full handover target three days ahead. Use a report from three days ago with both milestones explicitly open and possession below the total. On Overview verify one entry in each category: Survey confirmed overdue, Declaration outcome unverified, and full handover due soon. Check that each entry shows its own deadline, the dated report and source, the distinct evidence gap for Declaration, and a next action.

Use **Review in tracker** and mark the project’s alerts reviewed. Append a report dated today that confirms Declaration is still open. Verify the move to confirmed overdue, the reset review state, and that export retains both reports. If importing, verify duplicate import is rejected.

Stop the API and use Reconnect to check the stale-data warning and disabled writes. Verify that the Evidence Lab still opens in the loaded tab. Restart with only the Uvicorn command so the temporary database path stays the same, then check that Reconnect clears the warning and Model checks explains why forecasts are unavailable. Stop the smoke API and close its terminal when done.

### Kozhikode notice-first follow-up

The Evidence Lab includes a separate [Kozhikode screening snapshot](frontend/src/kozhikodeDeclarationScreening.json) selected from 2024–2025 archive entries with Section 11(1) or preliminary notification in their titles. It retains unresolved cases and groups the byte-identical Mavoor repost. Source URLs, PDF pages and edition hashes are recorded. Differently titled and unarchived notices are outside this selection.

Of nine proceedings, one matched an on-time declaration (Balussery Road addendum), seven are unresolved and one was excluded for ambiguous notice scope. At the 30-day checkpoint, two observations qualify by Gazette date and one by district listing date. No proceeding pairs an eligible observation with a matched declaration. No probabilities or verified full handover outcomes are reported.

### Alappuzha notice-first follow-up (21 December 2026)

The [Alappuzha screening snapshot](frontend/src/alappuzhaDeclarationScreening.json) includes all five 2024–2025 entries in the bundled district archive with titles containing “11(1)” or “preliminary notification”, after excluding titles that already identified extensions or objections. Inspecting the PDFs showed that four more were extension orders. They remain in the coverage denominator, not in the declaration cohort.

For Kayamkulam–Oachira LC 42, Gazette 1439 (10 April 2025) establishes the notice date and the derived 9 April 2026 unextended baseline. The Form 9 hearing notice explicitly cites that Gazette and was listed on 11 July 2025, before the 10 March 2026 checkpoint. The apparently matching Form 10 is Gazette 2862 for Cheppad–Kayamkulam LC 149, citing Gazette 995, so LC 42 remains unresolved. The snapshot pins the reviewed pages, listing dates, and PDF hashes. Run `node --test src/declarationCoverage.test.js` from the frontend to recheck the selection and chronology.

The Idukki pilot's three labels qualified under its original any-pre-deadline review; none qualifies at the fixed 30-day checkpoint. The single Kozhikode label likewise lacks an eligible observation. The three screens therefore have **zero paired cases** at the Phase 7 checkpoint; they cannot supply a baseline, calibration, Brier score, or lead-time estimate. There is also no verified full-handover cohort.

For handover, the [AH-48 social monitoring report](https://www.adb.org/sites/default/files/project-documents/47341/47341-002-smr-en_0.pdf) is a useful source lead, not a label. The project summary (printed p. 4) describes site handover; the December 2016 status table (printed p. 6) still lists land not handed over. Without a verified original deadline and a reconciled scope, neither record establishes an on-time or late full handover.

## Reproduce the evidence audit

Open [Model checks](http://127.0.0.1:8000/?audit=1), [Delhi timelines](http://127.0.0.1:8000/?delhi=1) or [Kerala extensions](http://127.0.0.1:8000/?extensions=1) after building the frontend.

- Run `python audit_sources.py --check` offline. It compares the public snapshots and indexed metadata with the generated inventory and checks local source PDF hashes where available. After reviewing source changes, run `python audit_sources.py` to rebuild. The two-district historical archive is distinct from the rolling live listings.
- The Delhi crosswalk links annexures I-A and I-B by reviewed village and award, not by serial alone. I-A reports land outstanding in five selected cases. I-B possession intervals are not verified full handover durations. The hand-reviewed mapping is pinned to the report edition.
- Run `python scan_extensions.py` to read public extension PDFs from the archive (network on first run, cached under .notices/orders afterwards). Inspect failures and source pages before accepting changes. The output records the expiry mentioned by an order, not necessarily the first deadline. No completion date is inferred. Multiple orders can refer to one proceeding. Rebuild the frontend after refreshing either snapshot.
- For example, [Kozhikode order 329, p. 2](https://cdn.s3waas.gov.in/s3bd4c9ab730f5513206b999ec0d90d1fb/uploads/2025/09/17587976123359.pdf#page=2) and [order 37, p. 4](https://cdn.s3waas.gov.in/s3bd4c9ab730f5513206b999ec0d90d1fb/uploads/2026/02/17714821868118.pdf#page=4) document successive declaration extensions for the same road. An extension-only sample has no representative on-time comparison group. It cannot estimate a delay rate or train a handover classifier.
- The [national progress report](https://larr.dolr.gov.in/faces/public/rptLandAcqProg2.xhtml) is a potential source of milestone dates, not a verified feed of original plans. The NHIDCL report reviewed locally places target/actual dates under consultancy deliverables, not the adjacent land acquisition columns. Neither supplies training labels here.

After scanning, run `python verify_extensions.py` with the cached PDFs available. This independently re-reads the cited pages with pdfplumber, checks SHA-256, reference, expiry and term, and exits nonzero on discrepancies. It does not establish recall or handover outcomes.

## Gazette publication histories

[Stage history](http://127.0.0.1:8000/?stages=1) uses the archived Kerala preliminary-notice and declaration listings. Run these commands from the project root with the Python dependencies installed:

    python collect_stages.py
    python stage_history.py --check

The collector retries failures once, caches PDFs locally and checks previously recorded content hashes. Cached files are reused, not re-fetched on every run. Raw PDFs are not required to view the bundled result. The stage builder uses a reviewed citation list keyed by declaration Gazette year and number; new publications require review before inclusion. It checks the initial Gazette number and date against the declaration, extracts the publication date from the masthead, and links an original only on a unique district, date and issue match. PDFium and pdfplumber check the dates. After reviewing changes run python stage_history.py without --check, then rebuild the frontend.

The 114 screened links include 4 duplicate PDFs, 12 without a recognized first-page header, 55 preliminary notice candidates with headers, 12 unselected declaration candidates and 31 selected declarations. These are document counts, not distinct projects. Additional notices, errata or corrections can change scope; 7 flagged rows are excluded from comparisons. Elapsed days measure publication to publication, not delivery, legal compliance or possession. A 365-day split is descriptive only. Cases without observed declarations are missing. Do not use this selected sample as a handover training dataset or a population delay estimate.


## Evidence lab and historical test

[Evidence lab](http://127.0.0.1:8000/?research=1) is a bundled, read-only snapshot. The [overview](http://127.0.0.1:8000/) separately refreshes district listings while the server is running. To reproduce the expanded archive, OCR and experiment from the repository root, install the Python requirements and run npm ci inside frontend including development dependencies, then:

    python archive_notices.py --expand
    python collect_stages.py
    python scan_extensions.py
    python idukki_history.py
    python ocr_evidence.py
    python evaluate_declarations.py --check
    python -m unittest discover

Rebuild the frontend to display updated snapshots. The expanded backfill stores Idukki, Pune and Nashik listing metadata locally, separately from the fixed two-district research sample. Maharashtra award notices do not establish possession. The three reviewed Idukki histories cite eight hash-pinned PDFs; their dates and declared areas were read from Gazette pages, not inferred from OCR confidence. A missing extension order is not evidence that no extension occurred.

OCR uses locally installed Tesseract.js packs, not a remote service. The default scan uses Malayalam and English; use python ocr_evidence.py --languages hin eng for Hindi/English. This changes the review snapshot; rerun the default to restore it. Hindi accuracy has not been evaluated on these Kerala documents. The fallback samples up to two pages per qualifying stage document and three per qualifying extension, not whole files. Raw page renders and OCR text stay under .notices/ocr, outside the public build. Review dates and file references against the original before use. Changes to language models or render settings require refreshing the corresponding cached OCR output.

The declaration experiment fits ridge regression (fixed penalty 5) using only district and cyclical month of the initial notice. For each observed pair it uses only outcomes already published before the initial date, requiring at least five prior cases and representation of the district. The comparison is the median duration of that same training set. Of 31 selected published declarations, seven flagged cases were excluded, leaving 24 histories and 12 retrospective tests. Model mean absolute error was 347.7 days versus 346.4 days for the median. The model is not deployed. The small, selected sample excludes unresolved proceedings, and publication duration is not a handover delay label. Run python evaluate_declarations.py to recompute the bundled test results.

## Expanded publication-duration study

Open [Research](http://127.0.0.1:8000/?research=1) or [Stage histories](http://127.0.0.1:8000/?stages=1). To reproduce from the repository, run:

```powershell
python compare_stages.py --check
python -m unittest discover
```

To recheck source PDFs (network required on first use), run python collect_stages.py, then python expand_stages.py --check. The expansion adds ten Alappuzha declarations and seven preliminary PDFs selected by reviewing form titles and Gazette citations, plus the three reviewed Idukki pairs. The 17 additional sources are pinned in form_sources.json. The two-district parser checks the publication dates and citations with two PDF readers; Idukki uses the separately reviewed, hash-pinned edition. Omit --check to regenerate the evidence first and then the comparison after reviewing any changes.

Of 44 histories, 18 link both PDFs, eight require review and 36 are eligible. Only 21 had five prior published outcomes including one in the same district. No Idukki case met that condition. All models use the same chronological tests; later declarations never supply earlier training outcomes. The new features use the initial notice date, initial document length (an imperfect proxy affected by archival coverage), prior district sample counts and median durations, and the median of the five most recent published intervals. Missing values and scaling use only each training set. Counts are sample counts, not administrative workloads.

Mean absolute errors in days: median 350.3, basic ridge 331.3, expanded ridge 292.6, random forest 329.2. Three raw expanded ridge estimates were negative; after inspecting those results we applied a one-day floor (unbounded MAE 294.8). This is exploratory, not an untouched validation set. Published pairs omit unresolved cases and overrepresent shorter completed intervals near the archive cutoff. Do not use these estimates to classify projects as late or to infer handover risk.

## Declaration deadline pilot

The [Evidence lab](http://127.0.0.1:8000/?research=1) reports a separate, read-only pilot for the three previously reviewed Idukki proceedings. The target is Gazette publication of a Section 19(1) declaration by the original Section 19(7) statutory deadline, inclusive. It is not a promised project date, a legal compliance determination, or a handover outcome.

- **Thankamani (C7-4799/2023):** Gazette 2916 anchors the original statutory baseline. The 3 January 2025 hearing notice (PDF p. 1) cites the same case file and Gazette. The 28 April 2025 declaration was on time against the derived 10 September baseline; no case-specific expiry or revision was verified.
- **Ramakkalmedu (C7-5040/2023):** Gazette 3101 (PDF pp. 1–2) records the original 10 September 2025 deadline and a six-month extension to 10 March 2026. Gazette 3381 (PDF p. 1) cites the original notice and establishes publication on 22 September 2025.
- **Pappootty Hall (C7-5258/2023):** Gazette 3990 (PDF pp. 1–2) records the original 9 December 2025 deadline and a twelve-month extension to 9 December 2026. Gazette 3018 (PDF p. 1) cites the original notice and establishes publication on 9 November 2026.

The extended dates are calculated from the terms in the orders; they do not replace the original targets. For Thankamani, the unextended baseline uses the same district convention shown in those orders: twelve calendar months from the preliminary Gazette publication, ending the day before the anniversary. The date printed on a signed order is not used as its availability date. Gazette mastheads provide publication dates; district listing dates are retained separately. Requiring district listing dates for availability excludes the two extension-based rows because both district copies were listed after their original deadlines. Availability in the Gazette does not establish when the district website carried the file.

**Coverage:** 3/3 declaration candidates meet the Gazette-based evidence rule (1 on time, 2 late against the original deadline, 0 unresolved, 0 excluded). Both late cases published within the documented extension. The district-only check retains 1/3 (2 excluded). All 3/3 handover candidates are unresolved and excluded: this batch establishes neither original handover deadlines nor full possession outcomes. A selected batch of published declarations cannot estimate a delay rate.

To reproduce the review, follow the page links in the Evidence lab and compare the editions against [the Idukki PDF manifest](idukki_sources.json) and [the hearing notice pin](frontend/src/declarationCohort.json). Verify hashes with `Get-FileHash`, and compare the proceedings references, Gazette issues and dates on each cited page. Run `node --test src/declarationCohort.test.js` from the frontend to check chronology and the availability sensitivity. The cohort never feeds the ledger or its classifiers.

### Idukki follow-up (20 December 2026)

The Evidence lab now reports the original three cases plus three candidates found through the [Idukki acquisition archive](https://idukki.nic.in/en/document-category/land-acquisition/). The new [screening records](frontend/src/declarationScreening.json) pin notice and context PDFs by SHA-256 and link to the reviewed pages.

- **Mankulam:** Gazette 308, PDF pp. 1–2, establishes the Section 11(1) publication on 24 January 2026. The derived unextended baseline is 23 January 2027. The July 2025 permission order is linked by file number but predates the notice. No matching declaration or post-notice observation was verified in the reviewed sources. This case is unresolved, not late.
- **Peermade hospital and Mariyil Kalungu:** the district files provide signed Section 11(1) copies, not verified Gazette publication dates. An earlier Collector order for Peermade and a later award citing a declaration Gazette for Mariyil supply follow-up leads, not substitutes for the missing dates and records. Neither case receives a deadline label.
- **Ramakkalmedu:** an approval of the draft rehabilitation and resettlement package (PDF p. 1, listed 21 August 2025) cites the same file and Gazette 2918. It qualifies without the later district repost of the extension. The [cohort record](frontend/src/declarationCohort.json) preserves both the observation and the separately dated extension.

**Coverage:** 6 screened; 3 labeled (1 on time, 2 late against original dates), 1 unresolved, and 2 excluded for unverified deadline anchors. The district-only availability check now retains 2 of the 3 labels; Pappootty Hall still depends on timely Gazette publication for its observation. No verified full handover outcomes or original handover deadlines were added. To collect handover evidence in the ledger, enter a real project only when an original handover target and source can be recorded; append dated reports and cite the document establishing full possession or explicitly incomplete possession beyond the target. Keep the award and declaration dates separate from handover.
