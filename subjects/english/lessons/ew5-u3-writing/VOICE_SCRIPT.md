# Voice Production Script — EW5 Unit 3 Writing (PB p. 46: The Channel Tunnel)

- **Voice & Cast:** Single teacher narrator **Sulafat** (`en-GB` British RP, warm Grade 5 studio tone, clear phrasing). Never use `speechSynthesis`, Kokoro, or unapproved fallback voices (`PEDAGOGY.md` A7, `.agents/rules/audio-tts-workflow.md`).
- **Mastering Specs:**
  - Narrative / guide sentences (`>= 1.5 s`): `silenceremove` + `loudnorm=I=-16:TP=-1.5:LRA=11`, `24 kHz`, mono, `48 kbps` MP3.
  - Isolated words (`< 1.5 s` in `read_ar_wordbank.mp3`): peak-normalized to `-1.5 dBFS` (NEVER single-pass `loudnorm`), joined with `250 ms` digital silence gaps.
- **After saving clips into `res/audio/`:**
  ```powershell
  python scripts/audio_timings.py subjects/english/lessons/ew5-u3-writing/res
  python scripts/instruction_lint.py subjects/english/lessons/ew5-u3-writing
  ```

---

## 1. Verified Existing Sulafat Clips in `res/audio/` (8 Clips)
| Clip ID | Status | Transcript |
|---|---|---|
| `audience_guide` | Archived (screen 1 is now the film, which has its own sound) | Tap each of the three tunnels in the 3D cutaway to discover how trains cross under the sea between England and France. |
| `model_laerdal` | Active (`scr_model_read`, 72 words exact match) | The Lærdal Tunnel is in Norway. It is the longest road tunnel in the world, and its total length is 24.5 kilometres. Cars drive straight through the mountain instead of climbing high, snowy roads. There are three huge caves inside the tunnel with bright blue and yellow lights. These caves help drivers stay awake and safe. Emergency phones and fire stations are placed along the tunnel so engineers can help drivers quickly. |
| `praise_spot_on` | Active (positive feedback) | Spot on. |
| `try_again_clue` | Active (hint feedback) | Not quite yet. Check the text clue and try again. |
| `finale_celebrate` | Active (`scr_finale`) | Fantastic work. Your Channel Tunnel magazine feature is published and ready to share. Now try the Unit Three writing page in your Workbook. |
| `value_craft` | Archived alternate (`scr_value`) | Great engineers never take shortcuts, and great writers check every detail, so their work is clear, accurate, and proud to share. |
| `ww_revise_guide` | Archived alternate (`scr_writing_workshop`) | Remember your audience. You are writing a clear two-paragraph feature for your school science magazine. Now let's check your own writing. Tap any highlighted P, SP, or G badge to polish your draft until it shines. |
| `hook_channel` | Archived sting | Welcome to the Channel Tunnel. |

---

## 2. Missing Guide Clips to Generate (`Sulafat` / British RP — `voice_lines.json`)
The table is `voice_lines.json` as it stands (2026-12-21, after review round 2; rows 15–17 are new: the second check and the finale now have their own clips for mastered and not mastered). `scr_writing_workshop` uses the recorded `ww_revise_guide`; `scr_value` now has an A2 guide line (`value_guide`, row 18), so `value_craft` is archived.

| # | File ID (`res/audio/<id>.mp3`) | Screen | Exact Line (`guideIntro`) |
|---|---|---|---|
| 1 | `audience_purpose` | `scr_audience_check` | Choose who will read your Channel Tunnel feature so you pick the right style and accurate facts. |
| 2 | `para_guide` | `scr_para_architect` | Drag each sentence into the right paragraph to build two clear paragraphs about the Seikan Tunnel. |
| 3 | `passive_guide` | `scr_passive_micro` | Choose the sentence with a correct passive verb. |
| 4 | `build_guide` | `scr_passive_build` | Tap the tiles in order to build one passive sentence about the tunnel. |
| 5 | `punct_guide` | `scr_punct_lab` | Tap the words that need a capital letter or a full stop. Leave the right words as they are. |
| 6 | `red_pen_guide` | `scr_red_pen` | Find each highlighted mistake for punctuation, spelling, or grammar, then choose the clean fix. |
| 7 | `mast_1_guide` | `scr_mast_1` | Choose carefully without hints: which fact fits paragraph two rather than paragraph one? |
| 8 | `mast_2_guide` | `scr_mast_2` | Tap the tiles in order to build one passive sentence. There are no hints in this check. |
| 9 | `mast_3_guide` | `scr_mast_3` | Choose the clean sentence that repairs every capital, plural, and passive mistake. |
| 10 | `mast_4_guide` | `scr_mast_4` | Type one sentence from the plan note, as you did in the workshop. There are no hints in this check. |
| 11 | `mast_gate_guide` | `scr_mastery_gate` | Tap the button below to verify your four writing checks and unlock your next step. |
| 12 | `gate_pass` | `scr_mastery_gate` | Mastery verified! Tap Continue for your celebration and Workbook step. |
| 13 | `gate_remedial` | `scr_mastery_remedial` | Review these four writing keys closely, then tap below for one quick rematch check. |
| 14 | `recheck_guide` | `scr_mastery_recheck` | Choose the best answer carefully using the four writing keys. |
| 15 | `recheck_pass` | `scr_mastery_recheck` | Well done! You used the four writing keys. Tap Continue. |
| 16 | `recheck_not_yet` | `scr_mastery_recheck` (not mastered) | Good try. You worked hard today. Your teacher will help you practise the writing keys. Tap Continue. |
| 17 | `finale_keep_going` | `scr_finale` (not mastered) | Good work today! You worked hard on your Channel Tunnel feature. Your teacher will help you practise the parts that need more time. |
| 18 | `value_guide` | `scr_value` | Choose one way you write with care, like an engineer. |



## 2b. Model sentences (A7.3): the teacher says each target sentence after the answer
The engine plays the clip once when the item is answered and shows *Hear the sentence* to replay it (`modelAudio`). Until a clip is recorded, nothing shows.

| # | File ID | Screen | Exact sentence |
|---|---|---|---|
| 1 | `model_passive_micro` | `scr_passive_micro` | Cars and buses are carried through the tunnel by shuttle trains. |
| 2 | `model_passive_build` | `scr_passive_build` | Lorries are carried under the sea. |
| 3 | `model_mast_2` | `scr_mast_2` | Cars and buses are carried through the tunnel. |
| 4 | `model_mast_3` | `scr_mast_3` | The tunnel goes under the sea, and buses are carried in 35 minutes. |
| 5 | `model_punct_r1` | `scr_punct_lab` | The Channel Tunnel joins England and France. Its length is 50.450 km. |
| 6 | `model_punct_r2` | `scr_punct_lab` | Shuttle trains carry cars and buses under the sea. The crossing takes 35 minutes. |
| 7 | `model_punct_r3` | `scr_punct_lab` | A service tunnel runs between the two train tunnels, so engineers can get into the train tunnels through cross-passages. |
| 8 | `model_red_pen` | `scr_red_pen` | There are three tunnels between England and France. Fast trains carry thousands of passengers safely every day. |
| 9 | `model_seikan` | `scr_para_architect` | The Seikan Tunnel is an undersea rail tunnel in Japan. It is 53.85 kilometres long, and 23.3 kilometres of it are under the sea. Trains travel through the tunnel 240 metres below the sea. Two emergency stations are built inside it, so passengers can escape safely. |

---

## 3. Isolated `AjyalReader` Word-Bank Sprite (`res/audio/read_ar_wordbank.mp3`)
- **Already sourced cleanly from `ew5-u3-reading/res/audio/read_ar_wordbank.mp3` (12 isolated words):** `the`, `tunnel`, `is`, `it`, `and`, `length`, `of`, `are`, `these`, `so`, `engineers`, `can`.
- **Remaining 42 isolated words to record in `Sulafat` (`en-GB`) with clear pauses (~0.8s gap), peak-normalize each isolated slice to `-1.5 dBFS`, and splice with `250 ms` silence gaps into `res/audio/read_ar_wordbank.mp3` + `res/js/wordbank.js`:**
  `lærdal, in, norway, longest, road, world, its, total, 24.5, kilometres, cars, drive, straight, through, mountain, instead, climbing, high, snowy, roads, there, three, huge, caves, inside, with, bright, blue, yellow, lights, help, drivers, stay, awake, safe, emergency, phones, fire, stations, placed, along, quickly`
