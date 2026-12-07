# يحوّل نص كل مشهد لصوت (Piper، مجاني ومفتوح المصدر)
import json, subprocess, sys
comp = sys.argv[1]
for line in json.load(open(f"vo/{comp}.json", encoding="utf8")):
    out = f"public/vo/{comp}-{line['id']}.wav"
    subprocess.run(["piper", "--model", "/tmp/voice.onnx", "--length_scale", "0.92", "--output_file", out], input=line["text"].encode("utf8"), check=True)
    print("ok", out)
