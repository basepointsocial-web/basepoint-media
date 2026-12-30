"""Hears the finished video with open-source speech recognition and compares it with the script."""
import difflib, json, re, subprocess, sys
from pathlib import Path
from faster_whisper import WhisperModel
name = sys.argv[1]; story = json.loads(Path(f"stories/{name}.json").read_text()); rep = Path(f"output/{name}.json"); r = json.loads(rep.read_text())
words = lambda s: re.findall(r"[a-z0-9]+", s.lower().replace("'", "").replace("-", " "))
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", f"output/{name}.mp4", "-ac", "1", "-ar", "16000", "/tmp/hear.wav"], check=True)
import soundfile; sound = soundfile.read("/tmp/hear.wav", dtype="float32")[0]
segs, _ = WhisperModel("small.en", device="cpu", compute_type="int8").transcribe(sound, beam_size=3)
heard = " ".join(s.text.strip() for s in segs); a = words(" ".join(l["say"] for l in story["lines"])); b = words(heard)
m = difflib.SequenceMatcher(None, a, b, autojunk=False)
r["voice_match"] = round(sum(x.size for x in m.get_matching_blocks()) / max(1, len(a)), 3)
r["heard_differently"] = [[" ".join(a[i1:i2]), " ".join(b[j1:j2])] for t, i1, i2, j1, j2 in m.get_opcodes() if t != "equal"]
p = subprocess.run(["ffmpeg", "-hide_banner", "-i", f"output/{name}.mp4", "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
r["loudness"] = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", p)[-1])
if r["voice_match"] < .8: r["problems"].append(f"voice hard to understand ({r['voice_match']})")
if not -18.5 < r["loudness"] < -12: r["problems"].append(f"loudness {r['loudness']}")
rep.write_text(json.dumps(r, indent=1)); print(r)
