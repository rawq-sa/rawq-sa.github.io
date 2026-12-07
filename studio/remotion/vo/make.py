# يحوّل نص كل مشهد لصوت (Piper، مجاني ومفتوح المصدر) ويركّبهم في مسار واحد بدون تداخل
import json, subprocess, sys, wave
comp = sys.argv[1]
lines = json.load(open(f"vo/{comp}.json", encoding="utf8"))
parts = []
for l in lines:
    f = f"/tmp/{comp}-{l['id']}.wav"
    subprocess.run(["piper", "--model", "/tmp/voice.onnx", "--length_scale", str(l.get("speed", 0.8)), "--output_file", f], input=l["text"].encode("utf8"), check=True)
    w = wave.open(f); parts.append((l.get("at", 0), w.getparams(), w.readframes(w.getnframes()))); w.close()
p = parts[0][1]; rate, width = p.framerate, p.sampwidth * p.nchannels
out, t, tl = bytearray(), 0.0, []
for at, _, data in parts:
    start = max(at, t + 0.2 if out else at)
    out += b"\0" * (int((start - len(out) / width / rate) * rate) * width)
    out += data; t = len(out) / width / rate
    tl.append({"start": round(start, 2), "end": round(t, 2)})
    print(f"line at {start:.2f}s ends {t:.2f}s")
w = wave.open(f"public/vo/{comp}.wav", "wb"); w.setparams(p); w.writeframes(bytes(out)); w.close()
json.dump(tl, open(f"src/{comp}.timeline.json", "w"))
