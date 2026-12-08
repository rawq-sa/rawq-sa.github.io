# موسيقى أصلية هادية وفخمة (٢٠ ث): نبض خفيف + باد + ضربات عند الانتقالات
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, lfilter
SR=44100; T=20.0; N=int(SR*T); L=np.zeros(N); R=np.zeros(N); rng=np.random.default_rng(5)
def add(s,t,g=1.0,pan=0.0):
    i=int(t*SR); j=min(N,i+len(s)); s=s[:j-i]*g; L[i:j]+=s*(1-max(0,pan)); R[i:j]+=s*(1+min(0,pan))
def lp(x,f): b,a=butter(2,f/(SR/2)); return lfilter(b,a,x)
def hp(x,f): b,a=butter(2,f/(SR/2),'high'); return lfilter(b,a,x)
t=np.arange(N)/SR
pad=sum(np.sin(2*np.pi*f*t+np.sin(t*(0.3+k*0.1))*2)*a for k,(f,a) in enumerate([(110,.5),(164.8,.35),(220,.3),(261.6,.2),(329.6,.12)]))
pad*=np.minimum(1,t/2.5)*np.where(t>18,np.maximum(0,(20-t)/2),1)*0.18
L+=pad; R+=pad*0.95
def pulse(): n=int(.6*SR); tt=np.arange(n)/SR; f=40+60*np.exp(-tt*30); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-tt/.3)
def tick(): n=int(.05*SR); tt=np.arange(n)/SR; return np.sin(2*np.pi*2600*tt)*np.exp(-tt/.006)
def key(): n=int(.04*SR); return hp(rng.standard_normal(n),2500)*np.exp(-np.arange(n)/SR/.005)
def hit(): n=int(3*SR); tt=np.arange(n)/SR; return (np.sin(2*np.pi*np.cumsum(35+40*np.exp(-tt*20))/SR)*np.exp(-tt/.9)+lp(rng.standard_normal(n),1500)*np.exp(-tt/.5)*.3)
def shimmer(d=2.0): n=int(d*SR); tt=np.arange(n)/SR; s=sum(np.sin(2*np.pi*f*tt)*np.exp(-tt/(.3+i*.2)) for i,f in enumerate([1318,1760,2093,2637])); return s*.08
def whoosh(d=.8): n=int(d*SR); tt=np.arange(n)/SR; return lp(rng.standard_normal(n),1800)*np.sin(np.pi*tt/d)**3*.5
for b in np.arange(4.0,17.0,1.0): add(pulse(),b,.55)
for b in np.arange(4.5,17.0,1.0): add(tick(),b,.12,.3)
for i,k in enumerate(np.arange(1.0,2.9,0.12)): add(key(),k+rng.uniform(-.02,.02),.25,rng.uniform(-.4,.4))
for x in (4.0,9.0,13.0,17.0): add(whoosh(),x-.6,.7); add(hit(),x,.7)
add(shimmer(),17.2,1.0); add(shimmer(),3.0,.6)
m=np.stack([L,R],1); m=np.tanh(m*1.4); m/=np.max(np.abs(m))*1.1
wavfile.write('premium_music.wav',SR,(m*32767).astype(np.int16)); print('ok')
