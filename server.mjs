import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {generate,getConfig,prompt} from './src/model.mjs';
import {library} from './dist/ui.mjs';

try{process.loadEnvFile('.env')}catch(e){if(e.code!=='ENOENT')throw e}
const port=Number(process.env.PORT||3030);
const config=getConfig(process.env);
const live=Boolean(config.model&&config.key);
const html=(await readFile('dist/index.html','utf8')).replace('data-live="no"',live?'data-live="yes"':'data-live="no"');
const system=live?prompt(library):'';
let busy=false;
createServer(async(req,res)=>{
  res.setHeader('Cache-Control','no-store');
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('X-Frame-Options','DENY');
  function reply(status,body={}){
    res.writeHead(status,{'Content-Type':'application/json'});
    res.end(JSON.stringify(body));
  }
  const host=req.headers.host;
  if(host!=='127.0.0.1:'+port && host!=='localhost:'+port)return reply(403);
  if(req.method==='GET' && req.url==='/'){
    res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});return res.end(html);
  }
  if(!live || req.url!=='/prayer' || req.method!=='POST')return reply(404);
  if(req.headers.origin!=='http://'+host || req.headers['content-type']!=='application/json')return reply(403);
  if(busy)return reply(429);
  busy=true;
  try{
    let body='';
    req.setEncoding('utf8');
    for await(const chunk of req){
      body+=chunk;
      if(body.length>2000)return reply(413);
    }
    let prayer;
    try{prayer=JSON.parse(body).prayer}catch{return reply(400)}
    if(typeof prayer!=='string'||!prayer.trim()||prayer.length>180)return reply(400);
    const source=await generate(prayer.trim(),config,system);
    reply(200,{source});
  }catch{
    console.warn('Prayer generation failed. Check provider, credentials and panel format.');
    reply(502);
  }finally{busy=false}
}).listen(port,'127.0.0.1',()=>{
  console.log('HeavenOS 98 running at http://127.0.0.1:'+port+' · '+(live?'Model enabled':'Offline presets'));
});
