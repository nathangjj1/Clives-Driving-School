# Fable 5 — Kick-off Prompt

> Paste the text below to Fable 5 to start the build. It assumes `GAME_SPEC.md` and the `Inspiration/` folder are in the project.

---

You are building a 3D comedy driving game called **Clive's Driving School** that runs in a web browser. The complete specification is in **`GAME_SPEC.md`** in this project — read it in full before writing any code, and treat it as the source of truth. Reference art is in the **`Inspiration/`** folder.

**The premise (short version):** You play as Clive, a hapless BMW sales exec who recently crashed a Dune Grey BMW iX through the showroom glass. Clive is now your driving instructor. He talks in a UK street / roadman register (light, PG — examples are in the spec) and, despite the crash shame, he *secretly loves carnage* — which is the joke of the signature level.

## How I want you to work

1. **Read `GAME_SPEC.md` first**, then confirm your understanding and your intended file structure before coding.
2. **Build milestone by milestone — do NOT attempt all milestones in one pass.** After each milestone, stop, tell me how to run/test it, and wait for me to approve before moving on. The milestones are listed in the spec; the order for this first session is:
   - **M1** Skeleton (Vite + Three.js, game loop, ground/lighting/sky)
   - **M2** Car + arcade physics (Dune Grey iX built procedurally, chase + top-down cameras, keyboard driving)
   - **M3** World + collisions (cones, walls, **breakable glass panels** with shatter particles, crash/cheer sfx, screen shake)
   - **M4** Challenge framework + **Challenge A: Forecourt Park**
   - **M5** **Challenge B: Showroom Escape ("Gone in 60 Seconds")** — the signature level: signpost the narrow gap, but **smashing through the glass wall = maximum points + Clive's ecstatic "CLIVE APPROVED!" reaction + a badge.**
   - (Later sessions: M6 Clive character + framing + polish, M7 PWA + performance, M8 GitHub Pages deploy.)

## Non-negotiables from the spec

- **Build the car and all environments procedurally in Three.js** (low-poly, flat-shaded). Do not require photoreal `.glb` models.
- **Stylized low-poly art style** throughout — cartoony suits the comedy and runs well on mobile.
- **Use the supplied images as 2D art:** `Inspiration/Clive/cliveface.png` (transparent) as the **face texture on the 3D Clive's head**, and `Inspiration/Clive/Clive Headshot.jpeg` as the **dialogue portrait** beside Clive's text.
- **Clive's dialogue is always in the UK street voice** from the spec. Write a small varied pool of lines per beat (intro / success / cone-knock / fail / escape-gap / escape-glass-smash / timeout) and store them where I can easily edit them.
- **Tech:** Vite (vanilla) + Three.js, custom arcade vehicle physics (not a full physics engine), HTML/CSS UI overlay, `localStorage` saves, **no backend**. Plan for a PWA and GitHub Pages deploy later.
- **Placeholders + art brief:** use clearly-labelled placeholder images for anything not supplied, and maintain **`ASSETS.md`** listing every image you want me to design — with file path, exact pixel dimensions, format (PNG/JPG + transparency), and purpose. I'm a Photoshop user and will supply polished versions during the polish pass. Never block gameplay on a missing asset — fall back gracefully.
- **Mobile matters:** cap pixel ratio (`Math.min(devicePixelRatio, 2)`), keep draw calls low (instance repeated props), and include on-screen touch controls. Target 60fps on laptop, ≥30fps on a modern phone.

## First step

Start with **Milestone 1 only**. When it's done, give me the exact commands to run it (`npm install`, `npm run dev`), tell me what I should see, and wait for my go-ahead before Milestone 2.
