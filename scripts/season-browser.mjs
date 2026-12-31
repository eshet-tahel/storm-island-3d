// Run against npm run dev after npm run build, using a local Playwright installation.
// node scripts/season-browser.mjs http://127.0.0.1:4188
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
export async function checkSeason(browser,url){
const p=await browser.newPage({viewport:{width:780,height:360},hasTouch:true,isMobile:true,timezoneId:'America/New_York'})
const errors=[];p.on('pageerror',e=>errors.push(e.message))
await p.addInitScript(()=>{let time=Date.parse('2026-12-31T06:00Z');Date.now=()=>time;window.set=t=>time=Date.parse(t);localStorage.setItem('storm.wardrobe.1',JSON.stringify({coins:29000,owned:[0,1,2],selected:0,receipts:[]}))})
await p.goto(url)
p.setDefaultTimeout(15000)
const jump=async(t,part)=>{await p.evaluate(t=>window.set(t),t);await p.waitForFunction(s=>document.getElementById('until').textContent.includes(s),part);console.log(t,await p.textContent('#themeName'),await p.textContent('#until'))}
console.log('webgl',await p.evaluate(()=>!!document.querySelector('#world').getContext('webgl')))
assert.match(await p.textContent('#themeName'),/מקדימה.*עונה 1/)
const biome=()=>p.evaluate(()=>{const gl=document.querySelector('#world').getContext('webgl'),pr=gl.getParameter(gl.CURRENT_PROGRAM);return gl.getUniform(pr,gl.getUniformLocation(pr,'biome'))})
assert.equal(await biome(),0)
await p.screenshot({path:'jan-preview.png'})
await p.tap('#shopOpen');await p.tap('#seasonal');assert(await p.isDisabled('#equip'))
await jump('2026-12-31T21:59:59Z','00:00:01')
await jump('2026-12-31T22:00:00Z','00:00:00')
assert(!await p.isDisabled('#equip'));assert(!(await p.textContent('#themeName')).includes('מקדימה'))
const equip=async id=>{
 await p.tap('[data-item="'+id+'"]')
 await p.tap('#equip')
 await p.waitForFunction(n=>JSON.parse(localStorage.getItem('storm.wardrobe.1')).selected===n,id)
}
await equip(2027010)
const label=await p.textContent('#outfit')
await p.tap('#regular');await equip(0);await p.tap('#seasonal')
await jump('2027-01-31T21:59:58Z','00:00:02')
await jump('2027-01-31T21:59:59Z','00:00:01')
await jump('2027-01-31T22:00:00Z','00:00:00')
assert(await p.locator('[data-item="2027020"]').count());assert(!(await p.locator('[data-item="2027010"]').count()))
await p.tap('#collection');await equip(2027010)
assert.equal(await p.textContent('#outfit'),label)
assert.equal(await p.locator('[data-item="2027011"]').count(),0)
const wallet=await p.evaluate(()=>JSON.parse(localStorage.getItem('storm.wardrobe.1')))
assert.equal(wallet.coins,14500);assert.equal(wallet.owned.filter(x=>x===2027010).length,1)
console.log('PASS January purchase and February re-equip in the same page',label,wallet.coins)
assert.equal(await biome(),1);await p.tap('#shopClose');await p.screenshot({path:'feb-next.png'})
await jump('2027-06-01T00:00:00Z','21:00:00')
assert.equal(await biome(),5);await p.waitForTimeout(650);await p.screenshot({path:'sun-map.png'})
await p.setViewportSize({width:360,height:780});await p.screenshot({path:'sun-mobile.png'})
await p.setViewportSize({width:780,height:360});await p.tap('#play');await p.tap('#land')
await jump('2027-07-01T00:00:00Z','30 ימים')
await p.screenshot({path:'sun-match.png'})
assert.equal(await biome(),5)
await p.tap('#pause');await p.tap('#home')
assert.equal(await biome(),0)
assert.deepEqual(errors,[])
await p.close()
console.log('PASS live countdown, preview unlock, automatic catalog rollover and deferred environment')
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const {chromium}=await import('playwright')
 const browser=await chromium.launch()
 try{await checkSeason(browser,process.argv[2]||'http://127.0.0.1:4188/')}finally{await browser.close()}
}
