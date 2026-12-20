const fs=require('fs'); const src=fs.readFileSync(process.argv[2],'utf8');
const out=new Function(src+';return {SCRIPT,TIM,DUR};')();
console.log(JSON.stringify(process.argv[3]==='tim'?{TIM:out.TIM,DUR:out.DUR}:out.SCRIPT.map(([id,ss])=>[id,ss.map(x=>Array.isArray(x)?x[0]:x)])));
