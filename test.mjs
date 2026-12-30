import {review,solve,offers} from './planner.mjs';
import {ask} from './runtime.js';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const json=p=>JSON.parse(readFileSync(new URL(p,import.meta.url)));
function oracle(d,c){
 let dp=new Map([[0,d]]),max=0;
 for(let mask=0;mask<64;mask++){
  if(!dp.has(mask))continue;
  let value=0;
  offers.forEach((o,j)=>{
   if(mask&(1<<j)){value+=o.units;return}
   const end=Math.max(dp.get(mask),o.ready)+o.trip;
   let next=mask|(1<<j);
   if(end<=o.cutoff&&o.units<=c)dp.set(next,Math.min(end,dp.get(next)??Infinity));
  });max=Math.max(max,value)
 }return max;
}
for(let d=0;d<=120;d++)for(let c of [1,32,42,48,60]){
 let r=review(d,c);assert.equal(r.units,oracle(d,c));
 assert.equal(new Set(r.path.map(o=>o.name)).size,r.path.length);
 for(const o of r.path)assert(o.end<=o.cutoff&&o.units<=c&&o.start>=o.ready)
}
assert.equal(review(25,60).units,146);assert.throws(()=>solve(-1));assert.throws(()=>solve(0,0));
let calls=0;
const stub=async(url,args)=>{
 const {messages}=JSON.parse(args.body);
 if(++calls===2)assert.equal(JSON.parse(messages.at(-1).content).units,146);
 return {ok:true,json:async()=>({choices:[{message:calls===1?{role:'assistant',tool_calls:[{id:'a',function:{name:'website_compare_shift',arguments:'{"delay":25,"capacity":60}'}}]}:{role:'assistant',content:'146 portions'}}]})}
};
assert.match(await ask('compare','fixture',json('./agent-manifest.json'),json('./shift.network.json'),stub),/Verified local calculation[\s\S]*146 portions/);
assert.equal(calls,2);console.log('605 independent route checks and simulated model-tool exchange passed');

import {sampleCSV,parseOffers} from './planner.mjs';
assert.deepEqual(parseOffers(sampleCSV()),offers);
for(const s of ['','Bad','<tag>,1,1,1,3','Orchid Café,1,1,1,3','Fake,1,2,3,4','X,4,0,3,360','X,4,,3,45','X,4,0,3,45\nY,4,0,3,45\nZ,4,0,3,45'])assert.throws(()=>parseOffers(sampleCSV()+'\n'+s.replace(/^$/,'!')));
const small=parseOffers('site,portions,ready,trip,cutoff\nA,30,0,20,60\nB,25,0,10,10');
const custom=review(0,60,small);assert.equal(custom.units,55);assert.equal(custom.greedy.units,30);
assert.equal(review(1,60,small).units,30);
let gain=0,won=0;
for(let d=0;d<=120;d++)for(let c of [1,32,42,48,60]){
 const a=review(d,c);assert(a.units>=a.greedy.units);
 if(a.units>a.greedy.units)won++;
 gain+=a.units-a.greedy.units;
}
console.log({won,gain,delayed:review(25,60).greedy,initial:review(0,60).greedy});
const config=json('./agent-manifest.json'),network=json('./shift.network.json');
const response=message=>({ok:true,json:async()=>({choices:[{message}]})});
const tool=(name,args,id='test')=>({role:'assistant',tool_calls:[{id,function:{name,arguments:args}}]});
for(const raw of ['null','[]','{}','{"delay":25,"capacity":60,"name":"hidden"}','{"delay":"25","capacity":60}','{"delay":25,"capacity":0}','{"delay":25,"capacity":60.5}','{"delay":121,"capacity":60}','junk']){
 await assert.rejects(ask('plan','test',config,network,async()=>response(tool('website_compare_shift',raw))),/Invalid operation input/);
}
await assert.rejects(ask('plan','test',config,network,async()=>response(tool('send_dispatch','{}'))),/Unknown/);
let round=0;
const misleading=await ask('plan','test',config,network,async()=>response(++round===1?tool('website_compare_shift','{"delay":25,"capacity":60}'):{
 role:'assistant',content:'The van collects 900 portions.'}));
assert.match(misleading,/AI explanation/);assert.match(misleading,/Verified local calculation[\s\S]*146 portions/);
assert.match(await ask('plan','test',config,network,async()=>response({role:'assistant',content:'900 portions'})),/No route calculation was requested/);
await assert.rejects(ask('plan','test',config,network,async()=>response({role:'assistant',tool_calls:Array.from({length:7},(_,i)=>({id:String(i),function:{name:'website_read_offers',arguments:'{}'}}))})),/Too many/);
await assert.rejects(ask('x'.repeat(1600),'test',config,network,async()=>{throw Error('network called')}),/shorter question/);
console.log('14 protocol, evidence receipt and request-budget tests passed (scripted provider only).');
