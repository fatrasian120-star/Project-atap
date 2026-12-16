#!/usr/bin/env python3
"""python3 mix.py voice.mp3 music.wav sfx.wav -> mix_raw.wav
Suara asli tidak diubah. Musik = 50% (-6 dB) dari RMS-gated suara; SFX = 50% dengan puncak <= 0.7x puncak suara.
Satu gain linear per stem, tanpa ducking/kompresi."""
import sys, subprocess, numpy as np, wave
SR = 44100
def load(p):
    if p.endswith('.wav'):
        w = wave.open(p); x = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(float) / 32768; return x
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout
    return np.frombuffer(r, '<f4').astype(float)
def grms(x, gate_db=-45):
    n = int(0.05 * SR); m = len(x) // n * n; fr = x[:m].reshape(-1, n); r = np.sqrt((fr ** 2).mean(1) + 1e-12); db = 20 * np.log10(r)
    keep = db > max(gate_db, db.max() - 35); return float(np.sqrt((r[keep] ** 2).mean()))
v = load(sys.argv[1]); mu = load(sys.argv[2]); sf = load(sys.argv[3]); L = len(v)
mu = np.pad(mu, (0, max(0, L - len(mu))))[:L]; sf = np.pad(sf, (0, max(0, L - len(sf))))[:L]
vr, vp = grms(v), np.abs(v).max()
gm = 0.5 * vr / grms(mu); gs = min(0.5 * vr / grms(sf), 0.7 * vp / (np.abs(sf).max() + 1e-9))
mix = v + mu * gm + sf * gs
pk = np.abs(mix).max(); 
if pk > 0.98: mix *= 0.98 / pk   # one linear gain, peak guard
print(f'voice gatedRMS {20*np.log10(vr):.1f} dB | music {20*np.log10(grms(mu*gm)/vr)+0:+.1f} dB vs voice | sfx {20*np.log10(grms(sf*gs)/vr):+.1f} dB vs voice | sfx peak {np.abs(sf*gs).max()/vp:.2f}x voice peak')
w = wave.open('mix_raw.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32767).astype('<i2').tobytes()); w.close()
