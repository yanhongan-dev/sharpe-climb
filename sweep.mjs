import {execFileSync} from 'node:child_process';
import {cpSync,readFileSync,writeFileSync,rmSync} from 'node:fs';
const NOEXEC=['RAW','execute(forecast, reference, rawHead, costs, hour.t)','reference'];
const NOJOINT=['RAW','joint.decide((hour.t / HOUR_MS) % 24, costs, book)','null'];
const V=[];const add=(n,r)=>V.push([n,r]);
add('base-best anchor1 outer1 raw09',[['ANCHOR_W',1],['OUTER_HEAD_W',1],['RAW_HEAD_W',0.9]]);
add('no-exec',[NOEXEC]);
add('no-joint',[NOJOINT]);
add('no-exec-no-joint',[NOEXEC,NOJOINT]);
add('best no-exec',[['ANCHOR_W',1],['OUTER_HEAD_W',1],['RAW_HEAD_W',0.9],NOEXEC]);
add('best no-joint',[['ANCHOR_W',1],['OUTER_HEAD_W',1],['RAW_HEAD_W',0.9],NOJOINT]);
add('best no-exec-no-joint',[['ANCHOR_W',1],['OUTER_HEAD_W',1],['RAW_HEAD_W',0.9],NOEXEC,NOJOINT]);
add('pure-challenger',[['OUTER_HEAD_W',0],['RAW_HEAD_W',0]]);
add('pure-prim',[['ANCHOR_W',0]]);
add('pure-anchor-head',[['ANCHOR_W',1],['OUTER_HEAD_W',1],['RAW_HEAD_W',1]]);
add('pure-anchor no-exec-no-joint',[['ANCHOR_W',1],['OUTER_HEAD_W',1],['RAW_HEAD_W',1],NOEXEC,NOJOINT]);
add('challenger no-exec-no-joint',[['OUTER_HEAD_W',0],['RAW_HEAD_W',0],NOEXEC,NOJOINT]);
for(const v of [0.6,0.8,1.3])add('QP_CAP='+v,[['QP_CAP',v]]);
for(const v of [24,72,336])add('MOM_REB_H='+v,[['MOM_REB_MS',v+' * HOUR_MS']]);
add('anchor-mom-damp',[['RAW','normaliseBook(rawMom, ANCHOR_MOM','normaliseBook(dampMom, ANCHOR_MOM']]);
add('prim-mom-raw',[['RAW','normaliseBook(dampMom, PRIM_MOM','normaliseBook(rawMom, PRIM_MOM']]);
add('best momreb72',[['ANCHOR_W',1],['OUTER_HEAD_W',1],['RAW_HEAD_W',0.9],['MOM_REB_MS','72 * HOUR_MS']]);
add('best qpcap08',[['ANCHOR_W',1],['OUTER_HEAD_W',1],['RAW_HEAD_W',0.9],['QP_CAP',0.8]]);
for(const [name,reps] of V){
 rmSync('/tmp/cand',{recursive:true,force:true});cpSync('strategy','/tmp/cand',{recursive:true});
 let s=readFileSync('/tmp/cand/index.js','utf8');
 for(const r of reps){if(r[0]==='RAW')s=s.split(r[1]).join(r[2]);else{const re=new RegExp('const '+r[0]+' = [^;]+;');s=s.replace(re,'const '+r[0]+' = '+r[1]+';');}}
 writeFileSync('/tmp/cand/index.js',s);
 for(const p of [8,16]){
  try{const out=execFileSync('node',['tools/backtest.mjs','--candidate','/tmp/cand','--head','/tmp/head/strategy','--paths',String(p),'--json'],{encoding:'utf8',maxBuffer:1e8});const j=JSON.parse(out);
  console.log(name+' paths='+p+' sharpe='+j.candidate.sharpe.toFixed(4)+' head='+j.head.sharpe.toFixed(4)+' delta='+j.test.delta.toFixed(4)+' t='+j.test.t.toFixed(3)+' turnRatio='+j.costs.turnover_ratio.toFixed(3)+' delta2x='+j.costs.delta_stress.toFixed(4)+' costPass='+j.costs.pass+' gross='+j.candidate.mean_gross.toFixed(3));
  }catch(e){console.log(name+' paths='+p+' ERROR '+(e.stdout||'')+(e.stderr||e.message));}
 }
}
