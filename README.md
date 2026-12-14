# 每日精读 · daily content

Content for the 每日精读 WeChat mini program and web app (daily English reading for students), with two
levels: **进阶 C1** (news, TOEFL / CAE) and **基础 A2** (KET-level texts + grammar). Students switch at the top
of the home page; C1 is the default. Each level keeps its own progress, reviews and check-ins.

Web: https://borami-hub.github.io/daily-news/ (C1) · https://borami-hub.github.io/daily-news/a2/ (A2)

```
content/index.html              C1 web app; content/a2/index.html = A2 web app (both have the level switch)
content/days/index.json         C1: list of published dates
content/days/<YYYY-MM-DD>.json  C1: one day: 3 articles, words, questions, mind map, summary, speaking, writing, Use of English
content/audio/<YYYY-MM-DD>/     C1: mp3 narration referenced by the day file
content/a2/days/…, a2/audio/…   A2: same layout (audio paths in A2 day files are relative to content/a2/)
kit/                            C1: PIPELINE.md (day file format), validate.js, gen_audio.py, uoe_plan.js
kit/a2/                         A2: PIPELINE.md, SYLLABUS.md, validate.js, gen_audio.py
scripts/upload-to-wechat.mjs    uploads content/ to WeChat Cloud Development storage
miniprogram/                    the WeChat mini program (students' app); see miniprogram/README.md
```

**Daily flow.** Two morning scheduled tasks publish here: A2 (7:00, `kit/a2/PIPELINE.md`, files under
`content/a2/`) and C1 (8:30, `kit/PIPELINE.md`). The C1 task builds the day file from the teacher's three picked
stories, validates it (`node kit/validate.js content/days/<date>.json`), generates audio, adds the
date to `content/days/index.json`, and pushes to `main`. The GitHub Action then uploads the new
files to WeChat Cloud, keeping the same paths without the `content/` prefix
(A2 lands in `a2/…`). The web version publishes only the last 30 days of audio (GitHub Pages size limit);
older audio stays in the repo and in WeChat Cloud.

**Secrets** (Settings → Secrets and variables → Actions): `WX_APPID`, `WX_APPSECRET`, `TCB_ENV_ID`.
Until they are set, the Action skips the upload. After adding them, run the Action once by hand
(Actions → Upload content to WeChat Cloud → Run workflow, tick "all") to upload the back catalogue.
