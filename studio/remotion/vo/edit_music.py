# موسيقى أصلية للإيدت (مولّدة بالكود، بدون حقوق لأحد)
import numpy as np, json
from scipy.io import wavfile
from scipy.signal import butter, lfilter
SR=44100; T=20.0; N=int(SR*T)
out=np.zeros((N,2))
rng=np.random.default_rng(7)
def add(sig,t,gain=1.0,pan=0.0):
    i=int(t*SR); j=min(N,i+len(sig)); s=sig[:j-i]*gain
    out[i:j,0]+=s*(1-pan)/1.0 if pan>0 else s; out[i:j,1]+=s*(1+pan) if pan<0 else s
def env(n,a=0.005,d=0.3):
    t=np.arange(n)/SR; return np.minimum(1,t/a)*np.exp(-t/d)
def lp(x,f): b,a=butter(2,f/(SR/2)); return lfilter(b,a,x)
def hp(x,f): b,a=butter(2,f/(SR/2),'high'); return lfilter(b,a,x)
def k808(dur=1.2,f0=48):
    n=int(dur*SR); t=np.arange(n)/SR; f=f0+90*np.exp(-t*30)
    ph=2*np.pi*np.cumsum(f)/SR; s=np.tanh(2.2*np.sin(ph))*np.exp(-t/0.55); return s
def boom():
    n=int(2.5*SR); s=k808(2.5,38)*1.1; nz=lp(rng.standard_normal(n),900)*env(n,0.002,0.25)*0.8; return s[:n]+nz
def click(): n=int(0.03*SR); return hp(rng.standard_normal(n),3000)*env(n,0.0005,0.006)
def tick(): n=int(0.05*SR); t=np.arange(n)/SR; return (np.sin(2*np.pi*2400*t)+0.5*np.sin(2*np.pi*3600*t))*env(n,0.0005,0.01)
def hat(): n=int(0.06*SR); return hp(rng.standard_normal(n),7000)*env(n,0.0005,0.018)
def snare(): n=int(0.35*SR); t=np.arange(n)/SR; return (hp(rng.standard_normal(n),1500)*env(n,0.001,0.09)+0.6*np.sin(2*np.pi*190*t)*env(n,0.001,0.05))
def riser(d): n=int(d*SR); t=np.arange(n)/SR; s=hp(rng.standard_normal(n),800)*(t/d)**2.5; return lp(s,9000)
def impact(): n=int(3.0*SR); t=np.arange(n)/SR; nz=lp(rng.standard_normal(n),3000)*np.exp(-t/0.6); return 0.7*nz+k808(3.0,32)
# drone
t=np.arange(N)/SR
drone=(np.sin(2*np.pi*55*t)+0.5*np.sin(2*np.pi*82.4*t+np.sin(t*0.7))+0.25*np.sin(2*np.pi*110.3*t))*0.12
drone*=np.minimum(1,t/2.0)*np.where(t>18.5,np.maximum(0,(20-t)/1.5),1)
out[:,0]+=drone; out[:,1]+=drone*0.97
# 0-3: ticks + typing
for k in np.arange(0,3,0.5): add(tick(),k,0.25)
typing=[0.45+i*0.11+rng.uniform(-0.02,0.03) for i in range(16)]
for k in typing: add(click(),k,0.35,rng.uniform(-.3,.3))
cuts=[0.0,3.0,6.0,9.0]
# 3: boom + heartbeat
add(boom(),3.0,0.9)
for k in np.arange(3.9,6.0,0.8): add(k808(0.4,52),k,0.45); add(k808(0.35,52),k+0.18,0.3)
for k in np.arange(3.0,6.0,0.5): add(tick(),k,0.18)
# 6: riser + white flash impact
add(riser(1.0),5.0,0.35); add(impact(),6.0,0.8)
for k in np.arange(6.5,9.0,0.5): add(tick(),k,0.22)
add(riser(0.85),8.15,0.4)
# 9-14: drop (half-time 140bpm => beat 0.4286s)
B=60/140; beats=[]
k=9.0
while k<14.0-1e-6:
    beats.append(round(k,3)); k+=B
for i,b in enumerate(beats):
    if i%4 in (0,3): add(k808(0.9,44 if i%8<4 else 41),b,0.85)
    if i%4==2: add(snare(),b,0.55)
    add(hat(),b,0.25,0.2); add(hat(),b+B/2,0.15,-0.2)
    if i%8==7: 
        for r in range(4): add(hat(),b+B/2+r*B/8,0.12)
# 14: final impact + gold
add(impact(),14.0,0.95)
add(tick(),15.5,0.2); add(tick(),16.0,0.2)
# master
m=np.tanh(out*1.3); m/=np.max(np.abs(m))*1.05
wavfile.write('edit_music.wav',SR,(m*32767).astype(np.int16))
json.dump({"typing":typing,"beats":beats,"hits":[3.0,6.0,9.0,14.0]},open('beats.json','w'))
print(len(beats),"beats")
