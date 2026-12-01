"""Convert generated wavs (lab_NNN.wav) to normalized mp3 clips + rate report.
Usage: python process_voice.py <wav_dir> <lines.json> <out_vo_dir>"""
import json, subprocess, os, re, sys
wav_dir, lines, out = sys.argv[1:4]
L = {o['n']: o for o in json.load(open(lines, encoding='utf-8'))}
os.makedirs(out, exist_ok=True)
AF = ("silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,areverse,"
      "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.12,areverse,loudnorm=I=-16:TP=-1.5:LRA=11")
for f in sorted(os.listdir(wav_dir)):
    m = re.match(r'lab_(\d{3})\.wav$', f)
    if not m: continue
    n = int(m.group(1)); dst = os.path.join(out, f'{n:03d}.mp3')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(wav_dir, f), '-af', AF, '-ac', '1', '-ar', '24000', '-b:a', '48k', dst], check=True)
    d = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', dst], capture_output=True, text=True).stdout)
    w = len(L[n]['say'].split()); r = w / d
    print(n, round(d, 2), w, round(r, 2), '  <-- check' if (r < 1.0 or r > 3.4) and w > 1 else '')
