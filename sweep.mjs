import {execFileSync} from 'node:child_process';
import {cpSync,readFileSync,writeFileSync,rmSync} from 'node:fs';
const NJ=['RAW','joint.decide((hour.t / HOUR_MS) % 24, costs, book)','null'];
const B=[['ANCHOR_W',1],['OUTER_HEAD_W',1],['RAW_HEAD_W',0.9],NJ];
const G=[...B,['ANCHOR_GAMMA',16]];
const V=[];const add=(n,r)=>V.push([n,r]);
add('gamma16',G);
add('gamma20',[...B,['ANCHOR_GAMMA',20]]);
add('gamma24',[...B,['ANCHOR_GAMMA',24]]);
add('gamma13',[...B,['ANCHOR_GAMMA',13]]);
add('g16 momreb72',[...G,['MOM_REB_MS','72 * HOUR_MS']]);
add('g16 momreb48',[...G,['MOM_REB_MS','48 * HOUR_MS']]);
add('g16 momreb96',[...G,['MOM_REB_MS','96 * HOUR_MS']]);
add('g16 momreb336',[...G,['MOM_REB_MS','336 * HOUR_MS']]);
add('g16 qpcap06',[...G,['QP_CAP',0.6]]);
add('g16 cost14',[...G,['COST_MULT',0.14]]);
add('g16 cost05',[...G,['COST_MULT',0.05]]);
add('g16 mom03',[...G,['ANCHOR_MOM',0.3]]);
add('g16 raw08',[...G,['RAW_HEAD_W',0.8]]);
add('g16 outer09',[...G,['OUTER_HEAD_W',0.9]]);
add('g16 anchor09',[...G,['ANCHOR_W',0.9]]);
add('g16 init05',[...G,['INIT_COST_MULT',0.05]]);
add('g16 l2exit015',[...G,['L2_EXIT_MULT',0.15]]);
add('g16 daily36',[...G,['DAILY_L2',3.6]]);
add('g16 warm336',[...G,['MIN_WARMUP',336]]);
for(const [name,reps] of V){
 rmSync('/tmp/cand',{recursive:true,force:true});cpSync('strategy','/tmp/cand',{recursive:true});
 let s=readFileSync('/tmp/cand/index.js','utf8');
 for(const r of reps){if(r[0]==='RAW')s=s.split(r[1]).join(r[2]);else{const re=new RegExp('const '+r[0]+' = [^;]+;');s=s.replace(re,'const '+r[0]+' = '+r[1]+';');}}
 writeFileSync('/tmp/cand/index.js',s);
 for(const p of [8,16]){
  try{const out=execFileSync('node',['tools/backtest.mjs','--candidate','/tmp/cand','--head','/tmp/head/strategy','--paths',String(p),'--json'],{encoding:'utf8',maxBuffer:1e8});const j=JSON.parse(out);
  console.log(name+' paths='+p+' sharpe='+j.candidate.sharpe.toFixed(4)+' delta='+j.test.delta.toFixed(4)+' t='+j.test.t.toFixed(3)+' turnRatio='+j.costs.turnover_ratio.toFixed(3)+' delta2x='+j.costs.delta_stress.toFixed(4)+' costPass='+j.costs.pass);
  }catch(e){console.log(name+' paths='+p+' ERROR');}
 }
}
