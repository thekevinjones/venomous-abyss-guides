import asyncio, json, subprocess, sys, os, re, array
import edge_tts, imageio_ffmpeg
FF=imageio_ffmpeg.get_ffmpeg_exe(); SP=sys.argv[1]; TJS=sys.argv[2]; OUT=sys.argv[3]; SR=24000
VOICE='en-US-AndrewNeural'; RATE='+6%'
script=json.loads(subprocess.check_output(['node',os.path.join(SP,'dump.js'),TJS],text=True,encoding='utf-8'))
def say(s):
    s=s.replace("Ula'tek","Oola-tek").replace('Kenkèn','Ken-ken').replace('Drizzsmurfin','Drizz-smurfin').replace('Lilpapslave','Lil-pap-slave').replace('Fancypantsz','Fancy-pants').replace('Shieldchuker','Shield-chucker').replace('Softtcore','Softcore').replace('Boomshkalaka','Boom-shaka-laka').replace('Lilwoyer','Lil-woyer')
    s=re.sub(r'\b0:(\d\d)\b',lambda m:str(int(m.group(1)))+' seconds',s)
    s=re.sub(r'\b(\d):00\b',lambda m:m.group(1)+' minutes',s)
    return s
async def one(i,j,s,sem):
    p=os.path.join(SP,f'{i:02d}_{j:02d}.mp3')
    if os.path.exists(p) and os.path.getsize(p)>500: return
    async with sem:
        for k in range(4):
            try: await edge_tts.Communicate(say(s),VOICE,rate=RATE).save(p); return
            except Exception as e:
                if k==3: raise
                await asyncio.sleep(2)
async def main():
    sem=asyncio.Semaphore(4)
    await asyncio.gather(*[one(i,j,s,sem) for i,(_,ss) in enumerate(script) for j,s in enumerate(ss)])
asyncio.run(main())
def pcm(p):
    raw=subprocess.run([FF,'-v','error','-i',p,'-f','s16le','-ac','1','-ar',str(SR),'-'],capture_output=True,check=True).stdout
    a=array.array('h'); a.frombytes(raw)
    thr=260; n=len(a); s=0
    while s<n and abs(a[s])<thr: s+=1
    e=n
    while e>s and abs(a[e-1])<thr: e-=1
    s=max(0,s-int(.03*SR)); e=min(n,e+int(.08*SR))
    return a[s:e]
clips=[[pcm(os.path.join(SP,f'{i:02d}_{j:02d}.mp3')) for j in range(len(ss))] for i,(_,ss) in enumerate(script)]
aud=[[round(len(c)/SR+.005,2) for c in cs] for cs in clips]
src=open(TJS,encoding='utf-8').read()
line='const AUD='+json.dumps(aud,separators=(',',':'))+';'
src=re.sub(r'const AUD=.*?;\n','',src)
src=src.replace('const TIM=[]; let _t=0;',line+'\nconst TIM=[]; let _t=0;')
open(TJS,'w',encoding='utf-8',newline='\n').write(src)
t=json.loads(subprocess.check_output(['node',os.path.join(SP,'dump.js'),TJS,'tim'],text=True,encoding='utf-8'))
buf=array.array('h',bytes(2*int((t['DUR']+.3)*SR)))
worst=0
for i,st in enumerate(t['TIM']):
    for j,(a,b,_) in enumerate(st['se']):
        c=clips[i][j]; o=int(a*SR); buf[o:o+len(c)]=c; worst=max(worst,len(c)/SR-(b-a))
subprocess.run([FF,'-v','error','-y','-f','s16le','-ar',str(SR),'-ac','1','-i','-','-codec:a','libmp3lame','-b:a','56k',OUT],input=buf.tobytes(),check=True)
print('DUR',t['DUR'],'audio total',round(sum(map(sum,aud)),1),'overrun',round(worst,3),'size',os.path.getsize(OUT))
