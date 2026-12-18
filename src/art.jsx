import React,{useEffect,useRef} from 'react';

// Draw directly on an integer grid, down to the last star and whisker.
function pen(ctx) {
  const box=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)};
  function disk(x,y,rx,ry,c) {
    if(ry<=0) return box(x-rx,y,rx*2+1,1,c);
    for(let j=-ry;j<=ry;j++) {
      const r=Math.round(rx*Math.sqrt(1-j*j/(ry*ry)));
      box(x-r,y+j,2*r+1,1,c);
    }
  }
  function line(x,y,u,v,c,w=1) {
    const n=Math.max(1,Math.abs(x-u),Math.abs(y-v));
    for(let k=0;k<=n;k++) box(x+k*(u-x)/n,y+k*(v-y)/n,w,w,c);
  }
  function star(x,y,c,r=2) {
    box(x-r,y,2*r+1,1,c);box(x,y-r,1,2*r+1,c);
    if(r>=3)box(x-1,y-1,3,3,c);
  }
  return {box,disk,line,star};
}
function random(seed){return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)}
export function Sky(){
  const ref=useRef();
  useEffect(()=>{
    function paint(){
      const el=ref.current;
      const w=el.width=Math.ceil(innerWidth/3),h=el.height=Math.ceil(innerHeight/3);
      const ctx=el.getContext('2d'),{box,star,disk}=pen(ctx),rand=random(381);
      const grad=ctx.createLinearGradient(0,0,0,h);
      ['#3154be','#568ae1','#7eb8fb','#a5d8fd','#ffdabf'].forEach((c,i)=>grad.addColorStop(i/4,c));
      ctx.fillStyle=grad;ctx.fillRect(0,0,w,h);
      // Sunbeams
      for (const [x,size] of [[-.28,.055],[-.20,.1],[.035,.028],[.075,.12],[.28,.035],[.35,.12],[.61,.035]]) {
        for(let j=0;j<h;j++) {
          const u=w*(.49+x*(.45+1.75*j/h));
          box(u,j,Math.ceil(w*size*(.4+j/h)),1,'rgba(250,254,255,.065)');
        }
      }
      for(let i=0;i<w*h/1250;i++){
        const x=Math.floor(rand()*w),y=Math.floor(rand()*h*.73);
        if(rand()>.23)box(x,y,1,1,'#b5ddff');
        else star(x,y,'#fffdee',rand()<.6?1:3);
      }
      const colors=['#8874d7','#a99aeb','#c3b8fc','#dfd6ff','#ffded6','#fff5dd','#fffdf1'];
      function cloud(x,y,r,depth) {
        const parts=[];
        for(let i=-4;i<=4;i++){
          const a=(1-Math.abs(i)/5)*.69+rand()*.44;
          parts.push([Math.round(x+i*r*.46),Math.round(y+r*(1-a)*.67),Math.round(r*(a*.5+.3+rand()*.32))]);
        }
        for(let j=6;j>=0;j--){
          for(const [cx,cy,k] of parts) {
            const f=j===6?0:.16+(6-j)**1.25*.115;
            disk(cx-Math.round(k*f*.4),cy+Math.round(k*f),k,Math.round(k*.89),colors[Math.max(0,j-depth)]);
          }
        }
        for(const [cx,cy,k] of parts){
          for(let i=0;i<k*.68;i++){
            const dx=rand()*k*1.9-k;
            const dy=-Math.sqrt(k*k-dx*dx)*.78;
            box(cx+dx,cy+dy+rand()*k*.17,rand()<.8?1:2,1,colors[Math.max(1,5-depth)]);
          }
        }
      }
      for(let i=0;i<4;i++) {
        const r=Math.floor(h*(.038+.018*i));
        for(let x=-r;x<w+r;x+=r*2.7){
          const y=h*(.72+i*.11-.21*Math.pow(Math.abs(x-w*.5)/(.5*w),2)+rand()*.06);
          cloud(x,y,r,Math.max(0,2-i));
        }
      }
      cloud(w*.043,h*.48,Math.floor(h*.105),0);
      cloud(w*.96,h*.44,Math.floor(h*.112),0);
      cloud(w*.12,h*.66,Math.floor(h*.085),0);
      cloud(w*.86,h*.63,Math.floor(h*.075),0);
      cloud(w*.014,h*.88,Math.floor(h*.154),0);
      cloud(w*.992,h*.88,Math.floor(h*.145),0);
      for(let i=0;i<32;i++) star(Math.floor(rand()*w),Math.floor(rand()*h),i%2?'#ffffe4':'#fff7c4',rand()>.8?3:1);
    }
    paint();window.addEventListener('resize',paint);return()=>window.removeEventListener('resize',paint);
  },[]);
  return <canvas className="sky" aria-hidden="true" ref={ref}/>;
}
const K='#281e38', W='#fffef4',B='#2572de',C='#73e6ff',Y='#ffd74b',O='#db7626',R='#dc3953',G='#52b855',S='#9894ab';
function icon(ctx,name,t=0){
  const {box:b,line:l,disk:d,star:s}=pen(ctx);
  const rect=(x,y,w,h,c)=>{b(x,y,w,h,K);b(x+1,y+1,w-2,h-2,c)};
  const oval=(x,y,rx,ry,c)=>{d(x,y,rx,ry,K);d(x,y,rx-1,ry-1,c)};
  if(name==='dog'||name==='cat'){
    const cat=name==='cat', coat=cat?'#a5acc9':'#ffbf58',shade=cat?'#707a9a':'#b95a22';
    if(cat){l(3,10,3,2,K,2);l(4,2,10,8,K,2);l(18,10,18,2,K,2);l(18,2,12,8,K,2);
      for(let u=0;u<5;u++){b(5,5+u,u+1,1,'#f88c99');b(17-u,5+u,u+1,1,'#f88c99')}}
    oval(11,12,9,8,coat);
    if(!cat){oval(4,10,3,6,shade);oval(18,10,3,6,shade);b(4,6,2,4,O);b(17,6,2,4,O)}
    else {b(8,5,1,4,shade);b(11,5,1,3,shade);b(14,5,1,4,shade)}
    d(11,15,5,3,'#fff0ce'); b(7,10,2,3,K);b(14,10,2,3,K);
    b(10,13,3,2,cat?R:K);b(11,15,1,1,K);b(9,16,5,1,K);if(!cat){b(10,17,3,2,R);b(11,17,1,1,'#ff98ab')}
    else {l(1,14,5,15,K);l(17,15,21,14,K);l(1,18,5,17,K);l(17,17,21,18,K)}
  }else if(name==='earth'){
    oval(11,11,10,10,'#064bba');d(10,10,8,8,B);d(9,8,6,5,'#50baff');
    for(const [x,y,w,h] of [[6,4,8,2],[4,6,7,3],[4,8,4,3],[7,10,3,2],[9,12,7,2],[10,14,5,2],[10,16,3,3],[16,6,3,3],[15,8,5,3],[18,10,2,4]])b(x,y,w,h,G);
    b(6,5,4,2,'#adf072');b(4,7,3,2,'#adf072');b(10,12,4,1,'#bcf772');b(5,5,2,1,W);b(7,4,4,1,W);b(3,8,1,3,W);b(14,14,3,1,W);b(13,15,2,1,W);
  }else if(name==='mail'){
    rect(1,5,21,15,'#eea938');b(2,6,19,10,'#fff3aa');l(1,6,11,14,'#7e4423');l(11,14,21,6,'#7e4423');
    l(2,18,9,12,'#986030');l(20,18,13,12,'#986030');b(3,6,17,1,W);b(5,17,13,1,'#ffe264');oval(11,13,3,3,R);b(10,12,2,1,'#ff94a1');
  }else if(name==='calendar'){
    rect(2,4,19,17,W);b(3,5,17,5,R);b(3,10,17,1,K);b(6,2,2,5,K);b(15,2,2,5,K);
    b(7,12,2,6,B);b(6,13,2,1,B);b(12,12,5,1,K);b(16,13,1,4,K);b(12,17,5,1,K);b(13,14,4,1,K);
  }else if(name==='moon'){
    oval(10,11,9,9,Y);ctx.globalCompositeOperation='destination-out';d(15,7,8,8,'black');ctx.globalCompositeOperation='source-over';
    for(let i=0;i<=16;i++){const a=1.09+i*.185;b(15+8*Math.cos(a),7+8*Math.sin(a),1,1,K)}
    s(16,6,O,2);s(20,11,O);b(4,9,1,5,W);
  }else if(name==='bug'){
    oval(7,6,4,4,C);oval(16,6,4,4,C);l(5,5,9,8,W);l(14,8,18,4,W);l(2,19,16,9,K,2);oval(8,14,4,3,'#797186');oval(16,10,3,3,R);b(16,9,1,1,W);l(18,9,22,6,K);
    for(let i=0;i<2;i++){l(9+i*4,11,12+i*4,16,K);l(12+i*4,16,11+i*4,20,K);l(11,11,6-i*3,10,K);l(6-i*3,10,2-i,14,K)}
  }else if(name==='star'||name==='bolt'){
    const rows=name==='bolt'?['        ######','       ######','      ######','     ######','    ######','   ######','  ######',' ###########','###########','     #####','    #####','    ####','   ####','   ###','  ###','  ##',' #']:['       #','      ###','      ###','     #####','     #####','###############',' #############','  ###########','   #########','   #########','  ###########','  ####   ####',' ###       ###',' #           #'];
    for(const i of [0,1])rows.forEach((row,y)=>[...row].forEach((u,x)=>{if(u==='#')b(x+3+i,y+3+i,i?1:3,i?1:3,i?(y<8?Y:'#ffac1e'):K)}));
  }else if(name==='heart'){
    for(const i of [0,1]){d(7,8,5-i,5-i,i?R:K);d(15,8,5-i,5-i,i?R:K);for(let j=0;j<10-i;j++)b(2+j+i,10+j,19-j*2-i*2,1,i?R:K)}
    b(5,6,3,2,'#ffcad3');
  }else if(name==='log'){
    rect(1,3,21,16,'#13213c');b(2,4,19,3,B);b(3,5,3,1,W);l(4,9,7,12,'#84eea0');l(7,12,4,15,'#84eea0');b(9,14,6,2,'#84eea0');
  }else if(name==='edit'){
    rect(2,2,15,19,W);for(let y=6;y<19;y+=3)b(5,y,9,1,S);
    l(9,14,18,5,K,5);l(10,14,19,5,Y,3);b(8,17,3,2,K);b(18,5,3,3,R);
  }else if(name==='warning'){
    for(let i=0;i<17;i++){const w=Math.floor(i*.6);b(11-w,i+3,w*2+1,1,K);if(i>2 && i<16)b(12-w,i+3,w*2-1,1,Y)}
    b(10,9,3,5,K);b(10,15,3,2,K);b(1,20,21,1,K);
  }else if(name==='speaker'||name==='muted'){
    for(let x=2;x<=11;x++){let w=Math.max(3,x-3);b(x,11-w,1,2*w+1,K);if(x>2 && x<11)b(x,12-w,1,2*w-1,x<6?O:Y)}
    if(name==='muted'){l(14,8,20,14,R,2);l(14,14,20,8,R,2)}
    else {l(15,8,15,14,K);l(18,6,20,10,K);l(20,11,18,16,K)}
  }else if(name==='bin'){
    rect(5,6,14,15,'#d1e7e8');rect(3,4,18,4,W);b(9,2,6,2,K);b(7,8,2,11,W);b(16,8,2,11,S);l(9,15,12,10,G,2);l(12,10,14,16,G,2);b(9,16,6,2,G)
  }else if(name==='book'){
    rect(3,3,16,18,'#495dba');b(6,4,1,16,K);b(5,17,13,2,W);l(9,8,11,6,W);b(12,6,2,2,W);l(14,8,11,11,W,2);b(11,13,2,2,W);
  }else{
    // Winged halo
    for(let x=0;x<10;x++){const y=Math.round(6+x*.55);for(const a of [x,22-x]){b(a,y,1,Math.floor(x*.57)+4,K);b(a,y+1,1,Math.floor(x*.57)+2,W);if(x>2)b(a,y+2+Math.floor(x*.3),1,2,'#8cbdfb')}}
    oval(11,6,6,3,Y);d(11,6,4,1,K);b(8,4,4,1,W);
    oval(11,13,5,5,'#ffb526');d(11,12,4,3,Y);s(10,12,W,2)
  }
}
export function Icon({name,size=22}){
  const ref=useRef();useEffect(()=>{const ctx=ref.current.getContext('2d');ctx.clearRect(0,0,23,23);icon(ctx,name)},[name]);
  return <canvas aria-hidden="true" width="23" height="23" ref={ref} style={{width:size,height:size}}/>;
}

function paintSubject(ctx,name,values,frame) {
  const {box:b,disk:d,star:s,line:l}=pen(ctx),rand=random(271), [a,energy]=values;
  const night=name==='moon', forever=name==='dog'&&a===100;
  const grad=ctx.createLinearGradient(0,0,0,64);
  grad.addColorStop(0,night?'#181945':'#438cdb');grad.addColorStop(1,night?'#6861ab':'#aceefe');
  ctx.fillStyle=grad;ctx.fillRect(0,0,80,70);
  if(!night){
    for(const [x,y] of [[8,16],[20,20],[68,10],[77,14],[4,33],[66,29],[43,26]]){
      for(let j=0;j<8;j++)d(x+Math.round(rand()*16)-8,y-Math.round(rand()*4),5,Math.ceil(rand()*4),'#efffff');
      b(x-13,y,27,2,'#bce7ff');
    }
  }
  for(let i=0;i<9;i++)s(Math.floor(rand()*80),Math.floor(rand()*42),'#ffffcd',i%3===frame%3?2:1);
  d(12,57,36,16,night?'#30285a':'#4b9e77');d(64,58,36,14,night?'#453074':'#77ba59');
  d(29,67,72,18,night?'#281f50':'#aedc58');
  for(let i=0;i<65;i++)b(rand()*80,51+rand()*18,Math.ceil(rand()*4),1,night?'#423271':i%2?'#7ec04d':'#d5ed6a');
  if(!night) for(const [x,y] of [[8,56],[17,63],[69,57],[57,65],[4,65],[62,52]]){
    b(x,y,1,4,'#479648');s(x,y,y%2?'#ff96a2':W,1);b(x,y,1,1,Y);
  }
  d(40,60,22,3,night?'#241b40':'#659943');
  if(name!=='dog'){
    ctx.save();
    if(night)ctx.globalAlpha=.15+.0085*a;
    // Draw the cut-out moon on a separate layer so the stars shine through.
    const ic=document.createElement('canvas');ic.width=ic.height=23;icon(ic.getContext('2d'),name);
    ctx.imageSmoothingEnabled=false;
    ctx.drawImage(ic,17,name==='bug'?9+frame*2:8+Math.abs(1-frame),46,46);
    ctx.restore();
    if(night&&energy){ctx.fillStyle='rgba(255,136,44,.2)';ctx.fillRect(0,0,80,70)}
    return;
  }
  const dark='#452337',tan='#f5a43b',shade='#cd672a',cream='#fff1bd',light='#ffd15c';
  const oval=(x,y,w,h,col)=>{d(x,y,w,h,dark);d(x,y,w-1,h-1,col)};
  // Tail, haunches and front paws
  const wag=energy?[0,4,7,4][frame]:0;
  l(51,52,60,47+wag,dark,6);l(60,47+wag,61,41+wag,dark,6);
  l(52,52,60,47+wag,tan,4);l(61,48+wag,62,42+wag,light,4);b(62,42+wag,4,2,cream);
  oval(49,52,9,8,shade);oval(39,46,13,13,tan);d(38,48,8,10,cream);
  for(const x of [30,44]){b(x-3,49,8,9,dark);b(x-2,48,6,10,tan);oval(x,58,5,3,light);b(x-2,58,1,2,shade);b(x+1,58,1,2,shade)}
  oval(38,41,13,4,R);b(30,42,15,1,'#f8544d');oval(38,45,3,3,Y);b(37,44,2,2,W);
  ctx.save();ctx.translate(0,frame===1&&energy?-1:0);
  oval(38,26,18,15,tan);d(38,24,16,12,light);
  for(const [x,dx] of [[22,-1],[54,1]]){
    oval(x,25,6,11,shade);oval(x+dx*2,29,6,9,shade);d(x+dx,25,4,8,'#e5872d');
    d(x,20,3,4,tan);b(x+dx,18,2,3,light);b(x+dx*3,29,1,4,'#a44e28');
  }
  d(38,30,5,9,cream);d(34,34,7,5,cream);d(42,34,7,5,cream);
  for(const x of [31,45]) {
    d(x,27,2,3,dark);b(x-1,25,2,2,W);b(x-1,21,3,1,shade);
    b(x-2,31,3,1,'#f59160');
  }
  d(38,31,3,2,dark);b(36,30,2,1,'#9f6961');b(38,32,1,3,dark);
  d(38,36,4,3,dark);b(35,35,7,1,dark);b(32,34,2,2,dark);b(43,34,2,2,dark);
  d(38,38,2,2,'#fc7482');b(38,37,1,2,R);b(35,15,5,1,cream);b(33,16,3,1,cream);
  if(forever){d(38,6,13,4,'#d78017');d(38,5,13,4,'#fff7a2');d(38,5,10,2,'#589ce4');s(27,4,W,2);s(65,21,Y,3);s(11,39,Y,3)}
  ctx.restore();
}
export function Subject({name,values}){
  const ref=useRef();
  useEffect(()=>{
    const ctx=ref.current.getContext('2d');let frame=0;
    const draw=()=>{paintSubject(ctx,name,values,frame);frame=(frame+1)%4};
    draw();
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const timer=setInterval(draw, name==='dog'?185:370);
      return ()=>clearInterval(timer);
    }
  },[name,values]);
  return <div className="picture inset"><canvas ref={ref} width={80} height={70} role="img" aria-label={name==='dog'?'Biscuit, a pixel-art golden retriever':'Preview of '+name}/></div>;
}
