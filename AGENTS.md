# BhoomIntel contributor guide

Applies to this repository. Read [PLAN.md](PLAN.md) for the current phase and [README.md](README.md) for setup, source references, and reproduction commands. Update progress when the evidence changes; implementing an evaluator does not mean validation is complete.

## Working in this project

- Keep BhoomIntel runnable from a clean checkout on loopback, without paid services, government credentials, or a private database. Hosting and external integrations are separate from the local release.
- The backend entry point is [predict_risk.py](predict_risk.py). [acquisitions.py](acquisitions.py) handles the local ledger, [desk.py](desk.py) handles public notice monitoring, and [validate_deadlines.py](validate_deadlines.py) is the offline deadline evaluator. The React/Vite app lives in [frontend/](frontend/).
- Reuse existing data validation and UI conventions. Preserve existing records and API behavior unless the task explicitly changes them. For ledger or import changes, check invalid inputs, repeat submissions, and data created before the change. Use temporary databases for testing; never add fixtures to the real ledger.

## Data and forecast rules

- Use real, non-confidential evidence in the app. Synthetic fixtures belong only in isolated tests and must never enter public snapshots, the live ledger, or research cohorts.
- Keep notice-to-declaration duration, declaration deadline outcomes, full land handover, and construction completion separate. Preserve original and revised targets separately. A project with no verified outcome is unresolved, not late or on time.
- For new evidence, record a stable proceeding reference, source URL and page, document edition or hash where available, and the date the information was available. Keep publication and district listing dates separate. OCR matches, document titles, and extension orders are leads, not standalone proof of handover.
- Do not use later observations as earlier model inputs. Evaluate with chronological splits, keep related proceedings together, and compare against a baseline on the same cases. Keep research outputs separate from live scores. If validation or coverage is insufficient, display why the probability is unavailable instead of substituting a number.

## What belongs in Git

| Commit | Keep local |
| --- | --- |
| App and tooling source, tests, docs, migrations if any, dependency manifests, and lockfiles | Installed dependencies and virtual environments (`node_modules/`, `.venv/`, `.pdf-tools/`) |
| Small, reviewed public evidence snapshots and source manifests needed by the app, tests, or reproducibility (e.g. `history/*.json` and the reviewed JSON in `frontend/src/`) | Private records, credentials, operator files, `.env` files, live SQLite databases and sidecars, and database backups or ledger exports |
| Intentional app assets and sanitized example config with placeholders | Build output, logs, caches, raw PDF/OCR downloads, scratch screenshots, and retired demo files |

Follow the [root ignore rules](.gitignore) and [frontend ignore rules](frontend/.gitignore). Ignore rules do not protect files already tracked; review the diff for secrets and private data. Raw reports stay local; use source links and edition pins for reproducibility. Do not blanket-ignore JSON: some generated evidence snapshots are intentional inputs and should be updated with their producer and verification results when relevant.

## Commit workflow

1. Check `git status --short` and inspect the diff before editing or staging. Preserve unrelated work and existing staged changes.
2. When a commit is requested or part of the agreed task, stage specific paths and only the changes that belong to it. Avoid `git add .` in a dirty tree. If the same file contains unrelated edits, stage only the relevant hunks. Do not force-add ignored files by default.
3. Review `git diff --cached --stat`, `git diff --cached`, and `git diff --cached --check`. If unrelated changes are already staged, keep them out of your commit without resetting someone else's index. Use a short, descriptive commit message and verify the committed paths and remaining status afterward.
4. Keep commits local unless the user requests a push or publication. Do not rewrite existing history, discard changes, or change remotes without authorization.

## Verification

Run the checks relevant to the change. For a full check from the repository root with dependencies installed:

```powershell
python -m unittest discover -v
Push-Location frontend
try {
    node --test src/*.test.js
    npm.cmd run lint
    npm.cmd run build
} finally {
    Pop-Location
}
```

For evidence or model changes, run the relevant verification or `--check` commands in the README and review the changed sources and outputs together. For user-visible changes, exercise the affected workflow in the local app. For docs-only changes, verify links, commands, and the diff; a full app build is unnecessary. Report what actually passed and what could not be checked.
