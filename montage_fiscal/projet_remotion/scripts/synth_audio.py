"""Synthesize royalty-free background music and sound effects (no external assets)."""
import sys, os
import numpy as np
from scipy import signal
from scipy.io import wavfile

SR = 44100
OUT = sys.argv[1]
os.makedirs(os.path.join(OUT, "sfx"), exist_ok=True)
rng = np.random.default_rng(7)


def save(name, x, norm=0.9):
    x = np.asarray(x, dtype=np.float64)
    if x.ndim == 1:
        x = np.stack([x, x], axis=1)
    peak = np.max(np.abs(x)) + 1e-9
    x = x / peak * norm
    wavfile.write(os.path.join(OUT, name), SR, (x * 32767).astype(np.int16))


def t_(dur):
    return np.arange(int(dur * SR)) / SR


def bandpass(x, lo, hi, order=2):
    sos = signal.butter(order, [lo, hi], btype="band", fs=SR, output="sos")
    return signal.sosfilt(sos, x)


def lowpass(x, f, order=2):
    sos = signal.butter(order, f, btype="low", fs=SR, output="sos")
    return signal.sosfilt(sos, x)


def highpass(x, f, order=2):
    sos = signal.butter(order, f, btype="high", fs=SR, output="sos")
    return signal.sosfilt(sos, x)


def reverb(x, dur=2.2, decay=3.5, mix=0.25):
    n = int(dur * SR)
    tt = np.arange(n) / SR
    irL = rng.standard_normal(n) * np.exp(-decay * tt)
    irR = rng.standard_normal(n) * np.exp(-decay * tt)
    irL = lowpass(irL, 5000)
    irR = lowpass(irR, 5000)
    irL /= np.sqrt(np.sum(irL ** 2))
    irR /= np.sqrt(np.sum(irR ** 2))
    if x.ndim == 1:
        x = np.stack([x, x], axis=1)
    wl = signal.fftconvolve(x[:, 0], irL)[: len(x)]
    wr = signal.fftconvolve(x[:, 1], irR)[: len(x)]
    wet = np.stack([wl, wr], axis=1)
    return x * (1 - mix) + wet * mix


# ---------------------------------------------------------------- SFX
def sweep_noise(dur, f0, f1, f2, pan=True):
    n = int(dur * SR)
    noise = rng.standard_normal(n)
    out = np.zeros(n)
    # time-varying bandpass by block processing
    blocks = 64
    edges = np.linspace(0, n, blocks + 1).astype(int)
    for i in range(blocks):
        p = i / (blocks - 1)
        fc = f0 + (f1 - f0) * (p / 0.6) if p < 0.6 else f1 + (f2 - f1) * ((p - 0.6) / 0.4)
        lo, hi = max(fc * 0.6, 40), min(fc * 1.6, SR / 2 - 100)
        seg = bandpass(noise[max(0, edges[i] - 2000): edges[i + 1]], lo, hi)
        out[edges[i]: edges[i + 1]] = seg[-(edges[i + 1] - edges[i]):]
    tt = np.arange(n) / n
    env = np.sin(np.pi * np.clip(tt, 0, 1)) ** 1.6
    env *= np.exp(-1.2 * tt)
    out *= env
    if pan:
        L = out * (1 - 0.6 * tt)
        R = out * (0.4 + 0.6 * tt)
        return np.stack([L, R], axis=1)
    return out


save("sfx/whoosh.wav", sweep_noise(0.75, 250, 2600, 500), 0.8)
save("sfx/whoosh_out.wav", sweep_noise(0.55, 1800, 3500, 300)[::-1].copy(), 0.7)
save("sfx/swipe.wav", sweep_noise(0.28, 800, 4000, 1500), 0.6)

# pop
tt = t_(0.12)
f = 700 * np.exp(-tt * 30) + 220
pop = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 38)
pop[:60] += rng.standard_normal(60) * 0.3
save("sfx/pop.wav", pop, 0.7)

# click / tick
tt = t_(0.05)
click = np.sin(2 * np.pi * 2400 * tt) * np.exp(-tt * 160) + highpass(rng.standard_normal(len(tt)), 3000) * np.exp(-tt * 300) * 0.4
save("sfx/click.wav", click, 0.5)

# ding (soft bell)
tt = t_(2.2)
bell = np.zeros_like(tt)
for ratio, amp, dec in [(1, 1, 2.2), (2.0, 0.35, 3.0), (2.76, 0.4, 3.6), (5.4, 0.18, 6), (8.93, 0.08, 9)]:
    bell += amp * np.sin(2 * np.pi * 1046.5 * ratio * tt) * np.exp(-dec * tt)
bell *= np.minimum(1, tt / 0.003)
save("sfx/ding.wav", reverb(bell, 1.5, 4, 0.2), 0.55)

# impact / boom
tt = t_(1.6)
f = 90 * np.exp(-tt * 3) + 38
boom = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 3.2)
boom += lowpass(rng.standard_normal(len(tt)), 900) * np.exp(-tt * 14) * 0.6
save("sfx/impact.wav", reverb(boom, 1.8, 3, 0.25), 0.85)

# riser (noise + rising tone)
tt = t_(1.4)
p = tt / tt[-1]
rise = highpass(rng.standard_normal(len(tt)), 1500) * p ** 2 * 0.5
fr = 200 + 1400 * p ** 2
rise += np.sin(2 * np.pi * np.cumsum(fr) / SR) * p ** 2.5 * 0.35
rise *= np.minimum(1, (tt[-1] - tt) / 0.03)
save("sfx/riser.wav", reverb(rise, 1.2, 4, 0.3), 0.6)

# alert (two soft tones)
tt = t_(0.5)
a = np.zeros_like(tt)
for i, fr in enumerate([880, 660]):
    s = int(i * 0.16 * SR)
    seg = tt[: len(tt) - s]
    a[s:] += np.sin(2 * np.pi * fr * seg) * np.exp(-seg * 9) * (1 + 0.3 * np.sin(2 * np.pi * fr * 2 * seg))
save("sfx/alert.wav", reverb(a, 1.0, 5, 0.2), 0.5)

# cash/counter roll: rapid ticks
tt = t_(0.9)
roll = np.zeros_like(tt)
for k in range(14):
    s = int(k * 0.06 * SR)
    seg = tt[: min(len(tt) - s, int(0.04 * SR))]
    roll[s: s + len(seg)] += np.sin(2 * np.pi * (1800 + 40 * k) * seg) * np.exp(-seg * 180)
save("sfx/counter.wav", roll, 0.45)

# ---------------------------------------------------------------- MUSIC
BPM = 92
beat = 60 / BPM
bar = 4 * beat
TOTAL = 300.0
N = int(TOTAL * SR)
mus = np.zeros((N, 2))


def note_freq(m):
    return 440 * 2 ** ((m - 69) / 12)


# A minor: Am - F - C - G   (midi roots)
prog = [
    (57, [57, 60, 64, 67]),   # Am7
    (53, [53, 57, 60, 64]),   # Fmaj7
    (48, [55, 60, 64, 67]),   # C (add G)
    (55, [55, 59, 62, 66 - 1]),  # G (G B D F#->F = G7 flavour)
]


def add(buf, start, sig, gain=1.0, pan=0.0):
    s = int(start * SR)
    if s >= len(buf):
        return
    e = min(len(buf), s + len(sig))
    sig = sig[: e - s]
    l = np.cos((pan + 1) * np.pi / 4)
    r = np.sin((pan + 1) * np.pi / 4)
    buf[s:e, 0] += sig * gain * l * 1.414
    buf[s:e, 1] += sig * gain * r * 1.414


def pad_note(freq, dur):
    tt = t_(dur)
    x = np.zeros_like(tt)
    for det in (-0.12, 0.0, 0.11):
        f = freq * 2 ** (det / 12)
        for h in range(1, 9):
            x += np.sin(2 * np.pi * f * h * tt + rng.uniform(0, 6.28)) / h ** 1.7
    att, rel = 0.6, 0.9
    env = np.minimum(1, tt / att) * np.minimum(1, np.maximum(0, (dur - tt)) / rel)
    return lowpass(x * env, 1800)


def pluck(freq, dur=1.2):
    n = int(dur * SR)
    period = int(SR / freq)
    buf = rng.uniform(-1, 1, period)
    out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % period]
        buf[i % period] = 0.5 * (buf[i % period] + buf[(i + 1) % period]) * 0.996
    return lowpass(out, 3500)


def ks_cache():
    cache = {}

    def get(m):
        if m not in cache:
            cache[m] = pluck(note_freq(m))
        return cache[m]
    return get


get_pluck = ks_cache()

tt_k = t_(0.45)
kick = np.sin(2 * np.pi * np.cumsum(110 * np.exp(-tt_k * 22) + 45) / SR) * np.exp(-tt_k * 7)
tt_h = t_(0.06)
hat = highpass(rng.standard_normal(len(tt_h)), 7000) * np.exp(-tt_h * 70)
tt_s = t_(0.25)
snap = bandpass(rng.standard_normal(len(tt_s)), 900, 4000) * np.exp(-tt_s * 22)

nbars = int(TOTAL / bar) + 1
arp_patterns = [[0, 1, 2, 3, 2, 1, 2, 3], [0, 2, 1, 3, 0, 2, 3, 2], [3, 2, 1, 0, 1, 2, 3, 1]]
side = np.ones(N)
for b in range(nbars):
    t0 = b * bar
    root, chord = prog[b % 4]
    section = b // 8
    drums_on = b >= 4 and (b % 32) not in (28, 29, 30, 31)
    # pad
    for m in chord:
        add(mus, t0, pad_note(note_freq(m), bar + 0.9), 0.05, pan=rng.uniform(-0.3, 0.3))
    # bass
    for k, (off, ln) in enumerate([(0, 1.5), (2, 1.0), (3.5, 0.5)]):
        tt = t_(ln * beat)
        fb = note_freq(root - 12)
        bs = (np.sin(2 * np.pi * fb * tt) + 0.3 * np.sin(4 * np.pi * fb * tt)) * np.minimum(1, tt / 0.01) * np.exp(-tt * 1.5)
        bs *= np.minimum(1, (tt[-1] - tt) / 0.05)
        add(mus, t0 + off * beat, bs, 0.16 if b >= 2 else 0.0)
    # arpeggio
    if b >= 2:
        pat = arp_patterns[section % 3]
        for k in range(8):
            m = chord[pat[k]] + 12
            add(mus, t0 + k * beat / 2, get_pluck(m), 0.10 * (1.0 if k % 2 == 0 else 0.75), pan=0.35 if k % 2 else -0.35)
    # drums
    if drums_on:
        for k in (0, 2):
            add(mus, t0 + k * beat, kick, 0.33)
            s = int((t0 + k * beat) * SR)
            dl = int(0.35 * SR)
            if s < N:
                e = min(N, s + dl)
                side[s:e] = np.minimum(side[s:e], 0.55 + 0.45 * (np.arange(e - s) / dl))
        for k in (1, 3):
            add(mus, t0 + k * beat, snap, 0.07)
        for k in range(8):
            add(mus, t0 + k * beat / 2 + (beat / 2 if False else 0), hat, 0.035 if k % 2 else 0.02, pan=0.2)

mus *= side[:, None] ** 0.7
# simple stereo delay on everything (subtle)
d = int(beat * 0.75 * SR)
mus[d:, 0] += mus[:-d, 1] * 0.18
mus[d:, 1] += mus[:-d, 0] * 0.18
mus = reverb(mus, 2.5, 2.8, 0.22)
# gentle master: lowpass top, fade in/out
mus = np.stack([lowpass(mus[:, 0], 9000), lowpass(mus[:, 1], 9000)], axis=1)
tt = np.arange(N) / SR
mus *= np.minimum(1, tt / 3)[:, None]
mus *= np.minimum(1, (TOTAL - tt) / 4)[:, None]
mus = np.tanh(mus / np.max(np.abs(mus)) * 1.3) / np.tanh(1.3)
save("music.wav", mus, 0.85)
print("done")
