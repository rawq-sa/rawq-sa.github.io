# موسيقى أصلية مرحة لفيديو الموشن (١٢٠ BPM، ٢٠ ثانية)
import numpy as np, json
from scipy.io import wavfile
from scipy.signal import butter, lfilter
SR=44100; T=20.0; N=int(SR*T); out=np.zeros(N); rng=np.random.default_rng(3)
B=0.5
def add(s,t,g=1.0):
    i=int(t*SR); j=min(N,i+len(s)); out[i:j]+=s[:j-i]*g
def env(n,a=.003,d=.2): t=np.arange(n)/SR; return np.minimum(1,t/a)*np.exp(-t/d)
def hp(x,f): b,a=butter(2,f/(SR/2),'high'); return lfilter(b,a,x)
def lp(x,f): b,a=butter(2,f/(SR/2)); return lfilter(b,a,x)
def kick(): n=int(.35*SR); t=np.arange(n)/SR; f=50+120*np.exp(-t*40); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t/.18)
def clap():
    n=int(.25*SR); s=hp(rng.standard_normal(n),1200)*env(n,.001,.06); o=np.zeros(n)
    for d in (0,.01,.02): k=int(d*SR); o[k:]+=s[:n-k]*.6
    return o
def hat(o=False): n=int((.15 if o else .05)*SR); return hp(rng.standard_normal(n),8000)*env(n,.0005,.06 if o else .015)
def pluck(f,d=.22):
    n=int(d*SR); t=np.arange(n)/SR; s=(np.sign(np.sin(2*np.pi*f*t))*.5+np.sin(2*np.pi*f*2*t)*.3); return lp(s,3500)*env(n,.002,.12)
def bass(f,d=.45): n=int(d*SR); t=np.arange(n)/SR; return np.tanh(2*np.sin(2*np.pi*f*t))*env(n,.005,.3)
def riser(d): n=int(d*SR); t=np.arange(n)/SR; return hp(rng.standard_normal(n),1500)*(t/d)**2*.5
def pop(): n=int(.08*SR); t=np.arange(n)/SR; f=900*np.exp(-t*25)+300; return np.sin(2*np.pi*np.cumsum(f)/SR)*env(n,.001,.03)
def whoosh(): n=int(.4*SR); t=np.arange(n)/SR; return lp(rng.standard_normal(n),3000)*np.sin(np.pi*t/.4)**2*.6
# notes A minor: A3 220 C4 261.6 E4 329.6 G4 392 A4 440 D4 293.7
mel=[440,392,329.6,392, 440,523.3,440,392, 329.6,293.7,329.6,392, 440,392,329.6,261.6]
bl=[110,110,87.3,98]
beats=[]
for i in range(40):
    t=i*B
    if t>=19.5: break
    sec=t
    drums = 2.0<=t<17.5 or t>=18.0
    if t<2: 
        if i%2==0: add(pluck(mel[i%16]),t,.35)
    if drums and not (8.0<=t<8.5):
        add(kick(),t,.9)
        if i%2==1: add(clap(),t,.45)
        add(hat(),t+B/2,.25); add(hat(i%4==3),t+B/4*3,.15 if i%4!=3 else .2)
        add(bass(bl[(i//2)%4]),t,.35); add(bass(bl[(i//2)%4]),t+B*.75,.2)
    if t>=2: add(pluck(mel[i%16]),t,.28); add(pluck(mel[(i+5)%16]*1.0,.15),t+B/2,.16)
    beats.append(round(t,3))
add(riser(1.5),6.5,.5); add(whoosh(),7.8,.6); add(riser(1.5),16.0,.5)
for t in np.arange(8.5,12.0,.5): add(pop(),t+.25,.3)
m=np.tanh(out*1.1); m/=np.max(np.abs(m))*1.05
wavfile.write('motion_music.wav',SR,(np.stack([m,m],1)*32767).astype(np.int16))
json.dump({"beats":beats,"bpm":120},open('motion_beats.json','w')); print(len(beats))
