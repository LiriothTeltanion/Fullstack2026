# Changelog

Notable repository-presentation, quality-tooling and release changes
are recorded here. Curriculum exercise history remains visible; this changelog
does not reinterpret early work as production-ready code.

## [Unreleased]

### Added

- Gave each of the 277 exercises its own icon and a picture taken while it runs, on the showcase cards and in the source library. Exercises that move play a recorded clip on hover, on keyboard focus or in the middle of a phone screen. A "Moving previews" button and the reduced-motion setting stop the clips.
- Added `tools/previews`, which takes those pictures and clips from the real demo pages.
- Added a 70-second film of twelve exercises running, with the name and icon of each one. It is the main picture of the README and plays in the header of the showcase, where each icon jumps to its exercise.
- Added an address to every showcase card, such as `#w08-d4-calculator`, that opens the main screen with that card highlighted.
- Added English, Spanish and Hebrew project links and Linktree to the README, exercise showcase and source library footers.
- Linked three browser exercises to their source and expected results in the README. Added direct Spanish and Hebrew navigation and checks against the demo registry.
- Added a runnable entry point for each of the 277 exercise folders, including 65 Python labs, 75 web labs, 88 React and TypeScript clients, and 49 database, Node and capstone activities.
- Connected the source reader to the matching demo, including nested files. Preserved original pages and the ten inline previews.
- Added a build-time coverage check and a test for missing, duplicate or mismatched demo links.

### Changed

- Recorded the previews again in real time, with the mouse pointer, typing and smooth movement. Text exercises now show the input being typed, the click on Run and the output appearing. Their source code follows.
- Every exercise link in the README opens the main screen at that exercise.
- Took the README pictures of the site again with the new icons and previews.

### Fixed

- "Open original" in the web lab stays on the same host instead of a Netlify copy that can lag behind. The site export now includes nine original pages that were missing.

### Removed

- Stopped publishing local planning notes, review records, generated audit
  reports and the README generator. They stay on Kevin's machines; earlier
  commits keep the published history.
- Removed the generated folder-guide blocks from folder READMEs while keeping
  their folder pulse and progress card images. Folders that only had the
  generated block now list their contents.

### Added

- 2026-12-21 09:27 Asia/Jerusalem · Add weather and story sign-in captures to the [browser gallery](README.md#from-a-browser-exercise-to-a-react-app). Show each of the four exercises in its own guide.
- Added the Week 4 Day 5 daily challenges (Gifs and Promise.all()) and the
  Week 14 Day 7 Search Book App, with READMEs and progress cards. The showcase
  now lists 264 exercises.
- Added solutions, READMEs and progress cards for every remaining course
  exercise in Weeks 1-14, optional ones included (133 exercises), plus index
  READMEs for every project subfolder. The showcase now lists 261 exercises
  and 50 live demos.
- Added Weeks 13 and 14 and a ready-to-fill folder for every course exercise I
  haven't done yet, optional Gold, Ninja and remote ones included (133
  folders, 35 new days). The showcase counts what is still to do.
- Added `index.html`, an exercise showcase for the Netlify site built from the
  READMEs by `tools/build_showcase.py`, plus a 404 page and `netlify.toml`.
- Added source-safe Week 1 Day 1 evidence records and focused regression suites
  for Exercises XP 1–9, XP Gold 1–2, and XP Ninja 1–5.
- Added a separate local-behavior audit and five regression tests for the
  existing Daily Challenge without claiming current official DI alignment.
- Added one accessible, reduced-motion Day 1 evidence map that distinguishes
  verified repository behavior from unverified learning and Octopus state.

### Changed

- The showcase now lists all fourteen weeks day by day, with finished
  exercises and dashed cards for the ones still to do, plus Done and To do
  filters. The root banner shows Weeks 1-14.
- Rewrote the Week 1–6 READMEs in my own voice: what I built, how it works and
  what I learned, taken from the code, with real sample outputs.
- Moved the generated catalogs to `reports/catalog/`, renamed the README
  visuals folder to `assets/readme/hero/` and gave its SVG files neutral names.
- Gave every README one shared layout, modeled on the Coffee Shop Menu Manager:
  exercise READMEs use a kind title, the folder pulse and progress card, How to run,
  The challenge, Tests (when they exist), What I learned and the same author block;
  index READMEs list their contents. Examples were checked against the code.
- Added progress cards for Weeks 7–12.
- Renamed `tools/nova_quality_gate.py` to `tools/quality_gate.py`.
- Rewrote the READMEs in plain, shorter English (about a quarter shorter or
  more), fixed examples that no longer matched the code, and renamed
  lowercase `readme.md` files to `README.md`.
- Renamed `nova-folder-pulse.svg` to `folder-pulse.svg`.
- Translated the Week 2 Day 4 exercises README to English and pointed old
  repository links at `github.com/LiriothTeltanion`.
- Synchronized the root, Week 1, Day 1, Exercises, XP, Gold, Ninja, and Daily
  guides around the same dated evidence boundary while preserving the July 2026
  readiness metrics, explanatory text, and underlying generated assets as
  explicitly historical material.
- Simplified the Ninja implementation to beginner-readable functions, separated
  the terminal and launcher exercises, retained predictions as comments, and
  replaced the fixed attempt cap with a documented blank-line exit.
- Revised the living Day 1 evidence map in place so eight README consumers show
  Ninja as repository-verified and Daily as locally tested but officially
  unverified; learning and Octopus states remain unverified.
- Reworked that shared Day 1 map into a visible twelve-second learning-signal
  sequence with concept waypoints, evidence-card confirmations, and a manual
  next-action cue while preserving a complete reduced-motion static view.
- Removed the ten legacy animated-SVG placements from the five current Day 1
  guides because those older assets do not implement the current accessibility
  and reduced-motion contract; the files and historical text remain preserved.
- Replaced six additional legacy Ninja and Daily image placements with preserved
  asset links inside historical sections, preventing stale heuristic graphics
  from competing with the current evidence map.
- Extended the visual contract to validate manifested nested SVGs, including
  their XML, dimensions, view box, privacy, reduced-motion behavior, and freedom
  from unmanifested SVG companions in the same current consumer guide.
- Added a forward narrative-motion contract so every manifested graphic carries
  an explicit motion classification and narrative assets declare their purpose
  and browser QA instead of regressing to barely perceptible or decorative motion.

- Migrated the root linter from deprecated ESLint 8 configuration to ESLint 10
  flat config with the supported typescript-eslint 8 toolchain.
- Replaced the separate TypeScript parser/plugin declarations with the current
  `typescript-eslint` package and kept the verified 65-finding curriculum
  baseline stable for a later source-aware learning pass.
- Aligned the declared Node.js engine range and Node type definitions with the
  supported ESLint 10 runtime used by the protected Node.js 24 CI job.
- Added a bounded semantic TypeScript check for the strict Union Type Validator
  project and aligned the NOVA generator and repository-contract tests with the
  new toolchain.

### Fixed

- Fixed known bugs in Weeks 1-6: the Morse translator JSON, the two-pointer pair
  search, list hiding in Week 3 Day 2, the moving box, literal 
 in two pages,
  input validation in several Python exercises, Windows console encoding, and
  exercises that wrote files into tracked paths.
- Corrected the Day 1 XP arithmetic explanation to `(99**3) * 8 = 7762392` and
  enforced the supplied strict roller-coaster boundary where 145 cm is not over
  145 cm.
- Made the Day 1 XP Gold season helper reject months outside 1–12 and return the
  exact plain-text season names expected by the supplied exercise behavior.
- Corrected the Ninja text count from 452 formatting-dependent characters to
  445 characters in one continuous logical string and removed decorative console
  output that failed under a Windows CP1252 stream.
- Repaired the Daily Challenge's nondeterministic shuffle doctest so it verifies
  preserved length and characters instead of one random permutation.
- Matched the Daily Challenge boundary test to the documented 9, 10, and 11
  character cases, normalized its authorship metadata, and recorded a sanitized
  read-only comparison confirming alignment with the current official prompt.

### Security

- Resolved `eslint-config-prettier` to the patched 10.1.8 line after reviewing
  the 2025 supply-chain advisory that affected 10.1.6 and 10.1.7.
- Removed the legacy global `minimatch` and `brace-expansion` overrides so the
  ESLint 10 dependency graph receives its declared patched major versions.

### Validation

- Six focused XP Gold tests verify exact repeated output, all twelve month
  mappings, seasonal boundaries, invalid direct values, interactive retries,
  and exact plain-text season output.
- The XP and XP Gold subtotal passes 16 focused tests: ten for Exercises XP and
  six for XP Gold.
- Seven Ninja tests verify PATH and launcher explanations, ten predicted boolean
  outputs, the normalized text count, case-insensitive A rejection, and strict
  longest-record behavior.
- Five additional tests and six doctest examples protect the existing Daily
  artifact while its official source alignment remains unverified.
- The Day 1 focused checkpoint now contains 23 requirement-aligned XP, Gold, and
  Ninja tests plus 5 local-only Daily regression tests.
- Seven timed browser frames show 1.2712% to 8.6598% pixel change between
  consecutive motion checkpoints; desktop, 390-CSS-pixel mobile, light, dark,
  grayscale, and forced reduced-motion renders remain complete and legible.
- Repository structure passes for 890 indexed files and 275 indexed directories,
  including exact-case links, deterministic catalogs, source-safe intake,
  display titles, privacy, and the expanded visual contract.
- The complete local suite passes 4 JavaScript tests and 65 Python tests (69
  total); `npm audit` reports zero known vulnerabilities; and the strict
  no-write NOVA Quality Gate reports zero errors and zero warnings across 863
  scanned files.

- ESLint 10.9.1 discovers the same 65 inherited findings as the pre-migration
  baseline: 39 explicit `any`, 22 unused variables, three constant conditions,
  and one debugger statement.
- The protected CI workflow now verifies that exact ESLint baseline, formatting,
  dependency audit, and the TypeScript semantic anchor on every pull request.
- A generator regression test keeps the canonical flat config, dependency
  defaults, Node runtime contract, and protected CI workflow synchronized.
- The native TypeScript 7.0.2 CLI with Node.js 24 definitions passes the strict
  semantic anchor without emitting files; ESLint remains isolated on the
  separately pinned TypeScript 6.0.2 compatibility package.

### Known limitations

- TypeScript 7 lint parsing remains deferred because typescript-eslint 8.68.0
  currently documents support for TypeScript versions below 6.1.0; only the
  bounded semantic anchor uses the native TypeScript 7 CLI.

## [1.2.0] - 2026-08-24

### Added

- Extended the canonical learning structure to all twelve course weeks while
  labeling Weeks 7–12 as scaffolds whose official assignment content remains
  pending.
- Added source-of-truth learning maps, progress and review records, AI handoff
  guidance, contribution instructions, a pull-request template, and personalized
  GitHub Desktop commit guidance.
- Added icon-led display titles for infrastructure, Week, and Day/Remote areas
  without placing emoji in physical Git paths.
- Added a standard-library own-words exercise-intake CLI, strict public queue and
  schema, ignored private batch workflow, atomic imports, privacy validation, and
  ten focused tests.
- Added deterministic structure catalogs and validators for exact paths, links,
  private intake exclusion, public-safe queue records, README visuals, and display
  titles.

### Changed

- Consolidated the conflicting Week 4 and Week 5 casing/path variants without
  deleting coursework, and normalized the Anagram Checker README filename.
- Rebuilt the public landing page as the twelve-week NOVA Course Observatory with
  one reduced-motion-safe animated hero, a static evidence map, and a static
  source-backed technology constellation.
- Reordered the learning queue to verify existing work chronologically from Week
  1 through Week 6 before starting Week 7.
- Replaced a tracked external API credential pattern with an ignored local
  configuration boundary and a safe example file.

### Security

- Added compatible transitive overrides for `brace-expansion` `2.1.4` and
  `js-yaml` `4.3.1` after new high-severity development-tool advisories appeared.
- Confirmed that Git indexes zero `.private/` files and that the public repository
  contains no authenticated Octopus prompt, rubric, quiz, score, attempt,
  submission, credential, or profile data.

### Validation

- `npm ci` installs 127 packages from the committed lockfile.
- `npm audit` reports zero known vulnerabilities.
- Structure verification passes for 879 indexed files, 274 indexed directories,
  32 required foundation files, twelve canonical Week roots, deterministic
  catalogs, privacy boundaries, source-safe intake, visuals, and display titles.
- JavaScript tests pass `4/4`; Python tests pass `29/29`.
- The archive-wide Prettier check passes.
- The strict NOVA no-write gate passes with zero errors and zero warnings across
  1,054 scanned files.
- Desktop, 390-pixel overview, grayscale, and reduced-motion README media renders
  were inspected locally in Microsoft Edge.

### Release verification

- Pull request `#52` merged the reviewed candidate tree into `main` without a
  merge-time content change.
- Pull-request CI and the post-merge `main` NOVA Quality Gate completed
  successfully on GitHub.
- The public GitHub README was inspected on desktop and at a 430-pixel mobile
  viewport; all three primary SVGs loaded from `main`, and the quality badge
  reported `passing`.
- Release gate: publish the annotated `v1.2.0` tag and GitHub Release only
  after the release-finalization commit passes the same `main` quality gate.

### Known limitations

- Repository-wide ESLint still reports the same 65 inherited exercise errors;
  these require source-aware chronological review rather than blanket rewrites.
- The root ESLint 8 toolchain is deprecated and needs a separate reviewed major
  migration.
- Weeks 7–12 remain truthful scaffolds, not claims that official assignments,
  submissions, execution evidence, or learning mastery are present.

## [1.1.1] - 2026-07-18

### Security

- Pinned transitive `minimatch` resolution to the patched `9.0.7` or newer
  line, closing the high-severity development-tool ReDoS alerts reported after
  the 1.1.0 publication without changing curriculum runtime behavior.

### Validation

- `npm audit` reports zero known vulnerabilities.
- JavaScript/TypeScript anchor tests, Python tests, Prettier and the NOVA strict
  quality gate remain green.

## [1.1.0] - 2026-07-18

### Fixed

- Restored the root `README.md` as the intended public GitHub landing page by
  replacing the conflicting `.github/README.md` with
  `.github/INTERNAL_GUIDE.md`.
- Updated the NOVA README generator so future documentation runs do not recreate
  the conflicting file.
- Added a repository-contract test covering the public landing page and aligned
  version surfaces.
- Reframed the `92.0%` readiness score and `14` test files as dated audit
  evidence instead of silently presenting the older report as live state.

### Changed

- Synchronized the repository presentation version from `1.0.0` to `1.1.0` in
  `package.json`, `package-lock.json`, the public README and internal guide.
- Applied the existing Prettier configuration to the 40 JavaScript/TypeScript
  files that previously failed the archive-wide formatting check.
- Corrected ESLint environments for browser exercises and CommonJS JavaScript
  without rewriting their learning logic.
- Applied ESLint's safe automatic fixes and removed four unnecessary selector
  escapes without changing their runtime values.

### Validation

- `npm ci` completes from the committed lockfile.
- The NOVA strict no-write quality gate passes with `0` errors and `0` warnings.
- JavaScript/TypeScript anchor tests and Python tests pass.
- The archive-wide Prettier check passes.
- Local README and guide references resolve successfully.
- `git diff --check` passes.

### Honest remaining lint backlog

ESLint now reports **65 errors in 21 files**, reduced from 174 without hiding
real learning debt:

- 39 `@typescript-eslint/no-explicit-any` findings require type-design judgment;
- 22 `@typescript-eslint/no-unused-vars` findings may involve instructional or
  HTML-invoked functions and need exercise-by-exercise review;
- 3 `no-constant-condition` findings may be intentional loop demonstrations;
- 1 `no-debugger` finding belongs to an explicit DevTools debugging exercise.

These findings are intentionally not silenced or mechanically rewritten in the
1.1.0 release.
