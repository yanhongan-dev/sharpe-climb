import {execFileSync} from 'node:child_process';
import {cpSync,readFileSync,writeFileSync,rmSync} from 'node:fs';
const NJ=['RAW','joint.decide((hour.t / HOUR_MS) % 24, costs, book)','null'];
const B=[['ANCHOR_W',1],['OUTER_HEAD_W',1],['RAW_HEAD_W',0.9],NJ];
const V=[];const add=(n,r)=>V.push([n,r]);
add('best-nojoint',B);
add('cost02',[...B,['COST_MULT',0.02]]);
add('cost05',[...B,['COST_MULT',0.05]]);
add('cost14',[...B,['COST_MULT',0.14]]);
add('mom03',[...B,['ANCHOR_MOM',0.3]]);
add('mom0',[...B,['ANCHOR_MOM',0]]);
add('gamma16',[...B,['ANCHOR_GAMMA',16]]);
add('gamma8',[...B,['ANCHOR_GAMMA',8]]);
add('anchor09',[...B,['ANCHOR_W',0.9]]);
add('outer09',[...B,['OUTER_HEAD_W',0.9]]);
add('raw08',[...B,['RAW_HEAD_W',0.8]]);
add('raw1',[...B,['RAW_HEAD_W',1]]);
add('init05',[...B,['INIT_COST_MULT',0.05]]);
add('l2exit015',[...B,['L2_EXIT_MULT',0.15]]);
add('qpcap08',[...B,['QP_CAP',0.8]]);
add('qpcap06',[...B,['QP_CAP',0.6]]);
add('momreb72',[...B,['MOM_REB_MS','72 * HOUR_MS']]);
add('momreb336',[...B,['MOM_REB_MS','336 * HOUR_MS']]);
add('dailyL2-09',[...B,['DAILY_L2',0.9]]);
add('dailyL2-36',[...B,['DAILY_L2',3.6]]);
add('warmup72',[...B,['MIN_WARMUP',72]]);
add('warmup336',[...B,['MIN_WARMUP',336]]);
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
