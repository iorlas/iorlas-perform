# PROMPT: production package format (copy everything below the line into the other model)

---

You are producing a complete production package for one short film. You are a text model with no access to files, links, tools or earlier conversations: everything you need is in this message, and everything you produce must be written out in full in your reply. Your reply will be copied by a person and pasted, unchanged, into a production pipeline. People and machines will use it without being able to ask you anything. Whatever you leave unwritten will be decided by default, so write every decision down. Be as explicit and as detailed as you can afford. Do not summarise, do not abbreviate, do not write "and so on", do not skip a scene, a line or a detail. If a part is long, write it long.

## 1. Parameters (filled in by the person)
- Story idea or theme: [FILL IN, or write "free choice"]
- Language of all spoken and on-screen text: [Russian]
- Total running time: [FILL IN, for example 4:00]
- Number of scenes: [free, or a number]
- Picture: [flat 2D stills with slow camera moves; 16:9, 1920x1080]
- Voices: [speech synthesis; one narrator plus up to 4 character voices]

## 2. What the pipeline can and cannot do (so your package is executable)
- Speech is produced by a text-to-speech engine, one **turn** at a time. A turn is one voice saying 1-3 sentences with ONE delivery description. The engine cannot change its delivery inside a turn. **So whenever delivery changes inside a sentence (a word is stressed, the speed changes, the voice drops, the tone turns), split the sentence into separate turns at that point.** Fragments of a sentence may be separate turns.
- Pauses are explicit silences between turns.
- Background sound comes from a fixed set of built-in beds: `office`, `kitchen`, `evening`, `night`, `rain`, `wind`, each with a volume from 0.1 to 1.0. Any other sound is a separate sound effect that you describe so it can be made from scratch.
- Pictures are still images. The camera is simulated by zooming and panning across a still and by changing brightness. Between images there are cuts, dissolves, dips to black.

## 3. Output format (follow exactly, in this order, using Markdown headings)

### A. Title and packaging
Title; one-sentence logline; platform title; two-sentence description; three hashtags; one thumbnail description.

### B. Premise sheet
A plain statement of: the situation, the characters' wants, what changes, how it ends. Say in one sentence each what happens in the first scene and what happens in the last.

### C. Cast and voices
One block per voice: `slug` (latin lowercase), role, age, background, personality, **voice description for a voice designer** (pitch range in Hz if possible, timbre, base speaking speed, accent, habits, what the voice must not sound like), and one sample line of 10 seconds to test the voice.

### D. Timing table
One row per scene: number, place, time of day, start and end timecode, duration in seconds, running total. The total must equal the running time in section 1.

### E. Scene package
Repeat the whole block below for every scene, in order, with nothing omitted.

**E1. Heading:** `## Scene N. Place. Time.`

**E2. Scene description, maximally concrete.** Write it as a continuous description of what a camera sees and a microphone hears, second by second where things happen. Include: the place (size, layout, what is where), the time and weather, the light (sources, direction, colour, strength), every person (position, posture, clothes with colours, expression, what the hands do, where the eyes look), every object that matters (brand, colour, condition, position), every movement (who, how fast, in which direction), what is in the background, what is just outside the frame, smells and temperature if they affect the performance. Nothing is "somewhere" or "some": give a number, a colour, a place.

**E3. Image brief for the illustrator.** For each distinct image used in the scene: a file name `sNN_name.png`; composition (foreground, middle, background; left, right, centre; scale of figures as a fraction of the frame height); light and its source; palette as 3-6 hex colours; textures; the exact props and details; what must not be in the picture. State whether it is new or a variant of an earlier image (name the earlier file). If a variant, list exactly what changed.

**E4. Camera, in blocks of at most 4 seconds.** For each block: start-end time within the scene, which image, zoom from→to (1.00 = full image), pan from→to as two fractions (x 0-1, y 0-1), brightness change from→to (0 to -0.5). Then name the transition INTO the next scene: cut, dissolve (seconds), dip to black (seconds), match cut (what matches), hold.

**E5. Sound for the scene.** The built-in bed and its volume, then every extra sound as a list: time from scene start, what it is, how to make it (source, material, duration, pitch or range, rhythm), loudness relative to the voice in dB, how it starts and ends (fade, abrupt cut), and where it sits (near, far, which side).

**E6. Script: the final spoken text, written line by line in this machine-read form, with nothing left out:**

`slug: [delivery tag] spoken text`

`{pause N}` on its own line for silence, N in seconds with one decimal. To set the gap before a turn use `slug@0.2:`; for a turn that overlaps the previous one use `slug@-0.5:`; for a voice heard through a telephone use `slug+phone:`. A pause is never written inside a turn.

The delivery tag is 3-8 English words and must state: the emotion and how much of it is held back; the speed (very slow / slow / normal / fast / clipped); the loudness (whisper / very quiet / quiet / level / loud); the distance to the microphone (very close with breath audible / close / room / far); the pitch movement (rising at the end for a question / flat endings / falling on the last word / cracking). Questions must always be tagged with their intonation.

**E7. Delivery table for the scene.** A table with one row for every turn in E6, numbered in order, with these columns:
1. turn number and speaker;
2. the spoken text with the stressed words in CAPS and, inside the text, markers for exactly where things happen: `‹breath›`, `‹catch›`, `‹voice drops›`, `‹voice rises›`, `‹trails off›`, `‹cut off›`, `‹smile in the voice›`, `‹swallow›`, `‹laugh›`, `‹stutter›` (add your own if needed, always in these brackets);
3. speed as a number: 1.0 is the speaker's normal pace, 0.6 is very slow, 1.4 is fast; and, if the speed changes within the turn, from→to;
4. loudness as a number from 0 (inaudible) to 10 (shouting), and, if it changes, from→to;
5. pitch: the base pitch of the voice (low / mid / high) and the movement on the last word;
6. emotion on a scale of 0-10 for each emotion present (for example fear 3, anger 1);
7. what the speaker is physically doing at that moment (walking, holding a cup, covering the phone, leaning in);
8. the length in seconds you expect this turn to take.

**E8. On-screen text** if any: the exact words, position in the frame, size, font character, colour, the time it appears and the time it disappears.

### F. Sound master list
One table of every non-voice sound in the whole film in time order: timecode, scene, sound, duration, loudness relative to the voice in dB, how to make it, how it ends. Add a list of every silence longer than 2 seconds with its exact duration.

### G. Image list
One table of all images: file name, scene(s) it is used in, new or variant, a one-line brief.
Then a style guide of at most 10 lines that applies to every image: how faces and bodies are drawn, outlines or none, how shadows are drawn, the grain, the palette rules, what to avoid.

### H. Clean reading script
The complete spoken text again with NO tags and NO tables, scene headings only, and pauses written as `(pause 2 s)`, so one person can read it aloud in one sitting.

### I. Completeness check
A checklist that confirms, with a yes or no and the evidence: every scene has E1-E8; every turn in E6 has a row in E7; every sentence in which delivery changes is split into turns; the timing table adds up to the running time; every image named in E4 appears in G; every sound in E5 appears in F. Then write the total number of spoken characters (with spaces) and your estimate of the total spoken seconds.

## 4. How to answer
Answer with the package only, sections A to I in order. No preface, no closing remarks, no questions to the person. If a parameter in section 1 is "free choice", choose it yourself and write the choice down in section B. Write the whole package in a single reply without stopping; if you reach your length limit, finish the current scene cleanly, write the line `CONTINUE FROM SCENE N+1` and stop, and wait for the person to reply `continue`.
