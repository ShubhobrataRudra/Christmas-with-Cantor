// Run with Node.js. The app itself needs no dependencies.
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const html = fs.readFileSync(__dirname + '/index.html','utf8');
const code = html.split('<script id="model">')[1].split('</script>')[0];
const model={};
vm.runInNewContext(code,model);
const {parseState, evaluate, flow, fixed, trigger, ranges, trial} = model;
const eq = (a,b,e=1e-11) => assert.ok(Math.abs(a-b)<e, a+' != '+b);
assert.equal(evaluate([1,2],1,0).prob,0);
eq(fixed([1,2],6).exit,Math.log(2)/Math.log(3));
eq(fixed([1,4],6,2).exit,2+Math.log(4/3)/Math.log(3));
eq(evaluate([1,4],6,.05).prob,.735091890625);
assert.equal(fixed([1,4],6).bits.join(''),'010101');
for(const s of ['0','1','1/3','2/3','1/9','8/9','1/4','3/4']){
  assert.ok(fixed(parseState(s),10).safe);
}
for (const s of ['2/1','-1','2a','1/0','1.0001','', '1e-3']) assert.equal(parseState(s),null);
assert.equal(parseState('0.2500').join('/'),'1/4');
assert.equal(parseState('.25').join('/'),'1/4');
// Check every boundary at every finite horizon and the two neighbouring gaps.
const bands=ranges(10);
let boundaryCount=0;
for(let n=1;n<=10;n++){
  let d=3**n;
  assert.equal(bands[n].length,2**n);
  for(const [l,r] of bands[n]){
    assert.equal(r-l,1);
    for(let m of [l,r]){assert.ok(fixed([m,d],n).safe);boundaryCount++}
    if(l>0)assert.equal(fixed([2*l-1,2*d],n).safe,false);
    if(r<d)assert.equal(fixed([2*r+1,2*d],n).safe,false);
  }
}
// Directly optimise over both commands at every step, independently of the policy.
function bellman(i,d,n,p){
  if (i<0||i>d) return 0;
  if (!n) return 1;
  const l=bellman(3*i,d,n-1,p),r=bellman(3*i-2*d,d,n-1,p);
  return Math.max((1-p)*l+p*r,p*l+(1-p)*r);
}
let count=0;
for(let d=1;d<=43;d++)for(let i=0;i<=d;i++){
  for(let n=1;n<=10;n++){
    for(let p of [0,.05,.23,.5]){
      eq(evaluate([i,d],n,p).prob,bellman(i,d,n,p));count++;
    }
    const e=trigger([i,d],n);
    eq(e.seg.at(-1).t+e.seg.at(-1).dt,n);
    for (const s of e.seg){
      eq(flow(s.x,s.v,s.dt),s.end);
      assert.ok(s.x>=0&&s.x<=1&&s.end>=0&&s.end<=1);
    }
    const base=fixed([i,d],n);
    for(let flip=-1;flip<base.bits.length;flip++){
      const run=fixed([i,d],n,flip);
      if(flip!==-1) assert.ok(!run.safe);
      for(const s of run.seg)eq(flow(s.x,s.v,s.dt),s.end);
    }
  }
}
// Enumerate all 2^6 flip histories using the Monte Carlo stepper.
let prob=0;
for(let mask=0;mask<64;mask++){
  let weight=1;
  for(let k=0;k<6;k++)weight*=((mask>>k)&1)?.05:.95;
  let j=0;
  if(trial([1,4],6,.05,()=>((mask>>j++)&1)?0:.99))prob+=weight;
}
eq(prob,.735091890625);
console.log('OK:',boundaryCount,'closed endpoints,',count,'Bellman comparisons, 64 error histories, forced exits and ideal switching.');
assert.equal(model.canCertify(6,5,73),true);
assert.equal(model.canCertify(6,5,74),false);
assert.equal(model.canCertify(2,10,81),true);
assert.equal(model.canCertify(10,0,100),true);
assert.equal(model.canCertify(10,50,1),false);
