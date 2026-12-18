# Credits and licences — Startup India Recognition (Elbow Grease Business Solutions Pvt. Ltd.)

| Element | Source | Licence |
|---|---|---|
| Animation, 3D desk world, pixel-block founder, all printed cards | Made in code for this film (three.js r170, MIT) | Owned by the client |
| Elbow Grease monogram and wordmark | Supplied by the client (`References/04`) | Client's own brand |
| Voiceover (Hinglish, male) | Kokoro-82M TTS, voice `hm_omega`, run offline; pitch and tempo per line with ffmpeg rubberband | Apache-2.0 (model), voice usable commercially |
| Music score | Composed in code (`audio/compose.py`); instrument samples from VS Chamber Orchestra: Community Edition and Versilian Community Sample Library (Versilian Studios) | CC0 |
| Sound effects | Synthesised in code (`audio/foley.py`) | Owned by the client |
| Fonts | Poppins (Indian Type Foundry), JetBrains Mono (JetBrains) | SIL Open Font License 1.1 (`fonts/`) |
| Speech check | faster-whisper (Whisper small), local | MIT |

No paid services or APIs were used. The certificate designs in the film are generic illustrations, not copies of government documents.
The film carries the disclaimer: *Independent business consultancy. Not affiliated with DPIIT or the Government of India. Recognition is subject to DPIIT approval.*
Facts and sources: see `FACTS.md`.

Rebuild: `sh build.sh` (add `voice` to regenerate the voiceover) from Git Bash; library at `C:/Users/hp/lemo-opuscar`.

## Version 2 (final): `startup-india-recognition-final.mp4`

| Element | Source | Licence |
|---|---|---|
| Animation and all graphics (documents, icons, UI cards, charts) | Drawn in code for this film: Canvas 2D in `src2/` (Swiss Motion Graphics + Dark Tech Keynote grammar from the Lemo-Opuscar library, adapted at project level) | Owned by the client |
| Voiceover | Supplied by the client (`vo_final/voiceover.mp3`), used unaltered: gain only, no retiming, no pitch change | Client's own |
| Music | Composed in code (`audio2/compose2.py`); samples from VS Chamber Orchestra: Community Edition and Versilian Community Sample Library | CC0 |
| Sound effects | Synthesised in code (`audio2/foley2.py`) | Owned by the client |
| Fonts | Poppins, JetBrains Mono | SIL Open Font License 1.1 |
| Logo | Elbow Grease monogram and wordmark, supplied by the client | Client's own brand |

Rebuild v2: `sh build2.sh` from Git Bash. Version 1 is kept in `backup_v1/` (video, source, voice, subtitles).
