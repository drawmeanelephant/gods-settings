// Only a small, declarative subset of OpenUI Lang gets anywhere near a renderer.
// Authored cases and the model both use these exact signatures.
import { z } from 'zod/v4';

const short = n => z.string().trim().min(1).max(n).regex(/^[^\x00-\x1f]+$/);
const label = short(30), effect = short(130);
const integer = z.number().int().min(-10000).max(10000);
export const art = z.enum(['dog','moon','calendar','cat','bug','star','heart']);
export const fields = {
  Dial: z.object({label, min:integer, max:integer, initial:integer,
    unit:z.string().max(10), atMax:z.string().max(14), low:effect, high:effect}),
  Toggle: z.object({label, initial:z.boolean(), off:effect, on:effect}),
  Pick: z.object({label, choices:z.array(short(24)).min(2).max(4), initial:z.number().int().nonnegative(),
    effects:z.array(effect).min(2).max(4)})
};
const check = ok => { if (!ok) throw Error('Unrecognized settings panel'); };
const args = array => array.map(v => JSON.stringify(v)).join(', ');
export function parsePanel(input) {
  check(typeof input === 'string' && input.length < 5000);
  const lines = input.trim().replace(/^```[^\n]*\n|\n```$/g,'').split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
  const root = lines[0]?.match(/^root\s*=\s*Panel\((.+),\s*\[\s*a\s*,\s*b\s*,\s*c\s*\]\s*\)$/);
  check(root && lines.length === 4);
  const [title, icon] = z.tuple([short(34),art]).parse(JSON.parse('['+root[1]+']'));
  let source = 'root = Panel('+args([title,icon])+', [a, b, c])';
  const controls = lines.slice(1).map((s,i)=>{
    const match = s.match(/^([abc])\s*=\s*(Dial|Toggle|Pick)\((.*)\)$/);
    check(match && match[1]==='abc'[i]);
    const [,id,kind,values]=match, schema=fields[kind], keys=Object.keys(schema.shape);
    const raw=JSON.parse('['+values+']');
    check(raw.length === keys.length);
    const f=schema.parse(Object.fromEntries(keys.map((key,j)=>[key,raw[j]])));
    if(kind==='Dial') check(f.min < f.max && f.min <= f.initial && f.initial <= f.max);
    if(kind==='Pick') check(f.choices.length === f.effects.length && f.initial < f.choices.length);
    source+='\n'+id+' = '+kind+'('+args(keys.map(k=>f[k]))+')';
    return {kind,...f};
  });
  check(new Set(controls.map(c=>c.label)).size===3);
  return {title,icon,controls,source};
}
export function format(f,n) {
  if(f.kind==='Dial') return n===f.max && f.atMax ? f.atMax : n+(['%','°',''].includes(f.unit)?'':' ')+f.unit;
  if(f.kind==='Pick') return f.choices[n];
  return n ? 'On' : 'Off';
}
export function effectOf(f,n) {
  if(f.kind==='Toggle') return n ? f.on : f.off;
  if(f.kind==='Pick') return f.effects[n];
  return n >= (f.min+f.max)/2 ? f.high : f.low;
}
export function ticket(id, subject, from, prayer, source, mode='Inbox') {
  const panel=parsePanel(source);
  return {id,subject,from,prayer,panel,mode,values:panel.controls.map(c=>c.initial),last:0};
}
export const inbox=()=>[
ticket('dog','Dog immortality','Ellie, age 8','Can you make my dog live forever?',`root = Panel("Canine mortality", "dog", [a, b, c])
a = Dial("Lifespan", 14, 100, 14, "years", "Forever", "Biscuit is still on the standard warranty.", "Biscuit will outlive several models of vacuum cleaner.")
b = Toggle("Keep puppy energy", true, "Allow naps to exceed 18 hours.", "Zoomies are authorized at any hour.")
c = Toggle("Apply to all dogs", false, "Only Biscuit will receive this update.", "A species-wide patch will be applied.")`),
ticket('week','Delete Mondays','Greg, age 43','Could we just skip Mondays?',`root = Panel("Weekly maintenance", "calendar", [a, b, c])
a = Pick("Replace Monday with", ["Sunday II", "Tuesday", "A blank day"], 0, ["Brunch will last 48 hours. Eggs are on backorder.", "Tuesday has inherited all 9 AM meetings.", "One day is now legally outside of time."])
b = Toggle("Keep Monday’s paycheck", true, "Payroll approves this miracle.", "Payroll has requested proof that Monday ever existed.")
c = Toggle("Notify the calendar people", false, "Millions of tiny squares will be wrong.", "A fax has been sent to every office supply store.")`),
ticket('bug','Mosquito volume','Sam, age 27','Please mute the mosquitoes.',`root = Panel("Insect audio mixer", "bug", [a, b, c])
a = Dial("Wing volume", 0, 100, 75, "%", "Jet engine", "Mosquitoes can now approach undetected.", "The bedroom is now an active runway.")
b = Pick("Sound profile", ["Classic whine", "Soft jazz", "Backup beeper"], 0, ["The original soundtrack is unfortunately intact.", "One mosquito has been granted a saxophone.", "All landings must be announced in reverse."])
c = Toggle("Disable biting", false, "Biting will remain available in silent mode.", "The species will transition to a juice-based economy.")`),
ticket('moon','Moon dimmer','June, age 6','The moon is keeping me awake.',`root = Panel("Lunar display", "moon", [a, b, c])
a = Dial("Brightness", 0, 100, 90, "%", "High beams", "Wolves will have to howl from memory.", "Several owls have put on sunglasses.")
b = Toggle("Warm night light", false, "The moon remains cool to the touch.", "The moon will look suspiciously like a tortilla.")
c = Pick("Coverage", ["My window", "My time zone", "Whole planet"], 0, ["One beam will be politely redirected.", "Nightfall will respect municipal boundaries.", "NASA will have to recalibrate a lot of things."])`),
ticket('cat','Freeloading cat','Priya, age 31','It’s time my cat started paying rent.',`root = Panel("Feline tenancy", "cat", [a, b, c])
a = Dial("Share of rent", 0, 100, 50, "%", "All of it", "He still gets the biggest bedroom.", "The cat now qualifies as head of household.")
b = Pick("Payment method", ["Cash", "Dead mice", "Baked goods"], 1, ["His little wallet has a velcro closure.", "A mouse-to-dollar exchange rate is now required.", "Kneading biscuits is now a taxable profession."])
c = Toggle("Charge for furniture damage", false, "The couch has been classified as a scratching post.", "The security deposit was gone before we finished this sentence.")`)
];
export function replyTo(t,id) {
  const [a]=t.values;
  if(t.id==='dog' && a===100) return ticket(id,'One more thing','Biscuit, age 11','Can you make Ellie live forever too?',`root = Panel("Best friend synchronization", "heart", [a, b, c])
a = Toggle("Link their lifespans", true, "Biscuit will wait for her anyway.", "Neither one will ever have to go home alone.")
b = Pick("Meet each morning", ["By the bed", "At the park", "On the sofa"], 0, ["A cold nose will replace the alarm clock.", "The tennis ball will always be exactly where they left it.", "Both parties get the good cushion."])
c = Toggle("Include every best friend", false, "One friendship will be kept in sync.", "The universe will run out of tennis balls by Tuesday.")`);
  if(t.id==='week') return ticket(id,'Formal grievance','Tuesday, age unknown','Can I be a weekend too?',`root = Panel("Calendar arbitration", "calendar", [a, b, c])
a = Toggle("Grant weekend status", true, "Tuesday has joined a union.", "Wednesday has started drafting its application.")
b = Toggle("Protect lunch breaks", true, "Sandwiches will be eaten at desks.", "An hour has been set aside for sandwiches.")
c = Toggle("Inform Wednesday", false, "Wednesday will find out on Wednesday.", "Wednesday has left the group chat.")`);
  return null;
}
export function forecast(t) {
  const [a,b,c]=t.values, f=t.panel.controls[t.last];
  if(t.id==='dog') {
    if(a===100) return (c?'All dogs will live forever. ':'Biscuit will live forever. ')+(b?(c?'Squirrels have requested an emergency meeting.':'The mailman has requested a transfer.'):'Afternoon naps may now span entire centuries.');
    if(c) return 'All dogs get '+a+' years. '+(b?'The parks department is asking for a bigger budget.':'Nap time will be observed worldwide.');
    return 'Biscuit gets '+(a-11)+' more birthdays. '+(b?'That’s '+(a-11)+' more little hats he’ll hate.':'Expect longer naps in the sun.');
  }
  if(t.id==='bug' && a===0) return c?'Mosquitoes have been reduced to pointless little helicopters.':'Silent approach enabled. You’ve invented stealth mosquitoes.';
  if(t.id==='moon' && a===0) return 'Moonlight disabled. '+(c===2?'The tides are still running in the background.':'One fewer thing to be afraid of tonight.');
  return effectOf(f,t.values[t.last]);
}
export function receipt(t){
  const [a,b,c]=t.values;
  if(t.id==='dog' && a===100) return c?'All dogs are immortal. The Rainbow Bridge is now a dog park.':'Biscuit is immortal. His favorite stick has been backed up.';
  if(t.id==='dog') return (c?'All dogs now have ':'Biscuit now has ')+a+' years. '+(b?'The zoomies are permanent.':'Naps will be observed.');
  if(t.id==='week') return 'Monday has been replaced by '+t.panel.controls[0].choices[a]+'. '+effectOf(t.panel.controls[1],b);
  if(t.id==='cat') return 'Rent share set to '+a+'%. '+effectOf(t.panel.controls[1],b);
  if(t.id==='moon') return 'Brightness set to '+a+'%. '+effectOf(t.panel.controls[2],c);
  if(t.id==='bug') return 'Wing volume set to '+a+'%. '+forecast(t);
  if(t.panel.icon==='heart' && t.from==='Biscuit, age 11' && a) return 'Ellie and Biscuit have been granted the same forever.';
  return forecast(t);
}
export function localPrayer(prayer,id) {
  const patterns=[/\b(dog|dogs|puppy|biscuit|puppies)\b/i,/\b(mondays?|weekends?|weekdays?)\b/i,/mosquito|buzzing/i,/\b(moon|moonlight|lunar)\b/i,/\b(cats?|kitten|rent)\b/i];
  const found=patterns.findIndex(re=>re.test(prayer));
  if(found>=0) {
    const t=inbox()[found];
    return ticket(id,t.subject,'Anonymous',prayer,t.panel.source,'Local template');
  }
  return ticket(id,'Custom miracle','Anonymous',prayer,`root = Panel("General intervention", "star", [a, b, c])
a = Dial("Miracle strength", 0, 100, 60, "%", "Biblical", "This will look like a lucky coincidence.", "At least one new religion is likely.")
b = Pick("Delivery method", ["Coincidence", "Burning bush", "Certified mail"], 0, ["Atheists may continue as usual.", "A shrub has volunteered for the position.", "Someone must be home to sign for the miracle."])
c = Toggle("Leave no witnesses", false, "Someone is already filming vertically.", "Every nearby camera will be inexplicably out of focus.")`,'Local template');
}
