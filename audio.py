#!/usr/bin/env python3
"""Sintesis musik + SFX untuk 'Burung Hantu Satpam Sawah' -> music.wav, sfx.wav (stem saja; level diatur mix.py)."""
import numpy as np, wave
SR = 44100; DUR = 82.0 + 1.0; N = int(SR * DUR); rng = np.random.default_rng(7)
def t_(d): return np.arange(int(SR * d)) / SR
def env(n, a=0.005, r=0.1, curve=3.0):
    e = np.ones(n); na = max(1, int(a * SR)); nr = max(1, int(r * SR)); e[:na] = np.linspace(0, 1, na); e[-nr:] *= np.linspace(1, 0, nr) ** curve; return e
def add(buf, x, t0, g=1.0):
    i = int(t0 * SR); 
    if i >= len(buf) or i < 0: return
    j = min(len(buf), i + len(x)); buf[i:j] += x[:j - i] * g
def lp(x, fc):  # one-pole low-pass
    a = np.exp(-2 * np.pi * fc / SR); y = np.zeros_like(x); s = 0.0
    for i, v in enumerate(x): s = (1 - a) * v + a * s; y[i] = s
    return y
def hp(x, fc): return x - lp(x, fc)
def fastlp(x, fc):
    k = max(1, int(SR / (2 * np.pi * fc))); return np.convolve(x, np.ones(k) / k, mode='same')
def bell(f, d=1.2, g=1.0):
    t = t_(d); return g * (np.sin(2 * np.pi * f * t) + 0.45 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 6) + 0.25 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 9)) * np.exp(-t * 4.2)
def pluck(f, d=0.5, g=1.0):
    t = t_(d); return g * (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(4 * np.pi * f * t) * np.exp(-t * 9) + 0.2 * np.sin(6 * np.pi * f * t) * np.exp(-t * 14)) * np.exp(-t * 7) * env(len(t), 0.002, 0.05)
def pad(f, d, g=1.0):
    t = t_(d); x = sum(np.sin(2 * np.pi * f * m * t + p) / m for m, p in [(1, 0), (2.005, 1.0), (3, 2.0)]); return g * x * env(len(t), min(1.2, d * 0.4), min(1.2, d * 0.5), 1.5)
def bass(f, d=0.4, g=1.0):
    t = t_(d); return g * (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)) * env(len(t), 0.004, 0.18, 2)
def kick(g=1.0):
    t = t_(0.28); f = 120 * np.exp(-t * 18) + 42; return g * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 11)
def noise(d): return rng.standard_normal(int(SR * d))
def hat(g=0.4): n = hp(noise(0.06), 6000) if False else np.diff(noise(0.07), prepend=0) ; return g * n * np.exp(-t_(0.07) * 60)
def whoosh(d=0.7, g=1.0, up=True):
    n = noise(d); t = t_(d); k = np.sin(np.pi * t / d) ** 2; y = np.zeros_like(n)
    for lo, hi in [(300, 900)]: pass
    f = np.linspace(400, 3500, len(t)) if up else np.linspace(3500, 400, len(t)); ph = np.cumsum(f) / SR
    return g * (fastlp(n, 1800) * 2.5) * k * (0.6 + 0.4 * np.sin(2 * np.pi * ph * 0.02))
def hoot(f=330, d=0.55, g=1.0):
    t = t_(d); fr = f * (1 + 0.04 * np.sin(2 * np.pi * 5 * t)) * (1 - 0.1 * t / d); ph = np.cumsum(fr) / SR * 2 * np.pi
    return g * (np.sin(ph) + 0.3 * np.sin(2 * ph)) * env(len(t), 0.06, 0.18, 1.5)
def chirp(f=5200, d=0.05, g=1.0): t = t_(d); return g * np.sin(2 * np.pi * f * t) * env(len(t), 0.004, 0.02)
def squeak(f=2400, d=0.12, g=1.0): t = t_(d); fr = f * (1 + 0.5 * np.sin(np.pi * t / d)); return g * np.sin(np.cumsum(fr) / SR * 2 * np.pi) * env(len(t), 0.005, 0.05)
def thunk(g=1.0): t = t_(0.3); return g * (np.sin(2 * np.pi * 70 * t * np.exp(-t * 3)) * np.exp(-t * 12) + 0.4 * fastlp(noise(0.3), 700) * np.exp(-t * 18))
def chomp(g=1.0): t = t_(0.07); return g * (fastlp(noise(0.07), 2500) * 3) * np.exp(-t * 55) * np.sin(np.pi * np.clip(t / 0.07, 0, 1))
def gulp(g=1.0): t = t_(0.22); f = 520 * np.exp(-t * 5); return g * np.sin(np.cumsum(f) / SR * 2 * np.pi) * np.exp(-t * 11) * env(len(t), 0.003, 0.03)
def boing(f=260, d=0.5, g=1.0): t = t_(d); fr = f * (1 + 0.8 * np.exp(-t * 8) * np.sin(2 * np.pi * 9 * t)); return g * np.sin(np.cumsum(fr) / SR * 2 * np.pi) * np.exp(-t * 6) * env(len(t), 0.004, 0.05)
def sting(g=1.0): t = t_(1.6); return g * (np.sin(2 * np.pi * 110 * t) + np.sin(2 * np.pi * 116.5 * t) + 0.5 * np.sin(2 * np.pi * 55 * t)) * np.exp(-t * 2.2) * env(len(t), 0.004, 0.4, 1.2)
def swell(d, g=1.0): t = t_(d); return g * fastlp(noise(d), 1200) * 3 * (t / d) ** 2 * np.exp(-((t - d) / 0.1) ** 2 * 0)
def crowd(d=1.8, g=1.0): t = t_(d); n = fastlp(noise(d), 1500) * 3; return g * n * (0.6 + 0.4 * np.sin(2 * np.pi * 7 * t)) * env(len(t), 0.2, 0.5, 1.5)
def click(g=1.0): t = t_(0.08); return g * (noise(0.08) * np.exp(-t * 90)) * 0.6
def snore(d=2.0, g=1.0): t = t_(d); ph = (t % 1.0); return g * fastlp(noise(d), 380) * 4 * np.clip(np.sin(np.pi * ph) ** 2, 0, 1)
def clink(g=1.0): return bell(2100, 0.5, g * 0.5)
def flap(d=1.0, g=1.0): t = t_(d); return g * fastlp(noise(d), 700) * 3 * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 9 * t))) * np.sin(np.pi * t / d)

# ---------------- MUSIC ----------------
music = np.zeros(N)
def mf(root, deg, oct_=0): o, d = divmod(deg, 5); return root * 2 ** (([0, 2, 4, 7, 9][d] + 12 * o + 12 * oct_) / 12)
def mnr(root, deg): return root * 2 ** (([0, 3, 5, 7, 10][deg % 5] + 12 * (deg // 5)) / 12)
def arp(t0, t1, root, pattern, step, g=0.4, minor=False, inst=pluck):
    t = t0; i = 0
    while t < t1:
        d = pattern[i % len(pattern)]
        if d is not None: add(music, inst(mnr(root, d) if minor else mf(root, d), 0.45, g), t)
        t += step; i += 1
# 0-16.2 creepy-funny: drone + sparse bells
add(music, pad(110, 16.4, 0.45), 0.0); add(music, pad(164.8, 16.4, 0.22), 0.0)
arp(0.5, 16.2, 220, [0, None, 2, None, 4, None, None, 1], 0.6, 0.3, True, bell)
# 16.4-26.3 frantic comedic (doa, lagu, rumus)
b = 60 / 132
for bi in range(int(16.4 / b), int(26.3 / b)):
    t = bi * b
    if t < 16.4: continue
    add(music, kick(0.5), t) if bi % 2 == 0 else add(music, hat(0.5), t); add(music, bass(mnr(55, [0, 0, 3, 2][bi % 4]), 0.3, 0.55), t); add(music, hat(0.3), t + b / 2)
arp(16.4, 26.3, 220, [0, 2, 3, 2, 1, 3, 4, 2], b / 2, 0.36, True)
# 26.3-31 phone/tidur: soft
add(music, pad(130.8, 4.8, 0.3), 26.3); arp(26.3, 31.0, 262, [0, None, 2, None], 0.7, 0.25, False, bell)
# 31-45.8 sneaky walking (pizzicato) building tension
b2 = 60 / 100
for bi in range(int(31 / b2), int(45.8 / b2)):
    t = bi * b2
    if t < 31: continue
    add(music, bass(mnr(65.4, [0, 0, 3, 0][bi % 4]), 0.35, 0.5), t); add(music, pluck(mnr(261.6, [0, 2, 1, 3][bi % 4]), 0.3, 0.3 + 0.2 * ((t - 31) / 14.8)), t + b2 / 2)
add(music, pad(98, 14.8, 0.28), 31)
# 45.9: music cut for the countdown. 48.3 hatch open sting (SFX). 50.8+ dark low drone
add(music, pad(55, 8.0, 0.55), 50.8)
# 59.2 reveal -> playful upbeat (C pentatonic) until the end
b3 = 60 / 112
for bi in range(int(59.2 / b3), int(82.0 / b3)):
    t = bi * b3
    if t < 59.2: continue
    add(music, kick(0.5), t) if bi % 2 == 0 else add(music, hat(0.5), t); add(music, bass(mf(65.4, [0, 0, 2, 3][bi % 4]), 0.35, 0.6), t); add(music, hat(0.3), t + b3 / 2)
arp(59.2, 82.0, 261.6, [0, 2, 4, 2, 3, 4, 5, 3], b3 / 2, 0.38)

# ---------------- SFX ----------------
sfx = np.zeros(N)
A = lambda x, t, g=1.0: add(sfx, x, t, g)
def crickets(a, bb, g=0.3):
    t = a
    while t < bb:
        for k in range(3): A(chirp(4600 + 120 * (int(t * 3) % 3), 0.045, g), t + k * 0.06)
        t += 0.34 + 0.05 * rng.random()
crickets(0, 16.2, 0.3); crickets(26.3, 45.8, 0.25)
for t in (7.23, 7.67): A(thunk(0.9), t)                       # tuk, tuk (frame 217/230)
for k in range(10): A(thunk(0.45), 8.3 + k * 0.62)             # langkah mondar-mandir (249-332)
A(snore(1.4, 0.3), 3.0)
A(boing(150, 0.9, 0.8), 11.2); A(boing(110, 0.8, 0.7), 14.0)  # bayangan genderuwo / kuntilanak
A(sting(0.9), 16.3); A(thunk(1.0), 16.3); A(crowd(0.6, 0.5), 16.4)   # BRAK
for t in (19.4, 20.0, 20.6): A(bell(1568, 0.8, 0.4), t)        # doa
A(bell(2093, 1.0, 0.5), 21.2); A(whoosh(0.5, 0.5), 21.0)       # lagu kebangsaan (kocak)
for t in (22.8, 23.4, 24.0, 24.6): A(click(1.0), t); A(bell(1200 + 80 * ((t * 7) % 3), 0.3, 0.25), t)   # hitung rumus
for t in (24.9, 25.4): A(boing(180, 0.5, 0.5), t)
for k in range(7): A(bell(1760, 0.6, 0.4), 26.5 + k * 0.38); A(bell(2093, 0.6, 0.3), 26.7 + k * 0.38)  # telepon berdering
A(boing(220, 0.5, 0.5), 27.9)
for k in range(12): A(thunk(0.4), 28.6 + k * 0.4)             # Pak RT datang
A(whoosh(0.6, 0.5), 33.5); A(boing(300, 0.4, 0.4), 33.4); A(boing(260, 0.4, 0.4), 34.4); A(squeak(1400, 0.2, 0.4), 35.4)  # ikon hantu/maling
for k in range(9): A(thunk(0.35), 38.0 + k * 0.5)             # menuju tangga
A(whoosh(0.4, 0.5), 41.2)
for k in range(8): A(thunk(0.4), 42.5 + k * 0.32); A(bell(300, 0.1, 0.2), 42.6 + k * 0.32)  # naik tangga (krak-krak)
for t in (46.0, 46.9, 47.6): A(click(1.2), t); A(bell(1000, 0.5, 0.3), t)  # satu dua tiga
A(sting(0.9), 48.3); A(boing(90, 1.0, 0.6), 48.3)             # pintu plafon dibuka (engsel)
for k in range(5): A(chirp(900 - k * 90, 0.3, 0.2), 48.4 + k * 0.2)
A(sting(1.2), 50.8); A(whoosh(0.7, 0.7, False), 50.8)         # dua mata menyala
A(squeak(2600, 0.5, 0.7), 53.5); A(crowd(0.9, 0.5), 53.5)      # Budi menjerit
A(squeak(2900, 0.7, 0.8), 55.4); A(crowd(1.2, 0.5), 55.4)      # Pak RT menjerit lebih kencang
A(whoosh(0.6, 0.8), 56.8); A(thunk(1.0), 57.6); A(bell(900, 1.0, 0.4), 57.7)   # lempar bambu & kena
A(sting(0.8), 59.2); A(bell(2400, 1.0, 0.5), 59.3); A(boing(420, 0.5, 0.5), 59.8)   # ternyata musang
for k in range(10): A(thunk(0.25), 61.0 + k * 0.3)             # musang berjalan di atap
for k in range(28): A(chomp(0.7), 64.4 + k * 0.17)             # makan pepaya
A(boing(500, 0.6, 0.5), 68.0); A(click(1.0), 70.2)             # menoleh
A(squeak(1800, 0.35, 0.5), 71.2); A(squeak(2000, 0.35, 0.5), 71.8)
A(bell(1800, 1.0, 0.4), 72.9); A(crowd(1.8, 0.35), 74.0)       # pagi: lega
A(boing(140, 0.9, 0.7), 77.5); A(sting(0.7), 81.2)             # cicilan belum lunas

def save(name, x):
    x = np.clip(x, -1, 1); w = wave.open(name, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype('<i2').tobytes()); w.close()
save('music.wav', music / (np.abs(music).max() + 1e-9) * 0.9); save('sfx.wav', sfx / (np.abs(sfx).max() + 1e-9) * 0.9); print('music.wav, sfx.wav ok')
