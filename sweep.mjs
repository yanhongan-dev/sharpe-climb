import {execFileSync} from 'node:child_process';
import {cpSync,readFileSync,writeFileSync,rmSync} from 'node:fs';
const NJ=['RAW','joint.decide((hour.t / HOUR_MS) % 24, costs, book)','null'];
const B=[['ANCHOR_W',1],['OUTER_HEAD_W',1],['RAW_HEAD_W',0.9],NJ,['ANCHOR_GAMMA',16],['MOM_REB_MS','72 * HOUR_MS']];
const V=[];const add=(n,r)=>V.push([n,r]);
add('best',B);
add('momreb60',[...B,['MOM_REB_MS','60 * HOUR_MS']]);
add('momreb84',[...B,['MOM_REB_MS','84 * HOUR_MS']]);
add('gamma13',[...B,['ANCHOR_GAMMA',13]]);
add('gamma20',[...B,['ANCHOR_GAMMA',20]]);
add('anchor09',[...B,['ANCHOR_W',0.9]]);
add('raw08',[...B,['RAW_HEAD_W',0.8]]);
add('cost12',[...B,['COST_MULT',0.12]]);
add('cost08',[...B,['COST_MULT',0.08]]);
add('warm96',[...B,['MIN_WARMUP',96]]);
add('warm120',[...B,['MIN_WARMUP',120]]);
add('warm144',[...B,['MIN_WARMUP',144]]);
add('qp12h',[...B,['QP_MS','12 * HOUR_MS']]);
add('qp48h',[...B,['QP_MS','48 * HOUR_MS']]);
add('mom03',[...B,['ANCHOR_MOM',0.3]]);
add('mom015',[...B,['ANCHOR_MOM',0.15]]);
add('init005',[...B,['INIT_COST_MULT',0.005]]);
add('daily09',[...B,['DAILY_L2',0.9]]);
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
