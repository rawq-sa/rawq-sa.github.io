"""يحوّل صفحة HTML متحركة إلى فيديو ٩:١٦.
الصفحة لازم يكون فيها window.render(t) ترسم اللحظة t بالثواني (شوف example.html).
الاستخدام:
  python3 render.py page.html out.mp4 14.5          # فيديو كامل
  python3 render.py page.html check 14.5 1.5 6 10    # صور فحص لهاللحظات قبل الرندر
"""
import asyncio, os, subprocess, sys
from playwright.async_api import async_playwright
FPS = 30
async def main():
    page, out, dur = os.path.abspath(sys.argv[1]), sys.argv[2], float(sys.argv[3])
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--allow-file-access-from-files"])
        pg = await b.new_page(viewport={"width": 1080, "height": 1920})
        await pg.goto("file://" + page); await pg.wait_for_timeout(600)
        if out == "check":
            for t in sys.argv[4:]:
                await pg.evaluate(f"render({t})"); await pg.screenshot(path=f"check_{t}.jpg", type="jpeg", quality=80)
            await b.close(); return
        tmp = out + ".tmp.mp4"
        ff = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", str(FPS), "-i", "-",
                               "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p", "-movflags", "+faststart", tmp], stdin=subprocess.PIPE)
        for i in range(int(FPS * dur)):
            await pg.evaluate(f"render({i / FPS})")
            ff.stdin.write(await pg.screenshot(type="jpeg", quality=92))
        ff.stdin.close(); rc = ff.wait(); await b.close()
        if rc == 0: os.replace(tmp, out)
        print("rc", rc)
asyncio.run(main())
