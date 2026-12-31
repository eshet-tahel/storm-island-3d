import assert from 'node:assert/strict'
import {Game,ground,distance} from './web/engine.mjs'
function place(b,x,z){Object.assign(b,{x,z,y:ground(x,z),cool:0,target:null,think:0})}
function duel(mode='normal'){
 const g=new Game(8,0,mode);g.drop();g.world.obstacles=[];g.loot=[];g.bots=g.bots.slice(0,2)
 place(g.player,0,85);place(g.bots[0],-30,0);place(g.bots[1],30,0)
 return g
}
function run(g,seconds){for(let i=0;i<seconds*20&&g.state==='play';i++)g.update(.05)}
for(const mode of ['normal','easy']){
 let g=duel(mode),[a,b]=g.bots
 run(g,1);assert.ok(a.hunt&&b.hunt&&distance(a,b)<54)
 run(g,8);assert.equal(a.target,b);assert.equal(b.target,a)
 for(let i=0;i<1600&&g.alive===3;i++)g.update(.05)
 assert.equal(g.alive,2);assert.equal(g.tags,0);assert.match(g.feed[0].s,/הדיח/);assert.equal(g.player.hp,100)
 g=duel(mode);[a,b]=g.bots
 place(a,0,0);place(b,0,31);place(g.player,0,-32)
 g.scan(a);assert.equal(a.target,b)
 place(g.player,0,-30);a.target=null;g.scan(a);assert.equal(a.target,g.player)
 b.alive=false;run(g,2);assert.ok(distance(a,g.player)<24)
 g.rnd=()=>0;run(g,2);assert.ok(g.player.shield<50)
 g=duel(mode);[a,b]=g.bots;place(a,0,-14);place(b,0,14)
 g.world.obstacles=[{x:0,z:0,w:8.5,d:8,h:5,type:'house'}]
 assert.equal(g.clear(a,b),false)
 run(g,7);assert.ok(Math.abs(a.x)>4||Math.abs(b.x)>4||g.clear(a,b),'detour')
 run(g,6);assert.ok(a.target===b||b.target===a||g.alive<3,'reacquire')
 g=duel(mode);[a,b]=g.bots;place(a,95,0);g.time=55;run(g,5);assert.ok(Math.hypot(a.x,a.z)<g.storm)
 console.log(mode,'PASS search, combat, independent KO, fair choice, player pursuit and attack, detour, storm')
}
let botHits=0,humanHits=0,kos=0
for(let seed=1;seed<=10;seed++){
 const g=new Game(seed);g.drop()
 const hurt=g.hurt.bind(g)
 g.hurt=(p,n,by)=>{hurt(p,n,by);if(by?.id){if(p===g.player)humanHits++;else{botHits++;if(!p.alive)kos++}}}
 run(g,2)
 assert.ok(new Set(g.bots.map(b=>b.target).filter(Boolean)).size>=5)
 run(g,43)
}
console.log('10 passive 45s matches',{botHits,humanHits,kos})
assert.ok(botHits>humanHits&&humanHits>0&&kos>10)

for(const mode of ['normal','easy'])for(const human of [true,false]){
 const g=duel(mode),[a,b]=g.bots,target=human?g.player:b
 place(target,-30,10);g.time=4;g.rnd=()=>0
 const pool=target.hp+target.shield
 for(let i=1;i<=Math.ceil(pool/12);i++){
   a.cool=0;g.botStep(a,.01)
   assert.equal(target.hp+target.shield,Math.max(0,pool-12*i))
   assert.equal(target.alive,i*12<pool)
 }
}

for(const mode of ['normal','easy']){
 const g=duel(mode),[a,b]=g.bots
 const chest={x:-30,z:8,type:'chest'}
 g.loot=[chest]
 run(g,.5)
 assert.equal(a.chest,chest);assert.ok(distance(a,chest)<8)
 run(g,3)
 assert.deepEqual([a.shield,a.wood,a.ammo],[45,110,205]);assert.equal(g.loot.length,0)
 place(g.player,chest.x,chest.z);g.pickup();g.pickup(b,chest)
 assert.deepEqual([g.player.shield,g.player.wood,g.player.ammo],[50,80,150])
 assert.equal(b.shield,20)
 const race=duel(mode),[one,two]=race.bots
 place(two,-29,0);race.loot=[{x:-30,z:1,type:'chest'}]
 run(race,.25)
 assert.equal(one.shield+two.shield,65);assert.equal(race.loot.length,0)
}
console.log('PASS bot seeks chest, receives exact supplies, denies duplicate player and rival pickup')
