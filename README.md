# BhoomIntel

Local acquisition monitor. Use only non-confidential project-level records. Default mode trusts local users; optional accounts are described below. No encryption at rest or tamper-proof audit guarantees. Keep both services on loopback. No government credentials are needed.

## Run

From this folder, in separate PowerShell terminals:

```powershell
python -m pip install -r requirements.txt
python -m uvicorn predict_risk:app --host 127.0.0.1 --port 8000
```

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

To enable named access, run python accounts.py NAME editor in an interactive terminal, choose a unique password, then repeat with other names and role viewer as needed. Reusing a name replaces its role and password. Restart the backend and use the same-origin built app on 127.0.0.1:8000, not the Vite development server. The browser prompts for HTTP Basic credentials. Protect .operators.json with OS permissions. Do not expose HTTP Basic over an unencrypted network. The local mode is not a public deployment. Viewer writes are denied; each saved report logs the account or local identity in its transaction. Legacy reports have no actor.

## Local ledger

Choose Track on a public record or use Add project. Verify the total area **to acquire** and record the original handover deadline, start date and source. One reference per project; use progress updates rather than creating duplicate references. Progress and handover dates are dates of evidence, not upload dates. All percentages are 0–100. Possession is cumulative in hectares. Report full possession with its actual date. A final report alone cannot establish what was knowable before the deadline.

History is appended in acquisitions.sqlite3 (override BHOOMINTEL_DB). Export history as JSON before switching machines. Import accepts a JSON array of objects with plan and observations matching POST /api/acquisitions in the API docs. Duplicate references or bad records reject the batch. Export includes filtered records only; import does not preserve database IDs or upload timestamps. POST requests require X-BhoomIntel: local, a browser request guard, **not authentication**.

The tracker checks deadlines against the current date in India. A past deadline with no later report requires verification, not an assumed miss. Pace uses the last report and a straight-line plan, not an ML probability. Alerts are in-app only (refresh on focus and every minute); they include deadlines within seven days. Compare states, districts and deadline quarters using known handover outcomes only.

Optional plan fields: families, latitude and longitude (supply both coordinates or neither), and targets keyed by Notification, Survey, Objections, Declaration or Compensation. For every planned stage, every observation must include the same key under milestones, with an actual date or null if explicitly still open. Observations can include pending approvals as approvals. Only open projects with supplied locations appear on the optional OpenStreetMap view. Opening the map requests tiles for the viewed area from a third party.

Separate exploratory logistic classifiers use pre-deadline reports for each milestone and handover. Completion or a report still open after the target establishes an outcome. Projects have equal total weight. A chronological holdout reserves the newest fifth by first report date (including ties); training outcomes must be known before that split. At least 50 eligible projects, 30 train, 10 test, both classes in each and a better Brier score than the historical training rate are required. The latest eligible report at or after the split drives each open forecast. Models refit on reads. Repeated holdout use, incomplete reporting and selection bias limit conclusions; independent calibration and validation are still needed. No synthetic records enter this pipeline.

## Verify

```powershell
python -m unittest discover -v
Set-Location frontend
node --test src/*.test.js
npm.cmd run lint
npm.cmd run build
```

Tests isolate temporary databases and do not add fixture records to the local ledger.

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
