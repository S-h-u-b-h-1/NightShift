import {ops} from './site-actions.js';

const BASE='https://api.otari.ai/api/v1';
function checkedArgs(name,raw){
 if(typeof raw!=='string'||raw.length>500)throw Error('Invalid operation input.');
 let args; try{args=JSON.parse(raw)}catch{throw Error('Invalid operation input.')}
 if(!args||Array.isArray(args)||typeof args!=='object')throw Error('Invalid operation input.');
 if(name==='website_read_offers'&&Object.keys(args).length===0)return args;
 if(name==='website_compare_shift'&&Object.keys(args).sort().join(',')==='capacity,delay'&&
    Number.isInteger(args.delay)&&args.delay>=0&&args.delay<=120&&
    Number.isInteger(args.capacity)&&args.capacity>=1&&args.capacity<=120)return args;
 throw Error('Invalid operation input.');
}
function routeReceipt(plan){
 const stops=plan.path.map(p=>p.name+' (return minute '+p.end+', slack '+p.slack+')').join(' → ')||'No feasible pickups';
 const deferred=plan.skipped.map(p=>p.name+': '+p.reason).join('; ')||'None';
 return 'Verified local calculation — delay '+plan.delay+' min, capacity '+plan.capacity+
  ': '+plan.units+' portions (largest-first '+plan.greedy.units+').\nRoute: '+stops+'.\nDeferred: '+deferred+'.';
}
export async function ask(prompt,key,config,network,request=fetch){
 const agent=network.tools.find(t=>t.name===config.networks[0].front_man);
 const tools=agent.tools.map(name=>{const op=ops[name.slice(8)];return {type:'function',function:{name,description:op.description,parameters:op.inputSchema}}});
 if(typeof prompt!=='string'||!prompt.trim()||prompt.length>1500)throw Error('Enter a shorter question about the sample shift.');
 if(config.llm_router.byok_router!==BASE||typeof key!=='string'||!key.trim())throw Error('Check the provider and key.');
 const messages=[{role:'system',content:agent.instructions+' Your prose is advisory. A separate receipt will show the actual local route calculation.'},{role:'user',content:prompt}];
 const receipts=[]; let used=0;
 for(let n=0;n<Math.min(network.max_steps,5);n++){
  const response=await request(BASE+'/chat/completions',{method:'POST',redirect:'error',signal:AbortSignal.timeout(30000),headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify({model:network.llm_config.model_name,tools,messages,max_tokens:900})});
  if(!response.ok)throw Error('Provider returned '+response.status+'. The local route still works.');
  const reply=(await response.json())?.choices?.[0]?.message;
  if(!reply||reply.role!=='assistant')throw Error('Incomplete provider response.');
  if(!reply.tool_calls?.length){
   if(typeof reply.content!=='string'||!reply.content.trim())throw Error('No answer received.');
   return 'AI explanation (check against the calculation below):\n'+reply.content+
    '\n\n'+(receipts.length?receipts.map(routeReceipt).join('\n\n'):'No route calculation was requested by the model. Use the planner above to verify any numerical advice.');
  }
  if(!Array.isArray(reply.tool_calls)||used+reply.tool_calls.length>6)throw Error('Too many operation calls.');
  messages.push(reply);
  const ids=new Set();
  for(const c of reply.tool_calls){
   const name=c?.function?.name;
   if(!agent.tools.includes(name)||typeof c.id!=='string'||!c.id||ids.has(c.id))throw Error('Unknown or duplicate operation.');
   ids.add(c.id);used++;
   const result=ops[name.slice(8)].execute(checkedArgs(name,c.function.arguments));
   if(name==='website_compare_shift')receipts.push(result);
   messages.push({role:'tool',tool_call_id:c.id,content:JSON.stringify(result)});
  }
 }
 throw Error('Step limit reached.');
}
