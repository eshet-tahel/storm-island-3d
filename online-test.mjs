import assert from 'node:assert/strict'
import {localDB} from './scripts/local-db.mjs'
import worker from './dist/server/index.js'
import {Game} from './web/engine.mjs'
const DB=localDB()
let now=Date.now(),code,round=0
Date.now=()=>now
const rpc=async(i,action,seq,actions=[],extra={})=>{
 const req=new Request('https://test.local/api/duel',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({token:String(i+1).repeat(46)+String(round).padStart(2,'0'),action,seq,code,actions,motion:{x:0,z:i?12:-12,y:0,angle:i?Math.PI:0,pitch:-.085,vy:0},...extra})})
 return (await worker.fetch(req,{DB})).json()
}
async function pair(){
 round++;code=(await rpc(0,'create')).code
 assert.equal((await rpc(0,'create')).code,code)
 assert.ok(code);assert.equal((await rpc(1,'join')).players.length,2)
 assert.ok((await rpc(2,'join')).error)
}
assert.ok((await rpc(1,'join',0,[],{code:'!'})).error)
await pair()
const fire=[{kind:'fire'}]
const missed=await rpc(0,'sync',1,fire,{motion:{x:0,z:-12,y:0,angle:Math.PI,pitch:0,vy:0}})
assert.equal(missed.players[1].hp+missed.players[1].shield,120)
for(let i=1;i<=10;i++){
 now+=300
 const r=await rpc(0,'sync',i+1,fire)
 assert.equal(r.players[1].hp+r.players[1].shield,120-12*i)
 assert.equal((await rpc(0,'sync',i+1,fire)).players[0].mag,17-i)
 assert.equal(r.winner,i===10?0:undefined)
 assert.equal(!!r.reward,i===10)
 if(i===10)assert.equal((await rpc(0,'sync',i+1,fire)).reward,r.reward)
}
assert.equal((await rpc(1,'sync',1)).winner,0)
assert.equal((await rpc(1,'sync',1)).reward,undefined)
await pair()
await rpc(0,'sync',1,fire)
now+=300
assert.equal((await rpc(0,'sync',2,fire)).players[1].hp,96)
now+=10000
assert.equal((await rpc(1,'sync',1)).players[1].hp,96)
now+=400
assert.ok(Math.abs((await rpc(1,'sync',2)).players[1].hp-98)<.001)
now+=600
assert.equal((await rpc(1,'sync',3)).players[1].hp,100)
assert.equal((await rpc(0,'join')).seq,2)
const g=new Game();g.drop();g.player.x=0;g.player.z=-12;g.yaw=0
const build=[{kind:'build',...g.blueprint('wall')}]
await Promise.all([rpc(0,'sync',3,build),rpc(1,'sync',4)])
const r=await rpc(1,'sync',5)
assert.equal(r.builds.length,1);assert.equal(r.players[0].wood,65)
now+=400
assert.equal((await rpc(0,'sync',4,fire)).players[1].hp,100)
now+=26000
assert.equal((await rpc(0,'sync',5)).winner,-1)
await pair()
now+=12000;await rpc(1,'sync',1)
now+=14000;assert.equal((await rpc(1,'sync',2)).winner,1)
console.log('PASS two clients, full/invalid codes, duplicate fire, tenth hit, healing, rejoin, concurrent build, cover, timeout and winner')
await pair()
const m={x:0,z:-12,y:0,angle:0,pitch:0,vy:0,preview:'ramp'}
const before=await rpc(0,'sync',1,[],{motion:m})
const after=await rpc(1,'sync',1)
assert.equal(after.players[0].preview.plan.type,'ramp')
assert.deepEqual(before.players[0].preview,after.players[0].preview)
now+=5000
assert.equal((await rpc(0,'sync',2)).otherAway,true)
assert.equal((await rpc(1,'sync',2)).winner,undefined)
assert.equal((await rpc(1,'leave',4)).winner,0)
console.log('PASS replicated preview, 5s delay, recovery and early leave')
import {bindTap} from './web/tap.mjs'
globalThis.PointerEvent=Event
let count=0
const element=new EventTarget()
bindTap(element,()=>count++)
for(let i=0;i<20;i++){
 element.dispatchEvent(Object.assign(new Event('pointerdown'),{button:0,pointerId:2,isPrimary:false,pointerType:'touch'}))
 element.dispatchEvent(Object.assign(new Event('click'),{detail:1}))
 assert.equal(count,i+1)
}
element.dispatchEvent(Object.assign(new Event('click'),{detail:0}))
assert.equal(count,21)
console.log('PASS 20 rapid secondary touch events, no duplicate click, keyboard activation')
import {call,openConnection,inviteURL,inviteCode} from './web/connection.mjs'
const original=globalThis.fetch
const request={action:'create',token:'ab'.repeat(24),skin:2}
let firstCode,attempts=0
globalThis.fetch=async(path,options)=>{
 assert.equal(path,'/api/duel')
 const result=await worker.fetch(new Request('https://local.test'+path,options),{DB})
 if(++attempts===1){
 firstCode=(await result.json()).code
 throw new TypeError('response lost')
 }
 return result
}
const signal=new AbortController().signal
const opened=await openConnection(request,signal,()=>{})
assert.equal(opened.code,firstCode);assert.equal(attempts,2)
const link=inviteURL('https://local.test/',opened.code)
const joined=await call({action:'join',code:inviteCode(new URL(link).hash),token:'cd'.repeat(24)})
assert.equal(joined.id,1);assert.equal(joined.players.length,2)
assert.equal((await call(request)).players.length,2)
globalThis.fetch=async()=>new Response('<html>error</html>',{status:403})
await assert.rejects(call(request),/403/)
globalThis.fetch=async()=>new Response('<html>login</html>')
await assert.rejects(call(request),/דף/)
globalThis.fetch=async(path,options)=>{
 await new Promise(resolve=>setTimeout(resolve,4100))
 assert.equal(options.signal.aborted,false)
 return worker.fetch(new Request('https://local.test'+path,options),{DB})
}
assert.equal((await call({...request,token:'ef'.repeat(24)})).wait,true)
globalThis.fetch=original
console.log('PASS lost create response, same room recovery, link join, HTTP errors and 4.1s delayed creation')

for(const [left,right,expected] of [[3,2,22],[1,3,15],[3,3,22],[999,3,12],[4,5,28],[5,4,36]]){
 round++
 code=(await rpc(0,'create',0,[],{core:left})).code
 await rpc(1,'join',0,[],{core:right})
 now+=350
 const state=await rpc(0,'sync',1,[{kind:'fire',damage:999,core:3}],{damage:999,core:3})
 assert.equal(state.players[1].hp+state.players[1].shield,120-expected)
 assert.equal(state.players[0].core,left===999?0:left)
 assert.equal(state.players[1].core,right)
 const next=await rpc(0,'sync',2,[{kind:'select',slot:'rapid',core:1}],{core:1})
 assert.equal(next.players[0].slot,'pulse')
 assert.equal(next.players[0].core,state.players[0].core)
}
