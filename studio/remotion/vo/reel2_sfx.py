# مؤثرات ريل ٢ (نفس الأصوات بتوقيت جديد)
import numpy as np, scipy.signal as ss, subprocess, sys
SR=44100; T=15.5; out=np.zeros(int(SR*T)); rng=np.random.default_rng(11)
def add(sig,t,g=1.0):
    i=max(0,int(t*SR)); n=min(len(sig),len(out)-i); out[i:i+n]+=sig[:n]*g
def whoosh(d=0.34,lo=500,hi=4500):
    n=int(SR*d); x=rng.standard_normal(n); b,a=ss.butter(2,[lo/(SR/2),hi/(SR/2)],'band'); x=ss.lfilter(b,a,x)
    env=np.sin(np.linspace(0,np.pi,n))**2.2; return x*env/np.abs(x).max()
def tap():
    n=int(SR*.06); t=np.arange(n)/SR; return np.sin(2*np.pi*2300*t)*np.exp(-t*140)+rng.standard_normal(n)*np.exp(-t*400)*.4
def thud(f0=58,d=.45):
    n=int(SR*d); t=np.arange(n)/SR; return np.sin(2*np.pi*f0*t*(1+.6*np.exp(-t*30)))*np.exp(-t*9)+rng.standard_normal(n)*np.exp(-t*90)*.25
fr=lambda f:f/30
for c in (96,138,348): add(whoosh(.36),fr(c)-.2,.5)
add(whoosh(.3,800,6000),fr(42)-.15,.5); add(thud(52,.6),fr(51),1.0)          # انقلاب كرت الدخيل
add(thud(48,.8),fr(192),.9); add(whoosh(.4,300,2500),fr(192)-.3,.4)          # كشف سارة
for c in (273,288,303,318,333): add(whoosh(.2,900,6000),fr(c)-.1,.32)
add(whoosh(.3),fr(258)-.15,.45)
add(tap(),fr(34),.6); add(tap(),fr(138+26),.7); add(tap(),fr(348+22),.7)
n=int(SR*1.2); x=rng.standard_normal(n); b,a=ss.butter(2,[300/(SR/2),5000/(SR/2)],'band'); x=ss.lfilter(b,a,x)*np.linspace(0,1,n)**3
add(x/np.abs(x).max(),fr(390)-1.2,.3); add(thud(45,2.2),fr(390),1.0)
t=np.arange(int(SR*3))/SR; add((np.sin(2*np.pi*660*t)+.5*np.sin(2*np.pi*990*t))*np.exp(-t*1.4)*.08,fr(396),1)
out=out/np.abs(out).max()*.85; out*=np.clip((T-np.arange(len(out))/SR)/0.6,0,1)
subprocess.run(['ffmpeg','-y','-v','error','-f','s16le','-ar',str(SR),'-ac','1','-i','-','-b:a','160k',sys.argv[1]],input=(out*32767).astype(np.int16).tobytes(),check=True)
