# موسيقى أصلية لإيدت الموشن الكبير: ٢٤ ث، ١٢٠ BPM، بناء ثم دروب عند ١٠ ث
import numpy as np, json
from scipy.io import wavfile
from scipy.signal import butter, lfilter
SR=44100; T=24.0; N=int(SR*T); L=np.zeros(N); R=np.zeros(N); rng=np.random.default_rng(11); B=0.5
def add(s,t,g=1.0,pan=0.0):
    i=int(t*SR); j=min(N,i+len(s)); s=s[:j-i]*g; L[i:j]+=s*(1-max(0,pan)); R[i:j]+=s*(1+min(0,pan))
def env(n,a=.003,d=.2): t=np.arange(n)/SR; return np.minimum(1,t/a)*np.exp(-t/d)
def hp(x,f): b,a=butter(2,f/(SR/2),'high'); return lfilter(b,a,x)
def lp(x,f): b,a=butter(2,f/(SR/2)); return lfilter(b,a,x)
def kick(g=1): n=int(.4*SR); t=np.arange(n)/SR; f=45+150*np.exp(-t*35); return np.tanh(1.6*np.sin(2*np.pi*np.cumsum(f)/SR))*np.exp(-t/.22)
def clap():
    n=int(.3*SR); s=hp(rng.standard_normal(n),1100)*env(n,.001,.08); o=np.zeros(n)
    for d in (0,.012,.024): k=int(d*SR); o[k:]+=s[:n-k]*.55
    return o
def hat(d=.015): n=int(.12*SR); return hp(rng.standard_normal(n),8500)*env(n,.0005,d)
def saw(f,t): return 2*((f*t)%1)-1
def chord(fs,d,g=.18):
    n=int(d*SR); t=np.arange(n)/SR; s=sum(saw(f,t)+saw(f*1.006,t) for f in fs)/len(fs); return lp(s,2200)*np.minimum(1,t/.05)*np.exp(-t/(d*.8))*g
def pluck(f,d=.25): n=int(d*SR); t=np.arange(n)/SR; s=np.sin(2*np.pi*f*t)+.4*saw(f,t); return lp(s,4000)*env(n,.002,.1)
def sub(f,d): n=int(d*SR); t=np.arange(n)/SR; return np.sin(2*np.pi*f*t)*np.minimum(1,t/.01)*np.exp(-t/(d*.9))
def riser(d): n=int(d*SR); t=np.arange(n)/SR; s=hp(rng.standard_normal(n),600)*(t/d)**2.2; return lp(s,10000)*.55
def whoosh(d=.5): n=int(d*SR); t=np.arange(n)/SR; return lp(rng.standard_normal(n),2500)*np.sin(np.pi*t/d)**2*.7
def impact(): n=int(2.2*SR); t=np.arange(n)/SR; return lp(rng.standard_normal(n),2000)*np.exp(-t/.4)*.6+kick()[:n] if False else np.concatenate([kick(),np.zeros(n-int(.4*SR))])+lp(rng.standard_normal(n),2000)*np.exp(-t/.5)*.5
def tick(): n=int(.04*SR); t=np.arange(n)/SR; return np.sin(2*np.pi*3000*t)*env(n,.0005,.008)
# chords Am F C G
CH=[[220,261.6,329.6],[174.6,220,261.6],[261.6,329.6,392],[196,246.9,293.7]]
SUB=[55,43.65,65.4,49]
mel=[659.3,587.3,523.3,587.3,659.3,784,659.3,587.3]
beats=[]
for i in range(int(T/B)):
    t=i*B; bar=(i//8)%4; beats.append(round(t,2))
    if t<3: add(tick(),t,.3); 
    if 3<=t<10:
        if i%8==0: add(chord(CH[bar],4.0),t,1.0)
        if i%2==0: add(pluck(mel[(i//2)%8]),t,.22,.3)
        if t>=6: add(kick(),t,.7); add(hat(),t+B/2,.2)
    if 10<=t<21:
        add(kick(),t,1.0)
        if i%2==1: add(clap(),t,.5)
        add(hat(),t+B/2,.28,.2); add(hat(.008),t+B/4,.12,-.2); add(hat(.008),t+3*B/4,.12,-.2)
        if i%8==0: add(chord(CH[bar],4.0,.22),t)
        add(sub(SUB[bar],.45),t,.55)
        add(pluck(mel[i%8]*(2 if i%16>=8 else 1),.2),t+B/2,.16,.4)
    if 21<=t<24 and i%2==0: add(chord(CH[0],3.0,.15),21.0) if t==21 else None
for t in (3.0,6.0,14.0,18.0): add(whoosh(),t-.25,.8)
add(riser(3.0),7.0,1.0); add(impact(),10.0,1.0); add(impact(),21.0,1.0)
for t in np.arange(6.5,10,.5): add(tick(),t,.25)
m=np.stack([L,R],1); m=np.tanh(m*1.2); m/=np.max(np.abs(m))*1.05
wavfile.write('legend_music.wav',SR,(m*32767).astype(np.int16)); print('ok')
