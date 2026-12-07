# -*- coding: utf-8 -*-
"""
نجم المحلي — واجهة مركز القيادة تشتغل على جهاز باسل بعقل محلي (Ollama/Qwen) وصوت حامد (مجاني).
يفتح على http://localhost:8765
معزول تماماً عن وكيل نجم (core.py): لو وقف هذا ما يأثر على الوكيل.
"""
import json, sys, os, re, glob, subprocess, threading, asyncio, urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

PORT = 8765
OLLAMA = "http://127.0.0.1:11434"
MODEL = "qwen2.5:7b"
VOICE = "ar-SA-HamedNeural"
SYS = ('أنت "نجم"، المساعد الشخصي لباسل. تتكلم باللهجة السعودية العامية الدارجة، '
       'ودود ومختصر ومباشر ومفيد. لا تذكر أنك نموذج أو ذكاء اصطناعي إلا لو سُئلت مباشرة.')

# ===== edge-tts (حامد) — نركّبه لو مو موجود =====
_edge = None
def ensure_edge():
    global _edge
    if _edge is not None:
        return _edge
    try:
        import edge_tts
        _edge = edge_tts
        return _edge
    except Exception:
        try:
            subprocess.run([sys.executable, "-m", "pip", "install", "edge-tts", "--quiet", "--disable-pip-version-check"],
                           timeout=180)
            import edge_tts
            _edge = edge_tts
            return _edge
        except Exception:
            _edge = False
            return False

def tts_hamed(text):
    et = ensure_edge()
    if not et:
        return None
    async def go():
        buf = b""
        c = et.Communicate(text, VOICE)
        async for ch in c.stream():
            if ch.get("type") == "audio":
                buf += ch.get("data", b"")
        return buf
    loop = asyncio.new_event_loop()
    try:
        return loop.run_until_complete(go()) or None
    finally:
        loop.close()

# ===== فتح البرامج والألعاب (مجاني — بدون ذكاء) — نفس منطق نجم القديم =====
APP_URIS = {"discord": "discord://", "spotify": "spotify:", "steam": "steam://open/main", "whatsapp": "whatsapp://", "telegram": "tg://", "epic": "com.epicgames.launcher://open", "netflix": "netflix://"}
WEB_WORDS = ["يوتيوب", "youtube", "قوقل", "جوجل", "google", "تويتر", "twitter", " اكس", "موقع", "http", "رابط", "قوغل"]
APP_WORDS = {
    "واتساب": "whatsapp", "واتس اب": "whatsapp", "whatsapp": "whatsapp",
    "انستقرام": "instagram", "انستغرام": "instagram", "انستا": "instagram", "instagram": "instagram",
    "ديسكورد": "discord", "discord": "discord",
    "تيليقرام": "telegram", "تيليجرام": "telegram", "تلقرام": "telegram", "telegram": "telegram",
    "سبوتيفاي": "spotify", "سبوتفاي": "spotify", "spotify": "spotify",
    "ستيم": "steam", "steam": "steam",
    "فالورانت": "valorant", "valorant": "valorant",
    "نتفلكس": "netflix", "نيتفلكس": "netflix", "netflix": "netflix",
    "ايبك": "epic", "ايبك قيمز": "epic games launcher", "epic": "epic",
    "اوبرا": "opera", "opera": "opera",
    "فايف ام": "fivem", "فايف إم": "fivem", "فايفم": "fivem", "فايف": "fivem", "fivem": "fivem",
    "روكستار": "rockstar games launcher", "rockstar": "rockstar games launcher",
    "قراند": "gta", "جي تي ايه": "gta", "gta": "gta",
    "اوبي اس": "obs", "obs": "obs",
    "تيم فيور": "teamviewer", "تيم فيوور": "teamviewer", "teamviewer": "teamviewer",
    "تيك توك لايف": "tiktok live studio", "tiktok live": "tiktok live studio",
    "روبلوكس": "roblox", "roblox": "roblox", "فورتنايت": "fortnite", "fortnite": "fortnite",
}
def openapp(name):
    n = (name or "").strip().lower()
    toks = [t for t in n.split() if t]
    dirs = [os.path.expandvars("%APPDATA%/Microsoft/Windows/Start Menu/Programs"),
            os.path.expandvars("%ProgramData%/Microsoft/Windows/Start Menu/Programs"),
            os.path.expandvars("%USERPROFILE%/Desktop"),
            os.path.expandvars("%PUBLIC%/Desktop")]
    hit, hit_score = None, -1
    for d in dirs:
        try:
            for f in glob.glob(d + "/**/*.lnk", recursive=True):
                base = os.path.splitext(os.path.basename(f))[0].lower()
                if toks and all(t in base for t in toks):
                    score = 100 - len(base)
                    if score > hit_score:
                        hit, hit_score = f, score
        except Exception:
            pass
    if hit:
        try:
            os.startfile(hit); return "فتحت " + os.path.splitext(os.path.basename(hit))[0]
        except Exception as e:
            return "ما قدرت أفتحه: " + str(e)[:80]
    for k, uri in APP_URIS.items():
        if k in n:
            try:
                os.startfile(uri); return "فتحت " + name
            except Exception:
                pass
    try:
        os.startfile(name); return "فتحت " + name
    except Exception:
        return "ما لقيت تطبيق بهالاسم: " + name
def detect_app(txt):
    txt = (txt or "").lower()
    if not re.search(r"(افتح|افتحلي|شغل|شغّل|فتح|ابي افتح|ابغى افتح)", txt):
        return None
    if any(w in txt for w in WEB_WORDS):
        return None
    if ("كناري" in txt or "canary" in txt) and ("ديسكورد" in txt or "discord" in txt):
        return "discord canary"
    for ar, en in APP_WORDS.items():
        if ar in txt:
            return en
    return None

def ask_ollama(messages):
    body = json.dumps({"model": MODEL, "messages": messages, "stream": False}).encode()
    req = urllib.request.Request(OLLAMA + "/api/chat", data=body,
                                 headers={"Content-Type": "application/json"}, method="POST")
    with urllib.request.urlopen(req, timeout=120) as r:
        j = json.loads(r.read().decode() or "{}")
    return (j.get("message", {}) or {}).get("content", "").strip()

HUD = r'''<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>نجم</title><style>
:root{--ink:#dbeeff;--cy:#49c6ff;--cy2:#7fd0ff;--dim:#6fa0c4;--gold:#e8c766;--panel:rgba(8,22,42,.42);--line:rgba(90,200,255,.22);--glow:0 0 26px rgba(56,189,248,.13),inset 0 0 18px rgba(56,189,248,.05)}
*{margin:0;box-sizing:border-box}html,body{height:100%}
body{background:radial-gradient(120% 70% at 50% 20%,#0a2038 0%,#040d1a 48%,#01050b 100%);color:var(--ink);font-family:"Segoe UI","SF Arabic",Tahoma,system-ui,sans-serif;overflow:hidden;height:100vh}
.wrap{max-width:1320px;margin:0 auto;height:100%;display:flex;flex-direction:column;padding:12px 18px 16px}
.top{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:12px}
.clock .t{font-size:22px;font-weight:600;font-variant-numeric:tabular-nums}.clock .s{font-size:11px;color:var(--dim)}
.statep{justify-self:center;display:flex;align-items:center;gap:12px;padding:8px 26px;border:1px solid rgba(90,200,255,.4);border-radius:14px;background:rgba(8,24,44,.4);box-shadow:0 0 24px rgba(56,189,248,.16)}
.statep .lbl{font-size:13px;letter-spacing:1px;color:#eaf7ff}.tR{justify-self:end;color:var(--cy2);font-size:12px}
.grid{flex:1;display:grid;grid-template-columns:230px 1fr 230px;gap:16px;margin-top:8px;align-items:center}
@media(max-width:820px){.grid{grid-template-columns:1fr}}
.col{display:flex;flex-direction:column;gap:14px}
.panel{background:var(--panel);border:1px solid var(--line);border-radius:18px;padding:14px;box-shadow:var(--glow)}
.panel h3{font-size:11px;letter-spacing:2px;color:var(--cy2);margin-bottom:11px;font-weight:600}
.it{display:flex;align-items:center;gap:10px;padding:7px 0;font-size:13px;color:#cfe6ff}
.it small{display:block;font-size:11px;color:#4fd38a}.it small.mut{color:var(--dim)}
.pill{font-size:11px;color:var(--cy2);background:rgba(56,189,248,.12);border-radius:20px;padding:2px 10px;margin-right:auto}
.bars{display:flex;align-items:flex-end;gap:3px;height:30px;margin-top:6px}
.bars i{flex:1;background:linear-gradient(180deg,#6fd0ff,#1c7aa8);border-radius:2px;height:30%;animation:eq 1.1s ease-in-out infinite}
.bars i:nth-child(2){animation-delay:.1s}.bars i:nth-child(3){animation-delay:.25s}.bars i:nth-child(4){animation-delay:.4s}.bars i:nth-child(5){animation-delay:.15s}.bars i:nth-child(6){animation-delay:.3s}
@keyframes eq{0%,100%{height:20%}50%{height:90%}}.empty{color:var(--dim);font-size:12px}
.orb-col{display:flex;flex-direction:column;align-items:center;gap:12px;min-width:0}
.stage{width:min(420px,70vw);aspect-ratio:1;position:relative}canvas{width:100%;height:100%;display:block}
.greet{display:flex;align-items:center;gap:14px;padding:12px 24px;border:1px solid rgba(90,200,255,.3);border-radius:16px;background:rgba(8,24,44,.4);box-shadow:0 0 22px rgba(56,189,248,.14);max-width:92vw}
.greet .st{font-size:19px;font-weight:600;color:#eaf7ff}.greet .sub{font-size:12px;color:var(--cy2);margin-top:2px;max-width:420px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.micwrap{position:relative;width:88px;height:88px;display:flex;align-items:center;justify-content:center;cursor:pointer}
.micwrap .ring{position:absolute;border-radius:50%;border:1px solid rgba(56,189,248,.4)}.micwrap .r1{inset:0;animation:pl 2.6s ease-out infinite}.micwrap .r2{inset:12px}
@keyframes pl{0%{transform:scale(.88);opacity:.8}100%{transform:scale(1.28);opacity:0}}
.mic{width:60px;height:60px;border-radius:50%;background:radial-gradient(circle at 42% 36%,#eafaff,#bfeaff);display:flex;align-items:center;justify-content:center;box-shadow:0 0 26px rgba(56,189,248,.6)}
.mic.on{background:radial-gradient(circle at 42% 36%,#bfeaff,#49c6ff)}.mic svg{width:25px;height:25px}
.reply{width:min(620px,92vw);background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:14px 16px;text-align:right;max-height:28vh;overflow-y:auto;font-size:15px;line-height:1.7;white-space:pre-wrap;color:var(--ink);box-shadow:var(--glow)}
.reply .rh{font-size:11px;letter-spacing:2px;color:var(--cy2);margin-bottom:8px;display:flex;justify-content:space-between}.reply .rx{cursor:pointer;color:var(--dim)}
</style></head><body><div class="wrap">
<div class="top"><div class="clock"><div class="t" id="clock">—</div><div class="s" id="date">—</div></div>
<div class="statep"><span class="lbl" id="state">جاهز</span></div><div class="tR"><button id="spk" style="background:#15306b;border:1px solid #3b82ff;color:#eaf2ff;border-radius:12px;padding:7px 13px;font-size:13px;cursor:pointer;font-family:inherit">🔇 الصوت مغلق</button></div></div>
<div class="grid">
<div class="col"><div class="panel"><h3>الأنظمة</h3>
<div class="it">المايكروفون <small id="s-mic" class="mut">جاهز</small></div>
<div class="it">العقل <small>محلي · مجاني</small></div>
<div class="it">الصوت <small id="s-voice">حامد · سعودي</small></div></div>
<div class="panel"><h3>الذكاء</h3><div class="it">الحالة <span class="pill" id="intel">جاهز</span></div><div class="bars"><i></i><i></i><i></i><i></i><i></i><i></i></div></div></div>
<div class="orb-col"><div class="stage"><canvas id="c"></canvas></div>
<div class="greet"><div><div class="st" id="st">—</div><div class="sub" id="sub">اضغط المايك وكلّمني</div></div></div>
<div class="micwrap" id="mic"><div class="ring r1"></div><div class="ring r2"></div><div class="mic" id="micbtn"><svg viewBox="0 0 24 24" fill="none" stroke="#06374f" stroke-width="2.2" stroke-linecap="round"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 17v4M8 21h8"/></svg></div></div>
<div class="reply" id="reply" hidden><div class="rh"><span>نجم</span><span class="rx" id="rx">✕</span></div><div id="rbody"></div></div></div>
<div class="col"><div class="panel"><h3>اليوم</h3><div class="empty">—</div></div><div class="panel"><h3>المهام</h3><div class="empty">—</div></div></div>
</div></div>
<script>
const $=id=>document.getElementById(id);
const cv=$('c'),x=cv.getContext('2d');let DPR=Math.min(devicePixelRatio||1,2),W,H;
function size(){const r=cv.getBoundingClientRect();W=cv.width=r.width*DPR;H=cv.height=r.height*DPR}size();addEventListener('resize',size);
const N=1200,P=[];for(let i=0;i<N;i++){const y=1-(i+.5)/N*2,r=Math.sqrt(1-y*y),a=i*2.39996;P.push([Math.cos(a)*r,y,Math.sin(a)*r])}
const RIM=[185,232,255],GLOW=[74,166,255],CORE=[14,31,58],SP=[180,220,255],CY=[90,214,255],GD=[232,199,102];
const rgba=(c,a)=>'rgba('+c[0]+','+c[1]+','+c[2]+','+a+')';
let t=0,ang=0,amp=.06,target=.06,spin=.3,spinT=.3,mode='idle',level=0,hudA=0,hudB=0;
function setMode(m){mode=m;target=m==='listen'?.2:m==='think'?.12:m==='speak'?.16:.06;spinT=m==='think'?.85:m==='speak'?.55:m==='listen'?.5:.3;$('micbtn').classList.toggle('on',m==='listen');const lbl={idle:'جاهز',listen:'أسمعك',think:'يفكّر…',speak:'يتكلم'}[m]||'جاهز';$('state').textContent=lbl;$('intel').textContent=lbl;}
function frame(){t+=.012;spin+=(spinT-spin)*.03;ang+=spin*.012;hudA+=spin*.02;hudB-=spin*.014;let a2=target;if(mode==='speak')a2=target+Math.abs(Math.sin(t*9))*.1;if(mode==='listen')a2=target+level*.25;amp+=(a2-amp)*.08;
x.clearRect(0,0,W,H);const cx=W/2,cy=H*.46,rad=W*.27,pedY=cy+rad*1.5;
let cone=x.createLinearGradient(0,cy,0,pedY);cone.addColorStop(0,rgba(CY,.22+(amp-.06)*1.2));cone.addColorStop(1,rgba(CY,0));x.fillStyle=cone;x.beginPath();x.moveTo(cx-rad*.75,cy);x.lineTo(cx+rad*.75,cy);x.lineTo(cx+rad*.16,pedY);x.lineTo(cx-rad*.16,pedY);x.closePath();x.fill();
let g=x.createRadialGradient(cx,cy,rad*.4,cx,cy,rad*2);g.addColorStop(0,rgba(GLOW,.32+(amp-.06)*1.6));g.addColorStop(.5,rgba(GLOW,.1));g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,W,H);
x.save();x.beginPath();x.arc(cx,cy,rad,0,7);x.clip();let body=x.createRadialGradient(cx-rad*.3,cy-rad*.35,rad*.1,cx,cy,rad);body.addColorStop(0,rgba(CORE,.92));body.addColorStop(.7,'rgba(2,5,12,.94)');body.addColorStop(1,'rgba(0,0,0,.55)');x.fillStyle=body;x.fillRect(0,0,W,H);
const ca=Math.cos(ang),sa=Math.sin(ang),cb=Math.cos(.35),sb=Math.sin(.35);x.globalCompositeOperation='lighter';
for(let i=0;i<N;i++){let a=P[i][0],b=P[i][1],d=P[i][2];const nn=Math.sin(a*3+t*1.6)*Math.cos(b*4-t*1.3)*amp,kk=1+nn;let X=a*kk*ca-d*kk*sa,Z=a*kk*sa+d*kk*ca,Y=b*kk*cb-Z*sb;Z=b*kk*sb+Z*cb;const s=1/(1.9-Z*.6),px=cx+X*rad*.9*s,py=cy+Y*rad*.9*s,al=.18+.55*(Z+1)/2,pu=.7+.3*Math.sin(t*3+i);x.fillStyle=rgba(SP,(al*pu).toFixed(2));x.beginPath();x.arc(px,py,1.4*s+.3,0,7);x.fill()}
x.globalCompositeOperation='source-over';
for(let k=0;k<3;k++){x.save();x.translate(cx,cy);x.rotate(ang*(k+1)*.5+k*2.1);x.strokeStyle=rgba(CY,.4-k*.08);x.lineWidth=1.3*DPR;x.beginPath();x.ellipse(0,0,rad*.98,rad*(.28+k*.12),0,0,7);x.stroke();x.restore()}x.restore();
x.save();x.translate(cx,cy);x.rotate(.785);const dd=(rad*.08)+Math.sin(t*3)*rad*.015;let cg=x.createRadialGradient(0,0,0,0,0,rad*.22);cg.addColorStop(0,rgba(RIM,.95));cg.addColorStop(1,rgba(CY,0));x.fillStyle=cg;x.fillRect(-rad*.22,-rad*.22,rad*.44,rad*.44);x.strokeStyle=rgba(RIM,.9);x.lineWidth=2*DPR;x.strokeRect(-dd,-dd,dd*2,dd*2);x.restore();
const boost=Math.min((amp-.06)*4,.5),R0=rad;x.save();x.translate(cx,cy);
x.save();x.rotate(hudA);x.strokeStyle=rgba(CY,.8+boost);x.lineWidth=2*DPR;x.setLineDash([54*DPR,34*DPR]);x.beginPath();x.arc(0,0,R0*1.34,0,7);x.stroke();x.setLineDash([]);x.restore();
x.save();x.rotate(hudB);x.strokeStyle=rgba(GD,.9);x.lineWidth=2.6*DPR;x.lineCap='round';x.beginPath();x.arc(0,0,R0*1.18,-.55,.95);x.stroke();x.beginPath();x.arc(0,0,R0*1.18,2.3,3.25);x.stroke();x.restore();x.restore();
x.save();x.translate(cx,pedY);for(let k=0;k<3;k++){x.strokeStyle=rgba(CY,(.5-k*.14)+boost*.3);x.lineWidth=(2.4-k*.6)*DPR;x.beginPath();x.ellipse(0,0,rad*(.62-k*.15),rad*(.17-k*.04),0,0,7);x.stroke()}x.restore();
requestAnimationFrame(frame)}frame();
function tick(){const d=new Date();$('clock').textContent=d.toLocaleTimeString('ar-SA',{hour:'2-digit',minute:'2-digit'});$('date').textContent=d.toLocaleDateString('ar-SA',{weekday:'long',day:'numeric',month:'long'})}tick();setInterval(tick,1000);
const hh=(new Date().getUTCHours()+3)%24;$('st').textContent=hh<12?'صباح الخير يا باسل':hh<18?'مساء الخير يا باسل':'مساء النور يا باسل';
let aud=null,fallbackVoice=null;function pv(){try{fallbackVoice=speechSynthesis.getVoices().find(v=>/^ar/i.test(v.lang))||null}catch(e){}}pv();if('speechSynthesis'in window)speechSynthesis.onvoiceschanged=pv;
function speakFallback(tx){try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(tx);if(fallbackVoice)u.voice=fallbackVoice;u.lang='ar-SA';u.rate=.98;u.onstart=()=>setMode('speak');u.onend=()=>setMode('idle');speechSynthesis.speak(u)}catch(e){setMode('idle')}}
let speakOn=false;try{speakOn=localStorage.getItem('najm_voice')==='1'}catch(e){}
const spk=$('spk');function updSpk(){spk.textContent=speakOn?'🔊 الصوت مشغّل':'🔇 الصوت مغلق';spk.style.opacity=speakOn?'1':'.65'}updSpk();
spk.onclick=()=>{speakOn=!speakOn;try{localStorage.setItem('najm_voice',speakOn?'1':'0')}catch(e){}updSpk();if(!speakOn){try{speechSynthesis.cancel()}catch(e){}try{if(aud){aud.pause();aud=null}}catch(e){}setMode('idle')}};
async function speak(tx){if(!tx||!speakOn)return;try{if(aud){aud.pause();aud=null}}catch(e){}
try{const r=await fetch('/tts',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:tx})});
if(r.status===200){const b=await r.blob();aud=new Audio(URL.createObjectURL(b));aud.onplay=()=>setMode('speak');aud.onended=()=>{setMode('idle');aud=null};await aud.play();return}}catch(e){}
speakFallback(tx);}
let hist=[{role:'system',content:'SYSPLACEHOLDER'}];
function showReply(tx){$('rbody').textContent=tx||'';$('reply').hidden=!(tx&&tx.trim());$('reply').scrollTop=0}
async function ask(text){text=(text||'').trim();if(!text)return;$('sub').textContent=text;$('st').textContent='لحظة';setMode('think');hist.push({role:'user',content:text});
try{const r=await fetch('/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:hist})});
const j=await r.json();const reply=(j.reply||'').trim();hist.push({role:'assistant',content:reply});hist=hist.slice(-21);
$('st').textContent='نجم';$('sub').textContent='';showReply(reply);speak(reply);}
catch(e){setMode('idle');$('st').textContent='تعذّر الاتصال';$('sub').textContent='تأكد إن Ollama شغّال'}}
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;let rec=null,listening=false,finalTxt='',silenceT=null,micGranted=false;
async function warmMic(){try{const s=await navigator.mediaDevices.getUserMedia({audio:true});s.getTracks().forEach(t=>t.stop());micGranted=true;$('s-mic').textContent='نشط';$('s-mic').className='';return true}catch(e){$('s-mic').textContent='محتاج إذن';$('sub').textContent='اسمح بالمايك';return false}}
function startRec(){try{if(rec){rec.onend=null;rec.abort()}}catch(e){}rec=new SR();rec.lang='ar-SA';rec.interimResults=true;rec.continuous=true;
rec.onstart=()=>{listening=true;setMode('listen');$('st').textContent='أسمعك';$('sub').textContent='تكلم، وإذا خلصت اسكت'};
rec.onresult=e=>{let s='';for(let i=0;i<e.results.length;i++)s+=e.results[i][0].transcript;if(s.trim()){finalTxt=s;$('sub').textContent=s;level=.6+Math.random()*.4;clearTimeout(silenceT);silenceT=setTimeout(()=>{try{rec.stop()}catch(e){}},1500)}};
rec.onerror=()=>{};rec.onend=()=>{listening=false;level=0;clearTimeout(silenceT);if(finalTxt.trim()){const tt=finalTxt;finalTxt='';ask(tt)}else if(mode==='listen'){setMode('idle');$('st').textContent='نجم';$('sub').textContent='اضغط المايك وكلّمني'}};
try{rec.start()}catch(e){}}
$('mic').onclick=async()=>{if(!SR){$('sub').textContent='المتصفح ما يدعم المايك';return}if(listening){try{rec.stop()}catch(e){}return}if(!micGranted){const ok=await warmMic();if(!ok)return}finalTxt='';startRec()};
$('rx').onclick=()=>{$('reply').hidden=true};
</script></body></html>'''
HUD = HUD.replace("SYSPLACEHOLDER", SYS.replace("'", "\\'"))

class Handler(BaseHTTPRequestHandler):
    def _send(self, code, ctype, data):
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        if data:
            self.wfile.write(data)
    def do_GET(self):
        if self.path in ("/", "/index.html"):
            self._send(200, "text/html; charset=utf-8", HUD.encode("utf-8"))
        else:
            self._send(404, "text/plain", b"not found")
    def do_POST(self):
        try:
            ln = int(self.headers.get("Content-Length", 0))
            body = json.loads(self.rfile.read(ln) or "{}")
        except Exception:
            body = {}
        if self.path == "/chat":
            msgs = body.get("messages") or []
            last_user = ""
            for m in reversed(msgs):
                if m.get("role") == "user":
                    last_user = m.get("content", ""); break
            # 1) أمر فتح برنامج/لعبة — مجاني بدون ذكاء
            appkey = detect_app(last_user)
            if appkey:
                try:
                    r = openapp(appkey)
                except Exception as e:
                    r = "ما قدرت أفتحه: " + str(e)[:80]
                self._send(200, "application/json; charset=utf-8", json.dumps({"reply": r, "action": "open"}).encode("utf-8"))
                return
            # 2) محادثة عادية — العقل المحلي
            if not any(m.get("role") == "system" for m in msgs):
                msgs = [{"role": "system", "content": SYS}] + msgs
            try:
                reply = ask_ollama(msgs)
            except Exception as e:
                reply = "ما قدرت أوصل للعقل المحلي. تأكد إن تطبيق Ollama شغّال. (" + str(e)[:80] + ")"
            self._send(200, "application/json; charset=utf-8", json.dumps({"reply": reply}).encode("utf-8"))
        elif self.path == "/tts":
            text = (body.get("text") or "").strip()
            mp3 = None
            try:
                mp3 = tts_hamed(text) if text else None
            except Exception:
                mp3 = None
            if mp3:
                self._send(200, "audio/mpeg", mp3)
            else:
                self._send(204, "text/plain", b"")
        else:
            self._send(404, "text/plain", b"not found")
    def log_message(self, *a):
        pass

def _free_port():
    # يطرد أي نسخة قديمة ماسكة المنفذ عشان الجديدة تاخذ مكانها
    try:
        out = subprocess.run(["netstat", "-ano", "-p", "tcp"], capture_output=True, text=True, timeout=10).stdout
        mypid = os.getpid()
        for line in out.splitlines():
            if (":%d " % PORT) in line and "LISTENING" in line.upper():
                pid = line.split()[-1]
                if pid.isdigit() and int(pid) != mypid:
                    subprocess.run(["taskkill", "/f", "/pid", pid], capture_output=True, timeout=10)
        import time as _t; _t.sleep(1.5)
    except Exception:
        pass

def serve():
    srv = None
    for _ in range(3):
        try:
            srv = ThreadingHTTPServer(("127.0.0.1", PORT), Handler)
            break
        except OSError:
            _free_port()
    if srv is None:
        return
    threading.Thread(target=ensure_edge, daemon=True).start()  # نجهّز الصوت بالخلفية
    srv.serve_forever()

if __name__ == "__main__":
    serve()
