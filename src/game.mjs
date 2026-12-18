import {inbox,receipt,replyTo,format} from './rules.mjs';

export function fresh(){
  return {queue:inbox(),history:[],selected:'dog',next:6};
}
export function adjust(state,index,value) {
  const queue=state.queue.map(t=>t.id===state.selected
    ?{...t,values:t.values.map((v,i)=>index===i?value:v),last:index}:t);
  return {...state,queue};
}
export function grant(state){
  const item=state.queue.find(t=>t.id===state.selected);
  if (!item) return state;
  const rest=state.queue.filter(t=>t.id!==item.id);
  const follow=replyTo(item,'case-'+state.next);
  const queue=follow?[follow,...rest]:rest;
  const event={item,follow:follow?.id,summary:receipt(item),
    details:item.panel.controls.map((c,i)=>c.label+' = '+format(c,item.values[i]))};
  return {queue,history:[event,...state.history],selected:queue[0]?.id??null,next:state.next+1};
}
export function undo(state){
  if(!state.history.length) return state;
  const [{item,follow},...history]=state.history;
  return {...state,history,selected:item.id,queue:[item,...state.queue.filter(t=>t.id!==follow)]};
}
