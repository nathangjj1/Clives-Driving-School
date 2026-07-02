# Clive's Driving School — Build Plan / Spec for Fable 5

## Context

This is a brand-new project (only an `Inspiration/` reference folder exists so far). The goal is a **3D driving game that runs in a web browser**, built as a comedy game around **Clive**, a hapless BMW sales executive who recently crashed a **Dune Grey BMW iX** through the showroom glass while shuffling cars around the forecourt.

This document is written to be **handed directly to the Fable 5 model as a build spec**. It defines the vision, tech, art direction, architecture, the exact scope of the first iteration, and a roadmap for later content. Decisions already made with the user:

- **Art style:** Stylized low-poly (cartoony, flat-shaded, colourful). Suits the comedy, loads fast, most reliable for an AI to produce well from code.
- **Scope of first build:** A polished vertical slice, not all challenges at once — but it **must** include the "Gone in 60 Seconds" showroom escape (see Challenge B).
- **Story layer:** Light touch — title screen, short narrated text intros with Clive's portrait, funny fail/score lines; one brief intro moment establishing the crash backstory. No heavy cutscenes.
- **Controls/platform:** Desktop keyboard first, plus mobile touch controls.
- **Graphics ownership:** The user is happy to produce/replace graphics. So the first version should use **clearly-labelled placeholder art** for anything not already supplied, and track every placeholder in an `ASSETS.md` so the user knows exactly what to design and swap in.

### What Fable can and cannot produce (important)
- **The car and world are built in code, not supplied as sculpted assets.** Fable procedurally assembles a low-poly iX-shaped SUV and the environments from Three.js primitives. It will *not* generate photoreal `.glb` meshes. This is intentional and correct for the tone.
- **Supplied images are used as 2D art (textures/UI), not converted to 3D.** See "Assets Provided" below for exactly how each is used.
- **Trademark note:** "BMW"/"iX"/kidney-grille/"Hedin Automotive" are real trademarks (the refs are a real dealership). Fine for a personal project; flag before any commercial release and consider renaming (e.g. "Klive's Kars").

---

## Assets Provided (in `Inspiration/`)

**`Inspiration/Clive/`**
- `Clive Headshot.jpeg` — head-and-shoulders photo (glasses, black BMW softshell). **Use as the narrated dialogue portrait** shown whenever Clive speaks before/after a level (portrait avatar beside the text box).
- `cliveface.png` — his face on a **transparent background**. **Use as the face texture mapped onto the front of the low-poly Clive character's head** in the 3D scene.
- `Clive Standing In Showroom.png`, `Clive Standing On Forecourt.png`, `Clive Close Up Standing In Showroom.png` — full-body reference for building the low-poly Clive: **black puffer gilet/bodywarmer over a dark polo, black trousers, dark shoes, glasses.** Reference only (not textures).

**`Inspiration/Showroom/`** (art-direction reference; optionally usable as wall/poster/skybox textures)
- `Front entrance and signage.jpg` — glass-fronted modern showroom, grey/white cladding, illuminated signage, forecourt with parked cars, speed bumps, EV chargers. **Reference for the forecourt + showroom exterior.**
- `The M Power Corner.jpg` — dramatic feature area: dark accent wall reading **"THE MOST POWERFUL LETTER IN THE WORLD,"** track spotlights, cars on the polished tile floor, floor-to-ceiling glass. **This is the room the escape level takes place in.**
- `Customer Waiting Area.jpg` — yellow rug, dark armchairs, wood bar tables/stools, black industrial ceiling, plants. **Reference for the showroom interior dressing.**
- `Top Floor Looking Down to Lower Level.jpg` — two-level layout, upper walkway overlooking the lower showroom floor. **Reference for the multi-level look (optional visual backdrop).**

**Placeholder policy & art brief (`ASSETS.md`):** The user is **skilled with Photoshop and happy to design any images the game needs.** So Fable should treat art as a collaboration:
- For any art *not* supplied (posters, UI icons, badges, skybox, textures, loading art, etc.), ship a **simple, obviously-placeholder** asset so nothing blocks gameplay — always fall back gracefully if a file is missing.
- Maintain **`ASSETS.md` as a proper art brief / request list**: for every image Fable wants, list its **file path, exact pixel dimensions, format (PNG/JPG, transparency y/n), and purpose/description**, and mark whether it's currently a placeholder or user-supplied.
- Reference assets by **stable file paths** so the user can drop a finished Photoshop export over the placeholder with no code changes.
- Group the brief by area (UI, showroom textures/posters, forecourt, badges/icons, loading/title art) so the user can design a polished batch during the polish pass.

This way the first version is fully playable on placeholders, and the user upgrades the visuals by simply replacing listed files.

---

## Vision & Tone

A short, funny, satisfying arcade driving game. Humour comes from **gameplay + text**, not cutscenes. Clive is outwardly a nervous, over-apologetic salesman — but as a *driving instructor* he has a chaotic streak: he secretly **loves** carnage, which drives the escape level's joke. Damage is comedic (glass shatters, cones scatter, a wince/cheer sfx). Keep it clean, silly, quick to pick up.

**Signature running gag:** Clive's showroom crash. The game opens on the backstory, and cracked showroom glass / taped-off panels are a persistent visual callback.

---

## Clive's Voice & Dialogue Style

**All of Clive's dialogue is written in a UK street / roadman register (Multicultural London English).** This is core to the comedy — a BMW *sales exec* who talks like he's from the ends. Every line he speaks (intros, success, fail, the escape reactions) uses this voice. Keep it **light, PG, and self-aware** — playful slang, never slurs or genuinely offensive content.

**Style guide / vocabulary to draw on** (use naturally, don't overload every line):
`wagwan`, `innit`, `fam`, `bruv`, `safe`, `calm`, `peak` (= bad/harsh), `allow it` (= leave it/forget it), `big man ting`, `no cap`, `swear down`, `wallahi`, `gassed`, `moist`, `wasteman`, `mandem`, `the ends`, `bare` (= a lot), `long` (= tedious), `you dun know`, `trust`, `on my mum`, `lickle`, `cold`/`hard` (= impressive), `G`, `menace`.

**Presentation:** Clive's lines appear in the dialogue box beside his **`Clive Headshot.jpeg` portrait**. Keep lines short and punchy (they're subtitles, not paragraphs).

**Example lines per beat (Fable should write in this exact voice):**
- **Intro / backstory:** *"Yo, wagwan — name's Clive, I run tings on this forecourt, innit. Now yeah, I may have lightly redecorated the showroom with a iX… but don't watch that. Today I'm teachin' YOU to drive. Let's move, fam."*
- **Forecourt — success:** *"Safe! Parked up neat, no dramas. Big man ting."*
- **Forecourt — knocked cones:** *"Ahh you mashed up my cones, bruv. Allow it."*
- **Forecourt — hit stock / fail:** *"NAH not the stock! My manager's gonna do me, swear down."*
- **Escape — signposting the gap:** *"See that lickle gap? Squeeze through nice and calm, innit. That's the safe play… allegedly."*
- **Escape — clean narrow-gap win:** *"Cold. Threaded it like a G. Respect, fam."*
- **Escape — GLASS SMASH (max points):** *"AYYYY! You went STRAIGHT through the glass?! That's what I'm talkin' 'bout — maximum points, no cap! You're a menace an' I love it. CLIVE APPROVED!"*
- **Escape — timeout fail:** *"Bruv you froze up. We don't do hesitation in the ends. Peak, that."*

Fable should generate a small pool of varied lines per beat in this voice so it doesn't repeat, and store them so the user can edit/extend them easily.

---

## Recommended Tech Stack
Chosen for reliability of an AI build and easy web deployment:
- **Build tool:** Vite (vanilla, no framework) — `npm run dev` / `npm run build`, deploys as static files.
- **Rendering:** **Three.js** (latest stable) via npm.
- **Physics:** **Custom lightweight arcade vehicle model** (not a full rigid-body engine). Car state = position, heading, speed, plus a lateral-slip term for drift. Collisions via bounding boxes/spheres. Rationale: precise, debuggable, far less error-prone for an AI than integrating cannon-es/Rapier, and precision-driving levels need predictable handling. *(Optional later upgrade: cannon-es raycast vehicle.)*
- **Audio:** Web Audio (Three.js `Audio`) or Howler.js; simple synthesized/CC0 sfx (placeholders documented in `ASSETS.md`).
- **UI:** HTML/CSS overlay on top of the canvas (menus, HUD, dialogue portrait, touch buttons).
- **Save:** `localStorage` for best times/stars/progress. **No backend** (keeps it free and simple; an online leaderboard/multiplayer can be added later without re-platforming).
- **PWA:** Add a web app manifest + service worker (e.g. Vite PWA plugin) so the game is **installable to a phone home screen and loads instantly on repeat visits** with offline caching of assets.
- **Language:** Plain JavaScript (TypeScript acceptable if Fable prefers).

Ships as **host-agnostic static files**. Target host: **GitHub Pages** (see Deployment). Because it's just static output, migrating to Cloudflare Pages/Vercel/Firebase later requires no code changes.

---

## Art Direction (low-poly)

- **Palette:** Clean corporate showroom — white/grey surfaces, black industrial ceiling with track spotlights, blue/white BMW accents, an M-stripe (blue/purple/red) motif, warm tile floors, tarmac greys, grass verges. A pop of yellow (the waiting-area rug, an M-car).
- **The car (Dune Grey BMW iX, stylized):** Tall boxy SUV; large closed-off kidney grille as one dark panel; slim headlights; chunky black wheels; flat-shaded Dune Grey (~`#C9C3B8`). Recognisable but cartoony. Build as a reusable `createCar(colour)` so the colleague's car and showroom stock reuse it with colour swaps.
- **Clive (low-poly):** Blocky humanoid — **black puffer gilet over a dark polo, black trousers, dark shoes, glasses.** Map `cliveface.png` onto the front head plane. Slightly nervous idle. Reuse the same face for the dialogue portrait fallback if `Clive Headshot.jpeg` isn't wired.
- **Showroom:** Glass-walled modern space matching the refs — polished tile floor, dark feature wall with **"THE MOST POWERFUL LETTER IN THE WORLD"** poster (placeholder text panel), track spotlights, a few display cars on the floor, a reception desk, waiting area (yellow rug, bar tables), and **one taped-off shattered glass panel** as the recurring crash gag.
- **Environments (iteration 1):** Showroom interior (escape level) + forecourt (parking level). Later: street, skid-pad, motorway.
- **Lighting:** Hemisphere + directional light, soft shadows, plus a few "spotlight" point lights over display cars for the showroom mood. Flat-shaded materials.

---

## Architecture / File Structure (suggested)

```
/ (repo root)
  index.html  package.json  vite.config.js  ASSETS.md   # ASSETS.md = placeholder tracker
  /public
    /audio        (engine, crash/glass, cheer, wince, ui — placeholders)
    /textures     (clive portrait + face from Inspiration/, posters, skybox)
  /src
    main.js
    /core
      GameState.js      # scene/challenge state machine, progress, save/load
      Loop.js           # fixed-timestep update + render
      Input.js          # keyboard + touch -> unified control vector
      Assets.js         # build-in-code models + load supplied/placeholder art
    /vehicle
      Car.js            # createCar(colour) geometry + variants
      VehiclePhysics.js # arcade model: throttle, brake, steer, slip/drift
    /world
      Environment.js    # ground, sky, lighting, shared props
      Showroom.js       # showroom interior + M-corner + shattered-glass gag
      Forecourt.js      # forecourt layout, bays, cones
      Clive.js          # low-poly Clive w/ cliveface texture
      props.js          # cones, flags, plinths, barriers, glass panels
    /challenges
      Challenge.js      # base class: start/update/checkWin/checkFail/score
      ForecourtPark.js  # Challenge A (iteration 1)
      ShowroomEscape.js # Challenge B (iteration 1) — "Gone in 60 Seconds"
      ... (roadmap files later)
    /ui
      hud.js  menus.js  dialogue.js  touch.js
    styles.css
```

Design principle: **one reusable `Challenge` base class** so every level plugs in identically (scene setup → objective → win/fail → 1–3 star score). Adding roadmap levels stays cheap.

---

## Vehicle & Physics (arcade model)
Tunable via a `CONFIG` object:
- **Inputs:** throttle, brake/reverse, steer L/R (analog 0–1; keyboard = full, touch = analog).
- **Longitudinal:** accelerate to a max speed; drag + rolling resistance; separate reverse cap; brake decelerates/reverses.
- **Steering:** steer angle scales down with speed; turn rate ∝ speed × steer.
- **Drift:** track heading vs. velocity direction; `grip` blends them; handbrake lowers grip → slide. Expose `grip`, `driftFactor`.
- **Collisions:** bounding volumes vs. walls/cones/cars/glass. Cones scatter (non-blocking). Walls stop the car + crash sfx + light screen shake. **Glass panels shatter** (particle burst) and are the escape level's alt route. Contact with customer stock in most levels = fail-with-a-joke.
- **Camera:** smooth chase camera; slight look-ahead; a **top-down/high-angle toggle** (key + button) that genuinely helps precision levels.

---

## Iteration 1 — Build This First

A fully polished, complete-feeling experience with these pieces:

### 0. Title & Framing (light touch)
- Title screen: "Clive's Driving School" with the Dune Grey iX and cracked showroom glass behind it. Play / Level Select. Auto-detect touch to show mobile controls.
- Intro card (text + Clive **headshot portrait**): 2–3 lines — Clive just put the iX through the showroom glass, and now, as your instructor, he's going to teach *you* to drive… his way.

### Challenge A — Put the Car on the Forecourt (precision / tutorial)
- **Setup:** Forecourt (per `Front entrance and signage.jpg`) — marked bays, cones, flags, a highlighted target bay.
- **Objective:** Drive the iX into the target bay, within the lines, correct orientation, no hitting stock/cones, within a time limit.
- **Fail:** Hit a display car, knock too many cones, or time out → funny fail line ("Not the wing mirror again, Clive…").
- **Score:** 1–3 stars from time + centring + cones knocked. Teaches the controls before the escape.

### Challenge B — Showroom Escape: "Gone in 60 Seconds" (SIGNATURE LEVEL) 🚗💥
- **Setting:** Inside the showroom's **M Power Corner** (per `The M Power Corner.jpg`) — polished floor, display cars, plinths, the dark "MOST POWERFUL LETTER" feature wall, and full-height **glass walls**.
- **The setup / joke:** A **60-second countdown** (Gone in 60 Seconds homage). The game/Clive *loudly signposts* the "correct" exit — an **obviously narrow gap** (a door or thread between two display cars) worth normal points for a clean escape. **BUT** if the player instead **drives straight through the glass wall**, instructor Clive is **delighted** and awards **MAXIMUM points** — an over-the-top "CLIVE APPROVED! MAGNIFICENT!" celebration, glass shatter in (optional) slow-mo, confetti/particles, top score + special badge. This inverts the crash-shame premise: Clive secretly lives for the carnage.
- **Two win routes:**
  1. **Clean escape** (thread the narrow gap without scraping) → points scale with time left + no contacts. The "sensible" route.
  2. **Glass smash** (plough through any glass wall) → **instant maximum stars** + Clive's ecstatic reaction + "Clive Approved" badge.
- **Fail:** Time runs out still inside → Clive is crestfallen ("We don't pay for hesitation, we pay for *drama*"). (Design so failing is hard — the joke lands best when players discover the glass reward.)
- **Tech notes:** Reuse `createCar`, `Challenge` base, glass-panel props with a shatter particle effect, the crash sfx + a triumphant "cheer" sfx, Clive quips via the dialogue system. Make the glass walls clearly breakable (subtle shimmer/outline) so the temptation reads.
- **Comedy payoff copy:** distinct Clive lines for each route — mild praise for the tidy gap, unhinged joy for the glass.

### Iteration-wide requirements
- Working HUD (speed, timer/countdown, objective, live star indicator).
- Results screen with stars, best-time/score saved to `localStorage`, retry / next / menu.
- Level Select unlocking A → B, showing earned stars + the "Clive Approved" badge.
- Desktop keyboard **and** mobile touch controls, both tested.
- Audio: engine, glass-shatter, cheer, wince, UI (placeholders documented in `ASSETS.md`).
- Clive dialogue (headshot portrait) on start/success/fail for both levels.

---

## Roadmap — Later Challenges
Each is a new file implementing the `Challenge` base class, reusing car/physics/props/HUD/scoring:
- **Accompanied Test Drive** — nervous customer NPC; a "comfort" meter drops on hard braking/steering/kerbs; reach the destination without terrifying them.
- **Move a Car into Position in the Showroom** — precise low-speed placement onto a marked display spot at a set angle, without touching glass/stock.
- **Parallel Parking** — reverse into a street gap within lines, no contact.
- **Drift Competition** — skid-pad; score sustained drift angle/speed/combo (uses the grip/handbrake system).
- **Race a Colleague Home (Motorway)** — sprint vs. an AI colleague car with light traffic to dodge. (Most ambitious — do last.)

---

## Controls
- **Desktop:** WASD/Arrows drive, Space = handbrake, C = camera toggle, P/Esc = pause, Enter = confirm.
- **Mobile (touch):** on-screen steering, throttle + brake pedals, handbrake button, camera-toggle button. Auto-detect touch; recommend landscape; test portrait too.
- Both feed a single control vector consumed by `VehiclePhysics.js` (gameplay stays input-agnostic).

---

## UI / UX
- HTML/CSS overlay: title, level select, HUD, pause, results, dialogue box with Clive **headshot portrait**, mobile touch controls.
- Keyboard- and touch-navigable menus.
- Consistent comedic voice in all copy — especially the two escape-route reactions.

---

## Performance Budget & Mobile Optimization
The game's smoothness lives in the client code, not the host — invest here. Target: **60fps on a mid laptop, ≥30fps on a modern phone.**
- **Cap pixel ratio:** `renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))` — the single biggest mobile win.
- **Adaptive quality:** monitor frame time; on sustained low FPS, drop render resolution and/or disable shadows automatically (a simple quality tier: High/Med/Low, auto-selected, user-overridable).
- **Low-poly + few lights:** flat-shaded materials; 1 directional + 1 hemisphere light plus a couple of cheap point "spotlights"; soft/low-res shadow map, or shadows off on Low tier.
- **Instancing:** render repeated props (cones, plinths, parked stock) via `InstancedMesh` to collapse draw calls.
- **Textures:** small, power-of-two, KTX2/Basis-compressed where used; keep the atlas tiny.
- **No per-frame allocations** (reuse vectors/objects) to avoid GC stutter; fixed-timestep physics decoupled from render.
- **WebGL2** for broad mobile compatibility (not WebGPU).
- **Bundle:** Vite minify + Brotli/gzip; code-split; lazy-load per-level assets; preload only what the title screen needs.
- **Touch:** passive listeners; disable pinch-zoom/scroll/overscroll on the canvas; `touch-action: none`.
- **Audio:** short, compressed sfx; unlock the audio context on first user tap (mobile autoplay policy).

## Deployment (GitHub Pages)
- Build with `npm run build` → static output in `dist/`.
- **Set Vite `base`** to the repo name for project pages (e.g. `base: '/clives-driving-school/'`) so asset URLs resolve; use `'/'` only if it's a user/root page or a custom domain.
- **Service worker scope** must respect that same `base` path (configure the PWA plugin accordingly) or offline caching breaks on Pages.
- Deploy via a **GitHub Actions workflow** that builds and publishes `dist/` to Pages on push to `main` (preferred), or the `gh-pages` branch.
- Verify the deployed URL loads, the PWA is installable (valid manifest + HTTPS, which Pages provides), and assets/audio load under the `base` path.
- *(Migration note: moving to Cloudflare Pages/Vercel later = point the host at the repo and set `base: '/'`. No game-code changes.)*

## Milestones for the Build
1. **Skeleton:** Vite + Three.js, canvas, resize, game loop, ground + lighting + sky.
2. **Car + physics:** `createCar()` Dune Grey iX, arcade physics, chase + top-down cameras, keyboard driving on a test plane.
3. **World + collisions:** cones, bays, walls, **breakable glass panels** (shatter particles), crash/cheer sfx, screen shake.
4. **Challenge framework + Challenge A (Forecourt Park):** objective, win/fail, timer, stars, results, save.
5. **Challenge B (Showroom Escape):** M-corner showroom scene, narrow-gap route + glass-smash max-points route, Clive's dual reactions, countdown, badge.
6. **Clive + framing + polish:** low-poly Clive with `cliveface.png`, headshot dialogue portraits, title/intro, audio pass, mobile touch controls, HUD polish, `ASSETS.md` finalised.
7. **PWA + performance pass:** manifest + service worker (installable/offline), pixel-ratio cap, adaptive quality tier, instancing, touch tuning; confirm ≥30fps on a phone.
8. **Deploy to GitHub Pages:** correct Vite `base`, GitHub Actions build-and-publish workflow, verify live URL + installable PWA.
9. **(Later) Roadmap levels** one at a time.

---

## Verification / How to Test
- `npm install && npm run dev` → runs in browser at stable framerate.
- **Per-milestone manual play tests:**
  - Car drives/steers/reverses/drifts; camera toggle works.
  - Collisions: cones scatter, walls stop the car, **glass shatters**.
  - Challenge A: can complete into the bay; fails trigger; stars/time correct; best time persists after refresh.
  - Challenge B: **narrow-gap clean escape awards normal points; smashing the glass awards maximum points + Clive's ecstatic reaction + badge;** countdown + fail state work.
  - Results/Level Select: retry / next / menu function; stars + badge persist.
- **Assets:** supplied Clive images appear correctly (portrait + 3D face); every placeholder is listed in `ASSETS.md`.
- **Mobile:** touch steering + pedals work in landscape; no keyboard reliance; ≥30fps on a modern phone.
- **Build:** `npm run build && npm run preview` serves the production bundle (static-hosting sanity check).
- **Performance:** low-poly/flat-shaded; pixel-ratio capped; adaptive quality kicks in on slow devices; smooth 60fps on a mid laptop.
- **PWA:** valid manifest + service worker; installs to home screen; loads offline after first visit.
- **Deployment:** GitHub Actions builds and publishes to Pages; the live URL loads with the correct `base` path and all assets/audio resolve.

---

## Suggested Prompt Framing for Fable
Hand Fable this whole document **plus the `Inspiration/` folder**. Ask it to: build **Milestones 1–5 first** (skeleton → car → world/glass → Forecourt Park → Showroom Escape), confirm the escape level's glass-vs-gap joke works, then add Clive/framing/polish (Milestone 6). Remind it to **build car and world procedurally in Three.js**, use `cliveface.png` as the 3D face texture and `Clive Headshot.jpeg` as the dialogue portrait, keep everything static (`npm run dev`), and maintain `ASSETS.md` as an **art brief** — every image it wants, with path + pixel dimensions + format + purpose — since the user is a Photoshop designer who will produce polished replacements for the placeholders during the polish pass.
