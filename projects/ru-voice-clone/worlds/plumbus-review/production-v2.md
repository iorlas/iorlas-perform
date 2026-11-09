# Плюмбус: полгода под раковиной

2026-11-09. Full local review cut: `renders/v2/plumbus-owner.mp4`, 6:34.77, 1280×720, 30 fps, H.264/AAC, 11,843 frames. This supersedes the compressed advertising-critique experiment in V1.

The episode follows an original fictional owner's experience: a successful household job, a mistake, inconvenient waste, a misleading symptom, storage, maintenance, spare parts and a qualified recommendation. Related digressions return to the physical object. The 940-word monologue was recorded in full; there is no three-minute limit or compulsory rapid-cut cadence.

This is animated fan fiction, identified in the frame. The Plumbus uses and ownership incidents are invented for this episode. They are not the referenced creator's biography or official franchise instructions. Product art is an original vector interpretation; the voice is the existing local synthetic host reference. The researched source videos and creator graphics are not included in the film.

## Picture and performance

Seventeen landscape tabletop sequences show the object, cleaning contact, the wrong-pressure smear, its handle, instructions, a painted surface, waste/cloth, a sink, packaging, support wedges and spare rings. Demonstration hands use the shared hand artwork, with forearms continuing outside the frame and fingers drawn over the handle. The cleaning tip meets the drawn surface. Small support-plane corrections were rendered before final assembly.

This remains limited illustration/animation, including held explanatory views. It does not imitate live-action product footage or claim a filmed physical test. The user's reference research informed the owner-centred structure and associative digressions; voice, writing and graphics remain original.

## Audio and captions

Seventeen local Fish Drama3 takes use the existing synthetic host. Actual narration is 394 seconds including turn spacing. Independent Whisper transcription checked every take with no passage flagged by the speech checker. Alignment and raw results are retained in `renders/v2/aligned.json` and `asr-*.json`; invented terms may still receive transcription variants.

Authored words are aligned to matching ASR words, with interpolation where tokens differ. Captions preserve the authored text and use phrase-aware wrapping to keep short prepositions with their following words. The complete film has 148 caption phrases, centered in a quiet warm-white type treatment. The encoded mix measures approximately −14.1 LUFS, true peak −1.3 dBTP.

## Sources and reproduction

`development/reference-analysis.md` contains the timecoded source study. `development/v2-owner-review.txt` is the readable writing draft; `episodes/v2-narration.txt` is the recorded extraction. `development/build_owner_video.mjs` builds the world-owned scene data, `align_owner.py` checks speech and produces word timing, and `finalize_owner.py` joins picture, audio and native SVG caption bands. Per-scene sources, cache results and timing manifest are under `renders/v2/video/`.

Actual-file verification is in the Do vesny comparison folder's `delivery-verification.json`, alongside the other outputs delivered in this pass. It checks duration/frames, H.264/AAC 4:2:0 playback format, decoded audio matching the authored mix, and sampled black frames. No publishing, commits or paid services were used.
