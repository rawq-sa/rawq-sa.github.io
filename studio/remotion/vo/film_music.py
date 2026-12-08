# ساوند سينمائي أصلي لفيلم براند روّق (٣١ ث)
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, lfilter
SR=44100; T=31.0; N=int(SR*T); L=np.zeros(N); R=np.zeros(N); rng=np.random.default_rng(21)
def add(s,t,g=1.0,pan=0.0):
    i=int(t*SR); j=min(N,i+len(s)); s=s[:j-i]*g; L[i:j]+=s*(1-max(0,pan)); R[i:j]+=s*(1+min(0,pan))
def lp(x,f): b,a=butter(2,f/(SR/2)); return lfilter(b,a,x)
def hp(x,f): b,a=butter(2,f/(SR/2),'high'); return lfilter(b,a,x)
t=np.arange(N)/SR
# drone
d=(np.sin(2*np.pi*41.2*t)+0.6*np.sin(2*np.pi*61.7*t+np.sin(t*.4))+0.3*np.sin(2*np.pi*82.4*t))*0.16
d*=np.minimum(1,t/3)*np.where(t>29,np.maximum(0,(31-t)/2),1); L+=d; R+=d*.96
# tension pad rising 8-22
pad=sum(np.sin(2*np.pi*f*t*(1+0.002*np.sin(t*3)))*a for f,a in [(164.8,.3),(196,.25),(246.9,.2),(329.6,.12)])
pad*=np.clip((t-8)/14,0,1)**1.5*np.where(t>22,0,1)*0.22; L+=pad; R+=pad
# final chord 22-31
fin=sum(np.sin(2*np.pi*f*t)*a for f,a in [(110,.4),(164.8,.3),(220,.25),(277.2,.15),(329.6,.12)])
fin*=np.where(t>=22.2,np.exp(-(t-22.2)/5)*np.minimum(1,(t-22.2)/.05),0)*0.3; L+=fin; R+=fin
def impact(g=1):
    n=int(3*SR); tt=np.arange(n)/SR; f=30+70*np.exp(-tt*18)
    return (np.tanh(1.5*np.sin(2*np.pi*np.cumsum(f)/SR))*np.exp(-tt/1.0)+lp(rng.standard_normal(n),1800)*np.exp(-tt/.35)*.45)*g
def whoosh(d=.7): n=int(d*SR); tt=np.arange(n)/SR; return lp(hp(rng.standard_normal(n),300),3500)*np.sin(np.pi*tt/d)**3*.6
def blip(f=1800): n=int(.06*SR); tt=np.arange(n)/SR; return np.sin(2*np.pi*f*tt)*np.exp(-tt/.01)
def glitch(): n=int(.15*SR); s=np.sign(np.sin(2*np.pi*np.linspace(0,60,n)))*np.repeat(rng.standard_normal(n//300+1),300)[:n]; return hp(s,1000)*.15
def flicker(): n=int(.3*SR); tt=np.arange(n)/SR; return hp(rng.standard_normal(n),4000)*(np.abs(np.sin(tt*90))>.7)*.2
def riser(dur): n=int(dur*SR); tt=np.arange(n)/SR; return hp(rng.standard_normal(n),900)*(tt/dur)**2.5*.6
def heartbeat(): n=int(.5*SR); tt=np.arange(n)/SR; return np.sin(2*np.pi*np.cumsum(45+30*np.exp(-tt*25))/SR)*np.exp(-tt/.15)
def shimmer(): n=int(4*SR); tt=np.arange(n)/SR; return sum(np.sin(2*np.pi*f*tt)*np.exp(-tt/(1+i*.4)) for i,f in enumerate([1318.5,1661.2,1975.5,2637]))*.05
add(flicker(),1.0,1); add(flicker(),1.5,.8)
for k in np.arange(2.0,6.0,0.37): add(blip(1500+rng.integers(0,1500)),k,.12,rng.uniform(-.6,.6))
add(glitch(),3.4,1); add(glitch(),4.8,1)
add(whoosh(1.0),5.3,.8); add(impact(.8),6.0)
for k,p in [(7.6,-.5),(9.2,.5),(10.8,-.4),(12.4,.4)]: add(whoosh(.6),k-.3,.5,p); add(blip(2200),k,.25,p)
for k in np.arange(8,14,1.0): add(heartbeat(),k,.4)
add(riser(1.5),12.5,1); add(impact(.9),14.0)
for k in np.arange(14,22,0.5): add(heartbeat(),k,.5)
for k in (15.6,17.2,18.8,20.4): add(whoosh(.5),k-.25,.6); add(glitch(),k,1)
add(riser(2.2),19.8,1.2)
add(impact(1.3),22.2); add(shimmer(),22.4,1); add(whoosh(.8),25.6,.4); add(blip(1200),26.0,.2); add(blip(1600),27.6,.2)
m=np.stack([L,R],1); m=np.tanh(m*1.3); m/=np.max(np.abs(m))*1.05
wavfile.write('film_music.wav',SR,(m*32767).astype(np.int16)); print('ok')
