import {execFileSync} from 'node:child_process';
import {cpSync,readFileSync,writeFileSync,rmSync} from 'node:fs';
const V=[];const add=(n,r)=>V.push([n,r]);
for(const v of [0.3,0.5,0.6,0.8,1.0,1.4])add('ANCHOR_MOM='+v,[['ANCHOR_MOM',v]]);
for(const v of [0.015,0.025,0.03])add('COST_MULT='+v,[['COST_MULT',v]]);
for(const v of [0.75,0.85,1])add('ANCHOR_W='+v,[['ANCHOR_W',v]]);
for(const v of [0.08,0.12,0.2])add('INIT_COST_MULT='+v,[['INIT_COST_MULT',v]]);
for(const v of [20,28])add('ANCHOR_GAMMA='+v,[['ANCHOR_GAMMA',v]]);
for(const v of [0.85,1])add('OUTER_HEAD_W='+v,[['OUTER_HEAD_W',v]]);
add('comboA mom.6 cost.02',[['ANCHOR_MOM',0.6],['COST_MULT',0.02]]);
add('comboB mom.6 anchor.65',[['ANCHOR_MOM',0.6],['ANCHOR_W',0.65]]);
add('comboC mom.6 init.08',[['ANCHOR_MOM',0.6],['INIT_COST_MULT',0.08]]);
add('comboD mom.6 gamma16',[['ANCHOR_MOM',0.6],['ANCHOR_GAMMA',16]]);
add('comboE all',[['ANCHOR_MOM',0.6],['COST_MULT',0.02],['ANCHOR_W',0.65],['INIT_COST_MULT',0.08],['ANCHOR_GAMMA',16],['OUTER_HEAD_W',0.7]]);
add('comboF mom.4 cost.02 anchor.65 init.05 gamma16 outer.7',[['ANCHOR_MOM',0.4],['COST_MULT',0.02],['ANCHOR_W',0.65],['INIT_COST_MULT',0.05],['ANCHOR_GAMMA',16],['OUTER_HEAD_W',0.7]]);
add('comboG mom.8 cost.03 anchor.75 init.12 gamma20',[['ANCHOR_MOM',0.8],['COST_MULT',0.03],['ANCHOR_W',0.75],['INIT_COST_MULT',0.12],['ANCHOR_GAMMA',20]]);
add('comboH mom1 cost.02',[['ANCHOR_MOM',1],['COST_MULT',0.02]]);
for(const [name,reps] of V){
 rmSync('/tmp/cand',{recursive:true,force:true});cpSync('strategy','/tmp/cand',{recursive:true});
 let s=readFileSync('/tmp/cand/index.js','utf8');
 for(const r of reps){const re=new RegExp('const '+r[0]+' = [^;]+;');s=s.replace(re,'const '+r[0]+' = '+r[1]+';');}
 writeFileSync('/tmp/cand/index.js',s);
 try{const out=execFileSync('node',['tools/backtest.mjs','--candidate','/tmp/cand','--head','/tmp/head/strategy','--paths','16','--json'],{encoding:'utf8',maxBuffer:1e8});const j=JSON.parse(out);
 console.log(name+' sharpe='+j.candidate.sharpe.toFixed(4)+' head='+j.head.sharpe.toFixed(4)+' delta='+j.test.delta.toFixed(4)+' t='+j.test.t.toFixed(3)+' margin='+j.test.margin.toFixed(4)+' turnRatio='+j.costs.turnover_ratio.toFixed(3)+' delta2x='+j.costs.delta_stress.toFixed(4)+' costPass='+j.costs.pass+' gross='+j.candidate.mean_gross.toFixed(3)+' turnover='+j.candidate.turnover.toFixed(4));
 }catch(e){console.log(name+' ERROR '+(e.stdout||'')+(e.stderr||e.message));}
}
