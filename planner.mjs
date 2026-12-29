// Fictional donation offers. Minutes from 18:00, round-trip route time includes unloading.
// Each offer is indivisible. One van returns to the hub between trips.
export const offers=[
 {name:'Canal Bakery',units:36,ready:0,trip:20,cutoff:42},
 {name:'Union Hall',units:60,ready:0,trip:35,cutoff:95},
 {name:'West Market',units:32,ready:5,trip:15,cutoff:50},
 {name:'Station Pantry',units:48,ready:35,trip:25,cutoff:77},
 {name:'Orchid Café',units:24,ready:65,trip:20,cutoff:105},
 {name:'East Pavilion',units:42,ready:80,trip:35,cutoff:120}
];
export const clock=m=>String(18+Math.floor(m/60))+':'+String(m%60).padStart(2,'0');
export function solve(delay=0,capacity=60,required='',data=offers){
 if(!Number.isInteger(delay)||delay<0||delay>120||!Number.isInteger(capacity)||capacity<1||capacity>120)throw Error('Invalid shift settings');
 if(required&&!data.some(x=>x.name===required))throw Error('Unknown stop');
 let best=null,checked=0;
 function visit(time,path,count){
  checked++;
  if((!required||path.some(o=>o.name===required))&&(!best||count>best.units||(count===best.units&&time<best.finish)))best={units:count,finish:time,path};
  for(const o of data){
   if(o.units>capacity||path.some(x=>x.name===o.name))continue;
   const start=Math.max(time,o.ready),end=start+o.trip;
   if(end<=o.cutoff)visit(end,[...path,{...o,start,end,slack:o.cutoff-end}],count+o.units);
  }
 }
 visit(delay,[],0);
 return best?{...best,checked}:null;
}
export function review(delay,capacity,data=offers){
 const best=solve(delay,capacity,"",data);
 const skipped=data.filter(o=>!best.path.some(x=>x.name===o.name)).map(o=>{
  const alt=solve(delay,capacity,o.name,data);
  return {...o,reason:o.units>capacity?'Requires a larger van':!alt?'Too late for return':alt.units===best.units?'Equal total with a different route':'Would displace '+(best.units-alt.units)+' portions',alternative:alt?.path.map(x=>x.name)||[]};
 });
 return {delay,capacity,...best,skipped,baseline:solve(0,capacity,"",data).units,greedy:greedy(delay,capacity,data)};
}

// Realistic low-cost comparison: take the largest ready load, then the nearest
// deadline. Wait only when nothing ready can return before its cutoff.
export function greedy(delay,capacity,data=offers){
 const path=[];let time=delay,units=0;
 let left=data.filter(o=>o.units<=capacity);
 while(left.length){
   left=left.filter(o=>Math.max(time,o.ready)+o.trip<=o.cutoff);
   if(!left.length)break;
   time=Math.max(time,Math.min(...left.map(o=>o.ready)));
   const next=left.filter(o=>o.ready<=time).sort((a,b)=>b.units-a.units||a.cutoff-b.cutoff)[0];
   path.push(next.name);units+=next.units;time+=next.trip;left=left.filter(o=>o!==next);
 }
 return {units,path,finish:time};
}
export const header='site,portions,ready,trip,cutoff';
export function parseOffers(csv){
 const lines=csv.trim().split(/\r?\n/);
 if(lines.shift()!==header||!lines.length||lines.length>8)throw Error('Use the sample header and one to eight offers.');
 const seen=new Set();
 return lines.map((str,i)=>{
  let [name,...n]=str.split(',').map(t=>t.trim());
  const msg='Check row '+(i+2)+'. ';
  if(!/^\p{L}[\p{L}\p{N} .-]{0,25}$/u.test(name)||seen.has(name.toLowerCase()))throw Error(msg+'Use a unique site label with letters, numbers, spaces, periods or dashes.');
  if(n.length!==4||!n.every(x=>/^\d{1,3}$/.test(x)))throw Error(msg+'Use four whole numbers.');
  const [units,ready,trip,cutoff]=n.map(Number);
  if(units<1||units>120||trip<1||cutoff>359||ready+trip>cutoff)throw Error(msg+'Use 1–120 portions and a feasible return before midnight.');
  seen.add(name.toLowerCase());return {name,units,ready,trip,cutoff};
 });
}
export function sampleCSV(){return [header,...offers.map(o=>[o.name,o.units,o.ready,o.trip,o.cutoff].join(','))].join('\n')}
