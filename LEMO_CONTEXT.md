# LEMO_CONTEXT: video production context

Read this at the start of every new video for this user. Audited 21 Dec 2026 against the project files and final exports.

**How to read it**
- **Sections 1–6 are permanent instructions and infrastructure.**
- **Sections 7–10 are evidence about past films.** They record what was made and how it was judged. **They are not templates.** No past film defines how the next one must look, move or be structured. A new reel may use any style, layout, engine or technique, including ones never used here.
- A choice belongs to sections 1–6 only if the user stated it as a rule. Observed habits are not rules.

---

## 1. What these videos are

Commercial reels that should **bring Elbow Grease business enquiries**. An explainer is a means to that, not the goal. Instagram Reels, 9:16, Indian business audience.

### Client and brand

**Client:** Elbow Grease Business Solutions Pvt. Ltd.

| Item | Value |
|---|---|
| Navy | `#0E1B47` |
| Yellow (accent) | `#F5B800` |
| Logo files | `brand/eg-monogram.png`, `brand/eg-wordmark.png` inside each project folder (there is no root `brand/`). Trim transparent edges at load; tint the wordmark white on dark grounds |
| Phone | +91 72400 22271 |
| Email | connect@elbowgrease.in |
| Web | www.elbowgrease.in |

- **End card** carries logo, closing line, call to action, contact details, and any disclaimer the film needs (fictional demo brands, eligibility conditions, non-affiliation). Its design is open per film.
- **Contact banners** supplied by the user: take only the text. Never copy background or layout.
- **Narration** is usually Hinglish in Roman script with English terms in English. Captions follow it exactly. Replies to the user are in English.

### Service and CTA wording (user rule)
- Don't narrow the brand to one service ("Book an X assessment", "Get your X done") unless the user supplies that wording.
- Don't overcommit: no guarantees, approvals, timelines, savings or results. Say help, assistance, guidance. Keep the disclaimer.
- Add no selling lines beyond the brief or narration.

---

## 2. Creative principles (user rules)

1. **Choose the style per reel from its topic, purpose and audience.** Previously accepted styles are options, not mandatory templates.
2. **No fixed counts** of websites, scenes, objects, transitions or styles.
3. **References give techniques**, not a treatment to replicate (theme, layout, assets, characters).
4. **Startup India Recognition (final) is the benchmark for information clarity, typography and visual hierarchy.** It is not a ceiling for design quality.
5. **Website commercials combine** premium website design, functional UI demonstrations, sophisticated motion graphics, cinematic close-ups and purposeful dimensional elements.
6. **Not a slide deck.** If PowerPoint or Keynote could rebuild it, rethink it. That check is the last one, not the only one (see the planning questions).
7. **Every movement has a reason.** Camera moves, object motion and transitions must reveal, connect or emphasise something. Constant motion is not quality, and neither is a camera that never stops.
8. **Dimensional work needs finish.** Objects must be recognisable, detailed, well lit and well framed. Primitive blocks standing in for ideas were rejected.
9. **The opening says what the film is about** (the service or the problem) and grabs attention in 1–2 s. It should not look like an ad for a demo product.
10. **No dead time**, no empty stages, no weak or meaningless compositions.

### Planning questions, answered before choosing a style
1. **Reel type and purpose:** hook, explainer, myth-buster, service promo, compliance alert? Stop the scroll, build trust, or get enquiries?
2. **Topic:** what one idea should stay, and what visual idea or story carries it?
3. **Audience:** what do they know, fear and want? How premium or relatable?
4. **Business post:** works muted, hook in 1–2 s, Reels safe areas, brand present without becoming an ad, a cover that sells the idea.
5. **Motion:** does each movement and transition tell part of the story?

---

## 3. Production rules (apply unless the user says otherwise)

**Supplied voiceover is locked.** Never regenerate it, edit the script, stretch, retime, pitch-shift or compress it. One gain only. The film length follows the voice.

**Platforms.** Don't tie e-commerce or tech films to a named platform (Shopify, WooCommerce, etc.).

**Assets.** Commercially permitted only: OFL fonts, CC0 music samples, synthesised SFX, Pexels or Unsplash photos (product-only shots without visible brand logos). Log every photo in `assets/photos/SOURCES.csv` and `CREDITS.md`.

**Demo brands** are fictional, carry a disclaimer and are never presented as client work.

**Facts.** For schemes, tax or legal claims, keep a `FACTS.md` with sources and check date, and re-verify at the time of use. Never mix figures from different schemes.

**Money.** No paid external services without approval.

**Sources and versions.**
- Keep all editable source, designs, assets, narration, subtitles, music and SFX.
- Never overwrite a delivered version. Back up the source, then export to a new name.
- **Every `build.sh` has its delivered filename hard-coded.** Change `OUTN` (or the mux target) **before** any rebuild, or it overwrites the delivered MP4.

**Captions**
- Must be readable on every ground and must not cover key content. Check this on the frames.
- The look is chosen per film. History: no box (e-commerce, static v1–v2), highlight chips (Startup India), frosted backing (static v3–v4, MSME v2), flush-left word reveal (Swiss).
- The old "never use a background box" rule conflicts with the latest two films. See section 10.

**Working style**
- Once a brief is approved, work through to a finished MP4; pause only for permissions, missing files or real blockers. If the brief asks for a storyboard or preview first, stop there.
- Keep replies short and spend effort on building, not long planning.
- Laptop battery and usage limits can cut a session: write files early and keep `build.sh` runnable. After an interruption, check which files exist first.

---

## 4. Quality assurance

Stills alone are not QA. All of these before delivery.

**Story and pacing**
- Play the whole film in order against the narration. Each beat should answer "why is this on screen now?"
- Check that the hook, the turn and the CTA are clear with the sound off.
- Every scene change and key action lands on a spoken word.

**Motion and transitions**
- `python -I qa/motion_audit.py <name> <final.mp4> <outdir>` (project venv python, output folder must exist) lists near-static and low-motion stretches and writes 1 fps sheets. Justify or fix every stretch outside the end card.
- Pull a 10 fps strip through **every** transition, looking for blank or half-empty frames, double exposures, leftover overlays and smear:
  `ffmpeg -ss <t> -i f.mp4 -t 1.2 -vf "fps=10,scale=180:320,tile=12x1" -frames:v 1 strip.png`
- The numbers only locate problems. In the past, rejected films scored high on motion and the accepted Startup India film was fairly still (section 8).

**Composition** — contact sheets covering every scene: hierarchy, empty space, crops at frame edges, caption overlap, Reels safe areas, missing glyphs.

**Technical**
- `ffprobe`: 1080×1920, 30 fps, expected duration.
- Loudness −14 ±0.5 LUFS, true peak about −1.6 dBFS; `blackdetect` finds no black frames.
- Voice check: cross-correlate the final with the supplied voice at several points inside speech. A constant offset equal to OFF proves it is unaltered (correlation about 0.82–0.97 with music underneath).

**Limit to state at delivery:** Claude inspects frames and measurements. It does not watch in real time or hear the mix, so pacing feel and sound need the user's own viewing.

---

## 5. Infrastructure

### Tools (checked 21 Dec 2026)

| Tool | Location and notes |
|---|---|
| Lemo-Opuscar library | `C:\Users\hp\lemo-opuscar` (Git Bash `/c/Users/hp/lemo-opuscar`), outside this repo. Read `AGENTS.md`, `DIRECTOR.md`, `TECHNIQUE.md`, `MY-STYLES.md`. About 99 style folders in `styles/` |
| Renderer | `core/render/` (Node 24.13, puppeteer, three). `still.mjs`, `video.mjs`, `events.mjs`, `mux.sh`, `sheet.py`, `srt.py`, `readcheck.mjs` |
| 3D post / assets | `core/three/post.js` (DOF, GTAO, supersampling); `core/assets/polyhaven/` (two HDRIs, desk lamp, tea set, walnut textures) |
| Audio | `core/audio/sfx.py`, `sampler.py` (VSCO2 CE and VCSL, CC0), `pluck.py` |
| Python venv | `$LIB/.venv/Scripts/python.exe`: numpy, scipy, soundfile, Pillow, faster-whisper, fontTools. Run with `-I` |
| ffmpeg | 9.1, on PATH |
| Shell | Git Bash for `sh build.sh` (PowerShell is the default shell). In Python and Node use `C:/...` paths |

One still was rendered without errors from each of Swiss, MSME v2, static, e-commerce and Startup India (`src2`). Full builds and audio scripts were not re-run.

### Renderer commands (run from `$LIB`, absolute project path)

```sh
node core/render/still.mjs "<project>" 1.2 4.6 --size 1080x1920 --q n=1 --out <dir>
node core/render/events.mjs "<project>" --size 1080x1920 --out <project>/audio/out/events.json
node core/render/video.mjs "<project>" --size 1080x1920 --fps 30 --workers 3 --q "n=6" --out <project>/out/picture.mp4
sh core/render/mux.sh out/picture.mp4 audio/out/mix.wav <final>.mp4 30 0   # loudnorm to -14 LUFS
```

### Technical spec
- 1080×1920, 30 fps, H.264 + AAC.
- **Page contract:** `window.render(t)`, `DUR`, `EV` (sound events), `TEXTS`, `READY`.
- **Motion blur (2D):** `?n=` sub-frames, 90° shutter (`SH = .25/30`), `n=6` final, `n=1` draft. A 180° shutter with n=8 looked smeary.
- **3D:** MSME films use `ssaa=2` final, `ssaa=1` draft. Full render about 5 min (static), 6 min per 59 s (MSME v1), 15 min (old 3D tax film). The Swiss 2D film renders in about 1 min.
- **Voice offset (OFF):** 0.3–0.35 s; the same value in mix, SRT and page.
- **Mix:** voice at unity, score ducked about 10 dB under speech, foley about 4 dB under the voice, 48 kHz stereo.
- **Master:** mux can land slightly low. Fix audio only: `-c:v copy -af "volume=0.1dB,alimiter=limit=0.82:level=false"` (static v4 used 0.6 dB).

### Pipeline
1. **Intake:** inputs to `assets/`; sample any reference for technique only.
2. **Timing:** prefer client word timings; else faster-whisper (it was 0.1–0.3 s off on some hit words) plus `silencedetect`. Verify a few against the audio envelope. Write `vo/timeline.json` or `vo/words*.json` in voice seconds.
3. **Treatment:** planning questions, then a short `TREATMENT.md` against the voice timings. `FACTS.md` if claims are made.
4. **Build:** `index.html` + `src/` (Canvas 2D, three.js, or both).
5. **Audio:** `compose.py` (score + `harmony.json`), `foley.py` (from page events, in key), `mix.py`.
6. **Render and mux** with `build.sh`; `draft` while iterating.
7. **QA** (section 4), fix, rebuild, deliver with `.srt` and `CREDITS.md`.

### Reusable code

| Need | Where |
|---|---|
| Canvas easing, type, surfaces | `ecommerce-website/src/kit.js`, `static-website/src/kit.js`, `startup-india-recognition/src2/kit.js` |
| Website / storefront / admin UI drawn in code | `ecommerce-website/src/stores.js`, `static-website/src/sites.js` |
| 2D + three.js hybrid (pages as textures, devices, DOF) | `static-website/src/stage.js`, `src/v2.js` |
| Pure three.js film | `msme-udyam-v2/src/main.js` |
| Grid / type-led 2D | `startup-tax-exemption-swiss/src/film.js` |
| Audio scripts | `audio/compose.py`, `foley.py`, `foley_helpers.py`, `mix.py` in any recent project (`audio2/` for Startup India) |
| Word timing and phrases | `msme-udyam-v2/tools/align.py`, `refine.py`, `phrases.py`, `srt.py` |
| Product cutouts | `ecommerce-website/tools/cutout.py` (`in out tol wL [crop x0 y0 x1 y1]`), `cutchroma.py`, `cutdark.py`. Check the foreground ratio; `cutout.py` fails on uneven backdrops |
| Covers | `covers/covers.js` (first three films), `tools/cover.py` in MSME and Swiss. Keep key content inside y 240–1680 |
| Motion audit | `qa/motion_audit.py` |

### Assets
- **Fonts (OFL):** `ecommerce-website/fonts/` (Inter, Poppins, Space Grotesk, JetBrains Mono, Bodoni Moda, Fraunces, Bricolage Grotesque); `static-website/fonts/` adds Instrument Serif, Syne, Archivo, Manrope, DM Mono. Instrument Serif and DM Mono lack ₹ and ≠ (use Inter for ₹).
- **Photos:** logged sets in `ecommerce-website/assets/` and `static-website/assets/photos/` (11). Find on pexels.com; download `https://images.pexels.com/photos/{id}/pexels-photo-{id}.jpeg?auto=compress&cs=tinysrgb&w=1600`; log `id,file,use,page URL,licence`.

---

## 6. Reusable techniques (a toolbox, not a style)

- **UI in code:** every state (typed text, pressed button, "Added", filled field) is a function of time, crisp at any zoom.
- **Believable interaction:** cursor or touch, press, state change, matching sound. Search suggestions, drag-to-rotate, magnifier, add-to-cart flight, stock counts, menu wipe, responsive reflow to phone.
- **Close-ups:** macro type with depth of field, lens-like detail on a product or field.
- **Dimensional:** pages as textures on 3D planes, device mockups, a 3D object leaving its page, exploded layers, gatefold/pop-up.
- **Transitions tied to meaning:** pane grows into a browser; one page painted over another; circle reveal from an icon; shutter bands; grid pull-out; cards converging into the end card.
- **Type:** headline with a highlighted keyword; big numeric reveals; word-by-word on timestamps.
- **Data:** old-versus-new bars with ghost of the old value; one cell = a stated unit.
- **Grounds:** soft radial grounds, changed between sections; one dark beat for a key number or turn.
- **Sound:** one restrained foley family tuned to the score; key ticks per character; instrument changes per section.

---

## 7. Project record and verdicts

Verdicts: **Approved** (user sign-off recorded) · **Delivered, not confirmed** · **Rejected** · **Unknown**.

| Film | Latest export | Verdict |
|---|---|---|
| Startup India Recognition v2 | `startup-india-recognition/startup-india-recognition-final.mp4` (56 s) | **Approved** 2D version; benchmark for clarity |
| Startup India v1 (3D desk, pixel character) | `.../startup-india-recognition.mp4` | **Rejected** (amateur) |
| E-commerce v2 | `ecommerce-website/ecommerce-website-final-v2.mp4` (61 s) | **Delivered, not confirmed.** v1 judged generic |
| Static Website | `static-website/static-website-final-v4.mp4` (47 s) | Showreel + product-commercial **direction recorded as approved**; v3 and v4 verdicts **not recorded** |
| Startup Tax Exemption, Swiss | `startup-tax-exemption-swiss/startup-tax-exemption-final-v3.mp4` (43 s) | **Kept as final, but the look was rejected as a pattern** ("PowerPoint"). Not an approved style |
| Startup Tax Exemption, 3D tabletop data | folder missing | Judged a poor fit for scheme explainers |
| MSME Udyam v2 ("The Opportunity File") | `msme-udyam-v2/msme-udyam-final-v2.mp4` (59 s) | **Approved** ("v2 is good", 21 Dec 2026) |

**Ignore the `msme-udyam/` folder** (the first MSME execution, rejected). Don't use it as a reference or a code source; `msme-udyam-v2/` replaces it.

---

## 8. What the final exports show

Claude's own reading of frames (1 fps plus some 10 fps strips), **not the user's verdicts**. Static v1 and e-commerce v1 were not frame-reviewed. "Low motion" = seconds in stretches where under 2% of pixels change.

| Film | Low motion | What works | What is weak |
|---|---|---|---|
| Startup India v2 | 23 / 56 s | One headline and one diagram per beat, readable cards, strong ₹200 Cr reveal, clear CTA | Repetitive card layout, long holds, almost empty frames at some transitions |
| Startup India v1 | 2 / 65 s | Continuous movement | Toy character, pale tilted scene, awkward crops, long hold on two drawers |
| E-commerce v2 | 14 / 61 s | Distinct brand identities, full-bleed pages, real interactions, phone and admin views | Four-store grid held about 5 s, a near-empty dark frame near 37 s, captions over UI, long end card |
| Static v4 | 6 / 47 s | Richest look: four identities, macro type, 3D bottle and devices, reflow, strong mood changes | Some near-empty or repeated frames (about 9 s, 22 s), caption boxes over content, about 4.6 s still end card |
| Swiss v3 | 18 / 43 s | Exact grid, one clear idea (off-grid yellow module) | Sparse pages, blank frames at transitions and in the opening, deck-like |
| MSME v2 | 7 / 59 s | Headline per beat, recognisable documents, navy data stage | Large pale empty areas, small details hard to read on a phone, long holds in the data and end sections |

---

## 9. Project-specific decisions (do not carry over by default)

- **Startup India:** light grid ground, numbered section chips, one dark beat for the 2026 limit, "Comment STARTUP".
- **E-commerce:** demo brands AUREL, VOLTA, solenne, dailydash, one typeface each; no product reused after the hook; "Comment WEBSITE".
- **Static Website:** demo sites SHILA, Ember & Rye, KOHRA, OSTRA plus a template "before"; "First impression." close; concrete-room light rig (`SpotLight.map`; the blocking wall needs `castShadow=false`; debug with `--q "dbg=x,y,z,tx,ty,tz"` at full size). Its CTA "Get your website designed" predates the CTA rule in section 1: don't copy it.
- **Swiss tax film:** 6-column grid, Archivo only, off-grid yellow module; figures in its `FACTS.md` (the official playbook could not be fetched, so re-verify).
- **3D tax film (source missing):** greige, travertine, oak and brass "Funding & Schemes" look. An idea, not a series identity to impose.
- **MSME v2:** documents-on-a-desk world, gatefold certificate, navy data stage, assessment dossier, "Comment MSME".

### Experimental or untested
- **Dimensional Editorial** (2.5D/3D, labelled objects): MSME v2 is an approved execution in 3D. That approves this film, not the style as a default. The older specification (one never-stopping camera, one hero object, stylised clay blocks) is dropped.
- **Halftone Dossier** for a myth-buster or compliance series: an earlier suggestion, never built.

### References (`References/`, `ecommerce-website/assets/reference.mp4`)
| Clip | Technique worth taking | Leave |
|---|---|---|
| Gym explainer | Meaningful objects, one keyword per beat | Plain white page, emoji |
| Elevator | Persistent world, progressive reveal, light marking mood | Characters, building, puzzle |
| Locker | Low-key light, pool-of-light reveals | Long static clue cards, the subject |
| Elbow Grease brand | Navy/yellow, logo, pill CTA | Text-only slides |
| E-commerce reference (another company's ad) | Phone UI demo, floating callouts, macro zooms | Their brand, layout, footage |

---

## 10. Missing items and open questions

**Missing (21 Dec 2026)**
- `startup-tax-exemption/` (3D tax film: source and export).
- A tax-film "v2" export that older notes call final; only `-final.mp4` and `-final-v3.mp4` exist. v3 removed the "Book an eligibility assessment" button.
- `.venv-tts` and PyTorch: local TTS (`startup-india-recognition/tools/tts_parler.py`) can't run. Only matters if no voiceover is supplied.
- `out/`, `stills/`, `audio/out/` are gitignored, and the library is outside the repo: a fresh machine needs the library installed and a rebuild.

**Open questions for the user**
1. Verdict on Static Website v3/v4, and explicit sign-off for E-commerce v2.
2. Is a frosted caption backing now preferred, or is "no box" still the rule?

## UP Startup Policy 2026 reel (21 Dec 2026)

`up-startup-policy/up-startup-policy-final-v2.mp4` (41.5 s). v1 needed changes (weak cause and effect, arbitrary charts, caption lag, auto-ticked eligibility);
v2 **approved** (21 Dec 2026). Swiss grid plus a small 2D-canvas
extrusion engine (`src/engine.js`, reusable); India-compliant boundary data in `data/` (DataMeet, CC BY 4.0).

## Word timings (standing rule, 21 Dec 2026)

If the user supplies no word timings, first transcribe the voiceover with faster-whisper (word timestamps, `hi` and `en`, pauses noted),
save it in the project's `vo/`, and time caption words and scene changes from it. The raw text is unreliable: caption text comes from the script.

## FSSAI Registration & Licensing reel (21 Dec 2026)

**Status (22 Dec 2026): NOT approved. Three attempts, none is what the user wants. Next step is reference research, not another build.**

### The brief
Instagram reel advertising Elbow Grease's FSSAI registration and licensing **services** (not food products, not DIY registration). 1080×1920, 30 fps, 50.53 s.
- Voiceover: `C:\Users\hp\Downloads\ElevenLabs_2026-12-21T13_29_25_Bunty - Energetic, Expressive and Fun_pvc_s50_sim75_v4.mp3`. Use unaltered: no regenerating, rewriting, speeding up or cutting. Copies: `fssai-registration/assets/voiceover.mp3`, `fssai-registration-v3/vo_final/voiceover.mp3` (byte-identical, 50.52 s).
- The user supplied word-level timestamps (117 words): `fssai-registration/vo/words.json` (also in v3 `vo_final/`), phrases in `vo/phrases.json`.
- Script (Roman Hinglish): "Cloud kitchen, bakery, cafe ya restaurant. Bina sahi FSSAI registration ya licence ke food business shuru karna ek legal risk hai. Galat licence category ya incomplete documentation ki wajah se application mein queries aur delays aa sakte hain. Business ki category, annual turnover aur operating scale ke hisaab se Basic Registration, State Licence ya Central Licence ki requirement hoti hai. Elbow Grease Business Solutions aapke liye complete FSSAI registration aur licensing process handle karta hai: sahi category selection se lekar documentation, filing aur licence prapt karne tak. Naya FSSAI licence banwana ho, ya existing licence renew ya upgrade karwana ho: humse connect karein. Apne food business ki FSSAI registration aur licensing ke liye neeche comment karein "FSSAI"."
- Rules from the brief: captions in readable Roman Hinglish keeping the spoken wording; do not oversimplify licence eligibility; no implied guaranteed approval; renewal, new and upgrade must be three distinct transformations; premium branded end card with Comment "FSSAI" and contacts (+91 72400 22271, connect@elbowgrease.in, www.elbowgrease.in); CTA must not narrow or overcommit (section 1). Original brief wanted a product-led 3D commercial with Swiss Motion only where necessary, treatment and styleframes before the full render, a caption-to-scene semantic audit, and deliverables of MP4, SRT, source and credits.
- Verified facts (21 Dec 2026, official FSSAI PDFs; full list in `fssai-registration/FACTS.md`): from 1 April 2026 Registration up to ₹1.5 cr turnover, State above ₹1.5 cr to ₹50 cr, Central above ₹50 cr (restaurants, bakeries and similar); importers and e-commerce need Central at any turnover; criteria differ by kind of business; licences are perpetual (FAQ 27 Mar 2026) with annual fee on time, no renewal. **The voiceover says "renew"** while renewal no longer applies. Handled on screen with a note. Offered to the user: re-record that line, e.g. "existing licence ko upgrade ya active rakhna ho". Still unanswered.

### Attempts and verdicts
| Attempt | Where | What it was | Verdict |
|---|---|---|---|
| v1 "Shutter up" | `fssai-registration/fssai-registration-final.mp4`, `src/`, `build.sh` | Procedural three.js 3D, navy void, repeated title/object/caption layout | "It's okay, but not that good": toy-like geometry, unclear scenes, rough finish |
| Styleframes (3) | `fssai-registration/samples/` | Higgsfield Nano Banana 3 photoreal Indian shop plates plus PIL titles and captions | **Rejected:** static AI backgrounds plus text overlays and zooms is not motion graphics. Reconsider the three-pathways composition entirely |
| v2 motion preview | `fssai-registration/preview-v2/out/fssai-v2-motion-preview.mp4` (14.6 s, silent) | Hybrid: photo planes, 3D licence, turnover tube, shutter wipe | Superseded: user then said "make it like the startup india reel only" |
| v3 Swiss Motion | `fssai-registration-v3/fssai-registration-v3-final.mp4` | Startup India v2 grammar: light grid, chips, cards, one dark turnover-gauge beat, navy brand page, "Comment FSSAI" end card | **Rejected 22 Dec:** "Again they look like a PPT. I still can't get that thing of AI explainer videos." |

### Key lesson (do not repeat)
The user asked for the Startup India style, then rejected the result as PPT-like. Cards, chips, checklist rows and UI widgets on a grid read as slides **even when animated well** (this also applies to Startup India v2, MSME v2 and the UP reel; their "Approved" status was relative to earlier worse versions, and is not the user's target look). Do not build a fifth attempt on a guess. The user has not yet been able to name or show the target. What they call "AI explainer videos" is still undefined: candidates are AI-generated cinematic clips with kinetic captions, illustrated or animated characters acting the story, or full-frame kinetic type with flying objects. Do not assume one.

### Agreed next step: reference research first
The user asked me to find real references (Instagram, YouTube, other) on topics close to FSSAI and to analyse them, without a fixed boundary, spending credits economically.
- **vidIQ has 3 credits** (renewable 150, resets **27 Dec 2026**). Every paid vidIQ call costs more (outlier search 5, reel watcher 10, YouTube watcher 25). **TubeLab balance 0.** No credits have been spent on this research.
- Free routes, best first: (1) the user saves or screen-records 3 to 5 reels they like into `D:\AI Explainer Video\references\`; I extract frames and contact sheets with ffmpeg, measure cut rhythm, transcribe audio with faster-whisper; (2) built-in browser pane for frames, or Claude in Chrome with the user's own login (Instagram may need sign-in; ask first); (3) after 27 Dec, a small vidIQ budget (about 3 outlier searches plus a handful of reel breakdowns; they return text only, no frames).
- Use paid analysis only on candidates already shortlisted from free data. Ask before any spend over 20 credits.
- Then: write down what the references do that our films don't (shot types, characters, transitions, caption style, pace, how numbers and rules are shown), propose a treatment, show a short animated preview of representative scenes **before** committing to the full render (the user asked for this earlier: static styleframes alone are insufficient).

### Files
- `fssai-registration-v3/` (v3 project): `src/film.js` (scenes and sound events), `src/kit.js` (copied Startup India kit), `src/kit2.js` (food icons, licence sheet), `src/main.js`, `tools/mk_timeline.py` (captions from word indices), `tools/srt.py`, `audio2/` (score, foley, mix adapted with OFF = 0), `build.sh [draft]` (full build about 7 min, draft about 2 min), `NOTES.md`. `fssai-registration_hinglish.srt` (35 cues).
- v1 `fssai-registration/`: `tools/fix1–fix5.py` already applied, do not rerun; `sh build.sh` overwrites the v1 final mp4.
- Library tooling: `qa/motion_audit.py` lives in `D:\AI Explainer Video\qa\`, not in the library; it needs the out dir to exist. Higgsfield generation terms for commercial use were never verified. Nothing from this thread is committed to git.

## NIDHI SSS reel (nidhi-sss/)
Mascot Screencast, mascot "Nib", fictional product AquaSense. Final: nidhi-sss/nidhi-sss-final.mp4 (1080x1920, 30fps, 51.5s, -14.1 LUFS, TP -1.6). SRT: nidhi-sss_hinglish.srt. Voice used unaltered (xcorr lag 0 ms). Facts in FACTS.md: up to Rs 1 crore only in exceptional cases, via incubators; never imply guaranteed funding. Rebuild: `sh build.sh`.

## NIDHI SSS v2 (nidhi-sss-v2/) — "Fuel, then the cut"
Rebuild of the NIDHI reel as one continuous three.js cinematic world (glass prototype → NIDHI seed docks → DST monolith/sieve → "UP TO ₹1 CRORE" after the 19.0–19.1 silence → launch → rough stone cut into a gem → workshop stations → end card). Same locked voiceover/timestamps/CTA. Output `nidhi-sss-v2-final.mp4` (v1 untouched). Build: `sh build.sh` (draft: `sh build.sh draft`). Original synthesised score + foley. QA: -14.1 LUFS, TP -1.6, voice xcorr lag 0, one intentional 0.1 s dip-to-black at 28.97.

## NIDHI SSS v3 (nidhi-sss-v3/) — "Poster pages"
User rejected v1 (template+mascot) and v2 (3D render); asked for Swiss motion with better type, contrast, hierarchy, not strictly the theme. Built as 2D full-bleed pages with hard camera pans, one signal yellow, Inter 900, upward colour-sweep transitions. Pitfalls avoided came from our own earlier Swiss/FSSAI films (sparse frames, small type, cards/chips, holds). Output `nidhi-sss-v3-final.mp4`. Render ~1 min.

## NIDHI SSS v4 (nidhi-sss-v4/) — UP-policy look
After v1-v3 were rejected ("can't see greatness") the user pointed to the Startup India recognition reel and the UP Startup Policy reel as the style they love. v4 reuses the UP engine and visual grammar (objects that carry meaning, yellow/paper/night pages, white caption box). Output `nidhi-sss-v4-final.mp4`.

## NIDHI SSS v5 (nidhi-sss-v5/) — original seed-and-greenhouse film
v4 note above ("UP-policy look") is superseded: the user said the UP and Startup India reels are standards for hierarchy/design only, never elements to copy. v5 is an original flat plant-growth illustration film (canvas 2D, src/art.js + src/main.js), locked voiceover/timings/audio pipeline reused. Final: nidhi-sss-v5-final.mp4 (-14.1 LUFS, TP -1.6).
