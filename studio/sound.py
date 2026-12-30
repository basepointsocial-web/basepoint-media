"""Original quiet music bed and sound effects, made from scratch with numpy. No samples, so no licences."""
import numpy as np
def pluck(f, n, sr, damp=.996, seed=0):
    p = max(2, int(sr / f)); b = np.random.default_rng(seed).uniform(-1, 1, p); b = np.convolve(b, np.ones(5) / 5, "same"); out = np.empty(n)
    for i in range(0, n, p):                       # Karplus-Strong, one period at a time
        m = min(p, n - i); out[i:i+m] = b[:m]; b = damp * .5 * (b + np.roll(b, 1))
    return out * np.minimum(1, np.arange(n)[::-1] / (sr * .05))
def thud(sr):
    t = np.arange(int(sr * .28)) / sr; return np.sin(2*np.pi*(95*t - 90*t*t)) * np.exp(-t*17) + np.random.default_rng(1).normal(0, .25, len(t)) * np.exp(-t*70)
def pop(sr):
    t = np.arange(int(sr * .09)) / sr; return np.sin(2*np.pi*(420*t + 2600*t*t)) * np.exp(-t*45)
def swish(sr):
    n = int(sr * .24); x = np.random.default_rng(2).normal(0, 1, n); x = np.convolve(x, np.ones(9)/9, "same") - np.convolve(x, np.ones(60)/60, "same"); return x * np.sin(np.linspace(0, np.pi, n))**2
MOODS = {"town": (104, 196.0, [0, 4, 7, 9], [[0, 7, 12, 16], [9-12, 4, 9, 12], [5, 9, 12, 17], [7, 11, 14, 19]]),
         "case": (92, 146.8, [0, 3, 7, 10], [[0, 7, 12, 15], [-4, 3, 8, 12], [-7, 0, 5, 8], [-5, 2, 7, 11]])}
def mix(voice, sr, story):
    n = len(voice) + int(sr * .15); v = np.concatenate([voice, np.zeros(n - len(voice))]); bpm, root, _, chords = MOODS[story["mood"]]
    beat = 60 / bpm; bed = np.zeros(n + sr); step = 0; t = 0.0; order = [0, 2, 3, 2, 1, 3, 2, 3]
    while t < n / sr:
        ch = chords[(step // 8) % 4]; k = int(t * sr); g = root * 2 ** (ch[order[step % 8]] / 12)
        a = pluck(g, int(sr * .7), sr, seed=step) * (.8 if step % 2 == 0 else .5); m = min(len(a), len(bed) - k); bed[k:k+m] += a[:m]
        if step % 4 == 0:
            b = pluck(root / 2 * 2 ** (ch[0] / 12), int(sr * 1.1), sr, .998, step + 500); m = min(len(b), len(bed) - k); bed[k:k+m] += b[:m] * 1.1
        step += 1; t += beat / 2
    bed = bed[:n]; bed /= np.abs(bed).max() + 1e-9
    w = int(sr * .12); env = np.sqrt(np.convolve(v * v, np.ones(w) / w, "same")); duck = 1 - .45 * np.minimum(1, env / .08)
    fx = np.zeros(n + sr); put = lambda x, at, g: fx.__setitem__(slice(int(at*sr), int(at*sr)+len(x)), fx[int(at*sr):int(at*sr)+len(x)] + x * g) if int(at*sr)+len(x) < len(fx) else None
    for i, ln in enumerate(story["lines"]):
        s, d = ln["start"], ln["end"] - ln["start"]
        if ln.get("big"): put(pop(sr), s + .1, .16)
        p = ln.get("paper")
        if p:
            put(swish(sr), max(0, s - .04), .16); q = p[-1] if isinstance(p, list) else p; m = len(p) if isinstance(p, list) else 1
            if q.get("stamp"): put(thud(sr), s + d * (m - 1) / m + d / m * {"grid": .7, "counter": .68, "line": .75, "map": .65, "score": .7}.get(q["type"], .66), .42)
        elif "town" in ln and i: put(pop(sr), s, .05)
    out = v + bed * .085 * duck + fx[:n]; return (out * min(1, .95 / np.abs(out).max())).astype(np.float32)
