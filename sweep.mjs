import {execFileSync} from 'node:child_process';
import {cpSync,readFileSync,writeFileSync,rmSync} from 'node:fs';
const V=[];const add=(n,r)=>V.push([n,r]);
for(const v of [1,1.15,1.3,1.6])add('ANCHOR_W='+v,[['ANCHOR_W',v]]);
for(const v of [1,1.2,1.5])add('OUTER_HEAD_W='+v,[['OUTER_HEAD_W',v]]);
for(const v of [0.9,1])add('RAW_HEAD_W='+v,[['RAW_HEAD_W',v]]);
add('anchor1 outer1',[['ANCHOR_W',1],['OUTER_HEAD_W',1]]);
add('anchor1 outer1 cost015',[['ANCHOR_W',1],['OUTER_HEAD_W',1],['COST_MULT',0.015]]);
add('anchor1 cost015',[['ANCHOR_W',1],['COST_MULT',0.015]]);
add('anchor1 mom03',[['ANCHOR_W',1],['ANCHOR_MOM',0.3]]);
add('anchor1 outer085',[['ANCHOR_W',1],['OUTER_HEAD_W',0.85]]);
add('anchor085 outer1',[['ANCHOR_W',0.85],['OUTER_HEAD_W',1]]);
add('anchor115 outer12',[['ANCHOR_W',1.15],['OUTER_HEAD_W',1.2]]);
add('anchor1 gamma16',[['ANCHOR_W',1],['ANCHOR_GAMMA',16]]);
add('anchor1 l2exit015',[['ANCHOR_W',1],['L2_EXIT_MULT',0.15]]);
add('anchor1 outer1 mom03 cost03',[['ANCHOR_W',1],['OUTER_HEAD_W',1],['ANCHOR_MOM',0.3],['COST_MULT',0.03]]);
add('anchor1 outer1 raw09',[['ANCHOR_W',1],['OUTER_HEAD_W',1],['RAW_HEAD_W',0.9]]);
for(const [name,reps] of V){
 rmSync('/tmp/cand',{recursive:true,force:true});cpSync('strategy','/tmp/cand',{recursive:true});
 let s=readFileSync('/tmp/cand/index.js','utf8');
 for(const r of reps){const re=new RegExp('const '+r[0]+' = [^;]+;');s=s.replace(re,'const '+r[0]+' = '+r[1]+';');}
 writeFileSync('/tmp/cand/index.js',s);
 for(const p of [8,16]){
  try{const out=execFileSync('node',['tools/backtest.mjs','--candidate','/tmp/cand','--head','/tmp/head/strategy','--paths',String(p),'--json'],{encoding:'utf8',maxBuffer:1e8});const j=JSON.parse(out);
  console.log(name+' paths='+p+' sharpe='+j.candidate.sharpe.toFixed(4)+' head='+j.head.sharpe.toFixed(4)+' delta='+j.test.delta.toFixed(4)+' t='+j.test.t.toFixed(3)+' margin='+j.test.margin.toFixed(4)+' turnRatio='+j.costs.turnover_ratio.toFixed(3)+' delta2x='+j.costs.delta_stress.toFixed(4)+' costPass='+j.costs.pass);
  }catch(e){console.log(name+' paths='+p+' ERROR '+(e.stdout||'')+(e.stderr||e.message));}
 }
}
