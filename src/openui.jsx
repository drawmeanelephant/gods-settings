import React,{createContext,useContext} from 'react';
import {createLibrary,defineComponent,Renderer} from '@openuidev/react-lang';
import {z} from 'zod/v4';
import {art,fields,format} from './rules.mjs';
import {Subject} from './art.jsx';

const Active=createContext(null);
function Control({props:f,kind}) {
  const {ticket,change}=useContext(Active);
  const i=ticket.panel.controls.findIndex(field=>field.label===f.label);
  const value=ticket.values[i];
  if(kind==='Dial') return <label className="dial">
    <span>{f.label}<output className="inset">{format({kind,...f},value)}</output></span>
    <input type="range" min={f.min} max={f.max} value={value} aria-label={f.label}
      aria-valuetext={format({kind,...f},value)} onChange={e=>change(i,e.target.valueAsNumber)}/>
    <span className="ticks" aria-hidden="true"/>
  </label>;
  if(kind==='Pick') return <label className="pick">{f.label}
    <select className="inset" aria-label={f.label} value={value} onChange={e=>change(i,Number(e.target.value))}>
      {f.choices.map((option,j)=><option key={j} value={j}>{option}</option>)}
    </select>
  </label>;
  return <label className="check"><input type="checkbox" checked={value}
    onChange={e=>change(i,e.target.checked)}/>{f.label}</label>;
}

const controls=Object.entries(fields).map(([kind,props])=>defineComponent({
  name:kind,props,description:{
    Dial:'Integer range with units, optional maximum label and two consequence texts.',
    Pick:'Dropdown with a zero-based initial index and one consequence per choice.',
    Toggle:'Checkbox with separate consequence texts for off and on.'
  }[kind], component:args=><Control {...args} kind={kind}/>
}));
const Panel=defineComponent({
  name:'Panel', description:'A settings group with a subject illustration and three controls.',
  props:z.object({title:z.string(),icon:art,items:z.array(z.union(controls.map(c=>c.ref)))}),
  component:({props,renderNode})=>{
    const {ticket}=useContext(Active);
    return <fieldset><legend>{props.title}</legend>
      <div className="pair"><Subject name={props.icon} values={ticket.values}/>
        <div className="controls">{renderNode(props.items)}</div>
      </div>
    </fieldset>;
  }
});
export const library=createLibrary({root:'Panel',components:[Panel,...controls]});
export function OpenPanel({ticket,change}) {
  return <Active.Provider value={{ticket,change}}>
    <Renderer key={ticket.id} library={library} response={ticket.panel.source} isStreaming={false}/>
  </Active.Provider>;
}
