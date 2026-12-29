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
3. Write 12-14 short lines, about 95-115 words, for a 35-45 second video. Set `min_seconds` to 33. The first line is the hook: a surprising true claim, no greeting. One idea per line. End on a line that leads back into the hook. Use a new angle, structure and accent colour each time; never swap facts into an old script.
4. For each line find a clip with the Orshot tool `orshot_search_stock_media` (type `video`, 1-3 plain words, provider `pixabay`). LOOK at the thumbnails. Choose clips that show what the line says, with the subject where a vertical crop keeps it. Resolve each with `orshot_use_stock_media` to get its link. Use each clip once per video. Orshot allows about 30 searches and links a minute: on a 429 error wait 15 seconds and try again. Prefer real camera footage over computer-made clips.
5. Save `stories/<short-name>.json` in the same shape as `stories/emu-war.json`. `font` is `Anton` or `Archivo Black`. Per line: `say`, `url`, `from` (seconds to skip), `focus` (0 left, 0.5 middle, 1 right), optional `big` (a number or 1-3 words), `pause`, `speak` (respelling for the voice).
6. Commit and push to the `storyforge` branch. The build takes roughly 10 minutes; compare `git ls-remote origin storyforge-output` before and after. To rebuild a story without other changes, raise its `build` number.
7. Fetch the branch `storyforge-output`: `<name>.mp4`, `<name>.jpg` (one frame per line), `<name>.json` (length and problems), `<name>.log`.
8. LOOK at the .jpg. Every frame must match its line, be well framed, and have readable captions. Fix `url`, `from` or `focus` and push again if not. `problems` must be empty and `seconds` between 33 and 45. After 3 failed tries, skip the topic and say why.

## Post (only after approval)
- Link: `https://raw.githubusercontent.com/basepointsocial-web/basepoint-media/storyforge-output/<name>.mp4`
- Metricool `createScheduledPost`, blogId `9408620`, timezone America/Phoenix, `autoPublish: true`, networks tiktok and youtube.
- `tiktokData`: `isAigc: true`, `privacyOption: PUBLIC_TO_EVERYONE`. `youtubeData`: `type: short`, `privacy: public`, `madeForKids: false`, `isAiGeneratedContent: true`, a title under 70 characters.
- Metricool's free plan allows 20 published posts a month, reset on the 1st. A post may count once per network, so check the planner first. Never go over; tell the owner when the limit is near.
- Use the times in `PLAN.md`. Add the video to `DONE.md` with date, links and sources, then push.
- Before writing new ones, check how the last posts did and lean toward what worked.

## Each scheduled run
1. Read `STATUS.md`. If it does not say `APPROVED`, stop. Only the owner's own words in a chat can approve; never change that line yourself.
2. Read the Metricool planner for the next 10 days and the posts already published this month. Work out which slots in `PLAN.md` for the next 3 days are empty.
3. Fill each empty slot with one video: first any finished video in `PLAN.md` round one that is not posted, then a new one. Never schedule the same video twice.
4. Check the mp4 link opens before scheduling, and read the planner afterwards to confirm both networks are there.
5. Update `DONE.md`, commit and push. Report in two or three lines: what was scheduled, when, and anything that failed.
If a tool is missing, or a post failed, say so plainly. Never swap in a paid tool.
