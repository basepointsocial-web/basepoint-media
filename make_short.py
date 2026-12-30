#!/usr/bin/env python3
"""Turn a story file into a vertical short: free voice + real stock footage + captions.

  python make_short.py stories/costco.json            build the video
  python make_short.py stories/costco.json --voice-only   just hear the script and see its length

Footage comes from Pexels (free key: https://www.pexels.com/api/), read from the
PEXELS_API_KEY variable or a file called pexels_key.txt next to this script.
A line can use your own clip instead:  "clip": "my_clips/warehouse.mp4"
"""
import argparse, json, os, re, shutil, subprocess, sys, urllib.parse, urllib.request
from pathlib import Path
import numpy as np, soundfile as sf

ROOT = Path(__file__).resolve().parent
W, H, FPS = 1080, 1920, 30
MODEL_URL = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/"
MODEL_FILES = ["kokoro-v1.0.onnx", "voices-v1.0.bin"]
UA = {"User-Agent": "Mozilla/5.0 (shorts-maker)"}

def ffmpeg():
    if shutil.which("ffmpeg"): return "ffmpeg"
    import imageio_ffmpeg
    return imageio_ffmpeg.get_ffmpeg_exe()

def run(args):
    p = subprocess.run([ffmpeg(), "-y", "-hide_banner", "-loglevel", "error", *map(str, args)],
                       capture_output=True, text=True, cwd=ROOT)
    if p.returncode: sys.exit("ffmpeg failed:\n" + p.stderr[-1500:])

def download(url, dest, headers=UA):
    dest.parent.mkdir(parents=True, exist_ok=True)
    tmp = dest.with_suffix(dest.suffix + ".part")
    with urllib.request.urlopen(urllib.request.Request(url, headers=headers), timeout=120) as r, open(tmp, "wb") as f:
        shutil.copyfileobj(r, f)
    tmp.replace(dest)

# ---------- voice ----------
def load_voice():
    from kokoro_onnx import Kokoro
    for f in MODEL_FILES:
        if not (ROOT / "models" / f).exists():
            print("Downloading voice model (one time):", f); download(MODEL_URL + f, ROOT / "models" / f)
    return Kokoro(str(ROOT / "models" / MODEL_FILES[0]), str(ROOT / "models" / MODEL_FILES[1]))

def pick_voice(k, spec):
    """'am_michael', or a custom blend like {'am_michael': 60, 'am_fenrir': 40}."""
    if isinstance(spec, str): return spec
    total = sum(spec.values())
    return sum(k.get_voice_style(n) * (w / total) for n, w in spec.items()).astype(np.float32)

def trim(a, sr):
    loud = np.where(np.abs(a) > 0.012)[0]
    return a[max(0, loud[0] - int(.03 * sr)): loud[-1] + int(.08 * sr)] if len(loud) else a

def speak(story):
    k = load_voice(); voice = pick_voice(k, story.get("voice", "am_michael"))
    parts, t = [], 0.0
    for ln in story["lines"]:
        a, sr = k.create(ln.get("speak", ln["say"]), voice=voice, speed=story.get("speed", 1.05), lang="en-us")
        a = trim(a, sr); gap = ln.get("pause", 0.22)
        ln["start"], ln["speech"] = t, len(a) / sr
        parts += [a, np.zeros(int(gap * sr), np.float32)]
        t += len(a) / sr + int(gap * sr) / sr; ln["end"] = t
    audio = np.concatenate(parts); audio *= 0.89 / max(1e-6, np.abs(audio).max())
    return audio, sr, t

# ---------- footage ----------
def pexels_key():
    f = ROOT / "pexels_key.txt"
    return os.environ.get("PEXELS_API_KEY") or (f.read_text().strip() if f.exists() else "")

def find_clip(query, need, used, key):
    url = "https://api.pexels.com/videos/search?" + urllib.parse.urlencode(
        {"query": query, "orientation": "portrait", "per_page": 20})
    with urllib.request.urlopen(urllib.request.Request(url, headers={**UA, "Authorization": key}), timeout=60) as r:
        vids = [v for v in json.load(r)["videos"] if v["id"] not in used]
    # results arrive best match first: take the first that is long enough, else the best match (it gets slowed)
    vids.sort(key=lambda v: v["duration"] < need)
    for v in vids:
        files = [f for f in v["video_files"] if f.get("file_type") == "video/mp4" and f.get("width")]
        if not files: continue
        big = [f for f in files if f["width"] >= 1080]
        f = min(big, key=lambda f: f["width"]) if big else max(files, key=lambda f: f["width"])
        return v, f["link"]
    return None, None

def drawn(ln):
    """Shots drawn by the studio: 'town' (3D) or 'paper' (moving graphic). A list splits the line evenly."""
    k = "town" if "town" in ln else "paper" if "paper" in ln else None
    if not k: return []
    v = ln[k] if isinstance(ln[k], list) else [ln[k]]
    return [{k: x} for x in v]

def draw(story, work):
    """Renders every drawn shot, two at a time."""
    jobs = []
    for i, ln in enumerate(story["lines"]):
        f0, f1 = round(ln["start"] * FPS), round(ln["end"] * FPS); shots = drawn(ln)
        for j, sh in enumerate(shots):
            a, b = f0 + (f1 - f0) * j // len(shots), f0 + (f1 - f0) * (j + 1) // len(shots)
            jobs.append([sh, (b - a) / FPS, str(work / f"s{i:02d}{'abcdefgh'[j]}.mp4")])
    if not jobs: return
    jobs.sort(key=lambda j: -j[1]); procs = []
    for n in range(2):
        f = work / f"jobs{n}.json"; f.write_text(json.dumps(jobs[n::2]))
        procs.append(subprocess.Popen([sys.executable, str(ROOT / "studio" / "render.py"), str(f)]))
    if any([p.wait() for p in procs]): sys.exit("Drawing failed")

def gather(story, work):
    used, credits, key = set(), [], pexels_key()
    for i, ln in enumerate(story["lines"]):
        if drawn(ln): continue
        if ln.get("url"):
            p = ROOT / "footage" / re.sub(r"[^A-Za-z0-9._-]", "_", ln["url"].split("//")[-1])[-90:]
            if not p.exists():
                try: download(ln["url"], p)
                except Exception as e: sys.exit(f"Line {i+1}: could not download {ln['url']} ({e})")
            ln["file"] = p; continue
        if ln.get("clip"):
            p = ROOT / ln["clip"]
            if not p.exists(): sys.exit(f"Line {i+1}: can't find {p}")
            ln["file"] = p; continue
        if not key: sys.exit("No Pexels key. Get a free one at https://www.pexels.com/api/ and paste it into pexels_key.txt")
        v, link = find_clip(ln["footage"], ln["end"] - ln["start"], used, key)
        if not v: sys.exit(f'Line {i+1}: nothing found for "{ln["footage"]}". Try simpler words.')
        used.add(v["id"]); p = ROOT / "footage" / f'{v["id"]}.mp4'
        if not p.exists(): download(link, p)
        ln["file"] = p
        credits.append(f'{i+1}. {ln["footage"]}: {v["user"]["name"]} - {v["url"]}')
        print(f'  {i+1:>2}. "{ln["footage"]}" -> {v["url"]}')
    if credits: (work / "footage_credits.txt").write_text("\n".join(credits), encoding="utf-8")

def clip_length(path):
    p = subprocess.run([ffmpeg(), "-hide_banner", "-i", str(path)], capture_output=True, text=True)
    m = re.search(r"Duration: (\d+):(\d+):([\d.]+)", p.stderr)
    return int(m[1]) * 3600 + int(m[2]) * 60 + float(m[3]) if m else 0

def check_moves(ln, i):
    """Refuse still pictures: the part of the clip that is used must actually move."""
    if drawn(ln): return
    p = subprocess.run([ffmpeg(), "-hide_banner", "-ss", str(ln.get("from", 0)), "-t", str(ln["end"] - ln["start"]), "-i", str(ln["file"]),
                        "-an", "-vf", "scale=320:-2,freezedetect=n=0.0005:d=1.2", "-f", "null", "-"], capture_output=True, text=True)
    if "freeze_start" in p.stderr: return f"line {i+1}: the clip looks frozen"
    if clip_length(ln["file"]) < 1: return f"line {i+1}: the clip is too short"

def cut(ln, i, out):
    f0, f1 = round(ln["start"] * FPS), round(ln["end"] * FPS)
    frames = f1 - f0; need = frames / FPS
    have = max(.1, clip_length(ln["file"]) - ln.get("from", 0))
    slow = min(2.0, max(1.0, need / have * 1.02))
    z = f"1+0.06*on/{frames}" if i % 2 == 0 else f"1.06-0.06*on/{frames}"     # slow push in, then out
    vf = (f"setpts={slow:.4f}*(PTS-STARTPTS),fps={FPS},scale={W}:{H}:force_original_aspect_ratio=increase:flags=lanczos,"
          f"crop={W}:{H}:(iw-ow)*{ln.get('focus', .5)}:(ih-oh)/2,"
          f"zoompan=z='{z}':x='(iw-iw/zoom)/2':y='(ih-ih/zoom)/2':d=1:s={W}x{H}:fps={FPS},"
          f"eq=contrast=1.06:saturation=1.08:brightness=-0.03,tpad=stop_mode=clone:stop_duration=30,"
          f"setsar=1,format=yuv420p")
    run(["-ss", ln.get("from", 0), "-i", ln["file"], "-an", "-vf", vf, "-frames:v", frames,
         "-c:v", "libx264", "-preset", "veryfast", "-crf", 18, out])

# ---------- captions ----------
def ts(t): return f"{int(t//3600)}:{int(t%3600//60):02d}:{t%60:05.2f}"
def ass_colour(h): h = h.lstrip("#"); return f"&H00{h[4:6]}{h[2:4]}{h[0:2]}".upper()
def clean(s): return s.replace("{", "(").replace("}", ")").replace("\n", " ")

def captions(story, path):
    accent, font = ass_colour(story.get("accent", "#FFD23F")), story.get("font", "Anton")
    wide = {"Archivo Black": 0.62}.get(font, 1.0)      # wider letters need a smaller size
    out = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {W}
PlayResY: {H}
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,{font},{round(118*(0.5+wide/2))},&H00FFFFFF,&H00FFFFFF,&H00141414,&H80000000,0,0,0,0,100,100,1,0,1,7,3,2,90,150,520,1
Style: Big,{font},300,{accent},{accent},&H00141414,&H80000000,0,0,0,0,100,100,0,0,1,11,5,8,70,70,400,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    for ln in story["lines"]:
        words = clean(ln["say"]).split()
        weight = [len(re.sub(r"\W", "", w)) + 2 + (3 if w[-1] in ".,?!" else 0) for w in words]
        edges = ln["start"] + np.concatenate([[0], np.cumsum(weight)]) / sum(weight) * ln["speech"]
        groups, cur = [], []
        for j, w in enumerate(words):                       # short phrases, broken at punctuation
            cur.append(j)
            if len(cur) == 3 or w[-1] in ".,?!" or len(" ".join(words[c] for c in cur)) > 15:
                groups.append(cur); cur = []
        if cur: groups.append(cur)
        for g, grp in enumerate(groups):
            stop = edges[groups[g+1][0]] if g + 1 < len(groups) else ln["end"]
            for n, j in enumerate(grp):
                end = edges[j+1] if n + 1 < len(grp) else stop
                txt = " ".join(f"{{\\c{accent}}}{words[c].upper()}{{\\c&HFFFFFF&}}" if c == j else words[c].upper() for c in grp)
                out += f"Dialogue: 0,{ts(edges[j])},{ts(end)},Cap,,0,0,0,,{txt}\n"
        if ln.get("big"):
            pop = r"{\fscx70\fscy70\t(0,120,\fscx106\fscy106)\t(120,200,\fscx100\fscy100)}"
            size = int(min(300, 2250 / max(1, len(ln["big"]))) * wide)
            out += f"Dialogue: 1,{ts(ln['start']+.1)},{ts(ln['end'])},Big,,0,0,0,,{pop}{{\\fs{size}}}{clean(ln['big'])}\n"
    path.write_text(out, encoding="utf-8")

# ---------- main ----------
def main():
    ap = argparse.ArgumentParser(); ap.add_argument("story"); ap.add_argument("--voice-only", action="store_true")
    a = ap.parse_args(); src = Path(a.story).resolve(); story = json.loads(src.read_text(encoding="utf-8"))
    name = src.stem; out = ROOT / "output"; work = out / name; work.mkdir(parents=True, exist_ok=True)
    print("1/4 Voice"); audio, sr, total = speak(story)
    if story.get("mood"):
        sys.path.insert(0, str(ROOT / "studio")); import sound
        audio = sound.mix(audio, sr, story)
    sf.write(work / "voice.wav", audio, sr)
    print(f"    {total:.1f} seconds" + ("" if total >= 61 else "  (under 61s: too short for TikTok Creator Rewards)"))
    if a.voice_only: return print("Listen:", work / "voice.wav")
    print("2/4 Footage"); gather(story, work)
    problems = [x for x in (check_moves(ln, i) for i, ln in enumerate(story["lines"])) if x]
    if total < story.get("min_seconds", 61): problems.append(f"only {total:.1f}s long")
    print("3/4 Drawing and cutting"); draw(story, work); listing = ""
    for i, ln in enumerate(story["lines"]):
        if drawn(ln):
            for j in range(len(drawn(ln))): listing += f"file 's{i:02d}{'abcdefgh'[j]}.mp4'\n"
            continue
        cut(ln, i, work / f"s{i:02d}.mp4"); listing += f"file 's{i:02d}.mp4'\n"
    (work / "list.txt").write_text(listing); captions(story, work / "captions.ass")
    print("4/4 Captions and sound"); rel = f"output/{name}"
    run(["-f", "concat", "-i", f"{rel}/list.txt", "-i", f"{rel}/voice.wav",
         "-vf", f"ass={rel}/captions.ass:fontsdir=fonts", "-af", "loudnorm=I=-15:TP=-1.5:LRA=11,aresample=48000",
         "-c:v", "libx264", "-preset", "medium", "-crf", 23, "-maxrate", "6M", "-bufsize", "12M", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "160k",
         "-movflags", "+faststart", "-shortest", f"output/{name}.mp4"])
    n = len(story["lines"]); final = f"output/{name}.mp4"; times = [(l["start"] + min(1.2, (l["end"] - l["start"]) * .6)) for l in story["lines"]]
    pick = "+".join(f"eq(n\\,{int(t*FPS)})" for t in times); rows = -(-n // 6)
    run(["-i", final, "-vf", f"select='{pick}',scale=270:-1,tile=6x{rows}", "-frames:v", 1, "-fps_mode", "vfr", f"output/{name}.jpg"])
    (out / f"{name}.json").write_text(json.dumps({"video": f"{name}.mp4", "seconds": round(clip_length(ROOT / final), 1),
        "megabytes": round((ROOT / final).stat().st_size / 1e6, 1), "problems": problems, "title": story.get("title", ""), "caption": story.get("caption", "")}, indent=1))
    print("Problems:", problems or "none")
    for f in [*work.glob("s*.mp4"), *work.glob("jobs*.json")]: f.unlink()
    print("Done:", out / f"{name}.mp4")

if __name__ == "__main__": main()
