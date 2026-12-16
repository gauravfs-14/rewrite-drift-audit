# Design notes

## Design Read

Reading this as: a research companion page for reviewers and researchers who want the finding in under a minute and then the data, with a proofreader's-desk language (track changes, carets, strike-through, margin notes), leaning toward cool ink neutrals, one editor's red, IBM Plex Sans with Plex Mono for figures, and restrained motion.

## Dials

- DESIGN_VARIANCE: 6 (asymmetric hero and findings grid, left-aligned long text, but a research page keeps a steady reading column)
- MOTION_INTENSITY: 3 (one fade-and-rise on load, dots slide between selections, everything else is hover and focus)
- VISUAL_DENSITY: 5 (a data page: the main instrument is dense, the prose around it is not)

## Direction

- Product: a companion page for a paper that audits how LLM rewriting changes stance, reasons and values, with aggregate data and an interactive view of each writer's failure profile.
- Character: exact, sceptical, dry.
- World: an editor's desk with a proof in front of you: cool paper, ink-grey type, margin notes, and a single red pencil for corrections.
- Moments: the failure-profile instrument (pick a writer and a prompt rung, read the shape of what went wrong and how many cells could not be audited at all), and the hero proof sheet that shows drift as marked-up copy.
- Signature: the proof mark. A source phrase struck through in red with the rewrite's insertion set in red beside it. It appears in the hero example and once more in the "audit unavailable is not a pass" finding, nowhere else.

## Decisions

- Palette: cool ink neutrals only (page `#F2F5F9` / `#0B0F14`, text `#111827` / `#E9EDF3`). One accent, editor's red (`#B3261E` light, `#FF8E80` dark), checked at AA against every surface it sits on. It marks the selected writer's profile line, the proof marks, and nothing else. Primary buttons are ink, not red.
- Not a leaderboard: the three writers are never sorted, never colored as a rank, and the instrument draws each as a line across four separate scales. Lines are not a score.
- Type: IBM Plex Sans for the interface and headlines at weights 400 and 500, IBM Plex Mono for figures and meta, tabular figures everywhere. No serif, no italic.
- Charts are drawn in SVG with d3-scale and d3-shape from the CSV files in `data/`. Numbers that exist only in the paper text live in `src/content.ts`.
- The paper's own figures sit on a light plate in both themes so their colors stay as published.
- Honesty marks: stance reversal is published for the strongest rung only, so on C0 and C1 the instrument shows the total "not matched" range and says why it cannot split it.
