import {execFileSync} from 'node:child_process';
execFileSync('git',['fetch','origin','anchor-only-gamma16'],{stdio:'inherit'});
execFileSync('git',['worktree','add','-f','/tmp/candwt','origin/anchor-only-gamma16'],{stdio:'inherit'});
for(const p of [8,16]){
 const out=execFileSync('node',['tools/backtest.mjs','--candidate','/tmp/candwt/strategy','--head','/tmp/head/strategy','--paths',String(p),'--json'],{encoding:'utf8',maxBuffer:1e8});
 const j=JSON.parse(out);
 console.log('FINAL paths='+p+' sharpe='+j.candidate.sharpe.toFixed(4)+' head='+j.head.sharpe.toFixed(4)+' delta='+j.test.delta.toFixed(4)+' t='+j.test.t.toFixed(3)+' margin='+j.test.margin.toFixed(4)+' turnRatio='+j.costs.turnover_ratio.toFixed(3)+' delta2x='+j.costs.delta_stress.toFixed(4)+' costPass='+j.costs.pass+' gross='+j.candidate.mean_gross.toFixed(3)+' turnover='+j.candidate.turnover.toFixed(4)+' headTurnover='+j.head.turnover.toFixed(4));
}
