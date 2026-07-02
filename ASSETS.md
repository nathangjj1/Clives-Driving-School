# ASSETS.md — Art Brief & Placeholder Tracker

This is the living request list for every image/audio asset the game wants.
Drop a finished export over the listed path (same filename, same dimensions)
and it appears in-game with **no code changes**. Everything falls back
gracefully if a file is missing.

**Status key:** ✅ user-supplied · 🟧 placeholder shipped · ⬜ not yet needed (listed for planning)

---

## Supplied (from `Inspiration/`)

| Status | Path (in repo) | Source | Usage |
| --- | --- | --- | --- |
| ✅ | `public/textures/clive-portrait.jpg` | supplied (copied from `Inspiration/Clive/Clive Headshot.jpeg`) | Dialogue portrait beside Clive's text box — **wired in M4** |
| ✅ | `public/textures/clive-face.png` | supplied (copied from `Inspiration/Clive/cliveface.png`) | Face texture on the front plane of 3D Clive's head (wired in M6) |
| ✅ | `public/textures/ui/title-screen.jpg` | supplied (copied from `Inspiration/Game Menu/Clives Driving School Image.jpeg`) | Title-screen hero image on the opening menu — **wired** |

## UI (needed from Milestone 4 onward)

| Status | Path | Size | Format | Purpose |
| --- | --- | --- | --- | --- |
| ⬜ | `public/textures/ui/badge-clive-approved.png` | 512×512 | PNG, transparent | "CLIVE APPROVED" badge — awarded for the glass-smash escape. Big, celebratory, rubber-stamp energy |
| ⬜ | `public/textures/ui/star.png` | 128×128 | PNG, transparent | HUD/results star (filled; game dims it for empty state) |

## Showroom & forecourt textures/posters

| Status | Path | Size | Format | Purpose |
| --- | --- | --- | --- | --- |
| 🟧 | `public/textures/forecourt/sign.png` | 1024×128 | PNG or JPG | Illuminated signage strip above the forecourt facade (placeholder: blue canvas with "CLIVE'S APPROVED MOTORS" text). Ref: `Inspiration/Showroom/Front entrance and signage.jpg` |
| ⬜ | `public/textures/showroom/poster-most-powerful-letter.png` | 1024×512 | PNG or JPG | Dark feature-wall poster: "THE MOST POWERFUL LETTER IN THE WORLD" (ref: `Inspiration/Showroom/The M Power Corner.jpg`) — needed at M5 |

## Audio

In-code synthesized placeholders shipped in M3 — the game checks each path
below at startup and uses the file if present, synth otherwise.

| Status | Path | Format | Purpose |
| --- | --- | --- | --- |
| ⬜ | `public/audio/engine.mp3` | MP3/OGG, loopable | Engine loop, pitch-shifted with speed (wired in M6 audio pass) |
| 🟧 | `public/audio/glass-shatter.mp3` | MP3/OGG | Glass panel smash (placeholder: synth noise + pings) |
| 🟧 | `public/audio/cheer.mp3` | MP3/OGG | Clive's triumphant cheer for the glass-smash win (placeholder: synth ta-da) |
| 🟧 | `public/audio/wince.mp3` | MP3/OGG | Crash/wall-hit wince (placeholder: synth thud) |
| 🟧 | `public/audio/ui-click.mp3` | MP3/OGG | Menu/UI click (placeholder: synth blip) |
| ✅ | `public/audio/game-start.mp3` | MP3/OGG | Title-screen **Play** button sting (copied from `Inspiration/Audio/gamestart.mp3`) — **wired** |

---

*Milestone 1 note: no image assets are used yet — the sky, ground and lighting
are fully procedural. This brief grows as each milestone lands; sizes above are
requests, not hard limits (power-of-two preferred for textures).*
