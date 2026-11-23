# StudyShelf English: EN and VI presentation delivery

Files: `output/StudyShelf-English-EN.pptx` and `output/StudyShelf-English-VI.pptx`.
Each deck has 16 main slides and 8 appendices. Text, tables, charts and diagrams
are editable. Product interface views are screenshots. Speaker notes explain
the claims and include source paths and links in the deck language.

## Evidence boundaries

- Application source reviewed at local revision `627125c`.
- Historical test counts come from `docs/PR11-FIX-HANDOFF.md`: 171 backend and
  109 frontend tests in the documented scope. They were not rerun for this deck.
- Historical algorithm timings come from the 20-row recommendation CSV.
- The worked example was executed directly against the current recommendation
  module using the project's 32-edition CSV. Its exact result is retained in
  `assets/worked-example.json`.
- UI images were captured from current React components with local intercepted
  demo API responses. Docker was stopped. These are not proof of a live database,
  real payment or publicly available deployment. The EN deck retains the product's
  current Vietnamese UI, with English explanations.
- Financial numbers are explicit planning assumptions. The 12-month sequence is
  60, 90, 130, 170, 210, 270, 350, 480, 620, 750, 850 and 1,000 orders.
  Revenue is orders × VND 350,000. Operating profit is orders × VND 85,000 minus
  VND 14 million/month. Marketing is already included in fixed costs.
- No fabricated surveys, learner outcomes, partnerships or legal certification.

## Rebuild

The user-requested PPTX skill is retained in `.agents/skills/anthropic-pptx`, from
revision `2c5958ecac7cee2b583967a2c4981d0f4a75c579` of the upstream repository.
See `.agents/ANTHROPIC-SKILLS.md` for provenance and bounded review.

From the repository root, install authoring dependencies if absent:

```powershell
npm install --prefix tmp/deck-build --no-package-lock --no-audit --no-fund pptxgenjs@4.0.1
node docs/submission/slides/build-decks.cjs
```

Validate each deck with the downloaded skill, using a Python environment with
`lxml` and `defusedxml`:

```powershell
python -X utf8 .agents/skills/anthropic-pptx/scripts/office/validate.py docs/submission/slides/output/StudyShelf-English-EN.pptx
python -X utf8 .agents/skills/anthropic-pptx/scripts/office/validate.py docs/submission/slides/output/StudyShelf-English-VI.pptx
```

The supplied PDF and old Markdown deck are preserved. Neither was overwritten.
