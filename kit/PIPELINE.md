# Daily News app: how to publish a day

The student app (WeChat mini program and the GitHub Pages web version) shows the three stories the teacher picked
that morning. It reads `content/days/index.json` (list of dates) and `content/days/<YYYY-MM-DD>.json` (one file per
day), plus audio from `content/audio/<YYYY-MM-DD>/`. Publishing a day = pushing those files to `main` of
**Borami-hub/daily-news**; GitHub Actions upload them to WeChat Cloud and publish the web version.
The claude.ai preview page is no longer updated (teacher's decision, 2026-12-04).
Since 2026-12-14 the same repo and app also hold the A2 level (`content/a2/`, `kit/a2/`, published by its own
task); students switch "基础 A2 / 进阶 C1" at the top. This file covers C1 only: never edit anything under
`content/a2/` or `kit/a2/`.

## Steps (run from the repository root; keep scratch files outside the repo)

1. `git fetch origin main && git checkout -B main origin/main`. Read this file and the most recent `content/days/*.json`.
2. Write `content/days/<date>.json` for today's three stories (format below). Use exactly the same three passages as
   today's PDF, paragraph for paragraph (no [1] markers). Reuse the PDF's 6 reading questions and answer key.
   Check which Use of English parts today needs: `node kit/uoe_plan.js <date>`.
3. `node kit/validate.js content/days/<date>.json` — fix every ERROR and WARN and rerun until it says OK.
4. `pip install --break-system-packages -q kokoro-onnx soundfile`, then `cd content && python3 ../kit/gen_audio.py days/<date>.json`
   (downloads ~350 MB of voice model into content/tts-model once, then makes ~100 mp3 files; 10–20 minutes, run it in
   the background and wait). Delete `content/_tmp.wav` afterwards. If the date already had audio, delete
   `content/audio/<date>/` first. Validate again.
5. Add the date to `content/days/index.json` → `{"days": [..., "<date>"], "updated": "<date>"}` (keep older dates).
6. `git add` only `content/days/<date>.json`, `content/days/index.json` and `content/audio/<date>/` (never tts-model or
   temp files), commit "Add <date>", then `git pull --rebase origin main` (the A2 task pushes to the same branch) and
   push to `main` (no PR, no other branch).
7. After about a minute check both workflows ("Upload content to WeChat Cloud", "Publish web version (GitHub Pages)")
   with `gh api "repos/Borami-hub/daily-news/actions/runs?per_page=4"`. If Pages fails with a temporary GitHub error,
   start a fresh run with `gh api -X POST repos/Borami-hub/daily-news/actions/workflows/pages.yml/dispatches -f ref=main`
   (re-running the failed run fails again because of a duplicate artifact).
8. Tell the teacher in one Chinese sentence that the app has today's stories, with each article's narrator voice.

## Day file format (all student-facing text in English, no Chinese)

```
{
  "date": "YYYY-MM-DD",
  "headline": "≤ 80 chars, a fresh title joining today's three topics (never 'Today's 3 stories')",
  "teaser": "one sentence of 2–3 hook questions",
  "articles": [ ARTICLE, ARTICLE, ARTICLE ],
  "uoe": USE_OF_ENGLISH   (see the Use of English section below)
}
```

ARTICLE:

| field | content |
|---|---|
| `id` | `n<YYYYMMDD>-<1..3>` |
| `topic` | one of Space, Environment, Health, Technology, Science, Society, Culture, Economy, Nature, Animals, Geography. |
| `title`, `dek` | the PDF title; a one-sentence standfirst that frames the critical-thinking angle |
| `sources` | `[{ "name": "Outlet, date", "url": "https://…" }]` |
| `paras` | array of paragraph strings = the PDF passage (600–800 words) |
| `words` | 8–10 items `{ w, level: "Academic"|"Topic term", pos, ipa, syl: [syllables], def, ex }`. About half academic (AWL / C1 words useful across topics), half topic terms. Choose the most useful words for the student. `w` is the dictionary (base) form; the passage may use any form of it (plural, -s, -ed, -ing, etc.), e.g. `plunge` for "plunged". `ex` is a NEW example sentence (not from the passage) that contains `w` exactly. English definitions only. **`forms`** (from 2026-12-04): 1–3 other useful members of the word family `{ w, pos, ex }` — e.g. for `precise`: `{ "w": "precision", "pos": "noun", "ex": "The surgeon worked with great precision." }`; `ex` is a new sentence containing that form exactly. At least 5 words per article need `forms` (use `[]` for words with no useful family, such as melatonin). The daily review turns these into "change the word" questions. |
| `keySentences` | 4–6 items `{ para, text, kind, note }`, one per main paragraph. `text` copied verbatim from that paragraph. `kind`: Main idea / Topic sentence / Cause → effect / Critical thinking / Author's view / Hedging / Key details / Interpretation. `note`: 1–2 sentences on why it matters for TOEFL reading. |
| `questions` | the 6 PDF questions: `{ type, para (0 = whole passage), q, opts[4], a (0–3), why, evidence, optWhy[4], ctx[], steps[3], highlight? }`. The app shows a detailed explanation card after each answer: **`ctx`** = 1–3 `{ para, text, hl }` — sentences needed to solve the question, `text` copied verbatim from that paragraph, `hl` = the key phrase inside it to highlight; include a sentence from another paragraph when a distractor borrows from it. **`optWhy[i]`** must be detailed (1–3 sentences): for the answer start with "Correct." and show the paraphrase (text phrase = option phrase); for each distractor name the trap AND quote or point to the words in the text that rule it out. **`steps`** = 3 `{ t, x }` — "How to solve it": short title + one sentence specific to this question (e.g. find the paragraph / use the key words or context / check against the text and rule out). For sentence-simplification questions add `highlight` = the tested sentence, verbatim. `evidence` = verbatim phrase from that paragraph (empty only if para = 0). `optWhy[i]` explains each option: for the answer start with "Correct."; for distractors name the trap (not mentioned / detail swapped / cause reversed / too extreme / true but not the question / another meaning of the word). Keep the PDF's quality rules: no option can be ruled in or out without reading. Balance answer letters across the day's 18 questions. |
| `kps` | 4–6 key points `{ id: "<article id>-k<n>", tag, fact, q, opts, a }`. `fact` = one sentence to remember; `q`/`opts`/`a` = a short question that tests it (2–4 options). Used in the daily review. |
| `mindmap` | `{ center (≤ 4 words), question, branches: [4 × { title (≤ 3 words), paras: "1–2", blanks: [1–2 short phrases ≤ 7 words], kps: [linked kp ids] }], distractors: [2 phrases: one not in the article, one contradicting it] }` |
| `summary` | TOEFL prose summary: `{ intro, model, options: [6 × { t, ok, why, type: "main"|"detail"|"not"|"contra", para, evidence }] }` — 3 main ideas (ok: true), 1 minor detail, 1 not mentioned (para 0, evidence ""), 1 contradiction. `model` = 2-sentence model summary (≤ 50 words) using transitions (however, while, because, so). Evidence verbatim. |
| `speak` | `{ p, hint, sec: 45–60 }` — TOEFL-style opinion question tied to the story |
| `write` | `{ p, steps: [4 short planning steps], minWords: 120 }` — can mirror the PDF's academic discussion task |

The audio map (`"audio": { text: path }`) is added by `gen_audio.py`; do not write it by hand.

Voices (teacher's rule): words and their example sentences always use `af_heart`, the top-rated US voice. Article reading rotates through the higher-rated voices in `POOL` (gen_audio.py). Never use `af_nicole` or `am_puck`.

## Use of English (CAE & TOEFL) — day-level `uoe` (added 2026-11-24, rotating from 2026-12-04)

The day file carries a short Use of English set built on the day's three stories (app only: not in the PDF or the
podcast). From 2026-12-04 each day has **exactly three parts**, so every day practises both exams:

- CAE slot, cycling: Part 1 multiple-choice cloze → Part 2 open cloze → Part 4 key word transformation.
- Word families, every day: Part 3 (CAE word formation from today's key words; also builds TOEFL vocabulary).
- TOEFL slot, alternating: Part 5 Complete the Words / Part 6 Vocabulary in context.

The pattern repeats every 6 days (about 22–28 items a day). Run `node kit/uoe_plan.js <date>` to see today's three
parts; the validator enforces it.

Number the items 1, 2, 3 … straight through all three parts in part order (item numbers must be unique within the day).

```
"uoe": {
  "title": "Use of English · CAE & TOEFL",
  "intro": "one sentence",
  "parts": [ PART, PART, PART ]    // the three parts from uoe_plan.js, in part order
}
PART 1  { "part": 1, "type": "mc",   "title": "Multiple-choice cloze", "topic": "...", "task": "...",
          "text": "~150-word original text with gaps {1}…{8}",
          "items": [{ "n": 1, "opts": [4 words], "a": 0-3, "focus": "Collocation", "why": "..." }, … 8 items] }
PART 2  { "part": 2, "type": "open", "title": "Open cloze", ... "text": "gaps {n}…", "items": [{ "n", "ans": ["their"], "focus", "why" }, … 8] }
PART 3  { "part": 3, "type": "wf",   "title": "Word families", "topic": "Today's key words", ...
          "text": "~150-word recap of all three stories with 8–10 gaps",
          "items": [{ "n", "stem": "PRECISION", "ans": ["precisely"], "focus": "Noun → adverb · CAE & TOEFL",
                      "family": "precise (adj) · precisely (adv) · precision (n) · imprecise (adj)",
                      "why": "Word family: <same list>. <1 sentence on why this form fits>" }, … 8–10] }
PART 4  { "part": 4, "type": "kwt",  "title": "Key word transformation", "topic": "All three stories", ...
          "items": [{ "n", "s1": "first sentence", "key": "AS", "pre": "start of 2nd sentence", "post": "end of 2nd sentence",
                      "ans": ["at least 3 acceptable versions"], "focus", "why" }, … 6 items] }
PART 5  { "part": 5, "type": "ctw",  "title": "Complete the Words", "topic": "All three stories",
          "task": "Fill in the missing letters to complete the words in the paragraph.",
          "text": "Scientists say the body cl{n} of most teen{n+1} runs late. …",
          "items": [{ "n", "word": "clock", "ans": ["ock", "clock"], "focus": "Noun · spelling in context", "why": "..." }, … 8–10] }
PART 6  { "part": 6, "type": "mc",   "title": "Vocabulary in context", "topic": "All three stories",
          "task": "Choose the meaning closest to the word in capitals, as it is used in the text.",
          "text": "… the district STAGGERED {n} its timetable so that … CONDUCTS {n+1} electricity …",
          "items": [{ "n", "opts": [4 short meanings], "a": 0-3, "focus": "Polysemy · TOEFL vocabulary", "why": "..." }, … 6–8] }
```

Rules (all parts): genuine C1/CAE level; all English; `why` = 1–2 sentences explaining the rule.
- Parts 1 and 6: exactly one defensible option per gap (check that no distractor also fits, including near-synonyms such as despite/given); balance the answer letters.
- Parts 2, 3 and 5: list every acceptable answer in `ans` (lower case; checking ignores case, extra spaces and final punctuation).
- Part 3 (word families, 词性转换): every `stem` is one of today's `words` (any article) or a member of its family, and the
  answer is a DIFFERENT form (noun ↔ verb ↔ adjective ↔ adverb, prefixes un-/in-/ir-/im-/dis-, suffixes -tion/-ment/-ity/-ence/-acy/-ly).
  Spread the items over all three articles, mix word classes, include at least one prefix trap (e.g. inhabitable = habitable).
  `family` lists the main members with word class in brackets; `why` starts with "Word family: " + the same list (the app shows it after checking).
- Part 4: answers are 2–6 words and contain the key word (an inflected form such as REMAINS/REMAINED counts). Give at least 3
  acceptable versions per item (contractions and full forms, alternative word order, near-synonyms) so correct answers are not marked wrong.
- Part 5 (TOEFL Complete the Words): one ~70–100-word academic paragraph recapping the stories. Keep the first sentence whole; then
  delete the second half of 8–10 words (for an odd number of letters, keep the shorter half: "clock" → "cl" + "ock"), choosing
  content words, many of them from today's word lists. In `text`, write the given letters immediately before the gap: `cl{9}`.
  `ans` = [missing letters, whole word], both lower case.
- Part 6 (TOEFL Vocabulary in context): a ~100-word recap paragraph in which each tested word (one of today's words or
  another useful C1 word from the passages) is written in CAPITALS and followed immediately by its gap `{n}`. Options are
  short meanings, as in TOEFL reading vocabulary questions; for words with several meanings include the dictionary
  meaning that does not fit the context as a distractor.
