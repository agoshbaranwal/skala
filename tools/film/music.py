"""tools/film/music.py <out.wav> [seconds] [bpm]: an original upbeat track made in code (free to use anywhere):
kick on every beat, clap on 2 and 4, off-beat hats, a bass line and chord stabs over Am-F-C-G, a fill at the end."""
import sys, numpy as np, wave
OUT = sys.argv[1]; SECS = float(sys.argv[2]) if len(sys.argv) > 2 else 18; BPM = float(sys.argv[3]) if len(sys.argv) > 3 else 120
SR = 44100; beat = 60 / BPM; n = int(SECS * SR); L = np.zeros(n); R = np.zeros(n)
rng = np.random.default_rng(7)
def add(sig, t, pan=0.0, gain=1.0):
    i = int(t * SR); j = min(n, i + len(sig))
    if i >= n: return
    s = sig[: j - i] * gain
    L[i:j] += s * (1 - max(0, pan)); R[i:j] += s * (1 + min(0, pan))
def env(d, a=0.002, r=None):
    k = int(d * SR); e = np.ones(k); ka = max(1, int(a * SR)); e[:ka] = np.linspace(0, 1, ka)
    e *= np.exp(-np.linspace(0, 1, k) * (r or 6)); return e
def kick():
    d = 0.35; t = np.arange(int(d * SR)) / SR; f = 45 + 110 * np.exp(-t * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(d, r=7)
def clap():
    d = 0.2; s = rng.standard_normal(int(d * SR)); s = np.convolve(s, np.ones(4) / 4, "same") - np.convolve(s, np.ones(40) / 40, "same")
    return s * env(d, r=14) * 0.9
def hat(d=0.05):
    s = rng.standard_normal(int(d * SR)); s = s - np.convolve(s, np.ones(6) / 6, "same"); return s * env(d, r=18) * 0.5
def tone(freq, d, kind="saw", r=5):
    t = np.arange(int(d * SR)) / SR
    if kind == "saw": s = 2 * ((t * freq) % 1) - 1; s = np.convolve(s, np.ones(8) / 8, "same")
    elif kind == "sq": s = np.sign(np.sin(2 * np.pi * freq * t)) * 0.5 + np.sin(2 * np.pi * freq * t) * 0.5
    else: s = np.sin(2 * np.pi * freq * t)
    return s * env(d, a=0.005, r=r)
nf = lambda m: 440 * 2 ** ((m - 69) / 12)
chords = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]   # Am F C G
roots = [45, 41, 36, 43]
beats = int(SECS / beat)
for b in range(beats):
    t = b * beat; bar = b // 4; pos = b % 4; ch = (bar % 4)
    intro = bar == 0; last = b >= beats - 4
    add(kick(), t, gain=0.9 if not intro else 0.6)
    if pos in (1, 3) and not intro: add(clap(), t, gain=0.55)
    add(hat(), t + beat / 2, pan=0.3, gain=0.6)
    if not intro: add(hat(0.03), t + beat * 0.75, pan=-0.3, gain=0.35)
    if not intro:
        add(tone(nf(roots[ch]), beat * 0.45, "saw", r=4), t, gain=0.5)
        add(tone(nf(roots[ch] + 12), beat * 0.3, "saw", r=6), t + beat / 2, gain=0.35)
    if pos in (0, 2) and not intro:
        for m in chords[ch]: add(tone(nf(m + 12), beat * 0.35, "sq", r=8), t + (beat / 2 if pos == 2 else 0), pan=0.15, gain=0.12)
    if last and pos == 3:
        for k in range(4): add(clap(), t + k * beat / 4, gain=0.4 + 0.1 * k)
# a soft riser into the end card and a final hit
mix = np.stack([L, R], 1); mix /= max(1e-9, np.abs(mix).max()) / 0.89
fade = int(0.4 * SR); mix[-fade:] *= np.linspace(1, 0, fade)[:, None]
with wave.open(OUT, "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype("<i2").tobytes())
print("wrote", OUT, SECS, "s at", BPM, "bpm")
