# LEMO_CONTEXT: video production context

Read this file at the start of every new Lemo-Opuscar video for this user. It records what carries forward from earlier projects: the workflow, tools, assets, brand, technical specs, proven techniques, preferences and lessons learned. Decisions about the story of one particular film don't belong here.

Working projects (useful as code templates):
- `startup-india-recognition/`: a Hinglish explainer. `src2/` + `audio2/` + `build2.sh` is the approved 2D version.
- `ecommerce-website/`: a Hinglish commercial with storefront UIs, product photos, a supplied voiceover and contact details on the end card.

---

## 1. Client and brand

**Client:** Elbow Grease Business Solutions Pvt. Ltd.

| Item | Value |
|---|---|
| Navy | `#0E1B47` |
| Yellow (accent) | `#F5B800` |
| Logo files | `brand/eg-monogram.png`, `brand/eg-wordmark.png`. Copy them from either project. Trim transparent edges at load time and tint the wordmark white for dark grounds |
| Phone | +91 72400 22271 |
| Email | connect@elbowgrease.in |
| Web | www.elbowgrease.in |

- **End card:** navy ground, logo, the closing line, a yellow call to action, and the three contact rows. Each row is a yellow icon disc with white Inter 600 text. Add a one-line company name and a demo disclaimer when the film shows fictional brands.
- **Contact banners:** when the user supplies a banner, take only the text details. Never copy its background or layout.

**Audience and language**
- Instagram and Reels, 9:16, Indian audience.
- Narration is usually Hinglish written in Roman script, with English terms left in English. Captions follow the narration exactly.
- Replies to the user are in English.

---

## 2. Creative preferences (approved)

**Style.** Premium 2D editorial motion graphics, Swiss or keynote, "designed by a senior graphic designer".
- The user rejected the 3D tabletop or desk-flythrough look with characters as amateur. Don't start there.
- The approved look:
  - precise grid layouts and front-facing UI or documents
  - clip and mask reveals
  - one dark keynote moment for the key number or idea
  - a navy branded call to action at the end
- **The reference standard is an agency-quality commercial.** Every move has to mean something in the interface: typing, tapping, add-to-cart, search suggestions, drag-to-rotate, magnify, data updating.
- **Avoid:**
  - generic slide-and-scale
  - floating mockups on dark grid backgrounds again and again
  - heavy motion blur
  - empty stages and static cards
  - reusing one brand or product as a crutch across many scenes
- **Vary the composition:** full-bleed, split, device framing, close-ups, macro details. Change the ground colour from scene to scene (light and dark) instead of using one background.
- **The opening has to say what the film is about** (the service), not look like an ad for the demo product.
- **Don't repeat products.** A product used in the hook must not appear again later in the film.
- **Captions:**
  - no background box
  - Poppins SemiBold, about 44 px, in the lower safe area
  - accent colour on the keywords
  - light or dark caption style chosen per scene, so the caption stays readable on each ground
  - hidden under the end card
- **Reference videos** are for quality, pacing and polish only. Don't copy their theme, layout or assets, and don't tie the film to their look.

**Working style**
- Work through to a finished MP4 without stopping for intermediate approvals. Pause only for required permissions, inaccessible files or unavoidable technical blockers.
- When reviewing your own work, think like a senior commercial motion designer: render stills and contact sheets, find weak frames and fix them before you deliver.
- Keep replies short. The user may ask why work cost a lot of tokens: spend effort on building, not on long planning.
- Laptop battery and usage limits can cut a session. Write files early and keep `build.sh` runnable, so work survives interruptions.

---

## 3. Hard rules (apply to every project unless the user says otherwise)

**Supplied voiceover is locked.**
- Never regenerate it and never edit the script.
- Never stretch, slow, retime, pitch-shift or compress it. Only one gain is allowed.
- Fit the video to the audio, never the audio to the video. Film length follows the voice; it may be longer than a target length.

**Platforms.** Don't tie e-commerce or tech films to Shopify, WooCommerce, Magento or any other named platform.

**Assets.** Use commercially permitted assets only.
- Fonts under OFL, music samples under CC0, synthesised SFX.
- Photos from Unsplash or Pexels (approved). Use product-only shots with no visible brand logos or labels.
- Log every photo in `assets/photos/SOURCES.csv` and in `CREDITS.md`.

**Demo brands.** Use fictional demonstration brands only. Never present them as completed client projects; add a disclaimer line.

**Money.** Use no paid external services without approval.

**Keep all sources.** Preserve:
- editable animation source and website or UI designs
- graphic assets
- the original narration
- subtitle files, background music and SFX

**Versions.** Never overwrite a delivered version.
- Before a revision, back up the source (for example `v1-source/`) and export to a new name (`…-final-v2.mp4`).

---

## 4. Installed tools

| Tool | Location or notes |
|---|---|
| Lemo-Opuscar library | `C:\Users\hp\lemo-opuscar` (Git Bash: `/c/Users/hp/lemo-opuscar`). Read `AGENTS.md`, `DIRECTOR.md` and `TECHNIQUE.md` there |
| Python venv | `$LIB/.venv/Scripts/python.exe`. Has numpy, scipy, soundfile, Pillow, faster-whisper and fontTools. Run scripts with `-I` |
| Node + Puppeteer renderer | `$LIB/core/render/` |
| ffmpeg | on PATH |
| Optional local TTS | AI4Bharat Indic Parler-TTS (`startup-india-recognition/tools/tts_parler.py`, separate `.venv-tts`). Only when no voiceover is supplied |
| Shell | Use Git Bash for `build.sh` (`sh build.sh`). The default shell is PowerShell |

**Renderer commands** (run from `$LIB`, with the project's absolute path):

```sh
node core/render/still.mjs "<project>" 1.2 4.6 --size 1080x1920 --q n=1 --out <dir>   # writes t_<time>.jpg, times are film seconds
node core/render/events.mjs "<project>" --size 1080x1920 --out <project>/audio/out/events.json
node core/render/video.mjs "<project>" --size 1080x1920 --fps 30 --workers 3 --q "n=6" --out <project>/out/picture.mp4
sh core/render/mux.sh out/picture.mp4 audio/out/mix.wav <final>.mp4 30 0   # two-pass loudnorm to -14 LUFS, peak limited to -1.6 dBFS
python core/render/sheet.py out.jpg f1.jpg f2.jpg ... --cols 4 --w 1600   # contact sheet for QA
```

**Project tools (copy and reuse)**
- `ecommerce-website/tools/cutout.py`: cuts a product off a plain studio backdrop (a quadratic Lab backdrop fit). Arguments: `in out tol wL [crop x0 y0 x1 y1]`.
- `ecommerce-website/tools/cutchroma.py`: cuts saturated products (glass, colour) off neutral backdrops by chroma or darkness. Use it when `cutout.py` keeps too much background.
- `ecommerce-website/tools/cutdark.py`: cuts a dark product off a light backdrop by luminance.
- `ecommerce-website/tools/srt.py`: builds an `.srt` from the `vo/timeline.json` phrases plus OFF.
- `startup-india-recognition/tools/pick_takes.py`: compares TTS takes against the script with Whisper and picks the best (only for TTS).
- **Audio scripts:**
  - `audio/compose.py`: the score.
  - `audio/foley.py` + `foley_helpers.py`: procedural SFX from page events.
  - `audio/mix.py`: locked voice, ducked score and foley.

---

## 5. Available assets

**Fonts (OFL, licence texts included)**, in `ecommerce-website/fonts/`:
- Inter, Poppins (SemiBold, Medium, Bold, ExtraBold), Space Grotesk, JetBrains Mono
- Bodoni Moda (plus Italic), Fraunces (plus Italic), Bricolage Grotesque

**Brand.** Elbow Grease monogram and wordmark PNGs in `brand/`.

**Music samples.** VSCO2 Community Edition and VCSL (CC0), through `$LIB/core.audio.sampler`. Synth layers are generated in code.

**SFX.** Synthesised with `$LIB/core/audio/sfx.py`:
- built-in helpers: whoosh, thump, click, ding, pop, and others
- the foley helpers: glass tap, tick, snap, key, swish, rise

**Photos**
- Already downloaded: product and fashion photos in `ecommerce-website/assets/photos/`, with cutouts in `assets/cut/`. Reuse them only if they suit the new film, and log them again.
- **Where to look:** a WebSearch restricted to `pexels.com`.
- **How to download:** `https://images.pexels.com/photos/{id}/pexels-photo-{id}.jpeg?auto=compress&cs=tinysrgb&w=1600`.
- **How to log:** a SOURCES.csv row: `id,file,use,page URL,Pexels License (free commercial use; no attribution required)`.

---

## 6. Technical requirements

**Format**
- 1080×1920, 9:16, 30 fps, H.264 + AAC.

**Audio levels**
- Mux: −14 LUFS integrated, peak ≤ −1.6 dBFS.
- Mix: voice at unity gain. The score is ducked about 10 dB under speech, and foley sits about 4 dB under the voice. Stereo 48 kHz, about −16 LUFS before the mux.

**Voice offset (OFF).** The voice starts at OFF (0.3 to 0.35 s), so film time = voice time + OFF. Use the same OFF in the mix, the SRT and the page.

**Page contract.** `window.render(t)`, `DUR`, `EV` (sound events), `TEXTS`, `READY`.
- Canvas 2D at 1080×1920.
- Motion blur: `?n=` sub-frames with a 90° shutter (`SH = .25/30`). Use `n=6` for the final and `n=1` for drafts.

**Deliverables**, in the project folder:
- the final MP4 and the `.srt` (Hinglish)
- `CREDITS.md` (each element, its source and licence)
- `assets/photos/SOURCES.csv`
- all source and audio stems
- a `build.sh` that rebuilds the whole film (`sh build.sh draft` for a fast preview)

**QA before delivery**
- `ffprobe` confirms the duration, size and fps.
- Loudness is −14 ±0.5 LUFS, and `blackdetect` finds 0 black frames.
- Cross-correlate the voice in the final against the supplied file at a few points. The offset must equal OFF with correlation above 0.9, which proves the voice is unaltered.
- Contact sheets cover every scene, plus stills at each transition.

---

## 7. Proven pipeline

1. **Intake.**
   - Save the inputs to `assets/` (`voiceover.mp3`, `reference.mp4`).
   - Sample reference frames into `research/ref/` for a quality benchmark only.
2. **Voice timeline.**
   - Transcribe the locked voiceover with faster-whisper to get word timestamps (`vo/words_whisper.json`), and find pauses with `silencedetect`.
   - Write `vo/timeline.json` with `lines` and `phrases` in **voice** seconds.
   - Every scene change and key motion lands on a spoken keyword.
3. **Treatment.** Write a short `TREATMENT.md`: scene by scene against the voice timings, the visual idea per line, and the palette and type. Then build without waiting for approval, unless the brief asks for it.
4. **Build.**
   - `src/kit.js`: easing, type, images and surfaces.
   - `src/stores.js` or other design modules: the UI and page designs as drawing functions.
   - `src/film.js`: scenes, transitions, `capStyle`, `events()`.
   - `src/main.js`: loading and the render contract.
   - `index.html`.
5. **Audio.**
   - `compose.py` writes `score.wav` and `harmony.json`: 120 BPM with a bar every 2 s, intensity following the narration's arc.
   - `foley.py` reads the page events and plays them in key, all from one sound family.
   - `mix.py` mixes in the locked voice.
6. **Render and mux** with `build.sh`. Use `draft` while iterating.
7. **QA** as in section 6, fix, rebuild, then deliver with a short summary.

---

## 8. Techniques that worked

- **Write the UI in code.** Draw browser chrome, URL typing, nav, product page, cart badge, search suggestions, an admin dashboard, kanban and order cards as Canvas functions. Every state (typed characters, a pressed button, an "Added" check) is a function of time, so it is crisp at any scale and fully editable.
- **Interactions that read as real.**
  - A cursor or touch ripple, then a button press, then a state change, with a matching sound event.
  - Search with typed letters, the matched part of each suggestion in the accent colour and a results line.
  - Drag-to-rotate with a 360° ring.
  - A magnifier that re-renders the page at 2.6×.
  - Add-to-cart with the product flying to the bag.
  - Stock counts that tick down.
- **Transitions driven by the narration.**
  - A pane grows into a browser window and then goes full screen.
  - One brand page is painted down over another behind a line.
  - Shutter bands (8 alternating, staggered .02).
  - A circle reveal from an icon.
  - Full-bleed 2×2 grids with 6 px gutters and a camera pull-out.
  - A fan of cards converging into the end card.
- **Fictional demo brands per industry**, each with its own palette and typeface, so "every industry is different" reads at a glance:
  - fashion: Bodoni
  - electronics: Space Grotesk on graphite
  - beauty: Fraunces italic
  - essentials: Bricolage
  - a neutral "yourbrand" draft store
- **Grounds.** Radial vignettes or soft radial grounds instead of grid lines. Change the ground per scene; blend into navy for the finale.
- **Product cutouts.** Size them by height and give them a soft contact shadow. Keep the shadow clear of nearby text.
- **Sound.** One restrained foley family (glass taps, soft UI ticks, air), tuned to the score's chords, with key ticks per typed character. Give each industry its own lead instrument in the score.

---

## 9. Lessons learned

- **Don't spend the budget planning.** After an interruption, check what files actually exist before you continue.
- **Check every product appearance** across the whole film before you choose a hook image.
- **Test the background removal.** `cutout.py` fails on unevenly lit backdrops (it kept 80–96% of the frame). Check the foreground ratio and switch to `cutchroma.py` or `cutdark.py`. Remove pale floor reflections with a filter on bright, colourless pixels.
- **Match captions to the ground.** A light opening needs its own `capStyle` range, or the captions vanish. Recheck the caption ranges whenever scene timing changes.
- **Check string highlighting.** Highlighting the "typed" part of a suggestion with a fixed slice garbles some names. Check every suggestion string.
- **Keep transition overlays inside the scene.** Shutter or band overlays can outlast their cutoff, so check the frames on both sides of every cut.
- **Keep motion blur low.** A 180° shutter with n=8 looked smeary; 90° with n=6 is cleaner. A few soft frames during fast spring moves are acceptable.
- **Reduce repetition first.** Repeating one hero brand, dark grid backgrounds and floating mockups made V1 read as generic. Diverse compositions fixed it.
- **Keep the old sources.** Back up before revising, and export revisions to a new filename. The user compares versions.
- **Use Git Bash for builds** (paths like `/c/...`). In Python and Node code, use `C:/...` paths, not `/tmp`.

---

## 10. Added after the Static Website reel (Dec 2026)

- **Third working project:** `static-website/`: a hybrid 2D + three.js film. Website pages are Canvas functions (`src/sites.js`) used both full-frame and as CanvasTextures on 3D planes (`src/stage.js`: one renderer + library `post.js` DOF; devices, lathe-turned ceramic bottle, exploded layers). Each 3D render is drawn into the 2D frame, so motion blur and captions work as before. A full n=6 render takes about 5 min on this laptop (RX 6500M).
- **Approved direction for new website films:** design-studio showreel + product commercial. Each film has 4 fictional sites, each with its own palette and typefaces. Use macro type with depth of field, exploded layers, a responsive reflow from desktop to phone, and objects that come out of the screen.
- **Reel covers:** `covers/` (`covers.js`, one cover per film, built from that film's own frames and site previews). Stored in each project as `<name>-cover.png/.jpg` plus `<name>-cover-grid-3x4.jpg`. Keep the key content inside y 240–1680 (the 3:4 profile-grid crop).
- **Mastering:** `mux.sh` can land at −14.6 LUFS with a −1.5 dBFS peak. If so, adjust the audio only: `volume=+0.6dB,alimiter=limit=0.82` with `-c:v copy`.
- **Voice check:** a voice offset that stays the same at every check point is the proof that the voice is unaltered. Where music is under the voice, correlation is about 0.82–0.97, so choose windows inside speech.
- **Static Website V2 (Dec 2026):** `static-website-final-v2.mp4` (V1 kept; V1 source in `static-website/v1-source/`). Scenes added in `src/v2.js`: a concrete room lit through a two-slit spotlight cookie (`SpotLight.map`; a wall that blocks the sun must have `castShadow=false`), an HDRI-lit phone and laptop, a layouts glide, a domain macro and an ink-roller close. Debug the room with `--q "dbg=x,y,z,tx,ty,tz"` and always at the full 1080x1920 (smaller `--size` crops the frame).

## 11. Added after the Startup Tax Exemption reel (Dec 2026) — Funding & Schemes identity

- **Project:** `startup-tax-exemption/` (Data Physicalization, No. 96). One continuous take along a travertine table (`src/set.js` objects as pure functions of voice time, `src/film.js` camera track + pinned readings + navy iris end card). Full n=6 render ≈ 15 min.
- **Funding & Schemes look (reuse):** greige sweep #C9C1B4, travertine, oak, brass rulers/seals, frosted glass, ceramic, one accent = EG yellow enamel on the object that matters; navy #0E1B47 ink; Inter 200/300 figures, DM Mono units/source line, Instrument Serif headings; series tag "ELBOW GREASE · FUNDING & SCHEMES" + source line top-left (y 236/270); end card = navy iris opening from the last object.
- **Timings:** client-supplied word timings (ElevenLabs-style, 0.05–0.1 s) beat faster-whisper here (Whisper was 0.1–0.3 s off on several hit words). Prefer them when supplied; verify a few against the RMS envelope. Keep caption text = exact script.
- **Fonts:** Instrument Serif and DM Mono have no ₹ or ≠ glyphs; set ₹ figures in Inter.
- **Swiss Motion version (approved style for number-led Funding & Schemes reels):** `startup-tax-exemption-swiss/`. 2D only (renders in ~1 min). 6-column grid (margin 72, gutter 24, module 136, rows every 160 px from y 200); one column of pages scrolled by the camera; Archivo only; navy ink + EG yellow as the single signal colour (the yellow module = the benefit, the only off-grid element); captions set flush left, word by word on timestamps (`vo/timeline.json` has a `words` array). The 3D Data Physicalization version was judged a poor fit for scheme explainers. Halftone Dossier is the agreed candidate for a separate myth-buster/compliance series.
- **Dimensional Editorial (approved direction, 2.5D-3D, first used in `msme-udyam/`):** three.js world with perspective camera, stylised matte objects (paper slabs, navy clay blocks, yellow signal pieces), Poly Haven studio HDRI + one shadowed key light, `core/three/post.js` (DOF aper = 7 x focus distance, GTAO, ssaa 2; ~6 min per 59 s render). One continuous camera (time-based Catmull-Rom through keys, never stops); one hero object carries the idea; objects sink/rise on words instead of page changes; 2D overlay only for tracked labels, data table, captions and end panel. Captions centred at a fixed y (1500), phrases from `vo/phrases.json` shared with the SRT. Plan from reel type, the one idea, audience and the post first (memory: no-powerpoint-style-explainers). CTAs must not narrow services or overcommit.
