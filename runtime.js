import {ops} from './site-actions.js';
export async function ask(prompt,key,config,network,request=fetch){
 const agent=network.tools.find(t=>t.name===config.networks[0].front_man);
 const tools=agent.tools.map(name=>{const op=ops[name.slice(8)];return {type:'function',function:{name,description:op.description,parameters:op.inputSchema}}});
 const messages=[{role:'system',content:agent.instructions},{role:'user',content:prompt}];
 const url=config.llm_router.byok_router;
 if(url!=='https://api.otari.ai/api/v1'||!key.trim())throw Error('Check the provider and key.');
 for(let n=0;n<network.max_steps;n++){
  const response=await request(url+'/chat/completions',{method:'POST',redirect:'error',signal:AbortSignal.timeout(30000),headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify({model:network.llm_config.model_name,tools,messages})});
  if(!response.ok)throw Error('Provider returned '+response.status+'. The local route still works.');
  const reply=(await response.json()).choices[0].message;
  if(!reply.tool_calls?.length)return reply.content||'No answer received';
  messages.push(reply);
  for(const c of reply.tool_calls){
   const name=c.function.name;
   if(!agent.tools.includes(name))throw Error('Unknown operation.');
   const result=ops[name.slice(8)].execute(JSON.parse(c.function.arguments));
   messages.push({role:'tool',tool_call_id:c.id,content:JSON.stringify(result)});
  }
 }
 throw Error('Step limit reached.');
}
