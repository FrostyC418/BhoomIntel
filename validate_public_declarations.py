"""Evaluate reviewed public Gazette cases without manufacturing ledger fields."""
import argparse
from datetime import date, timedelta
from hashlib import sha256
import json
from pathlib import Path
from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, HttpUrl, PositiveInt, model_validator

from acquisitions import Text
from validate_deadlines import LEAD, evaluate_snapshots

EVENTS = ("objections", "rehabilitation", "extension", "amendment")


class Source(BaseModel):
    model_config = ConfigDict(extra="forbid")
    url: HttpUrl
    page: PositiveInt
    sha256: Annotated[str, Field(pattern=r"^[0-9a-f]{64}$")]
    listed_on: date | None = None


class Gazette(Source):
    gazetted_on: date
    issue: PositiveInt


class ProgressSource(Source):
    kind: Literal["objections", "rehabilitation", "extension", "amendment"]
    gazetted_on: date | None = None
    revised_due: date | None = None

    @model_validator(mode="after")
    def validate_dates(self):
        if not (self.gazetted_on or self.listed_on):
            raise ValueError("An observation needs a verified public availability date")
        if self.revised_due and self.kind != "extension":
            raise ValueError("Only an extension may document a revised deadline")
        return self

    @property
    def available_on(self):
        return self.gazetted_on or self.listed_on


class Proceeding(BaseModel):
    model_config = ConfigDict(extra="forbid")
    name: Text
    reference: Text
    group: Text
    notice: Gazette
    observations: list[ProgressSource]
    declaration: Gazette | None = None

    @model_validator(mode="after")
    def validate_dates(self):
        initial = self.notice.gazetted_on
        if self.declaration and self.declaration.gazetted_on <= initial:
            raise ValueError("The matched declaration must follow the preliminary notice")
        if any(event.available_on <= initial for event in self.observations):
            raise ValueError("Only post-notice documents count as progress observations")
        return self

    @property
    def original_due(self):
        initial = self.notice.gazetted_on
        # Day before the first anniversary, using 28 February for leap-day notices.
        return date(initial.year + 1, initial.month, 1) + timedelta(days=initial.day - 2)


def evaluate(cohort, cutoff, close):
    if cutoff >= close:
        raise ValueError("The cutoff must be before the evaluation close")
    keys = {(case.notice.gazetted_on.year, case.notice.issue) for case in cohort}
    if len(keys) != len(cohort):
        raise ValueError("Duplicate preliminary Gazette issue")

    candidates = []
    early = 0
    for case in cohort:
        due = case.original_due
        anchor = due - LEAD
        if anchor > close:
            continue
        observed = [event for event in case.observations if event.available_on <= anchor]
        publication = case.declaration.gazetted_on if case.declaration else None
        outcome = None
        if publication and publication <= close:
            outcome = (publication, int(publication > due), min(due, publication))
        already_declared = bool(publication and publication <= anchor)
        early += already_declared
        values = None
        if observed and not already_declared:
            kinds = {event.kind for event in observed}
            latest = max(event.available_on for event in observed)
            values = [(anchor - latest).days, *(int(kind in kinds) for kind in EVENTS)]
        candidates.append((case.group.casefold(), anchor, values, outcome))

    result = evaluate_snapshots(candidates, "Kerala Section 19(1) Gazette declaration", cutoff, close)
    return dict(result, protocol="public-declaration-v1", screened_proceedings=len(cohort),
                declared_at_or_before_checkpoint=early)


def verify_editions(cohort, directory):
    from pypdfium2 import PdfDocument
    for case in cohort:
        sources = [case.notice, *case.observations]
        if case.declaration:
            sources.append(case.declaration)
        for source in sources:
            filename = sha256(str(source.url).encode()).hexdigest() + ".pdf"
            path = directory / filename
            if sha256(path.read_bytes()).hexdigest() != source.sha256:
                raise ValueError(f"Edition differs from the reviewed PDF: {source.url}")
            with PdfDocument(path) as pdf:
                if source.page > len(pdf):
                    raise ValueError(f"Invalid page {source.page} for {source.url}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("cohort", type=Path)
    parser.add_argument("--cutoff", type=date.fromisoformat, required=True)
    parser.add_argument("--close", type=date.fromisoformat, required=True)
    parser.add_argument("--pdf-dir", type=Path, help="Verify reviewed editions in a URL-hashed PDF cache")
    parser.add_argument("--check", type=Path, help="Compare the result with a published research snapshot")
    args = parser.parse_args()
    cases = [Proceeding.model_validate(row) for row in json.loads(args.cohort.read_text(encoding="utf-8"))]
    if args.pdf_dir:
        verify_editions(cases, args.pdf_dir)
    report = evaluate(cases, args.cutoff, args.close)
    if args.check and report != json.loads(args.check.read_text(encoding="utf-8")):
        raise SystemExit("Public declaration result differs; review evidence and settings")
    print(json.dumps(report, indent=2))
