import assert from 'node:assert/strict';import {Game,ground,gear} from './web/engine.mjs';
let g=new Game(42);assert.equal(g.bots.length,19);assert.equal(g.state,'drop');
g.drop();assert.equal(g.state,'play');g.player.x=0;g.player.z=5;g.player.y=ground(0,5);g.yaw=Math.PI;let x=g.player.x;g.update(.05,{x:1});assert.ok(g.player.x>x,'right input moves right');let y=g.player.y;g.update(.05,{jump:true});assert.ok(g.player.y>y,'jump lifts player');
g=new Game(15);g.drop();g.player.x=0;g.player.z=2;g.player.y=ground(0,2);g.yaw=0;g.world.obstacles=[];let b=g.bots[0];b.x=0;b.z=9;b.y=ground(0,9);g.bots.slice(1).forEach(t=>{t.x=45;t.z=60});let shield=b.shield,hp=b.hp;g.shot();assert.ok(b.shield<shield||b.hp<hp);assert.equal(g.player.mag,17);g.player.mag=0;g.reload();for(let i=0;i<31;i++)g.update(.05);assert.ok(g.player.mag>0);
g=new Game(1);g.drop();g.player.x=0;g.player.z=0;g.player.y=ground(0,0);g.world.obstacles=[];let w=g.player.wood;assert.ok(g.build('wall'));assert.equal(g.player.wood,w-15);g.yaw=Math.PI/2;assert.ok(g.build('ramp'));assert.equal(g.structures.length,2);g.player.x=8;g.player.z=8;g.loot=[{type:'chest',x:8,z:8}];g.player.y=ground(8,8);g.pickup();assert.deepEqual(g.player.owned,['pulse']);assert.equal(g.player.ammo,205);assert.equal(g.loot.length,0);
g=new Game(5);g.drop();g.player.x=100;g.player.z=0;g.time=70;g.update(.05);assert.ok(g.storm<101);assert.ok(g.warning);assert.ok(g.player.shield<50);
g=new Game(6);g.drop();g.bots.forEach(b=>g.hurt(b,1000,g.player));assert.equal(g.state,'win');assert.equal(g.tags,19);g=new Game(7);g.drop();g.hurt(g.player,1000,null);assert.equal(g.state,'lose');console.log('PASS: spawn, movement, jump, energy hits, reload, wall and ramp, chest, storm, win/loss.');
g=new Game(8,1,'easy');g.drop();g.world.obstacles=[]
Object.assign(g.player,{x:0,z:0,y:ground(0,0)})
g.yaw=0
assert.ok(g.build('wall'))
assert.equal(g.build('ramp'),false)
assert.equal(g.player.wood,65)
assert.equal(g.clear(g.player,{x:0,z:8,y:ground(0,8)}),false)
g.yaw=Math.PI;g.track(.05);assert.ok(g.boom<4)
g.structures=[];g.pitch=.35;g.yaw=0
b=g.bots[0];Object.assign(b,{x:0,z:18,y:ground(0,18)})
g.bots=[b];g.shot();assert.equal(b.shield,20)
g.pitch=-.085;g.player.cool=0;g.shot();assert.ok(b.shield<20)
for(let seed=0;seed<5;seed++){
 g=new Game(seed);g.drop()
 for(let i=0;i<3200&&g.state==='play';i++)g.update(.05,{z:.15})
 assert.ok(g.bots.every(b=>Number.isFinite(b.y)));assert.ok(g.alive<20)
}
console.log('PASS: placement, cover, camera collision, vertical aim, five simulated battles')
for(const slot of Object.keys(gear)){
 const match=new Game(9);match.drop();match.world.obstacles=[]
 const target=match.bots[0];match.bots=[target]
 Object.assign(match.player,{x:0,z:0,y:ground(0,0),slot,mag:gear[slot].max})
 Object.assign(target,{x:0,z:14,y:ground(0,14)})
 match.yaw=Math.PI;match.shot();assert.equal(target.hp+target.shield,120);assert.equal(match.hitUntil,0)
 match.yaw=0
 match.botStep=()=>{};match.loot=[]
 for(let i=1;i<=10;i++){
 if(!match.player.mag){
   assert.equal(slot,'burst')
   match.player.cool=0;match.shot()
   assert.ok(match.player.reload>0)
   for(let frame=0;frame<25;frame++)match.update(.05)
   assert.equal(match.player.mag,8)
 }
 match.player.cool=0;match.shot()
 assert.equal(target.hp+target.shield,120-i*12)
 assert.equal(target.alive,i<10)
 }
 assert.equal(match.tags,1)
 console.log(slot,'miss, nine hits alive, tenth out')
}
g=new Game(9);g.drop();g.world.obstacles=[];g.loot=[]
b=g.bots[0];g.bots=[b];b.cool=Infinity
for(let unit of [g.player,b]){unit.shield=0;g.hurt(unit,40,null)}
const advance=n=>{for(let i=0;i<n;i++)g.update(.05)}
const checkHP=n=>{for(let u of [g.player,b])assert.ok(Math.abs(u.hp-n)<1e-6,String(u.hp))}
advance(200);checkHP(60);advance(20);checkHP(65)
for(let unit of [g.player,b]){assert.ok(unit.healing);g.hurt(unit,10,null);assert.ok(!unit.healing)}
advance(200);checkHP(55);advance(10);checkHP(57.5);advance(200);checkHP(100)
for(let u of [g.player,b]){
 u.hp=40;u.x=106;g.regenerate(u,.05);assert.equal(u.hp,40)
 u.x=0;u.alive=false;u.hp=0;g.regenerate(u,.05);assert.equal(u.hp,0)
}
console.log('PASS regen delay, rate, reset, cap, storm and elimination for both')
for(const type of ['wall','ramp']){
 const match=new Game(3);match.drop();match.world.obstacles=[];match.buildType=type
 const initial=match.preview().plan
 match.yaw+=1.5;match.player.z-=2
 const {plan,blocked}=match.preview()
 assert.notDeepEqual(initial,plan);assert.equal(blocked,'');assert.equal(match.player.wood,80)
 match.yaw+=.1
 assert.ok(match.build(type,match.shown));assert.deepEqual(match.structures[0],plan)
 assert.equal(match.player.wood,65)
 assert.equal(match.build(type,plan),false);assert.equal(match.player.wood,65)
 match.player.wood=14;match.player.x+=15
 assert.ok(match.preview().blocked);assert.equal(match.build(type,match.shown),false);assert.equal(match.player.wood,14)
}
console.log('PASS: both previews track movement, exact placement, blocked and insufficient resources')

const {wardrobe,skins:catalog}=await import('./web/engine.mjs')
let purse={coins:0,owned:[0,1,2],selected:0,receipts:[]}
for(let i=0;i<20;i++){
 purse=wardrobe(purse,{reward:'round-'+i})
 assert.equal(purse.coins,100*(i+1))
 assert.equal(wardrobe(purse,{reward:'round-'+i}),purse)
}
assert.deepEqual(catalog.slice(3).map(s=>s.price),[2000,3500,5000,7500,12000])
assert.equal(wardrobe(purse,{skin:4}),purse)
purse=wardrobe(purse,{skin:3})
assert.equal(purse.coins,0)
assert.equal(wardrobe(purse,{skin:3}).coins,0)
assert.deepEqual(purse.owned,[0,1,2,3])

const {season,outfit}=await import('./web/engine.mjs')
for(let i=0;i<12;i++){
 const now=Date.UTC(2027,i,1),s=season(now)
 assert.notEqual(season(s.end).id,s.id)
 assert.equal(season(s.end-1).id,s.id)
 for(const id of s.ids){
  const fresh={...purse,coins:14500}
  assert.equal(outfit(id).price,14500)
  assert.equal(wardrobe({...fresh,coins:14499},{skin:id},now).selected,fresh.selected)
  assert.equal(wardrobe(fresh,{skin:id},s.start-1),fresh)
  const bought=wardrobe(fresh,{skin:id},s.end-1)
  assert.equal(bought.coins,0)
  assert.equal(wardrobe(fresh,{skin:id},s.end),fresh)
  const kept=wardrobe({...bought,selected:0},{skin:id},s.end)
  assert.equal(kept.selected,id);assert.equal(kept.coins,bought.coins)
 }
}
console.log('PASS Israel seasons, ownership, prices and reward replay')

const layout=new Game(123).world
const homes=layout.obstacles.filter(o=>o.type==='house')
assert.equal(homes.length,19)
for(const h of homes){
 assert.ok(Math.hypot(h.x,h.z)<90)
 for(const other of homes)if(h!==other)assert.ok(Math.hypot(h.x-other.x,h.z-other.z)>18)
 for(const item of layout.loot)assert.ok(Math.abs(h.x-item.x)>h.w/2+.5||Math.abs(h.z-item.z)>h.d/2+.5)
}
assert.deepEqual(layout.obstacles,new Game(987).world.obstacles)

const {cores}=await import('./web/engine.mjs')
for(const [core,{price,damage}] of cores.entries()){
 const w={coins:price,owned:[0,1,2],selected:0,receipts:[]}
 const paid=wardrobe(w,{core})
 assert.equal(paid.coins,0);assert.equal(paid.core,core)
 assert.equal(wardrobe(paid,{core}).coins,0)
 if(price)assert.equal(wardrobe({...w,coins:price-1},{core}).core,undefined)
 const arena=new Game(5);arena.drop();arena.world.obstacles=[]
 const unit=arena.bots[0];arena.bots=[unit]
 Object.assign(arena.player,{core,x:0,z:0,y:ground(0,0)})
 Object.assign(unit,{x:0,z:14,y:ground(0,14),shield:25})
 arena.yaw=0
 for(let i=1;i<=Math.ceil(125/damage);i++){
  arena.player.cool=0;arena.shot()
  assert.equal(unit.shield+unit.hp,Math.max(0,125-damage*i))
  assert.equal(unit.alive,125>damage*i)
 }
}

for(let m=0;m<18;m++){const a=season(Date.UTC(2027,m,1)),b=season(a.end);assert.equal(a.number,m+1);assert.equal(b.number,m+2);assert.notEqual(a.theme,b.theme);assert.equal(outfit(a.ids[0]).theme,a.theme)}

const launch=Date.parse('2026-12-31T22:00Z'),feb=Date.parse('2027-01-31T22:00Z')
const preview=season(launch-1),jan=season(launch),offer={skin:jan.ids[0]},funded={...purse,coins:14500}
assert.ok(preview.preview&&!jan.preview)
assert.equal(preview.id,202701);assert.equal(preview.end,feb);assert.equal(jan.start,launch)
assert.equal(season(feb-1).number,1);assert.equal(season(feb).number,2)
assert.equal(wardrobe(funded,offer,launch-1),funded)
assert.equal(wardrobe(funded,offer,launch).coins,0)
assert.equal(wardrobe(funded,offer,feb),funded)
assert.equal(season(Date.parse('2027-03-31T21:00Z')).number,4)
assert.equal(season(Date.parse('2027-03-31T20:59:59Z')).number,3)

const {makeArchive}=await import('./web/engine.mjs')
const januarySnapshot={id:2027010,period:202701,theme:0,variant:0,model:'frost-v1',name:'פתית כפור',
 body:[.19,.51,.85],accent:[.73,1,1],price:14500}
assert.deepEqual(outfit(2027010),januarySnapshot)
assert.throws(()=>{outfit(2027010).body[0]=0},TypeError)
const original=[202701,0,'frost-v1','חורף קריסטלי','פתית כפור','כתר קרח',[.19,.51,.85],[.73,1,1]]
const july=[202707,1,'orbit-v1','יולי','אור חדש','שביל חדש',[1,0,0],[0,1,0]]
const expanded=makeArchive([original,july])
assert.deepEqual(expanded.items[2027010],januarySnapshot)
assert.notEqual(expanded.items[2027070].model,expanded.items[2027010].model)
assert.throws(()=>makeArchive([original,original]),/Duplicate season/)
assert.notEqual(outfit(2027010).body,outfit(2027070).body)
const bank={...purse,coins:29000},boughtJan=wardrobe(bank,{skin:2027010},launch)
assert.equal(boughtJan.coins,14500)
assert.equal(wardrobe(boughtJan,{skin:2027011},feb),boughtJan)
const worn=wardrobe({...boughtJan,selected:0},{skin:2027010},feb)
assert.equal(worn.coins,14500);assert.deepEqual(outfit(worn.selected),januarySnapshot)
console.log('PASS archived cosmetics, duplicate rejection and expired purchase with sufficient funds')

assert.deepEqual(cores.map(c=>c.price),[0,2400,4500,6500,8200,10000])
const veteran={coins:50,cores:[0,1,2,3],core:0,owned:[0],receipts:[]}
for(const core of veteran.cores){
 const next=wardrobe(veteran,{core})
 assert.equal(next.coins,50);assert.equal(next.core,core)
}
function challenge(core,range){
 const g=new Game(19);g.drop();g.world.obstacles=[];g.bots=g.bots.slice(0,3)
 Object.assign(g.player,{core,x:0,z:0,y:8});g.yaw=g.pitch=0
 g.bots.forEach((b,i)=>Object.assign(b,{x:i*3,z:range,y:8,shield:0}))
 return g
}
const far=challenge(4,66),regular=challenge(3,66)
far.shot();regular.shot()
assert.equal(far.bots[0].hp,72);assert.equal(regular.bots[0].hp,100)
const wave=challenge(5,15)
wave.shot();wave.shot()
assert.deepEqual(wave.bots.map(b=>b.hp),[64,88,100])
const blocked=challenge(5,15)
blocked.clear=(a,b)=>b!==blocked.bots[1];blocked.shot()
assert.deepEqual(blocked.bots.map(b=>b.hp),[64,100,100])
console.log('PASS veteran ownership, new prices, long ray, energy wave, cooldown and cover')
