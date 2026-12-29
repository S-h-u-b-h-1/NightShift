import {review,offers} from './planner.mjs';
export const ops={
 read_offers:{description:'List the six simulated donation offers, with units, minutes from 18:00, and return deadlines.',inputSchema:{type:'object',properties:{},additionalProperties:false},execute:()=>({offers,unit:'minutes after 18:00',policy:'one van, indivisible loads, must return to hub by cutoff'})},
 compare_shift:{description:'Plan a simulated van route. Returns exact assignments, alternative routes and reasons for exclusions. Times are minutes after 18:00.',inputSchema:{type:'object',properties:{delay:{type:'integer',minimum:0,maximum:120},capacity:{type:'integer',minimum:1,maximum:120}},required:['delay','capacity'],additionalProperties:false},execute:({delay,capacity})=>review(delay,capacity)}
};
export function registerActions(actions){for(const [name,op] of Object.entries(ops))actions.register({name,effect:'read',...op})}
