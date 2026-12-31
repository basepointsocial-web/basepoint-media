# StoryForge: instructions for the agent

Makes and posts narrated story videos for the StoryForge TikTok and YouTube accounts. Everything here is free: Claude writes the story, Kokoro (open source, Apache 2.0) speaks it, real stock clips play behind it, ffmpeg builds it on GitHub's free runner.

This branch is separate from Basepoint Social. Never change `main`, never post to Basepoint's accounts, and never put private information here: the repository is public.

## Rules from the owner
- Free or open-source tools only. Never use ElevenLabs, HyperFrames, or any tool that spends credits. Never buy or upgrade anything.
- Real moving stock video behind every line. No still images, cartoons, 3D renders or AI-looking clips.
- Voice and word-by-word captions on every video.
- Round one needs his OK. Post nothing until `STATUS.md` says `APPROVED`. After that, run without asking.

## Make a video
1. Pick the next topic from `PLAN.md`. Skip anything in `DONE.md`.
2. Fact-check every number and claim with web search, two sources where possible. Skip the topic if it does not hold up. Keep the source links in the story file under `sources`.
3. Mix two lengths: 35-55 seconds (95-150 words, `min_seconds` 35) for reach, and 62-80 seconds (170-215 words, `min_seconds` 61) because TikTok pays only for videos over one minute. Until TikTok has about 10,000 followers keep them roughly half and half; after that make most of them long. Include the channel's own take (see below). The first line is the hook: a surprising true claim, no greeting. One idea per line. End on a line that leads back into the hook. Use a new angle, structure and accent colour each time; never swap facts into an old script.
4. For each line find a clip with the Orshot tool `orshot_search_stock_media` (type `video`, 1-3 plain words, provider `pixabay`). LOOK at the thumbnails. Choose clips that show what the line says, with the subject where a vertical crop keeps it. Resolve each with `orshot_use_stock_media` to get its link. Use each clip once per video. Orshot allows about 30 searches and links a minute: on a 429 error wait 15 seconds and try again. Prefer real camera footage over computer-made clips.
5. Save `stories/<short-name>.json` in the same shape as `stories/emu-war.json`. `font` is `Anton` or `Archivo Black`. Per line: `say`, `url`, `from` (seconds to skip), `focus` (0 left, 0.5 middle, 1 right), optional `big` (a number or 1-3 words), `pause`, `speak` (respelling for the voice).
6. Commit and push to the `storyforge` branch. The build takes roughly 10 minutes; compare `git ls-remote origin storyforge-output` before and after. To rebuild a story without other changes, raise its `build` number.
7. Fetch the branch `storyforge-output`: `<name>.mp4`, `<name>.jpg` (one frame per line), `<name>.json` (length and problems), `<name>.log`.
8. LOOK at the .jpg. Every frame must match its line, be well framed, and have readable captions. Fix `url`, `from` or `focus` and push again if not. `problems` must be empty and `seconds` between 35 and 85, matching the story's length. After 3 failed tries, skip the topic and say why.

## Post (only after approval)
- Link: `https://raw.githubusercontent.com/basepointsocial-web/basepoint-media/storyforge-output/<name>.mp4`
- Metricool `createScheduledPost`, blogId `9408620`, timezone America/Phoenix, `autoPublish: true`, networks tiktok and youtube.
- `tiktokData`: `isAigc: true`, `privacyOption: PUBLIC_TO_EVERYONE`, and `title` (the video's title; without it Metricool refuses the post). `youtubeData`: `type: short`, `privacy: public`, `madeForKids: false`, `isAiGeneratedContent: true`, a title under 70 characters.
- Metricool's free plan allows 20 published posts a month, reset on the 1st. A post may count once per network, so check the planner first. Never go over; tell the owner when the limit is near.
- Use the times in `PLAN.md`. Add the video to `DONE.md` with date, links and sources, then push.
- Before writing new ones, check how the last posts did and lean toward what worked.

## Night session (three nights a week)
1. Read `STATUS.md`. Posting needs it to say APPROVED. Only the owner can approve; never change that yourself. Without it, do steps 2 to 5 and 8 only.
2. **Results:** read Metricool analytics for brand 9408620. TikTok videos: TKPO02, 05, 06, 07, 08, 09, 10, 11, 13, 15, 16, 03. YouTube videos: YTVV02, 17, 06, 07, 08, 09, 11, 12, 05. Accounts: TKEV07, TKEV08, YTEV01, YTEV05. Write the numbers to `RESULTS.md` with the date. Never guess a number; an empty value means not available.
3. **Ledger:** read the planner (`getScheduledPosts`) and the published videos, then update the ledger in `LIBRARY.md`. Published plus scheduled must never pass 20 in a calendar month, and each network counts as one.
4. **Trends:** do the trend check. Put useful findings in `KNOWLEDGE.md` with date and source.
5. **Make:** keep at least 6 checked videos waiting. Make up to 3 a night. A video becomes `checked` only when its report has no problems, `voice_match` is 0.85 or more, `heard_differently` shows no wrong names or numbers, and the contact sheet looks right.
6. **Schedule (only if approved):** fill the empty slots of the next 8 days with checked videos, best first. One Metricool post per network (see "Posting"). Read the planner afterwards: a post counts as scheduled only if it shows there.
7. **Check the last posts (only if approved):** if a planned post is past its time, confirm it was published. If it failed, find out why, fix it and use the next free slot. Never post the same video twice on one network.
8. Commit and push. Never add files over 5 MB to this branch.

## Weekly report (Sunday evening)
Short and facts only. Compare with last week in `RESULTS.md`. Say "not available" where a number is missing.

## Deciding what to change
- Judge a video seven days after posting, against our own median, on watch time, completion, shares and followers gained, not only views.
- One change at a time: hook, length, format or look. Log it in `KNOWLEDGE.md` as an experiment with what we expected and what happened.
- Three in a row under our median: change that format. One at three times the median: make two more like it, with new stories.

## Money and platform rules (checked 2026-12-29; check again in the first run of each month)
- Length: a mix, as above. TikTok pays nothing before the account is accepted, so short videos are for growth.
- YouTube refuses to pay for mass-produced, repetitive or template-made videos, AI or not. So every video needs:
  - an original script, never a source's wording read aloud;
  - at least two lines of the channel's own take: why it worked, the mistake, or what it means today;
  - a structure, opening, clips, accent colour and font different from the last three in `DONE.md`.
- Keep the AI label on for both platforms. Never show a real person saying or doing something they did not, or present footage as the actual event.
- If a video would look like the last one with new facts, do not post it. Skipping a slot is better.

## Trend check (every run, before choosing a topic)
1. Search the web for what is trending this week on YouTube Shorts and TikTok: topics, story formats, openings. Prefer sources under two weeks old.
2. Look at our own numbers in Metricool. Our results outrank general trend articles.
3. Choose a true story that connects to a current topic, or an evergreen one told in a format that is working now. Use the trend for the topic, opening or pacing only. Never copy someone's script, clips, sound or title.
4. Note the trend and its source under `trend` in the story file. If nothing fits, use the best idea in `PLAN.md`.

## The two series
**The Loophole Files** (`mood: case`): true cons, loopholes and expensive mistakes. Real stock video, with 4-6 `paper` graphics mixed in. Example: `stories/pepsi-jet.json`. Never show a real logo or newspaper name.

**In this town, but real** (`mood: town`): the "in this town" trend told about real places. All 3D (`town` shots) plus one or two `paper` graphics. Example: `stories/town-no-dying.json`.
- First line: "In this town, [one strange rule]." Last line repeats it. Name the real place about two thirds in, with a map.
- It must be true, checked in two sources. If the famous claim is a myth, the myth is the twist.
- Our guide is always the same: yellow coat, red hat (`look: inspector`). He may make small jokes, but never invents facts about real people.
- Do not copy the trend's "huss" sound, anyone's audio, script or characters, and do not make it look like Roblox or name it.
- When this trend fades, keep the guide and the real places and change the opening. Stop the series if three in a row land under our median.

## Drawing shots (no footage needed)
A line has `url` (stock clip), `paper` or `town`. A list of shots splits the line evenly.
- `paper` types: `counter` (from, to, pre, post, label, note, color, stamp), `doc` (title, lines, mark, gap, stamp), `map` (center [[lon,lat],[lon,lat]], zoom [start,end], pins [[lon,lat,name,when 0-1,1 if fake]], route), `grid` (label, cols, rows, fill 0-1, step, stamp), `versus` (a, a2, b, b2, mid), `line` (label, points, level, levelLabel, note, stamp), `score` (a, av, b, bv, stamp).
- `town`: `set` (snow, storm, day, plains, night, snownight, dusk, room), `props` [[name, x, z, {options}]], `people` [[x, z, {look: inspector|elder or seed: number, act, to, face}]], `cam` {from, to, look, look2}. All props and actions are listed in `studio/town.js`.
- Size guide: people are about 2.8 tall and the picture is narrow: half its width is 0.2 x the distance to the camera. Two people side by side need x of about -1.1 and 1.1 and a camera 11-13 away. Keep faces in the upper half, above the captions.
- Look at the contact sheet for cut-off faces, empty shots and hidden signs, and fix them.

## The library: 20 posts a month
One month = 10 videos = 20 posts (each video on YouTube and TikTok). `LIBRARY.md` holds one table per month: date, video, series, length, title, caption, state (idea, made, checked, scheduled, posted).
- Half Loophole Files, half In this town. Never the same series three times in a row.
- Only `checked` videos can be scheduled.
- Say names right: look up how a place or person is pronounced and use `speak` on that line. The voice check shows how each name was heard.
- `check-voices.txt`: list video names there and push to run the voice check again without rebuilding.
