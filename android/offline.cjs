const fs = require('node:fs')
const assert = require('node:assert/strict')
const web = Object.fromEntries(fs.readdirSync('assets').map(name=>[name,fs.readFileSync('assets/'+name,'utf8')]))
web['main.mjs'] += web['hooks.js']
const {chromium}=require('playwright-core');
(async()=>{
const browser=await chromium.launch({channel:'chrome',args:['--disable-gpu']});
try {
const page=await browser.newPage({hasTouch:true,isMobile:true,viewport:{width:844,height:390},offline:true});
page.setDefaultTimeout(15000);
page.on('pageerror',err=>console.error(err.message));
const origin='https://storm-island-battle-3d.springypuffin4.chatgpt.site';
await page.route('**/*',r=>{const u=new URL(r.request().url()),name=u.pathname.slice(1)||'index.html';
return u.origin===origin&&web[name]?r.fulfill({body:web[name],contentType:name.endsWith('html')?'text/html':name.endsWith('css')?'text/css':'text/javascript',headers:{'Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src "+origin+"/api/duel; base-uri 'none'; form-action 'none'"}}):r.abort()});
for(const mode of ['easy','normal']){
await page.goto(origin+'/');await page.waitForFunction(()=>window.stormReady);
await page.tap('#friends');assert.deepEqual(await page.evaluate(()=>{let dt=new DataTransfer();dt.setData('text/plain',location.origin+'/#room=ABCD2345');let i=document.querySelector('#invite');i.dispatchEvent(new ClipboardEvent('paste',{clipboardData:dt}));return [i.value,stormBack()]}),["ABCD2345",true]);
await page.tap('#'+mode);await page.tap('#play');await page.waitForSelector('#hud');await page.evaluate(()=>stormSleep());await page.waitForSelector('#resume');await page.tap('#resume');assert.deepEqual(await page.evaluate(()=>[navigator.onLine,stormBack(),document.querySelector('#overlay').hidden]),[false,true,false]);console.log(mode,"offline touch, invite, pause and back passed");
}
} finally {await browser.close()}
})()