import {Batch,perspective,lookAt,multiply,clamp} from './geometry.mjs';
import {ground,makeWorld,outfit,season,coreFor,radius,gear,random} from './engine.mjs';
const {sin,cos,PI,hypot}=Math;
const rgb=(r,g,b)=>[r,g,b], mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
const grass=[.055,.31,.32],sand=[.36,.41,.56],water=[.04,.76,.81],gold=[1,.76,.18],metal=[.08,.12,.25]
const cyan=[.28,1,1],violet=[.84,.32,1],ink=[.12,.17,.34],pearl=[.53,.64,.83],amber=[1,.72,.42]
function terrain(b,step,grass,water,theme){
 const pt=(x,z)=>[x,ground(x,z),z]
 for(let x=-117;x<117;x+=step)for(let z=-117;z<117;z+=step){
  let r=hypot(x+step/2,z+step/2)
  let col=mix(grass,[.22,.23,.46],.46+.29*sin(x*.17+z*.12)+.2*cos(z*.34))
  if(theme===0)col=mix([.49,.72,.92],[.96,.99,1],.62+.24*sin(x*.13)*cos(z*.23))
  else if(theme===5){
   col=mix([.21,.57,.31],[.56,.78,.29],.45+.29*sin(x*.17+z*.12))
   col=mix(col,[1,.85,.52],clamp((r-69+5*sin(x*.1))/14,0,1))
  }else col=mix(col,sand,clamp((r-89)/12,0,1))
  b.quad(pt(x,z),pt(x,z+step),pt(x+step,z+step),pt(x+step,z),col)
 }
 b.plane(0,-2,0,420,420,water)
 for(let i=0;i<360;i++){
  let a=i*2.4,r=104+(i%43)
  b.plane(sin(a)*r,-1.98,cos(a)*r,1+i%5,.11,i%4?cyan:pearl)
 }
}
function house(b,{x,z,w,d,h,style},low,rail){
 const y=ground(x,z),lit=style%2?cyan:rail,top=y+h
 const slab=(dy,extra,height,color)=>b.box(x,y+dy,z,w+extra,height,d+extra,color)
 slab(h/2,0,h,ink)
 slab(.25,.32,.56,metal)
 slab(.59,.34,.09,lit)
 slab(h-.24,.65,.42,metal)
 slab(h,.69,.12,lit)
 slab(h+.21,.8,.28,pearl)
 for(let s of [-1,1]){
  for(let k of [-1,1]){
   let X=x+s*(w/2-.33),Z=z+k*(d/2-.33)
   b.box(X,y+h/2,Z,.94,h,.94,pearl)
   b.box(X,y+h/2,Z+k*.49,.16,h*.83,.07,lit)
  }
  // Recessed glass, illuminated mullions and a framed entrance.
  for(let axis of [0,1]){
   const panel=(u,v,out,width,height,color)=>{
    const depth=s*((axis?w:d)*.5+out)
    b.box(x+(axis?depth:u),y+v,z+(axis?u:depth),axis?.06:width,height,axis?width:.06,color)
   }
   panel(0,2.67,.06,6.45,2.34,metal)
   for(let i=-2;i<=2;i++){
    panel(i*1.23,2.68,.13,1.13,1.91,(i+style+s)%3?amber:[.18,.49,.76])
    if(!low)panel(i*1.23,3.44,.18,1.12,.14,[1,.91,.72])
   }
   panel(0,1.55,.21,6.53,.095,cyan)
   panel(0,1.54,.25,1.94,3.06,lit)
   panel(0,1.44,.33,1.7,2.89,metal)
   panel(0,1.52,.38,.08,2.57,lit)
  }
 }
 if(style%2){
  b.ellipsoid(x,top+.32,z,3.37,1.7,3.37,[.19,.49,.82],0,12,6)
  for(let j=0;j<3;j++)b.tube([x,top+.51+j*.54,z],[x,top+.6+j*.54,z],3.4-j*.45,3.4-j*.45,cyan,12)
 }else{
  b.box(x,top+.85,z,5,1,4,metal)
  b.box(x,top+1.37,z,5.1,.15,4.1,lit)
  b.tube([x,top+1.4,z],[x,top+3.3,z],.12,.05,pearl,5)
  b.ellipsoid(x,top+3.3,z,.22,.22,.22,cyan,0,6,3)
 }
}
function shard(b,x,y,z,h,lean,color){
 const mid=[x+lean*.6,y+h*.68,z],tip=[x+lean,y+h,z]
 b.tube([x,y,z],mid,h*.09,h*.17,color,5)
 b.tube(mid,tip,h*.17,.005,mix(color,[1,.9,1],.43),5)
 b.tri([x-.035,y,z+h*.09],[mid[0],mid[1],z+h*.18],tip,[1,.85,1],1)
}
function palm(b,x,y,z,h,low,seed,leaf){
 const crown=y+h*.81
 b.tube([x,y-.15,z],[x+.36,crown,z],.38,.18,[.22,.14,.34],6)
 for(let j=1;j<5;j++)b.tube([x+.07*j,y+h*.16*j,z],[x+.07*j,y+h*.16*j+.095,z],.39-.04*j,.39-.04*j,violet,5)
 const n=low?7:12
 for(let i=0;i<n;i++){
  let a=i*2.4+seed,L=2.1+.68*sin(i*4),u=sin(a),v=cos(a)
  const pt=(r,up,w=0)=>[x+.36+r*u+w*v,crown+up,z+r*v-w*u]
  let A=pt(0,0),M=pt(L*.52,.69),T=pt(L,i%2?-.83:.34)
  for(let s of [-1,1]){
   let edge=pt(L*.52,.36,s*.46)
   b.tri(A,M,edge,s>0?[.02,.68,.78]:[.12,.39,.69],1)
   b.tri(M,T,edge,s>0?leaf:mix(leaf,ink,.4),1)
  }
 }
}
// Horizon, sea, leaves, light rails and grounds. All seasonal props live on roofs.
const climates=[
 [[.5,.82,1],[.38,.77,1],[.72,.94,1],cyan,[.32,.51,.69]],
 [[.54,.22,.87],[.38,.23,.83],[.92,.28,.98],violet,[.13,.12,.33]],
 [[.31,.7,.92],[.08,.59,.82],[.44,.98,.5],[.9,1,.28],[.09,.45,.26]],
 [[.22,.82,.94],[.03,.94,.85],[.09,.88,.69],cyan,[.03,.37,.46]],
 [[.96,.62,.39],[.02,.74,.56],[.48,.94,.21],[1,.49,.69],[.13,.36,.19]],
 [[.58,.88,1],[.09,.89,.94],[.31,.83,.21],[1,.68,.26],[.13,.29,.34]]
]
function roof(b,o,theme,lit){
 const {x,z}=o,y=ground(x,z)+o.h+2.8
 b.tube([x,y-1.8,z],[x,y,z],.095,.08,metal,5)
 if(theme===0)for(let j=-1;j<=1;j++)shard(b,x+j*.28,y-.38,z,j?1.44:2.3,j*.64,cyan)
 if(theme===1){
  b.ellipsoid(x,y+.54,z,.9,.9,.9,lit,0,9,5)
  b.ring(x,y+.57,z,1.55,.18,cyan,20)
 }
 if(theme===2){
  b.ellipsoid(x,y+.55,z,1,1,1,[.99,1,.94],0,10,6,true)
  for(const i of [-1,1])b.box(x+i*1.63,y-.3,z,.14,3,.14,lit)
  b.box(x,y+1.19,z,3.4,.14,.14,lit)
 }
 if(theme===3)for(let i=0;i<12;i++){
  let a=i*.43
  b.tube([x+cos(a),y+.65+sin(a),z],[x+cos(a+.43),y+.65+sin(a+.43),z],.24-i*.017,.22-i*.017,lit,5)
 }
 if(theme===4)for(let j=0;j<7;j++){
  const a=j*PI*2/7
  b.tube([x,y,z],[x+sin(a)*1.2,y+.86,z+cos(a)*1.2],.36,.01,lit,5)
 }
 if(theme===5){
  b.ellipsoid(x,y+.63,z,.72,.72,.72,gold,0,10,6)
  for(let j=0;j<10;j++){
   const a=j*PI/5
   b.tube([x+.85*sin(a),y+.63+.85*cos(a),z],[x+1.34*sin(a),y+.63+1.34*cos(a),z],.13,.01,lit,4)
  }
 }
}
function scenery(b,world,low=false,theme=season().theme){
 const [,sea,leaf,rail,lawn]=climates[theme]
 terrain(b,low?6:3,lawn,low?sea:water,theme)
 if(theme===5)for(let i=0;i<24;i++){
  // Beach parasols beyond the playable shoreline.
  const a=i*PI/12,x=110*sin(a),z=110*cos(a),y=Math.max(-1.8,ground(x,z))
  b.tube([x,y,z],[x,y+4,z],.09,.09,pearl,5)
  const edge=j=>[x+3*sin(j*PI/5),y+2.9,z+3*cos(j*PI/5)]
  for(let j=0;j<10;j++)b.tri([x,y+4,z],edge(j),edge(j+1),j%2?pearl:i%2?gold:[1,.22,.17],1)
 }
 const rnd=random(57)
 for(let o of world.obstacles){
  let {x,z,h}=o,y=ground(x,z)
  if(o.type==='house'){house(b,o,low,rail);if(theme===0)b.box(x,y+h+.32,z,o.w+.28,.3,o.d+.28,[.96,1,1])
  if(o.style!==1||theme===5)roof(b,o,theme,rail);continue}
  b.disc(x,y+.045,z,1.5,1.24,[.07,.14,.23],9)
  if(o.type==='tree')palm(b,x,y,z,h,low,rnd()*6,leaf)
  else{
   b.ellipsoid(x,y+h*.26,z,1.51,h*.52,1.34,ink,rnd()*PI,7,4)
   for(let j=-1;j<=1;j++)shard(b,x+j*.45,y+h*.36,z,h*(j?.65:1),j*.55,j? violet:cyan)
  }
 }
 for(let i=0;i<world.decoration.length;i+=low?3:1){
  let {x,z,n}=world.decoration[i],y=ground(x,z)
  for(let j=0;j<6;j++){
   let a=j*2.4,r=.42+rnd()*.58
   b.tri([x-.19*cos(a),y-.08,z+.19*sin(a)],[x+.19*cos(a),y-.08,z-.19*sin(a)],
    [x+r*sin(a),y+.25+rnd()*.61,z+r*cos(a)],theme===0?pearl:theme===5?(j%2?leaf:gold):j%3?[.04,.5,.46]:n>.68?violet:[.21,.88,.76],1)
  }
  if(theme===0&&n>.62)shard(b,x,y,z,1.45,.18,cyan);else if(n>.89&&theme!==5)shard(b,x,y,z,.95,.18,violet)
 }
 // Offshore transit viaduct and beacon stations outside the playable radius.
 for(let i=0;i<40;i++){
  let a=i*PI/20,x=132*sin(a),z=132*cos(a)
  if(i%10<6){
   b.box(x,2,z,21,.94,3.4,ink,a)
   b.box(x,2.51,z,21,.14,3.55,cyan,a)
   b.box(x,-.25,z,1.8,5.2,2.2,metal,a)
  }
  if(i%5===0){
   b.tube([x,-4,z],[x,5,z],14,8,ink,9)
   b.tube([x,5,z],[x,21,z],3,1.4,metal,8)
   for(let k=0;k<3;k++)b.tube([x,17+k*2,z],[x,17.25+k*2,z],5-k,5-k,k===1?violet:cyan,14)
   shard(b,x,21,z,6,0,cyan)
  }
  let H=9+rnd()*19
  b.tube([x*1.35,-5,z*1.35],[x*1.35+7,H,z*1.35],24,3,[.26,.2,.48],7)
 }
}
// Shared sculpt in joint space. Two tessellations, independent of outfit and camera.
const heads=new Map()
function sculpt(high,blink){
 const key=Number(high)*2+Number(blink)
 if(heads.has(key))return heads.get(key)
 const mesh=new Batch()
 const espresso=[.063,.044,.076],dark=[.109,.068,.083],skin=[1,.719,.54]
 const g=(v,w)=>Math.exp(-v*v/(w*w))
 const profile=[
  [1.812,.014,.025,.101],[1.824,.064,.077,.066],[1.843,.103,.112,.039],
  [1.883,.139,.134,.023],[1.925,.15,.153,.007],[1.965,.166,.164,.003],
  [2.012,.166,.17,-.005],[2.055,.169,.175,-.005],[2.112,.163,.184,-.019],
  [2.165,.148,.163,-.023],[2.205,.099,.114,-.023],[2.226,.001,.001,-.023]]
 const face=(a,y)=>{
  let i=1
  while(i<profile.length-1&&y>profile[i][0])i++
  let A=profile[i-1],B=profile[i],t=clamp((y-A[0])/(B[0]-A[0]),0,1)
  let [,w,d,z]=mix(A,B,t),x=w*sin(a),u=Math.abs(x)
  z+=d*cos(a)
  if(cos(a)>0){
   z+=.016*g(u-.083,.048)*g(y-1.968,.029)
   z-=.014*g(u-.069,.042)*g(y-1.998,.021)
   z+=.016*g(u-.069,.059)*g(y-2.031,.021)
   z+=.028*g(x,.022)*g(y-1.979,.058)+.028*g(x,.026)*g(y-1.948,.019)
   z+=.022*g(u-.025,.013)*g(y-1.941,.009)
   z+=.016*g(x,.067)*g(y-1.898,.025)+.016*g(x,.047)*g(y-1.844,.023)
  }
  return [x,y,z]
 }
 // Warmer cheeks, cool temple and jaw occlusion, light along the bridge.
 function paint(a,y){
  const [x,,z]=face(a,y),u=Math.abs(x)
  const cast=.23*g(y-2.008,.021)*g(u-.075,.054)+.22*g(y-1.934,.006)*g(x,.033)
  const blush=g(u-.094,.049)*g(y-1.945,.038)
  const sun=clamp(.83+.12*cos(a+.74)+.28*(face(a,y-.003)[2]-z)/.006-cast-.23*g(y-2.133,.05),.44,1.08)
  return mix(skin,[.98,.4,.31],.33*blush).map((v,i)=>clamp(v*sun+(i===2?.06:0),0,1))
 }
 function patch(n,m,point,color){
  let prev
  for(let j=0;j<=m;j++){
   const row=Array.from({length:n+1},(_,k)=>point(k/n,j/m))
   if(prev)for(let k=0;k<n;k++)mesh.quad(prev[k],prev[k+1],row[k+1],row[k],color((k+.5)/n,(j-.5)/m),1)
   prev=row
  }
 }
 const angle=u=>(u-.5)*2*PI,height=v=>1.812+.414*v
 patch(high?84:24,high?54:17,(u,v)=>face(angle(u),height(v)),(u,v)=>paint(angle(u),height(v)))
 function stroke(path,width,col,n=10){
  patch(high?n:4,1,(u,v)=>{let [x,y,z]=path(u);return [x,y+(v-.5)*width*(.18+.82*sin(u*PI)**.5),z]},()=>col)
 }
 for(const side of [-1,1]){
  const loc=(u,y,offset)=>{
   let x=.027+.094*u
   return [side*x,y,face(Math.asin(x/.166),y)[2]+offset]
  }
  const edge=u=>1.991+.009*u
  const lid=u=>edge(u)+(blink?-.006:.014)*sin(PI*u)
  if(!blink){
   patch(high?24:8,high?11:4,(u,v)=>loc(u,edge(u)+(.024*v-.01)*sin(u*PI),.006+.005*sin(PI*u)),(u,v)=>{
    let r=hypot((u-.475)*.094,(v-.51)*.024)
    if(high&&hypot(u-.427,(v-.7)*.26)<.026)return [1,1,1]
    return r<.006?espresso:r<.011?[.13,.39,.41]:r<.014?dark:[.99,.93,.87]
   })
  }
  stroke(u=>loc(u,lid(u),.014),.006,espresso)
  stroke(u=>loc(u,edge(u)+.021*sin(PI*u),.006),.002,[.57,.29,.23])
  stroke(u=>loc(u,2.023+.014*sin(PI*u*.85)+.004*u,.009),.012,dark)
  mesh.ellipsoid(side*.166,1.967,-.009,.032,.048,.022,[.97,.57,.41],0,8,5)
  mesh.ellipsoid(side*.174,1.966,.009,.013,.023,.006,[.68,.31,.23],0,7,4)
  mesh.ellipsoid(side*.019,1.938,.193,.008,.003,.005,[.35,.16,.126],0,6,3)
 }
 for(const [dy,size,col] of [[.004,.009,[.71,.321,.264]],[-.004,.011,[.9,.477,.4]],[0,.003,[.32,.135,.124]]]){
  stroke(u=>{
   const x=(u-.5)*.106,y=1.899+dy+.005*(2*u-1)**2-.001*g(x,.009)
   return [x,y,face(Math.asin(x/.144),y)[2]+.006+(dy?0:.003)]
  },size,col,20)
 }
 // Curved locks sweep out from a side part. Separate crown and nape close the silhouette.
 mesh.ellipsoid(0,2.122,-.068,.194,.149,.179,dark,0,high?22:9,high?13:5)
 mesh.ellipsoid(0,2.031,-.119,.172,.153,.122,espresso,0,high?18:8,high?10:5)
 function lock(A,B,C,r,hue){
  patch(high?10:5,high?10:4,(u,v)=>{
   const center=mix(mix(A,B,v),mix(B,C,v),v)
   const a=u*PI*2,w=r*(.02+.98*(1-v)**.64)*(.8+.51*sin(v*PI))
   const dx=(1-v)*(B[0]-A[0])+v*(C[0]-B[0]),dy=(1-v)*(B[1]-A[1])+v*(C[1]-B[1])
   const l=hypot(dx,dy)||1
   return [center[0]+w*dy/l*cos(a),center[1]-w*dx/l*cos(a),center[2]+w*.8*sin(a)]
  },(u,v)=>mix(espresso,[.36,.27,.41],clamp(.2*hue+.13*sin(u*6.28)+.35*g(v-.42,.072)*Math.max(0,sin(u*6.28))+.08*sin(40*u),0,1)))
 }
 for(let s of [-1,1]){
  for(let i=0;i<5;i++)lock([s*.064,2.205,.04-i*.052],[s*(.243-i*.009),2.167,.113-i*.072],[s*(.167+.022*sin(i*4)),2.002-.032*i,.073-i*.069],.061,.72)
 }
 for(let j=-3;j<=3;j++)lock([j*.042,2.16,-.151],[j*.071,2.04,-.213],[j*.055-.025,1.893+.027*cos(j*4),-.177],.053,.35)
 for(let i=0;i<7;i++)lock([.084,2.186,.083-i*.021],[-.04,2.148+i*.034,.212-i*.014],[-.11-i*.021,2.019+i*.024,.16-i*.016],.046+i*.003,i/7)
 lock([.055,2.19,.096],[.166,2.243,.159],[.174,2.067,.108],.058,.8)
 lock([.069,2.18,.111],[.091,2.147,.188],[.119,2.09,.15],.035,.54)
 const vertices=new Float32Array(mesh.a)
 heads.set(key,vertices)
 return vertices
}
function faceMesh(b,pt,close,blink){
 const vertices=sculpt(close,blink)
 for(let i=0;i<vertices.length;i+=6){
  const p=pt(vertices[i],vertices[i+1],vertices[i+2])
  b.a.push(p[0],p[1],p[2],vertices[i+3],vertices[i+4],vertices[i+5])
 }
}
// CC0 pilot, see CHARACTER.md. Decoded once outside the render loop.
let maps
async function loadMaps(){
 const {default:[skin,weave,lookup]}=await import('./surface.mjs')
 async function rgb(src){
  const img=new Image()
  img.src='data:image/jpeg;base64,'+src
  await img.decode()
  const c=document.createElement('canvas');c.width=c.height=512
  const ctx=c.getContext('2d');ctx.drawImage(img,0,0)
  return ctx.getImageData(0,0,512,512).data
 }
 const uv=new Uint16Array(pilot[0].pos.length/3*2)
 const rows=new Uint16Array(Uint8Array.from(atob(lookup),c=>c.charCodeAt(0)).buffer)
 for(let j=0;j<rows.length;j+=3){uv[rows[j]*2]=rows[j+1];uv[rows[j]*2+1]=rows[j+2]}
 maps={skin:await rgb(skin),weave:await rgb(weave),uv}
}
let pilot
if(typeof DecompressionStream!=='undefined')import('./pilot.mjs').then(async({default:data})=>{
 const raw=Uint8Array.from(atob(data),x=>x.charCodeAt(0))
 const stream=new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))
 const buf=await new Response(stream).arrayBuffer(),dv=new DataView(buf)
 let k=0
 function lod(){
  const n=dv.getUint32(k,true),m=dv.getUint32(k+4,true);k+=8
  const pos=new Float32Array(3*n),rgb=new Uint8Array(3*n),index=new Uint16Array(m)
  for(let i=0;i<n*3;i++,k+=2)pos[i]=dv.getInt16(k,true)*.0001
  rgb.set(new Uint8Array(buf,k,n*3));k+=n*3
  for(let i=0;i<m;i++,k+=2)index[i]=dv.getUint16(k,true)
  return {pos,rgb,index,temp:new Float32Array(n*3)}
 }
 pilot=[lod(),lod()]
 await loadMaps()
}).catch(()=>console.warn('Using built-in avatar'))
function scout(b,p,x,y,z,ca,sa,stride,air){
 const close=p.catalog&&!p.showCore
 const {pos,rgb,index,temp}=pilot[close?0:1]
 const smooth=u=>{u=clamp(u,0,1);return u*u*(3-2*u)}
 for(let i=0;i<pos.length;i+=3){
  let u=pos[i],v=pos[i+1],w=pos[i+2],s=u<0?-1:1,r=Math.abs(u)
  if(v>1.987){const k=1+.095*smooth((v-1.987)/.092);u*=k;w*=k}
  const arm=smooth((r-.227)/.145)*smooth((v-1.12)/.12)
  if(arm){
   const bend=smooth((1.64-v)/.335),upper=arm*smooth((1.88-v)/.36)
   u-=s*upper*(close?.14:.155)
   u-=s*arm*bend*(close?.13:s>0?.322:.51)
   v+=arm*bend*(close?-.18:.15)
   w+=arm*bend*(close?-.19:.275)-s*stride*upper*(close?.55:.09)
  }else if(v<1.22){
   const angle=s*stride*smooth((1.22-v)/.27),dy=v-1.08
   v=1.08+dy*cos(angle)+w*sin(angle)+(.21*air+.13*Math.max(0,s*stride*2))*smooth((.81-v)/.55)
   w=w*cos(angle)-dy*sin(angle)
  }
  temp[i]=x+u*ca+w*sa;temp[i+1]=y+v;temp[i+2]=z+w*ca-u*sa
 }
 for(let j=0;j<index.length;j+=3){
  let a=index[j]*3,d=index[j+1]*3,e=index[j+2]*3
  let red=(rgb[a]+rgb[d]+rgb[e])/765,green=(rgb[a+1]+rgb[d+1]+rgb[e+1])/765,blue=(rgb[a+2]+rgb[d+2]+rgb[e+2])/765
  const h=pos[a+1],r=Math.abs(pos[a]),cloth=h<1.98&&blue>red*1.12
  if(cloth&&p.skin>=3){
   const light=clamp(.36+Math.min(green,.55)*1.08,.4,.98),s=outfit(p.skin)
   const pigment=h<1.12?(p.skin===7?[.73,.7,.93]:[.107,.09,.21]):s.body

   const tone=pigment
   red=tone[0]*light;green=tone[1]*light;blue=tone[2]*light
  }
  if(p.skin>=3&&h<.28){
   const edge=h<.05||Math.abs(h-.213)<.013
   const tone=edge?outfit(p.skin).accent:p.skin===7?[.83,.83,.94]:[.09,.12,.21]
   const k=edge?1:.68+red
   red=tone[0]*k;green=tone[1]*k;blue=tone[2]*k
  }
  if(p.skin>=3&&p.skin<=6&&r>.49&&h>1.344&&h<1.512){
   const k=.67+Math.min(.32,green)
   red=.93*k;green=.58*k;blue=.42*k
  }
  if(h<1.52&&h>1.13&&r>.5&&red>blue*1.27){red=.08;green=.07;blue=.15}
  if(close&&maps){
   const ia=a/3*2,ib=d/3*2,ic=e/3*2,U=maps.uv
   const skin=U[ia]&&U[ib]&&U[ic]&&red>.31
   if(skin||cloth&&h>.27){
    b.a.tex??=new Map()
    b.a.tex.set(b.a.length,skin?[1,U[ia],U[ia+1],U[ib],U[ib+1],U[ic],U[ic+1]]:
     [2,300+pos[a]*344,pos[a+1]*221,300+pos[d]*344,pos[d+1]*221,300+pos[e]*344,pos[e+1]*221])
   }
  }
  for(let h=j;h<j+3;h++){
   const i=index[h]*3
   b.a.push(temp[i],temp[i+1],temp[i+2],red,green,blue)
  }
 }
}
function actor(b,p,t,me,near=false){let x=p.x,z=p.z,y=p.y,a=p.angle,ca=cos(a),sa=sin(a);const suit=outfit(p.skin)||outfit(0);let {body,accent}=suit;if(p.flash>0)body=[1,.8,.8];const width=.79
 let pt=(xx,yy,zz)=>[x+width*xx*ca+zz*sa,y+(yy<1?yy*1.095:yy<1.8?1.095+(yy-1)*.944:1.85+(yy-1.8)*.92),z-width*xx*sa+zz*ca];let box=(xx,yy,zz,w,h,d,col)=>b.box(...pt(xx,yy,zz),w*width,h,d,col,a);let oval=(xx,yy,zz,w,h,d,col)=>b.ellipsoid(...pt(xx,yy,zz),w*width,h,d,col,a,p.catalog?14:me?8:5,p.catalog?8:me?5:3);
 const air=Math.min(1,Math.abs(p.vy||0)*.35),swing=air?.35:p.moving?sin(p.walk)*.48:0;
 y+=p.moving&&!air?.065*Math.abs(sin(p.walk)):.02*sin(t*3)
 const close=!!p.catalog,detail=close||me||near,level=suit.period?3:p.skin||0
 const armor=level>=5,trim=level===7?gold:accent
 const skin=[.92,.62,.46],shade=[.67,.36,.27],hair=[.073,.062,.15],shine=[.19,.16,.32]
 const midnight=[.064,.085,.17],cloth=level===7?[.3,.13,.48]:level===4?[.15,.08,.28]:[.105,.15,.26]
 const link=(A,B,r,R,c,n=detail?8:5)=>b.tube(pt(...A),pt(...B),r*width,R*width,c,n)
 const line=(A,B,r,c)=>link(A,B,r,r,c,4)
 const facet=(A,B,C,col)=>b.tri(pt(...A),pt(...B),pt(...C),col,1)
 // Cross sections follow the chin, collar, waist and hems in local joint space.
 function wrap(rows,color,n=detail?12:6){
  let last
  for(const [height,width,depth,center=0] of rows){
   const ring=Array.from({length:n},(_,j)=>pt(width*sin(j*2*PI/n),height,center+depth*cos(j*2*PI/n)))
   if(last)for(let j=0;j<n;j++){
    const k=(j+1)%n
    b.quad(last[j],last[k],ring[k],ring[j],color)
   }
   last=ring
  }
 }
 if(!close)b.disc(x,ground(x,z)+.06,z,.56,.43,[.03,.14,.2],9)
 if(pilot&&me&&!suit.period&&(level===0||level>=3)){
  scout(b,p,x,y,z,ca,sa,swing,air)
  if(level>=3){
   const royal=level===7,sea=level===5,runner=level===4
   const rim=royal?gold:sea?pearl:accent
   const shell=royal?[.91,.89,1]:sea?[.14,.32,.48]:level===6?[.23,.15,.43]:body
   const gem=royal||level===6?[.83,.28,1]:cyan
   const panel=(A,B,C,D,c)=>{
    facet(A,B,C,c);facet(A,C,D,c.map(x=>x*.72))
    line(A,B,.011,rim);line(B,C,.008,rim)
   }
   const jewel=(x,y,z,h,w)=>{
    const cap=[x,y+h,z],base=[x,y-h,z],mid=[x,y,z+w]
    for(const s of [-1,1]){
     const side=[x+s*w,y,z]
     facet(cap,side,mid,s>0?gem:pearl);facet(base,side,mid,s>0?violet:gem)
     line(cap,side,.007,pearl);line(side,base,.006,rim)
    }
   }
   // Swept fringe, dark roots and a narrow highlight along the raised edge.
   for(let j=-3;j<=3;j++){
    const root=[.043+j*.012,2.245,.051],bend=[j*.038,2.285-.016*Math.abs(j),.114]
    const tip=[j*.05-.048,2.154+.025*cos(j*2),.139-.006*Math.abs(j)]
    const edge=[bend[0]+.053,bend[1]-.01,bend[2]-.008]
    facet(root,bend,edge,[.1,.073,.142]);facet(edge,bend,tip,[.07,.049,.109])
    line(bend,tip,.003,level===6||runner?[.32,.14,.47]:[.18,.155,.26])
   }
   for(const s of [-1,1]){
    for(let j=0;j<5;j++){
     const root=[s*.052,2.245-j*.018,.041-j*.033]
     const tip=[s*(.175+.015*sin(j*1.4)),2.145-j*.032,.067-j*.043]
     const back=[s*.08,2.124-j*.031,.072-j*.039]
     const ridge=[s*.141,2.197-j*.03,.068-j*.04]
     facet(root,ridge,back,[.096,.072,.148]);facet(back,ridge,tip,[.04,.03,.11])
     line(ridge,tip,.004,runner||level===6?[.35,.16,.58]:[.155,.14,.28])
    }
    const side=(x,y,z)=>[s*x,y,z]
    if(level===3||sea){
     const h=sea?2.112:2.226,z=sea?.162:.149
     oval(s*.067,h,z,.088,.055,.033,metal)
     oval(s*.067,h,z+.015,.079,.043,.029,cyan)
     line(side(.123,h+.006,z),side(.144,h+.032,.005),.014,metal)
    }
    if(runner){
     oval(s*.148,2.095,.004,.041,.074,.058,metal)
     oval(s*.176,2.095,.004,.023,.056,.046,accent)
     oval(s*.188,2.095,.004,.019,.041,.035,violet)
    }
    const throat=side(.07,1.765,.178),collar=side(.263,1.995,-.094)
    panel(throat,side(.18,1.925,.095),collar,side(.34,1.728,-.1),shell)
    if(level<5){
     line(side(.26,1.795,.135),side(.205,1.57,.187),.038,midnight)
     line(side(.26,1.756,.16),side(.228,1.683,.193),.026,rim)
     line(side(.194,1.682,.2),side(.079,1.579,.216),.012,rim)
     line(side(.079,1.579,.216),side(.053,1.443,.179),.009,rim)
     line(side(.23,1.352,.14),side(.139,1.246,.178),.016,rim)
     if(level===3)box(s*.33,.938,.103,.123,.169,.107,metal)
    }else{
     for(let i=0;i<2;i++){
      const h=1.824-i*.082
      panel(side(.14,h,.154),side(.37,h+.047,.091),side(.534,h-.106,.028),side(.325,h-.104,.154),i?shell:royal?pearl:sea?[.67,.81,.95]:[.35,.23,.57])
     }
     panel([0,1.73,.21],side(.268,1.807,.114),side(.291,1.533,.142),[0,1.392,.217],shell)
     panel([0,1.27,.213],side(.274,1.311,.13),side(.435,.738,-.04),side(.093,.941,.179),shell)
     panel(side(.24,1.24,-.157),side(.3,1.314,-.167),side(.55,.46,-.34),side(.054,.274,-.403),sea?[.04,.53,.67]:violet)
     if(royal)for(let j=0;j<2;j++)jewel(s*(.317+j*.122),1.904-j*.075,-.07,.154-j*.04,.073)
     if(close)panel(side(.345,1.354,.024),side(.49,1.423,.071),side(.454,1.144,.208),side(.337,1.103,.203),shell)
    }
   }
   if(close)for(const s of [-1,1]){
    const v=(x,y,z)=>[s*x,y,z]
    if(!p.moving){
     const knee=v(.23,.585,.142),shin=v(.257,.24,.134)
     if(level>=5){
      panel(v(.121,.61,.128),v(.218,.717,.168),v(.327,.578,.116),v(.253,.45,.159),shell)
      panel(knee,v(.328,.53,.111),v(.33,.219,.071),shin,shell)
     }
     if(runner)line(v(.316,1.05,.065),v(.296,.591,.069),.014,accent)
     line(shin,v(.266,.134,.185),.013,rim)
    }
    if(royal)line(v(.114,2.22,.089),[0,2.18,.155],.014,gold)
    if(level===3)line(v(.23,1.189,.173),v(.075,1.058,.178),.019,pearl)
   }
   box(0,1.123,.025,.57,.065,.322,metal)
   box(0,1.123,.195,.097,.067,.024,rim)
   if(royal){jewel(0,2.254,.155,.082,.055);jewel(0,1.61,.237,.139,.115);jewel(0,1.21,.222,.082,.085)}
   if(level===6||sea)for(let j=0;j<24;j++){
    const q=i=>[.012*i*cos(i*.28),1.593+.009*i*sin(i*.28),.24]
    line(q(j),q(j+1),.013+j*.00055,gem)
   }
  }
 }else{
 // Silhouette LOD for distant opponents, preserving markers and limb motion.
 if(!detail && p.skin<3){
  link([0,.95,0],[0,1.67,0],.28,.36,body,6)
  oval(0,1.98,0,.21,.26,.2,skin)
  oval(0,2.113,-.055,.24,.178,.214,hair)
  for(let s of [-1,1]){
   link([s*.17,1,0],[s*.19,.12+air*.26,s*swing],.16,.11,cloth)
   link([s*.33,1.64,0],[s*.32,1.32,.55],.129,.084,body)
  }
  box(0,1.48,-.225,.35,.28,.1,accent)
  link([0,2.45,0],[0,2.73,0],.15,0,[1,.29,.29],6)
  return
 }
 // Swept cloth sections. The radial ridges follow the bent limb, including its cuffs.
 function sleeve(A,B,profile,color,fold){
  const n=close?20:7
  const axis=B.map((v,i)=>v-A[i]),length=hypot(...axis)
  const [dx,dy,dz]=axis.map(v=>v/length),flat=hypot(dx,dy)||1
  let last
  for(const [along,radius,depth=1,tilt=0] of profile){
   const ring=[]
   for(let k=0;k<n;k++){
    const a=k*2*PI/n,r=radius*(1+fold*sin(4*a+along*8))
    const u=r*cos(a),v=r*sin(a)*depth,t=along+tilt*cos(a)
    ring.push(pt(A[0]+t*axis[0]-dy*u/flat-dx*dz*v/flat,
     A[1]+t*axis[1]+dx*u/flat-dy*dz*v/flat,A[2]+t*axis[2]+flat*v))
   }
   if(last)for(let k=0;k<n;k++){
    const j=(k+1)%n
    b.quad(last[k],last[j],ring[j],ring[k],color)
   }
   last=ring
  }
 }
 const stride=swing*.85
 const sway=p.moving&&!air?.026*sin(p.walk):0
 for(const s of [-1,1]){
  const off=s*stride,lift=air*.26+Math.max(0,s*cos(p.walk))*(p.moving?.17:0)
  const hip=[s*.151,1,0],knee=[s*(close?.222:.19),.565+lift*.43,.045+off*.6],foot=[s*(close?.293:.239),.149+lift,off]
  sleeve(hip,knee,[[0,.135],[.21,.147,1.06],[.68,.115],[.84,.126,1,.04],[.92,.104],[1.08,.1]],cloth,armor?.015:.068)
  sleeve(knee,foot,[[-.08,.095],[.13,.1],[.31,.119,1.05],[.69,.079],[.79,.098,1,.055],[.88,.083],[1,.074]],armor?body:cloth,.048)
  const [u,v,w]=foot
  oval(u,v-.049,w+.05,.124,.099,.207,midnight)
  oval(u,v-.105,w+.055,.128,.041,.21,trim)
  link([u,v,w],[u,v+.123,w],.107,.109,metal)
  if(detail){
   line([u-.08,v+.038,w+.093],[u+.08,v+.038,w+.093],.016,trim)
   line([hip[0]+s*.154,.97,0],[knee[0]+s*.121,knee[1],knee[2]],.015,trim)
   if(armor){
    const [kx,ky,kz]=knee
    const point=[kx,ky-.122,kz+.122]
    for(const dir of [-1,1]){
     facet([kx+dir*.127,ky+.024,kz+.066],[kx,ky+.1,kz+.152],point,dir<0?body:trim)
     line([kx+dir*.127,ky+.024,kz+.066],point,.009,trim)
    }
    line(point,[u,v+.086,w+.092],.014,trim)
   }
   if(level===3)box(s*.311,.812,off*.14,.108,.17,.216,metal)
  }
 }
 wrap([[.914,.25,.135],[1.03,.273,.152],[1.092,.285,.169],[1.14,.265,.146],[1.184,.273,.15],[1.25,.238,.139],[1.37,.262,.149],[1.54,.351,.191],[1.636,.351,.155],[1.718,.117,.098]],body)
 if(close&&!armor){
  const zip=[[1.065,.181],[1.092,.176],[1.14,.154],[1.184,.158],[1.25,.146],[1.37,.155],[1.54,.198],[1.58,.19]]
  for(let i=1;i<zip.length;i++){
   line([0,...zip[i-1]],[0,...zip[i]],.013,midnight)
   line([.003,...zip[i-1]],[.003,...zip[i]],.006,metal)
  }
  box(0,1.519,.203,.026,.054,.013,trim)
  for(const side of [-1,1])for(let i=0;i<3;i++){
   const h=1.14+i*.066
   facet([side*.206,h,.103],[side*.033,h+.056,.156],[side*.173,h+.035,.135],body.map(v=>v*.74))
  }
 }
 if(armor)for(const s of [-1,1]){
  const center=[0,1.42,.216]
  facet([s*.319,1.607,.09],[s*.18,1.665,.155],center,trim)
  facet([s*.319,1.607,.09],[s*.25,1.408,.103],center,body)
  for(let j=0;j<3;j++)line([s*.221,1.386-j*.092,.115],[0,1.314-j*.092,.179],.012,trim)
 }
 wrap([[.988,.29,.178],[1.063,.292,.18]],midnight)
 box(0,1.023,.184,.123,.068,.029,trim)
 wrap([[1.636,.207,.119],[1.712,.121,.098],[1.78,.093,.089,-.012],[1.89,.102,.097,-.014]],skin)
 for(const s of [-1,1]){
  const fold=[s*.24,1.697,.109],peak=[s*.306,1.827,-.16]
  facet([0,1.58,.187],fold,peak,armor?cloth:body)
  facet([0,1.58,.187],[s*.143,1.75,.077],fold,midnight)
  facet([0,1.63,-.199],[0,1.789,-.272],peak,body)
  facet([0,1.63,-.199],fold,peak,armor?cloth:body)
  line(peak,fold,.015,trim)
  line(fold,[0,1.58,.19],.009,trim)
 }
 for(const s of [-1,1]){
  const shoulder=[s*.331,1.579+s*sway*.55,-s*sway],elbow=[s*(close?.435:.456),1.293+air*.155+s*sway,.012-s*stride*.37]
  const hand=close&&!p.showCore?[s*.537,.955,.084-s*stride*.7]:[s*.24,1.382+Math.abs(sway),.562]
  sleeve(shoulder,elbow,[[0,.124],[.38,.128],[.72,.093],[.87,.113,1,.05],[1.07,.089]],body,.052)
  oval(...shoulder,.133,.128,.135,armor?trim:body)
  sleeve(elbow,hand,[[-.075,.091],[.18,.094],[.37,.091],[.73,.059],[1,.055]],armor?metal:level===3?skin:body,.03)
  oval(...elbow,.108,.107,.105,body)
  oval(...hand,.075,.088,.066,midnight)
  if(close&&!p.showCore){
   const [hx,hy,hz]=hand
   // Half gloves, opposed thumbs and fingers curling toward the palm.
   const joint=(x,y,z)=>[hx+s*x,hy+y,hz+z]
   link(joint(-.027,0,.034),joint(-.068,-.045,.064),.035,.024,midnight)
   link(joint(-.068,-.045,.064),joint(-.071,-.082,.059),.024,.013,skin)
   for(let f=0;f<4;f++){
    const length=[.091,.104,.096,.072][f],z=.043-f*.028
    const base=joint(.009,-.05,z),bend=joint(-.003,-.05-length*.55,z),tip=joint(-.038,-.05-length*.91,z+.005)
    link(base,bend,.022,.018,midnight)
    link(bend,tip,.017,.013,skin)
    oval(...tip,.014,.012,.011,skin)
   }
  }
  if(detail){
   const cuff=elbow.map((v,i)=>v*.27+hand[i]*.73)
   link(cuff,hand,.088,.078,metal)
   line(cuff,cuff.map((v,i)=>v*.93+hand[i]*.07),.09,trim)
   line([s*.29,1.644,.12],[s*.115,1.49,.201],.018,trim)
   if(level===3||level===0){
    line([s*.22,1.64,.143],[s*.286,1.35,.066],.035,midnight)
    line([s*.224,1.23,.09],[s*.137,1.11,.157],.019,accent)
   }
   if(level===4)line([s*.278,1.387,.102],[s*.112,1.105,.163],.018,violet)
  }
  if(armor){
   link([s*.36,1.58,0],[s*.31,1.75,-.015],.191,.07,trim)
   link([s*.368,1.6,0],[s*.318,1.733,-.01],.176,.093,body)
   facet([s*.27,1.05,.12],[s*.034,.993,.19],[s*.39,.562,.197],body)
   line([s*.034,.993,.193],[s*.39,.562,.2],.013,trim)
   facet([s*.235,1.57,-.124],[0,1.64,-.209],[s*.431,.43,-.307],cloth)
   facet([0,1.64,-.209],[s*.431,.43,-.307],[s*.074,.68,-.366],mix(cloth,body,.36))
   facet([s*.431,.43,-.307],[s*.074,.68,-.366],[s*.326,.318,-.331],cloth)
   line([s*.235,1.57,-.14],[s*.431,.43,-.307],.013,trim)
   if(level>=6)link([s*.366,1.68,-.054],[s*.551,1.89,-.12],.085,.003,violet,5)
   if(level===7)link([s*.322,1.705,-.115],[s*.404,1.998,-.215],.074,.004,violet,5)
  }
 }
 if(armor){
  for(let z of [.213,-.237]){
   link([0,1.431,z],[0,1.549,z],.006,.082,trim,4)
   link([0,1.549,z],[0,1.647,z],.082,.004,level===5?cyan:violet,4)
  }
 }else{
  line([0,1.066,.179],[0,1.545,.213],.012,trim)
  box(0,1.423,-.201,.41,.471,.171,midnight)
  box(0,1.404,-.299,.321,.283,.067,metal)
  for(let s of [-1,1])line([s*.11,1.474,-.339],[0,1.377,-.34],.017,trim)
 }
 faceMesh(b,pt,close,(t%3.85)<.125)
 if(detail){
  if(level===4||level===6)for(const s of [-1,1]){
   line([s*.228,1.345,.116],[s*.244,1.203,.069],.018,violet)
   line([s*.244,1.203,.069],[s*.138,1.062,.164],.015,violet)
  }
  if(level===5){
   for(let j=0;j<10;j++){
    const wave=i=>[.142*cos(i*.46),1.472+.12*sin(i*.46),.23]
    line(wave(j),wave(j+1),.017,cyan)
   }
  }
 }
 if(level===3||level===5)for(let s of [-1,1]){
  let h=level===3?2.159:1.999
  box(s*.087,h,.194,.154,.084,.04,midnight)
  box(s*.087,h,.219,.132,.056,.018,cyan)
 }
 if(level===4)for(let s of [-1,1])oval(s*.205,1.998,0,.051,.09,.077,violet)
 if(level===7)for(let j=-2;j<=2;j++)link([j*.066,2.165,.166],[j*.092,2.468-.075*Math.abs(j),.146],.043,.002,j===0?violet:gold,5)
 if(suit.period){
  const {model,variant}=suit
  const spike=(x,y,z,X,Y,Z,r)=>b.tube(pt(x,y,z),pt(X,Y,Z),r,.004,accent,5)
  for(let s of [-1,1]){
   if(model==='frost-v1')for(let j=0;j<2+variant;j++)spike(s*.44,1.74,-.13*j,s*(.57+j*.09),2+j*.12,-.13*j,.1)
   if(model==='orbit-v1'){
    b.tube(pt(s*.36,1.1,-.42),pt(s*.36,1.78,-.42),.14,.14,accent,7)
    spike(s*.36,1.1,-.42,s*.36,.83,-.42,.08)
   }
   if(model==='pitch-v1'){
    box(s*.26,1.53,.245,.08,.36,.04,accent)
    box(s*.49,1.67,0,.38,.26,.44,body)
    box(s*.48,1.74,-.23,.28,.055,.04,accent)
   }
   if(model==='surf-v1')b.tri(pt(s*.18,1.76,-.31),pt(s*.86,2.1,-.6),pt(s*.38,1.12,-.36),accent,1)
   if(model==='canopy-v1')for(let j=0;j<3;j++)b.tri(pt(s*.2,1.78,0),pt(s*.72,1.36,-.18*j),pt(s*.84,1.78+j*.1,-.18*j),j%2?body:accent,1)
   if(model==='solar-v1')for(let j=0;j<4;j++)spike(0,1.64,-.46,s*.92*cos(j*.45),1.64+.86*sin(j*.45),-.53,.12)
  }
  if(variant){
   for(let j=0;j<5;j++)spike((j-2)*.11,2.22,0,(j-2)*.16,2.54-.07*Math.abs(j-2),0,.09)
   box(0,1.58,-.66,.28,.3,.05,accent)
  }else box(0,2.12,.29,.59,.1,.22,accent)
 }
 }
 // sci-fi energy emitter, not a real-world weapon
 if(!p.catalog||p.showCore){
  const glow=coreFor(p).color,tier=p.core||0
  if(tier===5){
   oval(.22,1.41,.72,.27,.24,.29,midnight)
   oval(.22,1.41,1.04,.238,.21,.21,glow)
   for(let i=0;i<6;i++){
    const a=i*PI/3
    link([.22,1.41,.5],[.22+.35*cos(a),1.41+.28*sin(a),1.03],.093,.028,i%2?pearl:glow)
   }
  }else if(tier===4){
   link([.22,1.41,.39],[.22,1.41,1.49],.094,.038,glow)
   for(const s of [-1,1]){
    link([.22,1.41,.46],[.22+s*.22,1.41,.93],.14,.07,pearl)
    link([.22+s*.22,1.41,.93],[.22+s*.082,1.41,1.58],.078,.009,glow)
   }
   oval(.22,1.41,1.24,.079,.079,.12,pearl)
  }else{
  link([.22,1.41,.36],[.22,1.41,.88],.137,.182,metal)
  oval(.22,1.41,.94,.136,.116,.188,glow)
  for(let j=0;j<=tier;j++)link([.22,1.41,.52+j*.102],[.22,1.41,.55+j*.102],.195,.175,glow)
  for(const s of [-1,1]){
   const tip=[.22+s*.139,1.41,1.09+tier*.06]
   facet([.22,1.57,.68],[.22+s*.215,1.41,.79],tip,accent)
   line([.22+s*.215,1.41,.79],tip,.023,glow)
   if(tier>=2)line([.22,1.29,.61],[.22+s*.18,1.24,.99],.048,trim)
  }
  }
 }
 if(!me){let r=pt(0,2.59,0);b.tube([r[0],r[1]-.14,r[2]],[r[0],r[1]+.14,r[2]],.15,0,[1,.29,.29],6)}
}
function drawEnergy(b,e){
 const {from:a,to:z,color}=e
 if(e.kind==='orb'){
  const t=clamp(1-e.t/.18,0,1),at=mix([a.x,a.y,a.z],[z.x,z.y,z.z],Math.min(1,t*1.8))
  b.ellipsoid(...at,.41,.41,.41,color,0,8,4)
  b.ring(...at,.57,.08,pearl,12)
  if(e.impact&&t>.5)b.ring(z.x,z.y-.75,z.z,(t-.5)*9,.13,color,18)
 }else{
  b.tube([a.x,a.y,a.z],[z.x,z.y,z.z],e.kind==='ray'?.094:.055,.025,color,5)
  b.ellipsoid(z.x,z.y,z.z,.14,.14,.14,color,0,5,3)
 }
}
function drawLoot(b,l,t){let y=ground(l.x,l.z)+.5+sin(t*2+l.x)*.13,a=t*.8,co=l.type==='shield'?[.22,.80,1]:l.type==='health'?[.2,.97,.53]:l.type==='wood'?[.82,.57,.26]:l.type==='chest'?gold:gear[l.type]?(l.type==='burst'?[.72,.35,1]:[.20,.83,1]):[.83,.92,1];if(l.type==='chest'||gear[l.type])b.tube([l.x,y,l.z],[l.x,y+3.4,l.z],.09,.015,co,5)
 if(l.type==='health'){b.box(l.x,y,l.z,.24,1,.24,co,a);b.box(l.x,y,l.z,1,.24,.24,co,a);return}
 b.ring(l.x,ground(l.x,l.z)+.065,l.z,.85,.12,co,20);if(l.type==='chest'){b.box(l.x,y,l.z,1.3,.8,.9,[.62,.40,.15],a);b.box(l.x,y+.38,l.z,1.4,.15,.94,gold,a);b.box(l.x,y+.1,l.z,.26,.9,.98,gold,a)}else{b.ellipsoid(l.x,y,l.z,.41,.47,.41,co,a,7,4);b.box(l.x,y,l.z,.21,.22,.95,co,a)}}
function buildMesh(b,s){let y=ground(s.x,s.z),color=[.75,.53,.31];if(s.type==='wall'){b.box(s.x,y+s.h/2,s.z,s.w,s.h,s.d,color);for(let i=0;i<5;i++)b.box(s.x,y+.35+i*.65,s.z,s.w+.065,.08,s.d+.065,[.47,.30,.17]);}else{let f=[sin(s.angle),cos(s.angle)],right=[f[1],-f[0]],pt=(u,v,h)=>[s.x+right[0]*u+f[0]*v,y+h,s.z+right[1]*u+f[1]*v];b.quad(pt(-2.15,-2.15,0),pt(2.15,-2.15,0),pt(2.15,2.15,s.h),pt(-2.15,2.15,s.h),color,1);for(let i=0;i<8;i++){let v=-2.15+i*.55,h=s.h*(i/8);b.tube(pt(-2.18,v,h+.045),pt(2.18,v,h+.045),.035,.035,[.42,.26,.14],4)}for(let u of [-2.1,2.1])b.tube(pt(u,2.1,0),pt(u,2.1,s.h),.09,.09,[.42,.26,.14],4)}}
function hologram(g){
 const views=[g.preview(),g.remotePreview].filter(Boolean)
 if(!views.length)return null
 const all=new Batch()
 for(const view of views){
 if(!view)continue
 const b=new Batch()
 buildMesh(b,view.plan)
 const tint=view.blocked?[1,.08,.17]:[.04,.61,1]
 for(let i=0;i<b.a.length;i+=6){
 const edge=b.a[i+3]<.51
 for(let k=0;k<3;k++)b.a[i+3+k]=edge?.45+.55*tint[k]:tint[k]
 }
 all.a.push(...b.a)
 }
 return all.a
}
export class Renderer{
 constructor(canvas){this.canvas=canvas;const gl=this.gl=canvas.getContext('webgl',{antialias:false,powerPreference:'high-performance',alpha:false});if(!gl)throw Error('המכשיר לא תומך ב-WebGL');const v=`attribute vec3 position,color;
uniform mat4 matrix;
uniform mediump vec3 eye;
varying vec3 c,p;
varying float d;
void main(){
 gl_Position=matrix*vec4(position,1.);
 p=position;c=color;d=distance(position,eye);
}`;const f=`precision mediump float;
uniform float opacity,clock,storm;
uniform vec3 horizon,sea;
uniform float biome;
uniform mediump vec3 eye;
varying vec3 c,p;
varying float d;
void main(){
 vec3 ray=normalize(p-eye);
 bool summer=biome>4.5,winter=biome<.5;
 vec3 haze=summer?vec3(1.,.94,.75):winter?vec3(.75,.91,1.):vec3(.74,.37,.79);
 vec3 col=c;
 if(c.r>.99&&c.g<.01&&c.b>.99){
  float t=ray.y;
  float sun=max(0.,dot(ray,normalize(vec3(-.48,.16,-1.))));
  col=mix(horizon,mix(haze,horizon,.36),smoothstep(-.07,.13,t));
  col=mix(col,summer?vec3(.12,.66,1.):winter?vec3(.16,.41,.78):vec3(.115,.08,.39),smoothstep(.08,.62,t));
  col+=(summer?vec3(.65,.48,.15):vec3(.62,.34,.13))*(pow(sun,17.)+.8*smoothstep(.996,.997,sun));
  float ribbon=t-.125-.021*sin(ray.x*28.+ray.z*12.+clock*.28)-.007*sin(ray.x*94.);
  if(!summer)col+=vec3(.44,.16,.58)*exp(-abs(ribbon)*52.);
 }else{
  if(abs(p.y+2.)<.01&&c.g>.74&&c.r<.05){
   float waves=sin(p.x*.7+sin(p.z*1.7+clock))+sin(p.z*2.-clock);
   col=mix(vec3(.025,.28,.48),sea,.55+.21*waves);
   col+=vec3(.54,.38,.53)*smoothstep(1.7,2.,waves);
  }
  if(summer)col=col*vec3(1.12,1.06,.95)+vec3(.075,.055,.018);
  float rim=abs(length(p.xz)-storm);
  col+=vec3(.41,.06,.72)*max(0.,1.-rim*.18);
  col=mix(col,haze,smoothstep(22.,186.,d)*.68);
 }
 gl_FragColor=vec4(col,opacity);
}`;let compile=(type,src)=>{let s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s};this.program=gl.createProgram();gl.attachShader(this.program,compile(gl.VERTEX_SHADER,v));gl.attachShader(this.program,compile(gl.FRAGMENT_SHADER,f));gl.linkProgram(this.program);if(!gl.getProgramParameter(this.program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(this.program));gl.useProgram(this.program);this.clock=gl.getUniformLocation(this.program,'clock');this.storm=gl.getUniformLocation(this.program,'storm');this.opacity=gl.getUniformLocation(this.program,"opacity");gl.uniform1f(this.opacity,1);this.pos=gl.getAttribLocation(this.program,'position');this.col=gl.getAttribLocation(this.program,'color');this.matrix=gl.getUniformLocation(this.program,'matrix');this.eye=gl.getUniformLocation(this.program,'eye');this.static=gl.createBuffer();this.dynamic=gl.createBuffer();this.setSeason(season())
 }
 setSeason(period){
 if(period.id===this.period)return
 this.period=period.id
 const gl=this.gl,b=new Batch(),[sky,sea]=climates[period.theme]
 gl.useProgram(this.program)
 gl.uniform1f(gl.getUniformLocation(this.program,'biome'),period.theme)
 gl.uniform3fv(gl.getUniformLocation(this.program,'horizon'),sky)
 gl.uniform3fv(gl.getUniformLocation(this.program,'sea'),sea)
 scenery(b,makeWorld(),false,period.theme)
 // Sky enclosure, drawn last in the static batch to allow early depth rejection.
 b.box(0,0,0,420,420,420,[2,0,2]);this.n=b.a.length/6;gl.bindBuffer(gl.ARRAY_BUFFER,this.static);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(b.a),gl.STATIC_DRAW);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clearColor(.48,.76,.97,1);}
 bind(buffer){const gl=this.gl;gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.enableVertexAttribArray(this.pos);gl.enableVertexAttribArray(this.col);gl.vertexAttribPointer(this.pos,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(this.col,3,gl.FLOAT,false,24,12)}
 draw(g,menu=false){let gl=this.gl,w=this.canvas.clientWidth||innerWidth,h=this.canvas.clientHeight||innerHeight,k=Math.min(devicePixelRatio||1,1.5,Math.sqrt(830000/(w*h)));let W=Math.max(1,Math.floor(w*k)),H=Math.max(1,Math.floor(h*k));if(this.canvas.width!==W||this.canvas.height!==H){this.canvas.width=W;this.canvas.height=H;}gl.viewport(0,0,W,H);let p=g.player,a=g.yaw,fx=sin(a),fz=cos(a),eye,target;
 if(menu){let t=performance.now()*.00007;eye=[sin(t)*55,33,cos(t)*55];target=[0,2,-14]}else if(g.state==='drop'){eye=[p.x-fx*12,p.y+8,p.z-fz*12];target=[p.x+fx*11,p.y-12,p.z+fz*11]}else{({eye,target}=g.camera())}
 let mat=multiply(perspective((W/H<1?77:62)*PI/180,W/H,.09,350),lookAt(eye,target));gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(this.program);gl.uniformMatrix4fv(this.matrix,false,mat);gl.uniform3fv(this.eye,eye);gl.uniform1f(this.clock,g.time%600);gl.uniform1f(this.storm,g.storm);this.bind(this.static);gl.drawArrays(gl.TRIANGLES,0,this.n);
 const inFront=o=>(o.x-eye[0])*fx+(o.z-eye[2])*fz>-3
 const b=new Batch();if(!menu){if(p.alive&&(g.state==="drop"||g.boom>1.3))actor(b,p,g.time,true);for(let bot of g.bots)if(bot.alive&&inFront(bot)&&hypot(bot.x-p.x,bot.z-p.z)<100)actor(b,bot,g.time,false,hypot(bot.x-p.x,bot.z-p.z)<12);if(g.state==='drop'){let y=p.y+3.5;for(let i=0;i<10;i++){let a=i/10*2*PI,c=(i+1)/10*2*PI;b.tri([p.x,y+1.1,p.z],[p.x+2.8*cos(a),y,p.z+2.8*sin(a)],[p.x+2.8*cos(c),y,p.z+2.8*sin(c)],i%2?[.20,.81,.96]:[.92,.97,1],1);if(i%2===0)b.tube([p.x+2.8*cos(a),y,p.z+2.8*sin(a)],[p.x,p.y+1.7,p.z],.035,.035,[.94,.96,.99],4)}}for(let l of g.loot)if(inFront(l)&&hypot(l.x-p.x,l.z-p.z)<100)drawLoot(b,l,g.time);for(let s of g.structures)buildMesh(b,s);for(let e of g.effects)drawEnergy(b,e);}
 let r=g.storm;for(let i=0;i<100;i++){let a=i/100*PI*2,c=(i+1)/100*PI*2,x=sin(a)*r,z=cos(a)*r,X=sin(c)*r,Z=cos(c)*r,y=ground(x,z)+.15,Y=ground(X,Z)+.15;b.quad([x,y,z],[X,Y,Z],[X,Y+.29,Z],[x,y+.29,z],[.64,.30,1],1);b.quad([x,y+5,z],[X,Y+5,Z],[X,Y+5.16,Z],[x,y+5.16,z],[.88,.52,1],1);if(i%3===0)b.tube([x,y,z],[x,y+7,z],.09,.09,[.69,.39,.98],5)}
 for(let i=0;i<144;i++){
 const arc=j=>{let a=j*PI/72,x=r*sin(a),z=r*cos(a);return [x,ground(x,z)+8+.6*sin(j*3+g.time*2)+1.3*sin(a*12),z]}
 const A=arc(i),B=arc(i+1)
 b.quad(A,B,[B[0],B[1]+.2,B[2]],[A[0],A[1]+.2,A[2]],violet,1)
 }
 let data=new Float32Array(b.a);this.bind(this.dynamic);gl.bufferData(gl.ARRAY_BUFFER,data,gl.DYNAMIC_DRAW);gl.drawArrays(gl.TRIANGLES,0,data.length/6)
 const ghost=!menu&&hologram(g)
 if(ghost){
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(ghost),gl.DYNAMIC_DRAW)
 gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)
 gl.uniform1f(this.opacity,.33);gl.drawArrays(gl.TRIANGLES,0,ghost.length/6)
 gl.disable(gl.BLEND);gl.uniform1f(this.opacity,1)
 }}
}
// CPU perspective rasterization fallback: identical world coordinates and gameplay.
export class SoftwareRenderer{
 constructor(canvas,catalog=false){this.canvas=canvas;this.ctx=canvas.getContext('2d',{alpha:false});if(!this.ctx)throw Error('Canvas unavailable');if(!catalog)this.setSeason(season());this.mode='software';this.last=0;}
 setSeason(period){
 if(period.id===this.period)return
 this.period=period.id
 this.zenith=period.theme===5?[.14,.66,1]:period.theme===0?[.15,.4,.76]:null
 this.horizon=climates[period.theme][0]
 const b=new Batch()
 scenery(b,makeWorld(),true,period.theme)
 this.static=new Float32Array(b.a)
 }
 draw(g,menu=false){let now=performance.now();if(now-this.last<(menu?65:28))return;this.last=now;const c=this.ctx,ww=this.canvas.clientWidth||innerWidth,hh=this.canvas.clientHeight||innerHeight,scale=Math.min(g.catalog?2.5:1,Math.sqrt(520000/(ww*hh)));let w=Math.max(1,ww*scale|0),h=Math.max(1,hh*scale|0);if(this.canvas.width!==w||this.canvas.height!==h){this.canvas.width=w;this.canvas.height=h;}
 let p=g.player,a=g.yaw,fx=sin(a),fz=cos(a),eye,target;if(menu){let t=now*.00007;eye=[sin(t)*55,33,cos(t)*55];target=[0,2,-14]}else if(g.state==='drop'){eye=[p.x-fx*12,p.y+8,p.z-fz*12];target=[p.x+fx*11,p.y-12,p.z+fz*11]}else{({eye,target}=g.camera())}
 const mat=multiply(perspective((g.catalog?24:w/h<1?77:62)*PI/180,w/h,.09,350),lookAt(eye,target));if(!this.frame||this.frame.width!==w||this.frame.height!==h){
 this.frame=c.createImageData(w,h);this.pixels=new Uint32Array(this.frame.data.buffer);this.depth=new Float32Array(w*h)
 }
 let behind=null,pixels=this.pixels,depth=this.depth;depth.fill(0)
 const [zr,zg,zb]=this.zenith||[57/255,36/255,120/255]
 const [red,green,blue]=this.horizon||[.13,.28,.42]
 for(let y=0;y<h;y++){let u=Math.min(1,y/h*1.85);pixels.fill(0xff000000|((255*(zb+(blue-zb)*u))<<16)|((255*(zg+(green-zg)*u))<<8)|(255*(zr+(red-zr)*u)),y*w,(y+1)*w)}
 const project=(x,y,z)=>[mat[0]*x+mat[4]*y+mat[8]*z+mat[12],mat[1]*x+mat[5]*y+mat[9]*z+mat[13],mat[3]*x+mat[7]*y+mat[11]*z+mat[15]];
 // Scan rows between the long edge and each short edge. Reciprocal depth is affine in screen space.
 function blend(bg,fg){
 const k=((fg>>>8)&255)>190?.71:.42
 const channel=n=>(((bg>>>n)&255)*(1-k)+((fg>>>n)&255)*k)|0
 return 0xff000000|channel(0)|(channel(8)<<8)|(channel(16)<<16)
 }
 function raster(a,b,d,color,tex){
 let du,dv,eu,ev,u0,v0
 if(tex){
  const det=(b[0]-a[0])*(d[1]-a[1])-(d[0]-a[0])*(b[1]-a[1])
  if(Math.abs(det)<.0001)return
  du=((tex[3]-tex[1])*(d[1]-a[1])-(tex[5]-tex[1])*(b[1]-a[1]))/det
  dv=((tex[4]-tex[2])*(d[1]-a[1])-(tex[6]-tex[2])*(b[1]-a[1]))/det
  eu=((tex[5]-tex[1])*(b[0]-a[0])-(tex[3]-tex[1])*(d[0]-a[0]))/det
  ev=((tex[6]-tex[2])*(b[0]-a[0])-(tex[4]-tex[2])*(d[0]-a[0]))/det
  u0=tex[1]-du*a[0]-eu*a[1];v0=tex[2]-dv*a[0]-ev*a[1]
 }

 if(a[1]>b[1])[a,b]=[b,a];if(b[1]>d[1])[b,d]=[d,b];if(a[1]>b[1])[a,b]=[b,a]
 let top=Math.max(0,Math.ceil(a[1])),bottom=Math.min(h,Math.ceil(d[1]))
 if(top>=bottom)return
 let dx=(d[0]-a[0])/(d[1]-a[1]),dz=(d[2]-a[2])/(d[1]-a[1])
 for(let y=top;y<bottom;y++){
 let l=y<b[1]?a:b,r=y<b[1]?b:d,t=(y-l[1])/(r[1]-l[1])
 let x1=a[0]+dx*(y-a[1]),z1=a[2]+dz*(y-a[1]),x2=l[0]+t*(r[0]-l[0]),z2=l[2]+t*(r[2]-l[2])
 let left=Math.max(0,Math.ceil(Math.min(x1,x2))),right=Math.min(w,Math.ceil(Math.max(x1,x2)))
 if(left>=right)continue
 let step=(z2-z1)/(x2-x1),z=z1+(left-x1)*step
 for(let j=y*w+left,end=y*w+right;j<end;j++,z+=step)if(z>depth[j]){depth[j]=z
 if(tex){
  const u=u0+du*(j-y*w)+eu*y,v=v0+dv*(j-y*w)+ev*y
  const off=4*((u&511)+(v&511)*512)
  let rr=color&255,gg=(color>>>8)&255,bb=(color>>>16)&255
  if(tex[0]===1){
   const t=maps.skin,k=.62+rr*.0015
   rr=.27*rr+.73*t[off]*k;gg=.27*gg+.73*t[off+1]*k;bb=.27*bb+.73*t[off+2]*k
  }else{
   const k=.82+maps.weave[off]*.002
   rr*=k;gg*=k;bb*=k
  }
  pixels[j]=0xff000000|(Math.min(255,rr)|0)|(Math.min(255,gg)<<8)|(Math.min(255,bb)<<16)
 }else pixels[j]=behind?blend(behind[j],color):color}
 }}
 function collect(arr){
 for(let i=0;i<arr.length;i+=18){
 let A=project(arr[i],arr[i+1],arr[i+2]),B=project(arr[i+6],arr[i+7],arr[i+8]),C=project(arr[i+12],arr[i+13],arr[i+14])
 if(Math.max(A[2],B[2],C[2])<.15)continue
 if(A[0]>A[2]&&B[0]>B[2]&&C[0]>C[2]||A[0]<-A[2]&&B[0]<-B[2]&&C[0]<-C[2]||A[1]>A[2]&&B[1]>B[2]&&C[1]>C[2]||A[1]<-A[2]&&B[1]<-B[2]&&C[1]<-C[2])continue
 let poly=[A,B,C],fog=clamp(((A[2]+B[2]+C[2])/3-38)/130,0,.8)
 if(Math.min(A[2],B[2],C[2])<.15){let out=[];for(let j=0;j<3;j++){let q=poly[j],r=poly[(j+1)%3],n=q[2]>=.15,m=r[2]>=.15;if(n)out.push(q);if(n!==m){let t=(.15-q[2])/(r[2]-q[2]);out.push([q[0]+(r[0]-q[0])*t,q[1]+(r[1]-q[1])*t,.15])}}poly=out}
 for(let q of poly){q[2]=1/q[2];q[0]=(q[0]*q[2]+1)*w/2-.5;q[1]=(1-q[1]*q[2])*h/2-.5}
 let k=255*(1-fog),color=0xff000000|(arr[i+3]*k+194*fog)|((arr[i+4]*k+115*fog)<<8)|((arr[i+5]*k+202*fog)<<16)
 for(let j=2;j<poly.length;j++)raster(poly[0],poly[j-1],poly[j],color,arr.tex?.get(i))
 }}
 if(g.catalog){
 const model=new Batch()
 model.tube([0,-.18,0],[0,-.04,0],1,1,ink,24)
 model.ring(0,-.03,0,.93,.055,cyan,32)
 actor(model,p,g.time,true)
 collect(model.a);c.putImageData(this.frame,0,0);return
 }
 collect(this.static);let b=new Batch();if(!menu){if(p.alive&&(g.state==="drop"||g.boom>1.3))actor(b,p,g.time,true);for(let bot of g.bots)if(bot.alive&&hypot(bot.x-p.x,bot.z-p.z)<45)actor(b,bot,g.time,false,hypot(bot.x-p.x,bot.z-p.z)<12);for(let l of g.loot)if(hypot(l.x-p.x,l.z-p.z)<55)drawLoot(b,l,g.time);for(let s of g.structures)buildMesh(b,s);for(let e of g.effects)drawEnergy(b,e);if(g.state==='drop'){let y=p.y+3.5;for(let i=0;i<10;i++){let a=i/10*2*PI,d=(i+1)/10*2*PI;b.tri([p.x,y+1.1,p.z],[p.x+2.8*cos(a),y,p.z+2.8*sin(a)],[p.x+2.8*cos(d),y,p.z+2.8*sin(d)],i%2?[.20,.81,.96]:[.92,.97,1],1);}}}
 let r=g.storm;for(let i=0;i<72;i++){let a=i/72*PI*2,d=(i+1)/72*PI*2,x=sin(a)*r,z=cos(a)*r,X=sin(d)*r,Z=cos(d)*r,y=ground(x,z)+.15,Y=ground(X,Z)+.15;b.quad([x,y,z],[X,Y,Z],[X,Y+.32,Z],[x,y+.32,z],[.72,.32,1],1);b.quad([x,y+5,z],[X,Y+5,Z],[X,Y+5.16,Z],[x,y+5.16,z],[.88,.52,1],1);if(i%3===0)b.tube([x,y,z],[x,y+7,z],.10,.10,[.69,.39,.98],4)}collect(b.a)
 const ghost=!menu&&hologram(g)
 if(ghost){
 if(this.back?.length!==pixels.length)this.back=new Uint32Array(pixels.length)
 behind=this.back;behind.set(pixels);collect(ghost)
 }
 c.putImageData(this.frame,0,0)
 }
}
