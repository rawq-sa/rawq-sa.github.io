# مؤثرات خفيفة لريل «واحد منكم» (ووش على القطعات، نقرة، ضربة الكرت، ضربة الشعار)
import numpy as np, scipy.signal as ss, subprocess, sys
SR=44100; T=15.0; out=np.zeros(int(SR*T)); rng=np.random.default_rng(7)
def add(sig,t,g=1.0):
    i=int(t*SR); n=min(len(sig),len(out)-i); out[i:i+n]+=sig[:n]*g
def whoosh(d=0.34,lo=500,hi=4500):
    n=int(SR*d); x=rng.standard_normal(n); b,a=ss.butter(2,[lo/(SR/2),hi/(SR/2)],'band'); x=ss.lfilter(b,a,x)
    env=np.sin(np.linspace(0,np.pi,n))**2.2; return x*env/np.abs(x).max()
def tap():
    n=int(SR*.06); t=np.arange(n)/SR; return (np.sin(2*np.pi*2300*t)*np.exp(-t*140)+rng.standard_normal(n)*np.exp(-t*400)*.4)
def thud(f0=58,d=.45):
    n=int(SR*d); t=np.arange(n)/SR; return np.sin(2*np.pi*f0*t*(1+.6*np.exp(-t*30)))*np.exp(-t*9)+rng.standard_normal(n)*np.exp(-t*90)*.25
fr=lambda f:f/30
for c in (66,108,186,276): add(whoosh(.38),fr(c)-.22,.55)
for c in (201,216,231,246,261): add(whoosh(.22,900,6000),fr(c)-.12,.35)
add(tap(),fr(142),.7); add(thud(70,.3),fr(142),.25)
add(whoosh(.5,300,3000),fr(306)-.4,.4); add(thud(),fr(306),.9)
# دخلة الشعار: رايزر خفيف + ضربة عميقة بذيل
n=int(SR*1.2); x=rng.standard_normal(n); b,a=ss.butter(2,[300/(SR/2),5000/(SR/2)],'band'); x=ss.lfilter(b,a,x)*np.linspace(0,1,n)**3
add(x/np.abs(x).max(),fr(366)-1.2,.3); add(thud(45,2.2),fr(366),1.0)
t=np.arange(int(SR*3))/SR; add((np.sin(2*np.pi*660*t)+.5*np.sin(2*np.pi*990*t))*np.exp(-t*1.4)*.08,fr(372),1)
out=out/np.abs(out).max()*.85; out*=np.clip((T-np.arange(len(out))/SR)/0.6,0,1)
pcm=(out*32767).astype(np.int16).tobytes()
subprocess.run(['ffmpeg','-y','-v','error','-f','s16le','-ar',str(SR),'-ac','1','-i','-','-b:a','160k',sys.argv[1]],input=pcm,check=True)
