# Daily Reading A2 (KET level): how to publish a day

Self-study reading for junior-high students at **A2 / Cambridge KET** level. Since 2026-12-14 the A2 and C1
apps are one app in **Borami-hub/daily-news**: students switch between "基础 A2" and "进阶 C1" at the top
(web and WeChat mini program). A2 texts are not news: they are original A2 coursebook / KET-exam-style texts
chosen by `kit/a2/SYLLABUS.md`, plus a Grammar module (no Use of English at A2).

Everything A2 lives under `content/a2/` and `kit/a2/`. The A2 page (`content/a2/index.html`) reads
`content/a2/days/index.json` (list of dates) and `content/a2/days/<YYYY-MM-DD>.json` (one file per day),
plus audio from `content/a2/audio/<YYYY-MM-DD>/`; audio paths inside the day file stay relative to
`content/a2/` (`audio/<date>/…`). Publishing a day = adding those files. The page never needs editing.

- Web: https://borami-hub.github.io/daily-news/a2/ (GitHub Pages, deployed on every push to `main`;
  the C1 page is the default at https://borami-hub.github.io/daily-news/). The same push uploads the files
  to WeChat Cloud (as `a2/days/…`, `a2/audio/…`) for the mini program.
- The old repo Borami-hub/daily-news-A2 is retired (its site redirects here). Do not publish there.
- Do not touch C1 files (`content/days/`, `content/audio/`, `kit/*.js|py|md` outside `kit/a2/`).
- Example day file: the first file in `content/a2/days/` (read it to see the exact shape).

## Steps (run from the repository root; keep scratch files outside the repo)

1. Attach the repo with add_repo (owner `Borami-hub`, repo `daily-news`, access `push`) and clone it.
   `git fetch origin main && git checkout -B main origin/main`.
2. Read `kit/a2/SYLLABUS.md` and the last 10 day files in `content/a2/days/`, choose today's 3 topic + genre +
   grammar combinations by its rotation rules, and write `content/a2/days/<date>.json` (format below).
3. `node kit/a2/validate.js content/a2/days/<date>.json` — fix every ERROR and rerun until OK. Treat WARN
   lines seriously (word counts, letter balance, long sentences).
4. `pip install --break-system-packages -q kokoro-onnx soundfile && cd content/a2 && python3 ../../kit/a2/gen_audio.py days/<date>.json`
   (downloads ~350 MB of voice model into content/a2/tts-model once, ignored by git; run in the background and wait).
   Delete `content/a2/_tmp.wav` if left. Validate again.
5. Add the date to `content/a2/days/index.json` → `{"days": [..., "<date>"], "updated": "<date>"}` (keep older dates).
6. `git add` only `content/a2/days/<date>.json`, `content/a2/days/index.json` and `content/a2/audio/<date>/`,
   commit "Add A2 <date>", then `git pull --rebase origin main` (the C1 task pushes to the same branch) and push to
   `main` (no PR, no other branch).
7. After about a minute check "Upload content to WeChat Cloud" and "Publish web version (GitHub Pages)" with
   `gh api "repos/Borami-hub/daily-news/actions/runs?per_page=4"`. If Pages fails with a temporary GitHub error,
   start a fresh run with `gh api -X POST repos/Borami-hub/daily-news/actions/workflows/pages.yml/dispatches -f ref=main`.
8. Tell the teacher in Chinese, in one or two sentences, which three texts (title, genre, grammar point) are online.

## Language level (most important)

- **A2 / KET.** Use words from the Cambridge A2 Key vocabulary list wherever possible. Each story may
  add only the 8–10 taught words (`words`) above A2; explain everything else with easy words.
- Sentences short: average ≤ 14 words, none over 25. One idea per sentence.
- Tenses: present simple/continuous, past simple/continuous, present perfect, `will`/`going to`,
  can/must/should, comparatives/superlatives, `if` + present (first conditional). Avoid passive
  except simple `is made / was built`; avoid relative clauses without `who/which/that`.
- 250–350 words, 5–7 short paragraphs, in the shape of the chosen genre (see SYLLABUS.md).
- Written for 12–15-year-olds: friendly, concrete, everyday situations. Build the text so the
  grammar point appears naturally at least 3 times.

## Day file format (student-facing text in English, except the reading-question explanations, which are in simplified Chinese)

```
{
  "date": "YYYY-MM-DD",
  "headline": "≤ 60 chars, a fun title joining today's three texts",
  "teaser": "one sentence with 2–3 easy hook questions",
  "articles": [ ARTICLE, ARTICLE, ARTICLE ]
}
```

ARTICLE:

| field | content |
|---|---|
| `id` | `k<YYYYMMDD>-<1..3>` |
| `topic` | a topic name from SYLLABUS.md (e.g. School & study, Food & drink) |
| `genre` | Article / Story / Email / Interview / Three people / Notices & messages / Blog post |
| `title`, `dek` | short title (≤ 8 words); one easy sentence that makes students want to read |
| `sources` | `[]` for invented texts; `[{ "name": "Site", "url": "https://…" }]` when real facts were used |
| `paras` | 5–7 paragraph strings, 250–350 words in total |
| `words` | 8–10 items `{ w, level: "A2 word"\|"Topic word", pos, ipa, syl, def, ex }`. About half useful KET/A2-B1 words, half topic words. `w` appears in the story (plural/-ed/-ing OK). `syl` = the spelling split into syllables, joining back to `w` exactly (`["ex","pen","sive"]`); `ipa` uses `.` between syllables and `ˈ` before the stressed one, with the same number of syllables as `syl` (`/ɪkˈspen.sɪv/`) — the app shows the split and the stress. `def` = very easy English (≤ 12 words). `ex` = a NEW short example sentence containing `w` exactly. |
| `keySentences` | 3–5 `{ para, text, kind, note }`. `text` verbatim. `kind`: Main idea / Key details / Cause → effect / Time order / Opinion / Grammar to notice. `note`: 1 easy sentence. |
| `questions` | 6 KET reading questions, **3 options each**: `{ type, para, q, opts[3], a (0–2), why, evidence, optWhy[3], steps, marks? }`. Types (use at least 4 different ones): `Detail`, `Main idea`, `Word in context`, `Who / what does it mean?` (reference), `Right / Wrong / Doesn't say` (opts exactly `["Right","Wrong","Doesn't say"]`, at least 1 and at most 2 per story), `Writer's purpose`, `Feelings`, `What does the message say?` (Notices & messages genre: one notice per question, like KET Part 1). `evidence` verbatim from that paragraph (para 0 only for Main idea / Writer's purpose). **Explanations are in simplified Chinese** so students grasp the logic in seconds; the story's words, option text and key phrases stay in English, quoted exactly (e.g. `原文 in the music room at lunch = 选项 in the music room`). `why`: one Chinese sentence quoting the English evidence. `optWhy[i]`: for the answer start with "正确。" and show the match/paraphrase 原文 … = 选项 …; for wrong options say exactly which line of the text it clashes with or that the text never says it. `traps[3]`: Chinese trap label for each wrong option, `null` for the answer — use the familiar names: 无中生有 / 与原文相反 / 细节偷换 / 以偏概全 / 指代错误 / 望文生义 / 偷换概念 / 数字偷换 / 混淆 Wrong / Doesn't say. Options must need the story to answer. Balance A/B/C across the day's 18 questions. `steps`: 2–3 `{ h, t }` for the 解题思路 box shown after answering, in Chinese — `h` a short step name (e.g. 定位 / 找关键词 / 往前找 / 看转折 / 代回验证 / 小心干扰 / 分清 Wrong 和 Doesn't say), `t` one short Chinese sentence (≤ 60 characters) quoting the English text where it helps. Make the steps fit this question, not a fixed template. `marks` (optional): extra short phrases, verbatim from that paragraph, to highlight in "Back to the text" next to the evidence (e.g. the word asked about in Word in context). |
| `grammar` | One junior-high grammar point found in the story: `{ point, rule, table?, examples, items }`. `point` ≤ 6 words (e.g. "Past simple: irregular verbs"). `rule` 2–3 easy sentences. `table` optional: up to 6 pairs `["go","went"]` or `["form","example"]`. `examples`: 2–4 `{ para, text, mark }`, `text` a verbatim sentence from that paragraph, `mark` the grammar words inside it (verbatim). `items`: exactly 6 — at least 2 `{ type: "mc", q, opts[3], a, why }` (q is a sentence with ___ ) and at least 2 `{ type: "fill", q, hint, a, why }` (q has ___ ; `hint` like "(go)"; `a` the exact answer, alternatives joined by " / "). Practice sentences are new (not from the story), about the story's topic or school life. `why` one easy sentence. Over a week, rotate points: past simple, present perfect, comparatives/superlatives, there is/are, can/must/should, will/going to, present continuous, countable/uncountable (some/any, much/many), prepositions of time/place, adverbs of frequency, first conditional, gerund vs to-infinitive, question words, possessives. |
| `kps` | 4–5 key points `{ id: "<article id>-k<n>", tag, fact, q, opts, a }`; `fact` one easy sentence, `q` with 3 options. Daily review. |
| `mindmap` | `{ center (≤ 3 words), question, branches: [4 × { title (≤ 2 words, e.g. Who / Where / Why / What next), paras: "1–2", blanks: [1–2 phrases ≤ 4 words], kps: [kp ids] }], distractors: [2 phrases ≤ 4 words: one not in the story, one wrong] }` |
| `summary` | `{ intro, model, options: [6 × { t, ok, why, type, para, evidence }] }` — 3 main ideas (type "main", ok true), 1 "detail", 1 "not" (para 0, evidence ""), 1 "contra". Each `t` ≤ 15 words. `model` = 2 sentences (≤ 30 words) using but / because / so. |
| `speak` | `{ p, hint, sec: 30–45 }` — KET Speaking-style personal question about the topic (e.g. "Do you like…? Why?"). `hint` gives 2 useful phrases. |
| `write` | `{ p, steps: [3 short steps = 3 things to write about], minWords: 25–35 }` — KET Writing Part 6 (email/message, 25+ words, 3 points) or Part 7 (short story, 35+ words). |

The audio map (`"audio": { text: path }`) is added by `gen_audio.py`; do not write it by hand.

## Voices

Each of the day's 3 texts (paragraphs, key sentences, grammar examples) is read by a different voice.
Words and their example sentences always use one clear American voice (af_heart), so pronunciation
stays the same model every day. `gen_audio.py` rotates 12 voices in a fixed order (US female, US male, UK female, UK male,
repeated three times), 3 per day, so the cycle repeats every 4 days; 2026-11-06 starts with voice 1. It also
writes each article's `voice` label (e.g. "British English · female"), shown on the reading page. Do not set
voices or `voice` by hand.
