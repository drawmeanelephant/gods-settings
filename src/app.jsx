import React,{useEffect,useState,useRef} from 'react';
import {createRoot} from 'react-dom/client';
import {Icon,Sky} from './art.jsx';
import {OpenPanel} from './openui.jsx';
import {forecast,ticket,localPrayer,parsePanel} from './rules.mjs';
import {fresh,grant,undo,adjust} from './game.mjs';

const saveKey='heaven-desk-v1';
const live=document.documentElement.dataset.live==='yes';
function resume(){
  try{
    const v=JSON.parse(localStorage.getItem(saveKey));
    if(v && v.queue.length<=80 && Array.isArray(v.history) && (v.queue.length===0||v.queue.some(t=>t.id===v.selected))){
      for (const t of [...v.queue,...v.history.map(e=>e.item)]) t.panel=parsePanel(t.panel.source);
      return v;
    }
  }catch{}
  return fresh();
}
let audio;
function play(notes){
  try{
    audio??=new AudioContext();
    if(audio.state==='suspended')audio.resume();
    notes.forEach((freq,i)=>{
      const voice=audio.createOscillator(),amp=audio.createGain(),at=audio.currentTime+i*.105;
      voice.type='triangle';voice.frequency.value=freq;voice.connect(amp).connect(audio.destination);
      amp.gain.setValueAtTime(.001,at);amp.gain.exponentialRampToValueAtTime(.13,at+.012);
      amp.gain.exponentialRampToValueAtTime(.001,at+.42);voice.start(at);voice.stop(at+.46);
    });
  }catch{}
}
function Clock(){
  const [now,setNow]=useState(new Date());
  useEffect(()=>{const timer=setInterval(()=>setNow(new Date()),10000);return()=>clearInterval(timer)},[]);
  return <time>{now.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'})}</time>;
}
function Dialog({title,icon,close,children}){
  const ref=useRef();
  useEffect(()=>{const el=ref.current;el.showModal();return()=>el.close()},[]);
  return <dialog className="out" aria-label={title} ref={ref}
    onCancel={e=>{e.preventDefault();close?.()}}>
    <div className="titlebar"><Icon name={icon}/><strong>{title}</strong>
      {close&&<button aria-label="Close dialog" className="winbutton" onClick={close}>×</button>}
    </div>
    <div className="dialogbody">{children}</div>
  </dialog>;
}
function PrayerForm({add,close}){
  const [value,setValue]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState('');
  const request=useRef();
  useEffect(()=>()=>request.current?.abort(),[]);
  async function send(e){
    e.preventDefault();
    const prayer=value.trim();
    if(!prayer||busy)return;
    if(!live){add(prayer);return}
    setBusy(true);setError('');
    try{
      request.current=new AbortController();
      const res=await fetch('/prayer',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({prayer}),signal:request.current.signal});
      const data=await res.json();
      if(!res.ok) throw Error('Model unavailable');
      parsePanel(data.source);
      add(prayer,data.source);
    }catch(e){
      if(e.name!=='AbortError'){setError('Heaven is experiencing technical difficulties. Retry or use a local template.');setBusy(false)}
    }
  }
  return <form onSubmit={send}>
    <label htmlFor="prayer"><b>Dear God,</b></label>
    <textarea id="prayer" className="inset" required maxLength={180} autoFocus placeholder="Could you turn down the sun a little?"
      value={value} onChange={e=>setValue(e.target.value)} disabled={busy}/>
    <p>{live?'Live mode sends this prayer to the configured model to design a new OpenUI panel.':'Offline mode uses preset panels for dogs, Mondays, mosquitoes, the moon and cats. Other requests get a general miracle.'}</p>
    {error&&<p role="alert">{error}</p>}
    <div className="actions">{error&&<button type="button" onClick={()=>add(value.trim())}>Use template</button>}
      <button type="button" onClick={close}>Cancel</button>
      <button disabled={busy||!value.trim()} type="submit">{busy?'Consulting Heaven…':live?'Generate panel':'Add prayer'}</button>
    </div>
  </form>;
}

const shortcuts=[['earth','My Universe','world'],['mail','Prayer Inbox','inbox'],['log','System Log','log'],['bin','Recycle Bin','bin']];
function App(){
  const [game,setGame]=useState(resume);
  const [modal,setModal]=useState(null),[menu,setMenu]=useState(null);
  const [hidden,hide]=useState(false),[max,maximize]=useState(false),[sound,toggleSound]=useState(true);
  const [saving,setSaving]=useState(true),[progress,setProgress]=useState(0);
  const {queue,selected,history}=game;
  const t=queue.find(item=>item.id===selected);
  const latest=history[0];
  const beep=(notes=[660])=>{if(sound)play(notes)};
  const show=(page)=>{setMenu(null);setModal(page)};
  const close=()=>show(null);
  const select=(id)=>{hide(false);setGame(g=>({...g,selected:id}));beep([622,830]);close()};
  const open=(id)=>{
    if(id==='inbox'){hide(false);close();if(innerWidth<760)show('inbox')}
    else if(id==='undo'){setGame(undo);hide(false);close();beep([880,660,440])}
    else if(id==='hide'){hide(true);close()}
    else show(id);
  };
  useEffect(()=>{
    try{localStorage.setItem(saveKey,JSON.stringify(game));setSaving(true)}catch{setSaving(false)}
  },[game]);
  useEffect(()=>{
    function click(e){if(!e.target.closest('[data-menu]'))setMenu(null)}
    function key(e){if(e.key==='Escape')setMenu(null)}
    window.addEventListener('pointerdown',click);window.addEventListener('keydown',key);
    return()=>{window.removeEventListener('pointerdown',click);window.removeEventListener('keydown',key)};
  },[]);
  function deploy(){
    if(!t||modal)return;
    beep([330,494]);setProgress(0);show('busy');
  }
  useEffect(()=>{
    if(modal!=='busy')return;
    const timer=setInterval(()=>setProgress(v=>v+1),110);
    return()=>clearInterval(timer);
  },[modal]);
  useEffect(()=>{
    if(modal==='busy' && progress>=13){
      setGame(grant);show('done');beep([523,659,784,1047]);
    }
  },[progress,modal]);
  function add(prayer,source){
    setGame(g=>{
      const id='case-'+g.next;
      const request=source?ticket(id,parsePanel(source).title,'Anonymous',prayer,source,'Live model'):localPrayer(prayer,id);
      return {...g,queue:[request,...g.queue],selected:id,next:g.next+1};
    });
    hide(false);close();beep([523,784]);
  }
  const menuItems={
    File:[['New prayer…','new'],['Prayer inbox','inbox'],['Minimize','hide']],
    View:[['My Universe','world'],['System log','log'],['OpenUI source','code']],
    Help:[['Operator manual','help'],['About HeavenOS','about']],
    Start:[['Prayer Inbox','inbox'],['New prayer…','new'],['My Universe','world'],['System Log','log'],['Help','help'],['Restart universe…','reset']]
  };
  function pop(label){
    return <div className="parent" data-menu="" key={label}>
      <button aria-expanded={menu===label} className={(label==='Start'?'start ':'')+(menu===label?'pushed':'')}
        onClick={()=>setMenu(menu===label?null:label)}>{label==='Start'&&<Icon name="halo" size={28}/>}{label}</button>
      {menu===label&&<div className="popup out">{menuItems[label].map(([text,id])=>
        <button key={id} disabled={id==='code'&&!t} onClick={()=>open(id)}>{text}</button>)}</div>}
    </div>
  }
  const list=<div className="inset letters">{queue.map(item=>
    <button key={item.id} className={'letter '+(item.id===selected?'current':'')} aria-pressed={item.id===selected} onClick={()=>select(item.id)}>
      <Icon name={item.panel.icon} size={35}/><span><b>{item.subject}</b><small>{item.from}</small></span>
    </button>)}{!queue.length&&<p>Inbox zero. A miracle in itself.</p>}</div>;
  const ok=<div className="actions"><button onClick={close}>OK</button></div>;
  return <>
    <Sky/>
    <div className="desktop">{shortcuts.map(([name,label,id])=>
      <button key={id} onClick={()=>open(id)}><Icon name={name} size={48}/><span>{label}</span></button>)}</div>
    <main className={max?'max':''}>
    {!hidden?<section className="window out">
      <div className="titlebar" onDoubleClick={e=>{if(!e.target.closest('button'))maximize(!max)}}>
        <Icon name="halo" size={26}/><strong>God’s Settings Menu</strong>
        <button className="winbutton" aria-label="Minimize" onClick={()=>hide(true)}>_</button>
        <button className="winbutton" aria-label={max?'Restore':'Maximize'} onClick={()=>maximize(!max)}>{max?'❐':'□'}</button>
        <button className="winbutton exit" aria-label="Close window" onClick={()=>hide(true)}>×</button>
      </div>
      <nav>{['File','View','Help'].map(pop)}
        <button className="loglink" onClick={()=>open('log')}><Icon name="log" size={18}/>System log{history.length?' ('+history.length+')':''}</button>
      </nav>
      <div className="work">
        <aside>
          <div className="inboxtitle"><Icon name="mail" size={25}/>Prayer Inbox <span>({queue.length})</span></div>
          {list}
          <button className="new" onClick={()=>show('new')}><Icon name="edit" size={20}/>New prayer…</button>
        </aside>
        <div className="mobilebar">
          <button onClick={()=>show('inbox')}><Icon name="mail"/>Prayer Inbox ({queue.length})</button>
          <button onClick={()=>show('new')}><Icon name="edit" size={19}/>New prayer</button>
        </div>
        {t?<article>
          <div className="request"><h1>“{t.prayer}”</h1><div className="byline">From <b>{t.from}</b></div></div>
          <OpenPanel ticket={t} change={(i,v)=>{setGame(g=>adjust(g,i,v));if(typeof v==='boolean')beep([v?784:440])}}/>
          <div className="forecast" aria-live="polite"><Icon name="warning" size={35}/><div><b>Impact preview</b><p>{forecast(t)}</p></div></div>
          <div className="actions bottom">
            <button onClick={()=>setGame(g=>({...g,queue:g.queue.map(q=>q.id===selected?{...q,values:q.panel.controls.map(c=>c.initial),last:0}:q)}))}>Reset</button>
            <button className="deploy" onClick={deploy}><Icon name="bolt" size={24}/>Deploy to production</button>
          </div>
        </article>:<article className="empty"><Icon name="halo" size={85}/><h1>Let there be lunch.</h1><p>All prayers have been answered.</p><button onClick={()=>show('new')}>Write a prayer</button><button onClick={()=>show('reset')}>Restart universe…</button></article>}
      </div>
      <footer><span><Icon name="earth" size={17}/>Earth · Production</span><span className="user">Operator: GOD</span>
        <button title="See the OpenUI response" disabled={!t} onClick={()=>show('code')}>OpenUI · {t?.mode==='Live model'?'Generated':live?'Live enabled':'Offline'}</button>
      </footer>
    </section>:<button className="restore" onClick={()=>hide(false)}><Icon name="halo" size={37}/>Open God’s Settings Menu</button>}
    </main>
    <div className="taskbar">
      {pop('Start')}<i/>
      <button className={'task '+(!hidden?'pushed':'')} onClick={()=>hide(!hidden)}><Icon name="halo" size={23}/>God’s Settings Menu</button>
      <div className="tray"><button aria-label={sound?'Mute sound':'Enable sound'} onClick={()=>{if(!sound)play([784,1047]);toggleSound(!sound)}}><Icon name={sound?'speaker':'muted'} size={21}/></button><Clock/></div>
    </div>
    {modal==='inbox'&&<Dialog title="Prayer Inbox" icon="mail" close={close}>{list}{ok}</Dialog>}
    {modal==='new'&&<Dialog title="New prayer" icon="edit" close={close}><PrayerForm add={add} close={close}/></Dialog>}
    {modal==='busy'&&<Dialog title="Applying changes to Earth" icon="earth">
      <b role="status">{progress<5?'Checking divine privileges…':progress<9?'Rewriting the laws of nature…':'Updating reality…'}</b>
      <div className="progress inset">{Array.from({length:Math.min(13,progress+1)},(_,i)=><i key={i}/>)}</div>
    </Dialog>}
    {modal==='done'&&latest&&<Dialog title="Deployment successful" icon="halo" close={close}>
      <div className="success"><Icon name={latest.item.panel.icon} size={52}/><h2>{latest.summary}</h2></div>
      {latest.follow&&t?<div className="reply inset"><b>New prayer from {t.from}</b><h2>“{t.prayer}”</h2></div>:<p>Changes are recorded in the system log.</p>}
      <div className="actions"><button onClick={()=>show('log')}>System log</button><button onClick={close}>{latest.follow?'Open prayer':t?'Next prayer':'Done'}</button></div>
    </Dialog>}
    {modal==='code'&&t&&<Dialog title="OpenUI Lang" icon="log" close={close}>
      <b>{t.mode==='Live model'?'Live model response':'Local preset'} · {t.panel.title}</b>
      <p>This is the program OpenUI renders for this prayer. The current settings are kept separately.</p>
      <pre className="inset">{t.panel.source}</pre>{ok}
    </Dialog>}
    {(modal==='log'||modal==='world')&&<Dialog title={modal==='log'?'System log':'My Universe'} icon={modal==='log'?'log':'earth'} close={close}>
      {modal==='world'&&<div className="success"><Icon name="earth" size={64}/><div><h2>Earth, build 1.{history.length}</h2><p>{queue.length} prayers pending · {history.length} deployed</p></div></div>}
      <div className="terminal inset">
        {!history.length&&<div>Earth online. Awaiting first miracle.</div>}
        {history.map(({item,summary,details},i)=><div key={item.id}><b>PATCH {history.length-i} · {item.subject}</b>
          <div>{summary}</div>{details.map((d,k)=><small key={k}>{d}</small>)}</div>)}
      </div>
      <p>{saving?'Progress is saved on this device.':'Device storage is unavailable. Progress lasts until reload.'}</p>
      <div className="actions"><button disabled={!latest} onClick={()=>open('undo')}>Undo last patch</button><button onClick={close}>Close</button></div>
    </Dialog>}
    {modal==='reset'&&<Dialog title="Restart universe" icon="warning" close={close}>
      <p>Erase this playthrough, including custom prayers, and restore the five original requests?</p>
      <div className="actions"><button onClick={close}>Cancel</button><button onClick={()=>{setGame(fresh());hide(false);close()}}>Restart</button></div>
    </Dialog>}
    {modal==='bin'&&<Dialog title="Recycle Bin" icon="bin" close={close}>
      <div className="success"><Icon name="bin" size={46}/><div><b>1 item · original_sin.bak</b><p>Cannot delete. File in use by everyone.</p></div></div>{ok}
    </Dialog>}
    {modal==='help'&&<Dialog title="Operator manual" icon="book" close={close}>
      <h2>Welcome to your first eternity.</h2><p>Pick a prayer. Change a setting and check the impact preview. Deploy to see what you’ve done.</p>
      <p>For a start, give Biscuit the maximum lifespan. Then check the inbox.</p>
      <p>Use System log to undo a patch, View to inspect the OpenUI program or Start to restart the universe.</p>
      <p>{live?'Custom prayers use the configured model. Built-in cases work offline.':'This copy uses local presets. The source project can connect to a model for custom prayers.'}</p>{ok}
    </Dialog>}
    {modal==='about'&&<Dialog title="About HeavenOS" icon="halo" close={close}>
      <div className="success"><Icon name="halo" size={60}/><div><h2>HeavenOS 98</h2><p>Licensed to the one true administrator.</p></div></div>
      <p>A fictional universe rendered with React and OpenUI. All changes are confined to this game.</p>{ok}
    </Dialog>}
  </>;
}
createRoot(document.getElementById('root')).render(<App/>);
