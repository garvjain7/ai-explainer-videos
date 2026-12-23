# FSSAI Registration & Licensing reel — v3 (Swiss Motion + Dark Keynote)

Direction (user, 22 Dec 2026): "make it like the Startup India reel only — Swiss motion or the style that startup india recognition reel follows".
Built from the Startup India v2 grammar: light grid ground, numbered section chips, yellow keyword marker, card reveals with clip masks, one dark beat (turnover bands),
navy brand page, "Comment FSSAI" end card. Voiceover = the supplied ElevenLabs file, unaltered (byte-identical, `vo_final/voiceover.mp3`). Captions/timing from the supplied word timestamps (`vo_final/words.json`).

| Voice time | Scene | What happens (matched to the words) |
|---|---|---|
| 0–3.2 | 01 Food business | Four tiles pop on the four words: cloud kitchen, bakery, café, restaurant |
| 3.3–9.0 | 02 The risk | Business card; empty FSSAI slot draws on "FSSAI"; opening strip runs to OPEN; slot turns red, LEGAL RISK stamp on "risk" |
| 9.4–16 | 03 What can stall | Application: wrong category on "Galat licence category", 3/5 documents on "incomplete documentation", Submit, then Queries and Delays tiles on those words |
| 16.1–20.3 | 04 Three factors | Kind of business · Annual turnover · Operating scale, "AND" joins, "decide your licence level" |
| 20.3–25 | 04 Three levels (dark beat) | Turnover gauge; knob lands on Basic / State / Central as each is named; note: indicative, criteria vary, importers & e-commerce Central |
| 25–37.2 | 05 Elbow Grease | Navy brand page; FSSAI registration + licensing chips, "Handled by Elbow Grease"; four steps: category selection, documentation, filing, licence (subject to approval) |
| 37.2–43.9 | 06 New · Renew · Upgrade | Three different transformations: slot filled by a licence (new); status re-check, CHECK→ACTIVE (renew); token climbs Reg→State (upgrade) |
| 44–48 | 07 Your turn | FSSAI check card with four open questions |
| 48–50.5 | End card | Logo, comment box types FSSAI and sends, Comment "FSSAI" pill, phone / email / website, disclaimer |

Facts on screen (checked 21 Dec 2026, see ../fssai-registration/FACTS.md): bands ≤₹1.5 cr / >1.5–50 cr / >50 cr from 1 Apr 2026 for restaurants, bakeries and similar, shown as indicative;
importers and e-commerce Central at any turnover; licences perpetual per FSSAI's Mar 2026 FAQ with annual fee on time. The voice says "renew"; scene 06 states the perpetual-licence position.
No approval or outcome is promised: the licence step reads "Subject to approval"; the end card says licence issue is subject to FSSAI approval and the company is not affiliated with FSSAI.
The licence sheet is an illustrative sample, not an official form or logo.

Caption ↔ scene audit: every caption phrase lands on the scene element it names (see table); no phrase is shown over an unrelated scene.
Build: `sh build.sh` (full, n=8 motion-blur samples) or `sh build.sh draft`. Output `fssai-registration-v3-final.mp4`, `fssai-registration_hinglish.srt`.
Credits: music = Lemo-Opuscar sampler (VSCO2 CE / VCSL, CC0) in `audio2/out/music_credits.txt`; fonts Poppins + JetBrains Mono (OFL); EG brand marks from the project. No generated imagery is used in this version.
