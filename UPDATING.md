# Updating the companion

1. Run `scripts/sync_from_paper.sh`. It copies the latest `main.pdf` (or a PDF you pass as the first argument), the five source-data CSVs, the figure PDFs from the paper's source folder, re-exports SVG and PNG figures, warns if the paper's `make_figures.py` changed (port it by hand, then update `scripts/upstream.sha256`), and prints `git status`. It refuses an anonymous-check failure while the paper is under review.
2. Review the diff. The two transcribed tables (`data/coverage_table.csv`, `data/c2_profile_table.csv`) and `data/prompt_ladder.json` are typed from the manuscript, so re-check them against the new text.
3. If numbers that appear only in the paper text changed, edit `site/src/content.ts`. Everything else on the site is computed from `data/`.
4. Commit and push to `main`. The site redeploys itself (`.github/workflows/pages.yml`).

## Switching to the named version after review

- Replace `paper/paper.pdf` with the final PDF (run the sync script with that PDF as the argument, and skip the anonymity check with `ALLOW_NAMED=1`).
- Update the authors and note in `CITATION.cff` and in the BibTeX in `README.md` and `site/src/content.ts`.
- Update the "Manuscript under review" wording in `README.md` and the Cite section of the site.
