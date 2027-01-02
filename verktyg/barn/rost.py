# Kapten Mås röst, gjord med Supertonic 3 (sherpa-onnx). En taligenkännare (Whisper small) lyssnar på varje mening,
# och hörs den dåligt läses den om. Modellerna hämtas från https://github.com/k2-fsa/sherpa-onnx/releases och packas upp i $TAL
#   TAL=~/tal python3 rost.py gor sv,en,fr,es,it [d_torsk,r_hej]        pip install sherpa-onnx numpy, och ffmpeg
import os,sys,re,json,glob,subprocess,numpy as np,sherpa_onnx as so
BARN=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','barn'))+'/'; TAL=os.path.expanduser(os.environ.get('TAL','~/tal'))
D=next(iter(glob.glob(TAL+'/*supertonic-3*')),'')+'/'; W=next(iter(glob.glob(TAL+'/*whisper-small*')),'')+'/'; UT=BARN+'rost'; L=['sv','en','fr','es','it']
ORD=json.loads(re.search(r'const ORD=(\{.*\});',open(BARN+'texter.js').read(),re.S)[1])
def tts(): return so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(supertonic=so.OfflineTtsSupertonicModelConfig(duration_predictor=D+'duration_predictor.int8.onnx',text_encoder=D+'text_encoder.int8.onnx',vector_estimator=D+'vector_estimator.int8.onnx',vocoder=D+'vocoder.int8.onnx',tts_json=D+'tts.json',unicode_indexer=D+'unicode_indexer.bin',voice_style=D+'voice.bin'),num_threads=2)))
def lasa(t,text,sid,lang,steg=16,fart=1.0):
    g=so.GenerationConfig(); g.sid=sid; g.num_steps=steg; g.speed=fart; g.extra['lang']=lang; a=t.generate(text,g); return np.array(a.samples,dtype=np.float32),a.sample_rate
_r={}
def hor(x,sr,lang):
    if lang not in _r: _r[lang]=so.OfflineRecognizer.from_whisper(encoder=W+'small-encoder.int8.onnx',decoder=W+'small-decoder.int8.onnx',tokens=W+'small-tokens.txt',language=lang,num_threads=2)
    s=_r[lang].create_stream(); s.accept_waveform(sr,x); _r[lang].decode_stream(s); return s.result.text
def norm(s): return re.sub(r'\s+',' ',re.sub(r'[^\w\s]',' ',s.lower())).strip()
def wer(a,b):
    a,b=norm(a).split(),norm(b).split(); D=np.arange(len(b)+1)
    for i,x in enumerate(a,1):
        p=D.copy(); D[0]=i
        for j,y in enumerate(b,1): D[j]=min(p[j]+1,D[j-1]+1,p[j-1]+(x!=y))
    return D[-1]/max(1,len(a))
def trimma(x,sr):
    i=np.where(np.abs(x)>.012)[0]
    if len(i)==0: return x
    a=max(0,i[0]-int(.03*sr)); b=min(len(x),i[-1]+int(.09*sr)); y=x[a:b].copy(); n=int(.012*sr); y[:n]*=np.linspace(0,1,n); m=int(.05*sr); y[-m:]*=np.linspace(1,0,m); return y
def stycken(s):
    d=[x.strip() for x in re.findall(r'[^.!?]+[.!?]+|[^.!?]+$',s) if x.strip()]; ut=[]
    for x in d:
        if ut and (len(ut[-1])<22 or len(x)<14) and len(ut[-1])+len(x)<90: ut[-1]+=' '+x
        else: ut.append(x)
    return ut
def h16(y,sr): m=int(len(y)*16000/sr); return np.interp(np.arange(m)*sr/16000,np.arange(len(y)),y).astype(np.float32)
def ren(s): return s.replace('’',"'").replace(' !','!').replace(' ?','?').replace('¡','').replace('¿','').strip()
def pitch(x,sr,k): # ljusare röst: högre ton och kortare strupe, samma takt
    p=subprocess.run(['ffmpeg','-loglevel','error','-f','f32le','-ar',str(sr),'-ac','1','-i','-','-af',f'asetrate={int(sr*k)},aresample={sr},atempo={1/k:.4f}','-f','f32le','-'],input=x.astype(np.float32).tobytes(),capture_output=True); return np.frombuffer(p.stdout,np.float32).copy()
if sys.argv[1]=='gor':
    SID,K=5,1.17; FART={'sv':.93,'en':.95,'fr':.97,'es':.94,'it':.95}; t=tts(); LOG=UT+'/../../verktyg/barn/rost.json'; R=json.load(open(LOG)) if os.path.exists(LOG) else {}
    UTTAL={'sv':[('Hurra','Hurra'),('Sch,','Schh.'),('kapten Mås','kapten Mås')],'en':[('Shh,','Shh.')],'fr':[],'es':[('Chist,','Chis.')],'it':[]}
    import scipy.signal as ss
    for l in sys.argv[2].split(','):
        os.makedirs(f'{UT}/{l}',exist_ok=True); i=L.index(l)
        for k in ([q for q in ORD if q[:2] in('d_','r_')] if len(sys.argv)<4 else sys.argv[3].split(',')):
            s=ORD[k][i]; f=f'{UT}/{l}/{k}.mp3'
            if R.get(l+k,{}).get('t')==s and os.path.exists(f) and len(sys.argv)<4: continue
            u=ren(s)
            for a,b in UTTAL[l]: u=u.replace(a,b)
            delar=[]; W=[]; sr=44100
            for x in stycken(u):
                b=None
                for steg,v in ((14,1.0),(18,.95),(14,1.05)):
                    y,sr=lasa(t,x,SID,l,steg=steg,fart=FART[l]*v); y=trimma(y,sr); y=pitch(y,sr,K); w=wer(x,hor(np.r_[np.zeros(4800,np.float32),h16(y,sr),np.zeros(8000,np.float32)],16000,l))
                    if b is None or w<b[0]-1e-6: b=(w,y)
                    if w<=.26: break
                W.append(round(b[0],2)); delar+=[b[1],np.zeros(int(.26*sr),np.float32)]
            x=np.concatenate([np.zeros(int(.04*sr),np.float32)]+delar[:-1]+[np.zeros(int(.12*sr),np.float32)]); r=np.sqrt(np.mean(x[np.abs(x)>.01]**2)); x=np.tanh(x*(.13/r))*.97
            p=subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(sr),'-ac','1','-i','-','-af','highpass=f=90,aresample=32000','-ac','1','-b:a','40k',f],input=x.astype(np.float32).tobytes()); assert p.returncode==0
            R[l+k]=dict(t=s,w=W,s=round(len(x)/sr,2)); json.dump(R,open(LOG,'w'),ensure_ascii=False); print(l,k,W,round(len(x)/sr,1),flush=True)
