import test from 'node:test';
import assert from 'node:assert/strict';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {OpenPanel,library} from './dist/ui.mjs';
import {adjust,grant,undo,fresh} from './src/game.mjs';
import {inbox,parsePanel,forecast,localPrayer,ticket} from './src/rules.mjs';
import {prompt,getConfig,generate} from './src/model.mjs';

const html=t=>renderToStaticMarkup(createElement(OpenPanel,{ticket:t,change:()=>{}}));
test('OpenUI renders the authored panels and the general template',()=>{
  for(const t of [...inbox(),localPrayer('Make the sun wink.','custom')]){
    const rendered=html(t);
    assert.ok(rendered.includes(t.panel.title));
    assert.equal((rendered.match(/<label/g)||[]).length,3);
    for(const field of t.panel.controls)assert.ok(rendered.includes(field.label));
    assert.deepEqual(t.panel,parsePanel(t.panel.source));
  }
});
test('immortality creates a reply from the dog and undo restores the exact controls',()=>{
  const s=adjust(adjust(fresh(),0,100),2,true);
  assert.match(forecast(s.queue[0]),/Squirrels/);
  assert.match(html(s.queue[0]),/Forever/);
  const g=grant(s);
  assert.match(g.history[0].summary,/All dogs/);
  assert.match(g.queue[0].prayer,/Ellie/);
  assert.match(html(g.queue[0]),/Link their lifespans/);
  assert.equal(undo(grant(g)).selected,g.selected);
  assert.deepEqual(undo(g).queue,s.queue);
  assert.equal(undo(g).history.length,0);
  assert.equal(grant(fresh()).queue.length,4);
});
test('the whole queue can be played and rolled back',()=>{
  let s=adjust(fresh(),0,100);
  for(let j=0;j<7;j++){
    assert.ok(s.queue.length>0);
    assert.match(html(s.queue[0]),/fieldset/);
    s=grant(s);
  }
  assert.equal(s.selected,null);
  assert.equal(s.queue.length,0);
  for(let j=0;j<7;j++)s=undo(s);
  assert.deepEqual(s.queue,adjust(fresh(),0,100).queue);
});
test('invalid references, calls, values and control types are rejected',()=>{
  const src=inbox()[0].panel.source;
  for(const broken of [
    src+'\nx = Foo()',src.replace('a, b, c','a, b, b'),
    src.replace('100, 14','100, 150'),src.replace('true','@Run()'),
    src.replace('Toggle','Link'),src.replace('Lifespan','Keep puppy energy'),
    inbox()[1].panel.source.replace('], 0,','], 9,')
  ])assert.throws(()=>parsePanel(broken));
});
test('a custom program from an injected provider drives the real OpenUI renderer',async()=>{
  const conf=getConfig({MODEL_BASE_URL:'https://example.invalid/v1/',MODEL_NAME:'local-test',MODEL_API_KEY:'fixture'});
  const custom=inbox()[3].panel.source.replace('Lunar display','Starlight levels').replace('Brightness','Star luminosity');
  const system=prompt(library);
  const source=await generate('Dim the stars',conf,system,async(url,opts)=>{
    assert.equal(url,'https://example.invalid/v1/chat/completions');
    const body=JSON.parse(opts.body);
    assert.match(body.messages[0].content,/Dial/);
    assert.match(body.messages[1].content,/Dim the stars/);
    assert.equal(opts.headers.Authorization,'Bearer fixture');
    return Response.json({choices:[{message:{content:custom}}]});
  });
  assert.match(html(ticket('starlight','Stars','Jo','Dim the stars',source)),/Star luminosity/);
  await assert.rejects(()=>generate('bad',conf,system,async()=>Response.json({choices:[{message:{content:'oops'}}]})));
  await assert.rejects(()=>generate('bad',conf,system,async()=>new Response('',{status:403})));
});
