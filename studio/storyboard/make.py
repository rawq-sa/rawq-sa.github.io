# يحوّل فكرة فيديو (ملف JSON) لصورة ستوري بورد تنرسل لباسل يعتمدها قبل التنفيذ
# الاستخدام: python studio/storyboard/make.py studio/storyboard/ideas/<id>.json  ->  نفس المسار .png
import json, sys, html, asyncio, pathlib
from playwright.async_api import async_playwright
src = pathlib.Path(sys.argv[1]); idea = json.loads(src.read_text(encoding="utf8"))
here = pathlib.Path(__file__).parent.resolve()
css = (here / "styles-reference.html").read_text(encoding="utf8").split("<style>")[1].split("</style>")[0]
def frame(f, i):
    st = idea.get("style", "A")
    out = f'<div class="f {st}" style="{f.get("bg","")}">'
    if st == "B": out += '<div class="bandB" style="top:0"></div>'
    for ph in f.get("phones", []):
        out += f'<div class="phone" style="left:{ph.get("x",75)}px;top:{ph.get("y",170)}px;transform:rotate({ph.get("r",0)}deg) scale({ph.get("s",1)})"><div class="isl"></div><div class="scr" style="background-image:url(assets/{ph["img"]})"></div></div>'
    for im in f.get("images", []):
        out += f'<img src="assets/{im["img"]}" style="position:absolute;left:{im.get("x",105)}px;top:{im.get("y",200)}px;width:{im.get("w",150)}px;border-radius:{im.get("radius",30)}px;box-shadow:0 20px 50px #0008">'
    if f.get("emoji"): out += f'<div style="position:absolute;top:{f.get("emojiY",200)}px;width:100%;text-align:center;font-size:{f.get("emojiSize",120)}px">{f["emoji"]}</div>'
    if f.get("headline"):
        hl = html.escape(f["headline"]).replace("[", "<b>").replace("]", "</b>")
        out += f'<div class="hl" style="top:{f.get("y",60)}px;font-size:{f.get("size",50)}px;color:{f.get("color","#fff")}">{hl}</div>'
    if f.get("sub"): out += f'<div class="hl" style="top:{f.get("subY",130)}px;font-size:24px;font-family:Plex;color:#e6dcf5">{html.escape(f["sub"])}</div>'
    for c in f.get("chips", []):
        out += f'<div class="chip" style="{c.get("pos","right:18px;top:250px")}">{html.escape(c["t"])}</div>'
    out += f'<div class="n">لقطة {i+1} · {f.get("sec","")}</div></div>'
    return out
frames = "".join(frame(f, i) for i, f in enumerate(idea["frames"]))
doc = f'''<!doctype html><html dir="rtl"><head><meta charset="utf-8"><style>{css}</style></head><body>
<h2>{html.escape(idea["title"])}</h2><p class="d">{html.escape(idea.get("pitch",""))}</p>
<p class="d">🎙️ الصوت: {html.escape(idea.get("voice",""))}</p>
<div class="row" style="flex-wrap:wrap;max-width:{min(len(idea["frames"]),4)*382}px">{frames}</div>
<p class="d">✍️ الكابشن: {html.escape(idea.get("caption",""))}</p></body></html>'''
tmp = here / "_board.html"; tmp.write_text(doc, encoding="utf8")
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page()
        await pg.goto(tmp.as_uri()); await pg.wait_for_timeout(900)
        await pg.screenshot(path=str(src.with_suffix(".png")), full_page=True); await b.close()
asyncio.run(main()); tmp.unlink(); print("ok", src.with_suffix(".png"))
