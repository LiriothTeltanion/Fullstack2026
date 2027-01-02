# README Visuals

<div align="center">

<img src="folder-pulse.svg" width="100%" alt="Animated learning pulse">

<img src="progress/readme-9453d23d46.svg" width="100%" alt="Progress card for Readme">

</div>

SVG illustrations shown in the repository READMEs. Every file listed in
[`visual_manifest.json`](visual_manifest.json) records its SHA-256 hash, dimensions,
alt text, motion behavior and privacy review; `npm run verify:visuals` checks them.

## Section illustrations

The root README retains one animated hero. Its seven [illustrated lessons](lessons/)
have a separate limit: one named animated SVG per concept, plus its matching
static SVG for reduced motion. Every file stays under 12,000 bytes. Neither
the pictures nor their animations require scripts or external media.

The static layers carry the concepts: Fibonacci numbers, an editable grid,
a keyboard event, an order total, the local server, decimal precision and
reading direction. The animated overlays show the action described in each
manifest entry. These illustrations do not replace screenshots of the apps.

## Contents

- [`days/`](days/) — per-day overview maps, starting with Week 1 Day 1.
- [`hero/`](hero/) — the root README banner, twelve-week journey map and technology constellation.
- [`visual_manifest.json`](visual_manifest.json) — source and review data for each visual.
