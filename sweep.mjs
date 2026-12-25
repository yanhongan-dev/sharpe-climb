import {execFileSync} from 'node:child_process';
import {cpSync,readFileSync,writeFileSync,rmSync} from 'node:fs';
const V=[];
const add=(n,r)=>V.push([n,r]);
add('fork-main',[]);
for(const v of [0.11,0.08,0.06,0.04,0.02,0,0.14,0.18])add('COST_MULT='+v,[['COST_MULT',v]]);
for(const v of [0.2,0.5,0.65])add('ANCHOR_W='+v,[['ANCHOR_W',v]]);
for(const v of [0.1,0.5,0.7])add('OUTER_HEAD_W='+v,[['OUTER_HEAD_W',v]]);
for(const v of [0.3,0.7])add('RAW_HEAD_W='+v,[['RAW_HEAD_W',v]]);
for(const v of [8,16])add('ANCHOR_GAMMA='+v,[['ANCHOR_GAMMA',v]]);
for(const v of [8,16])add('PRIM_GAMMA='+v,[['PRIM_GAMMA',v]]);
for(const v of [0.9,3.6])add('DAILY_L2='+v,[['DAILY_L2',v]]);
for(const v of [0.15,0.7])add('L2_EXIT_MULT='+v,[['L2_EXIT_MULT',v]]);
for(const v of [0,0.4])add('ANCHOR_MOM='+v,[['ANCHOR_MOM',v]]);
for(const v of [0,0.15])add('PRIM_MOM='+v,[['PRIM_MOM',v]]);
for(const v of [0.3,0.8])add('MOM_DAMP='+v,[['MOM_DAMP',v]]);
for(const v of [0.005,0.05])add('INIT_COST_MULT='+v,[['INIT_COST_MULT',v]]);
for(const v of [72,336])add('MIN_WARMUP='+v,[['MIN_WARMUP',v]]);
for(const v of [12,48])add('QP_HOURS='+v,[['QP_MS',v+' * HOUR_MS']]);
add('mom-168-heavy',[['RAW','sc[i] += d168[i];','sc[i] += 2 * d168[i];'],['RAW','sc[i] += 2 * d336[i];','sc[i] += d336[i];']]);
add('mom-168-only',[['RAW','sc[i] += 2 * d336[i];','sc[i] += 0;']]);
add('mom-336-only',[['RAW','sc[i] += d168[i];','sc[i] += 0;']]);
add('combo-cost06-anchor50',[['COST_MULT',0.06],['ANCHOR_W',0.5]]);
add('combo-cost04-outer10',[['COST_MULT',0.04],['OUTER_HEAD_W',0.1]]);
for(const [name,reps] of V){
 rmSync('/tmp/cand',{recursive:true,force:true});
 cpSync('strategy','/tmp/cand',{recursive:true});
 let s=readFileSync('/tmp/cand/index.js','utf8');
 for(const r of reps){
  if(r[0]==='RAW'){if(!s.includes(r[1]))throw new Error(name+' missing '+r[1]);s=s.replace(r[1],r[2]);}
  else{const re=new RegExp('const '+r[0]+' = [^;]+;');if(!re.test(s))throw new Error(name+' missing '+r[0]);s=s.replace(re,'const '+r[0]+' = '+r[1]+';');}
 }
 writeFileSync('/tmp/cand/index.js',s);
 try{
  const out=execFileSync('node',['tools/backtest.mjs','--candidate','/tmp/cand','--head','/tmp/head/strategy','--paths','8','--json'],{encoding:'utf8',maxBuffer:1e8});
  const j=JSON.parse(out);
  console.log(name+' sharpe='+j.candidate.sharpe.toFixed(4)+' head='+j.head.sharpe.toFixed(4)+' delta='+j.test.delta.toFixed(4)+' t='+j.test.t.toFixed(3)+' margin='+j.test.margin.toFixed(4)+' turnRatio='+j.costs.turnover_ratio.toFixed(3)+' delta2x='+j.costs.delta_stress.toFixed(4)+' costPass='+j.costs.pass+' gross='+j.candidate.mean_gross.toFixed(3)+' turnover='+j.candidate.turnover.toFixed(4)+' costPath='+j.candidate.cost_per_path.toFixed(4));
 }catch(e){console.log(name+' ERROR '+(e.stdout||'')+(e.stderr||e.message));}
}
