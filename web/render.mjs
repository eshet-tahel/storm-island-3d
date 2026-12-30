import {Batch,perspective,lookAt,multiply,clamp} from './geometry.mjs';
import {ground,makeWorld,outfit,radius,gear,random} from './engine.mjs';
const {sin,cos,PI,hypot}=Math;
const rgb=(r,g,b)=>[r,g,b], mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
const grass=[.055,.31,.32],sand=[.36,.41,.56],water=[.04,.76,.81],gold=[1,.76,.18],metal=[.08,.12,.25]
const cyan=[.28,1,1],violet=[.84,.32,1],ink=[.12,.17,.34],pearl=[.53,.64,.83],amber=[1,.72,.42]
function terrain(b,step){
 const pt=(x,z)=>[x,ground(x,z),z]
 for(let x=-117;x<117;x+=step)for(let z=-117;z<117;z+=step){
  let r=hypot(x+step/2,z+step/2)
  let col=mix(grass,[.22,.23,.46],.46+.29*sin(x*.17+z*.12)+.2*cos(z*.34))
  col=mix(col,sand,clamp((r-89)/12,0,1))
  b.quad(pt(x,z),pt(x,z+step),pt(x+step,z+step),pt(x+step,z),col)
 }
 b.plane(0,-2,0,420,420,water)
 for(let i=0;i<360;i++){
  let a=i*2.4,r=104+(i%43)
  b.plane(sin(a)*r,-1.98,cos(a)*r,1+i%5,.11,i%4?cyan:pearl)
 }
}
function house(b,{x,z,w,d,h,style},low){
 const y=ground(x,z),lit=style%2?cyan:violet,top=y+h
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
function palm(b,x,y,z,h,low,seed){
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
   b.tri(M,T,edge,s>0?cyan:[.08,.81,.73],1)
  }
 }
}
function scenery(b,world,low=false){
 terrain(b,low?6:3)
 const rnd=random(57)
 for(let o of world.obstacles){
  let {x,z,h}=o,y=ground(x,z)
  if(o.type==='house'){house(b,o,low);continue}
  b.disc(x,y+.045,z,1.5,1.24,[.07,.14,.23],9)
  if(o.type==='tree')palm(b,x,y,z,h,low,rnd()*6)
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
    [x+r*sin(a),y+.25+rnd()*.61,z+r*cos(a)],j%3?[.04,.5,.46]:n>.68?violet:[.21,.88,.76],1)
  }
  if(n>.89)shard(b,x,y,z,.95,.18,violet)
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
function actor(b,p,t,me){let x=p.x,z=p.z,y=p.y,a=p.angle,ca=cos(a),sa=sin(a);const suit=outfit(p.skin)||outfit(0);let {body,accent}=suit;if(p.flash>0)body=[1,.8,.8];let pt=(xx,yy,zz)=>[x+xx*ca+zz*sa,y+yy,z-xx*sa+zz*ca];let box=(xx,yy,zz,w,h,d,col)=>b.box(...pt(xx,yy,zz),w,h,d,col,a);let oval=(xx,yy,zz,w,h,d,col)=>b.ellipsoid(...pt(xx,yy,zz),w,h,d,col,a,me?10:5,me?6:3);
 const air=Math.min(1,Math.abs(p.vy||0)*.35),swing=air?.35:p.moving?sin(p.walk)*.48:0;
 y+=p.moving&&!air?.065*Math.abs(sin(p.walk)):.02*sin(t*3)
 for(let side of [-1,1]){
 let tail=pt(.45*side,1.03+air*.42,-.55-.15*cos(p.walk))
 b.tri(pt(0,1.76,-.39),pt(.44*side,1.72,-.29),tail,body,1)
 b.tube(pt(.22*side,1.68,-.5),tail,.045,.018,gold,5)
 }
 box(0,1.47,-.45,.56,.62,.22,ink)
 box(0,1.47,-.58,.36,.42,.06,metal)
 box(0,1.47,-.62,.09,.32,.03,cyan)
 for(let side of [-1,1])box(side*.23,1.47,-.58,.04,.52,.05,violet)
 
 if(!p.catalog)b.disc(x,ground(x,z)+.06,z,.72,.61,[.11,.31,.23],12);
 // articulated trousers, boots, kneepads and torso
 for(let s of [-1,1]){let off=s*swing,hip=pt(s*.24,1.02,0),knee=pt(s*.25,.56,off*.48+.05),foot=pt(s*.25,.18+air*.34+Math.max(0,s*cos(p.walk)*.18)*(p.moving?1:0),off);b.tube(hip,knee,.21,.17,[.19,.24,.32],8);b.tube(knee,foot,.19,.12,[.16,.22,.30],7);oval(s*.25,.55,off*.48+.13,.18,.15,.09,accent);box(s*.25,foot[1]-y-.05,off+.11,.36,.24,.54,metal)}
 oval(0,1.39,0,.47,.46,.27,body);box(0,1.02,0,.70,.16,.48,metal);box(0,1.04,.26,.20,.14,.065,gold);
 box(0,1.51,-.30,.62,.64,.22,metal);box(0,1.51,-.43,.41,.42,.07,accent);
 for(let s of [-1,1]){oval(s*.50,1.65,0,.19,.19,.20,accent);let elbow=pt(s*.54,1.33+air*.19,.22-s*swing*.34),hand=pt(s*.32,1.38,.68);b.tube(pt(s*.48,1.65,0),elbow,.13,.13,body,7);b.tube(elbow,hand,.13,.105,metal,7);oval(s*.32,1.38,.67,.12,.12,.13,[.58,.43,.30])}
 oval(0,1.99,0,.30,.35,.27,body);oval(0,2.08,.11,.25,.18,.22,accent);box(0,2.02,.245,.39,.13,.05,[.08,.15,.23]);box(-.11,2.02,.277,.12,.055,.02,[.24,.91,1]);box(.11,2.02,.277,.12,.055,.02,[.24,.91,1]);box(0,2.05,-.24,.12,.04,.07,gold);
 // Cosmetic layers use the same joints and collision volume as the basic suit.
 if(p.skin>=3){
  const tier=suit.period?3:p.skin,trim=tier===7?gold:accent,gem=tier===5?cyan:violet
  box(0,1.49,.28,.06,.58,.04,trim)
  box(0,2.07,.3,.46,.085,.04,tier<=4?cyan:trim)
  for(let s of [-1,1]){
   b.tube(pt(.35*s,1.72,.14),pt(.12*s,1.34,.3),.047,.026,trim,4)
   box(.35*s,1.48,-.31,.07,.56,.12,trim)
   if(tier===3)box(.32*s,2.02,0,.1,.23,.19,metal)
   if(tier===4)oval(s*.31,2,0,.09,.15,.14,violet)
   if(tier>=5){
    b.tube(pt(.49*s,1.61,0),pt(.53*s,1.89,0),.31,.1,body,6)
    b.tube(pt(.49*s,1.6,0),pt(.49*s,1.66,0),.32,.32,trim,6)
    b.tri(pt(.35*s,1.07,.22),pt(.02*s,1,.31),pt(.52*s,.44,.24),body,1)
    b.tube(pt(.35*s,1.06,.23),pt(.52*s,.44,.25),.032,.018,trim,4)
   }
   if(tier>=6){
    b.tube(pt(.2*s,2.17,0),pt(.43*s,2.47,-.12),.11,.005,trim,5)
    for(let j=0;j<2;j++)b.tube(pt(.43*s,1.79,-j*.19),pt((.78-j*.17)*s,2.13+j*.17,-j*.27),.14,.005,gem,5)
    b.tri(pt(.39*s,1.69,-.24),pt(0,1.7,-.4),pt(.63*s,.28,-.66),tier===7?pearl:ink,1)
   }
  }
  if(tier>=5)for(let z of [.33,-.67])b.ellipsoid(...pt(0,1.56,z),.16,.2,.09,gem,a,5,3)
 }
 if(suit.period){
  const {theme,variant}=suit
  const spike=(x,y,z,X,Y,Z,r)=>b.tube(pt(x,y,z),pt(X,Y,Z),r,.004,accent,5)
  for(let s of [-1,1]){
   if(theme===0)for(let j=0;j<2+variant;j++)spike(s*.44,1.74,-.13*j,s*(.57+j*.09),2+j*.12,-.13*j,.1)
   if(theme===1){
    b.tube(pt(s*.36,1.1,-.42),pt(s*.36,1.78,-.42),.14,.14,accent,7)
    spike(s*.36,1.1,-.42,s*.36,.83,-.42,.08)
   }
   if(theme===2){
    box(s*.26,1.53,.245,.08,.36,.04,accent)
    box(s*.49,1.67,0,.38,.26,.44,body)
    box(s*.48,1.74,-.23,.28,.055,.04,accent)
   }
   if(theme===3)b.tri(pt(s*.18,1.76,-.31),pt(s*.86,2.1,-.6),pt(s*.38,1.12,-.36),accent,1)
   if(theme===4)for(let j=0;j<3;j++)b.tri(pt(s*.2,1.78,0),pt(s*.72,1.36,-.18*j),pt(s*.84,1.78+j*.1,-.18*j),j%2?body:accent,1)
   if(theme===5)for(let j=0;j<4;j++)spike(0,1.64,-.46,s*.92*cos(j*.45),1.64+.86*sin(j*.45),-.53,.12)
  }
  if(variant){
   for(let j=0;j<5;j++)spike((j-2)*.11,2.22,0,(j-2)*.16,2.54-.07*Math.abs(j-2),0,.09)
   box(0,1.58,-.66,.28,.3,.05,accent)
  }else box(0,2.12,.29,.59,.1,.22,accent)
 }
 // sci-fi energy emitter, not a real-world weapon
 if(!p.catalog){box(.22,1.41,.70,.27,.27,.72,metal);box(.22,1.41,.91,.30,.17,.30,accent);box(.22,1.41,1.11,.14,.13,.15,[.3,.95,1]);}
 if(!me){let r=pt(0,2.59,0);b.tube([r[0],r[1]-.14,r[2]],[r[0],r[1]+.14,r[2]],.15,0,[1,.29,.29],6)}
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
uniform mediump vec3 eye;
varying vec3 c,p;
varying float d;
void main(){
 vec3 ray=normalize(p-eye);
 vec3 haze=vec3(.74,.37,.79);
 vec3 col=c;
 if(c.r>.99&&c.g<.01&&c.b>.99){
  float t=ray.y;
  float sun=max(0.,dot(ray,normalize(vec3(-.48,.16,-1.))));
  col=mix(vec3(1.,.49,.46),haze,smoothstep(-.07,.13,t));
  col=mix(col,vec3(.115,.08,.39),smoothstep(.08,.62,t));
  col+=vec3(.62,.34,.13)*(pow(sun,17.)+.8*smoothstep(.996,.997,sun));
  float ribbon=t-.125-.021*sin(ray.x*28.+ray.z*12.+clock*.28)-.007*sin(ray.x*94.);
  col+=vec3(.44,.16,.58)*exp(-abs(ribbon)*52.);
 }else{
  if(abs(p.y+2.)<.01&&c.g>.74&&c.r<.05){
   float waves=sin(p.x*.7+sin(p.z*1.7+clock))+sin(p.z*2.-clock);
   col=mix(vec3(.025,.28,.48),vec3(.09,.92,.89),.55+.21*waves);
   col+=vec3(.54,.38,.53)*smoothstep(1.7,2.,waves);
  }
  float rim=abs(length(p.xz)-storm);
  col+=vec3(.41,.06,.72)*max(0.,1.-rim*.18);
  col=mix(col,haze,smoothstep(22.,186.,d)*.68);
 }
 gl_FragColor=vec4(col,opacity);
}`;let compile=(type,src)=>{let s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s};this.program=gl.createProgram();gl.attachShader(this.program,compile(gl.VERTEX_SHADER,v));gl.attachShader(this.program,compile(gl.FRAGMENT_SHADER,f));gl.linkProgram(this.program);if(!gl.getProgramParameter(this.program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(this.program));gl.useProgram(this.program);this.clock=gl.getUniformLocation(this.program,'clock');this.storm=gl.getUniformLocation(this.program,'storm');this.opacity=gl.getUniformLocation(this.program,"opacity");gl.uniform1f(this.opacity,1);this.pos=gl.getAttribLocation(this.program,'position');this.col=gl.getAttribLocation(this.program,'color');this.matrix=gl.getUniformLocation(this.program,'matrix');this.eye=gl.getUniformLocation(this.program,'eye');this.static=gl.createBuffer();this.dynamic=gl.createBuffer();let b=new Batch();scenery(b,makeWorld());
 // Sky enclosure, drawn last in the static batch to allow early depth rejection.
 b.box(0,0,0,420,420,420,[2,0,2]);this.n=b.a.length/6;gl.bindBuffer(gl.ARRAY_BUFFER,this.static);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(b.a),gl.STATIC_DRAW);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clearColor(.48,.76,.97,1);}
 bind(buffer){const gl=this.gl;gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.enableVertexAttribArray(this.pos);gl.enableVertexAttribArray(this.col);gl.vertexAttribPointer(this.pos,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(this.col,3,gl.FLOAT,false,24,12)}
 draw(g,menu=false){let gl=this.gl,w=this.canvas.clientWidth||innerWidth,h=this.canvas.clientHeight||innerHeight,k=Math.min(devicePixelRatio||1,1.5,Math.sqrt(830000/(w*h)));let W=Math.max(1,Math.floor(w*k)),H=Math.max(1,Math.floor(h*k));if(this.canvas.width!==W||this.canvas.height!==H){this.canvas.width=W;this.canvas.height=H;}gl.viewport(0,0,W,H);let p=g.player,a=g.yaw,fx=sin(a),fz=cos(a),eye,target;
 if(menu){let t=performance.now()*.00007;eye=[sin(t)*55,33,cos(t)*55];target=[0,2,-14]}else if(g.state==='drop'){eye=[p.x-fx*12,p.y+8,p.z-fz*12];target=[p.x+fx*11,p.y-12,p.z+fz*11]}else{({eye,target}=g.camera())}
 let mat=multiply(perspective((W/H<1?77:62)*PI/180,W/H,.09,350),lookAt(eye,target));gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(this.program);gl.uniformMatrix4fv(this.matrix,false,mat);gl.uniform3fv(this.eye,eye);gl.uniform1f(this.clock,g.time%600);gl.uniform1f(this.storm,g.storm);this.bind(this.static);gl.drawArrays(gl.TRIANGLES,0,this.n);
 const inFront=o=>(o.x-eye[0])*fx+(o.z-eye[2])*fz>-3
 const b=new Batch();if(!menu){if(p.alive&&(g.state==="drop"||g.boom>1.3))actor(b,p,g.time,true);for(let bot of g.bots)if(bot.alive&&inFront(bot)&&hypot(bot.x-p.x,bot.z-p.z)<100)actor(b,bot,g.time,false);if(g.state==='drop'){let y=p.y+3.5;for(let i=0;i<10;i++){let a=i/10*2*PI,c=(i+1)/10*2*PI;b.tri([p.x,y+1.1,p.z],[p.x+2.8*cos(a),y,p.z+2.8*sin(a)],[p.x+2.8*cos(c),y,p.z+2.8*sin(c)],i%2?[.20,.81,.96]:[.92,.97,1],1);if(i%2===0)b.tube([p.x+2.8*cos(a),y,p.z+2.8*sin(a)],[p.x,p.y+1.7,p.z],.035,.035,[.94,.96,.99],4)}}for(let l of g.loot)if(inFront(l)&&hypot(l.x-p.x,l.z-p.z)<100)drawLoot(b,l,g.time);for(let s of g.structures)buildMesh(b,s);for(let e of g.effects){b.tube([e.from.x,e.from.y,e.from.z],[e.to.x,e.to.y,e.to.z],.055,.025,e.color,5);b.ellipsoid(e.to.x,e.to.y,e.to.z,.14,.14,.14,e.color,0,5,3)}}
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
 constructor(canvas,catalog=false){this.canvas=canvas;this.ctx=canvas.getContext('2d',{alpha:false});if(!this.ctx)throw Error('Canvas unavailable');let b=new Batch();if(!catalog)scenery(b,makeWorld(),true);this.static=new Float32Array(b.a);this.mode='software';this.last=0;}
 draw(g,menu=false){let now=performance.now();if(now-this.last<(menu?65:28))return;this.last=now;const c=this.ctx,ww=this.canvas.clientWidth||innerWidth,hh=this.canvas.clientHeight||innerHeight,scale=Math.min(1,Math.sqrt(520000/(ww*hh)));let w=Math.max(1,ww*scale|0),h=Math.max(1,hh*scale|0);if(this.canvas.width!==w||this.canvas.height!==h){this.canvas.width=w;this.canvas.height=h;}
 let p=g.player,a=g.yaw,fx=sin(a),fz=cos(a),eye,target;if(menu){let t=now*.00007;eye=[sin(t)*55,33,cos(t)*55];target=[0,2,-14]}else if(g.state==='drop'){eye=[p.x-fx*12,p.y+8,p.z-fz*12];target=[p.x+fx*11,p.y-12,p.z+fz*11]}else{({eye,target}=g.camera())}
 const mat=multiply(perspective((w/h<1?77:62)*PI/180,w/h,.09,350),lookAt(eye,target));if(!this.frame||this.frame.width!==w||this.frame.height!==h){
 this.frame=c.createImageData(w,h);this.pixels=new Uint32Array(this.frame.data.buffer);this.depth=new Float32Array(w*h)
 }
 let behind=null,pixels=this.pixels,depth=this.depth;depth.fill(0)
 for(let y=0;y<h;y++){let u=Math.min(1,y/h*1.85);pixels.fill(0xff000000|((120+66*u)<<16)|((36+91*u)<<8)|(57+194*u),y*w,(y+1)*w)}
 const project=(x,y,z)=>[mat[0]*x+mat[4]*y+mat[8]*z+mat[12],mat[1]*x+mat[5]*y+mat[9]*z+mat[13],mat[3]*x+mat[7]*y+mat[11]*z+mat[15]];
 // Scan rows between the long edge and each short edge. Reciprocal depth is affine in screen space.
 function blend(bg,fg){
 const k=((fg>>>8)&255)>190?.71:.42
 const channel=n=>(((bg>>>n)&255)*(1-k)+((fg>>>n)&255)*k)|0
 return 0xff000000|channel(0)|(channel(8)<<8)|(channel(16)<<16)
 }
 function raster(a,b,d,color){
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
 for(let j=y*w+left,end=y*w+right;j<end;j++,z+=step)if(z>depth[j]){depth[j]=z;pixels[j]=behind?blend(behind[j],color):color}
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
 for(let j=2;j<poly.length;j++)raster(poly[0],poly[j-1],poly[j],color)
 }}
 if(g.catalog){
 const model=new Batch()
 model.tube([0,-.18,0],[0,-.04,0],1,1,ink,24)
 model.ring(0,-.03,0,.93,.055,cyan,32)
 actor(model,p,g.time,true)
 collect(model.a);c.putImageData(this.frame,0,0);return
 }
 collect(this.static);let b=new Batch();if(!menu){if(p.alive&&(g.state==="drop"||g.boom>1.3))actor(b,p,g.time,true);for(let bot of g.bots)if(bot.alive&&hypot(bot.x-p.x,bot.z-p.z)<45)actor(b,bot,g.time,false);for(let l of g.loot)if(hypot(l.x-p.x,l.z-p.z)<55)drawLoot(b,l,g.time);for(let s of g.structures)buildMesh(b,s);for(let e of g.effects)b.tube([e.from.x,e.from.y,e.from.z],[e.to.x,e.to.y,e.to.z],.055,.025,e.color,4);if(g.state==='drop'){let y=p.y+3.5;for(let i=0;i<10;i++){let a=i/10*2*PI,d=(i+1)/10*2*PI;b.tri([p.x,y+1.1,p.z],[p.x+2.8*cos(a),y,p.z+2.8*sin(a)],[p.x+2.8*cos(d),y,p.z+2.8*sin(d)],i%2?[.20,.81,.96]:[.92,.97,1],1);}}}
 let r=g.storm;for(let i=0;i<72;i++){let a=i/72*PI*2,d=(i+1)/72*PI*2,x=sin(a)*r,z=cos(a)*r,X=sin(d)*r,Z=cos(d)*r,y=ground(x,z)+.15,Y=ground(X,Z)+.15;b.quad([x,y,z],[X,Y,Z],[X,Y+.32,Z],[x,y+.32,z],[.72,.32,1],1);b.quad([x,y+5,z],[X,Y+5,Z],[X,Y+5.16,Z],[x,y+5.16,z],[.88,.52,1],1);if(i%3===0)b.tube([x,y,z],[x,y+7,z],.10,.10,[.69,.39,.98],4)}collect(b.a)
 const ghost=!menu&&hologram(g)
 if(ghost){
 if(this.back?.length!==pixels.length)this.back=new Uint32Array(pixels.length)
 behind=this.back;behind.set(pixels);collect(ghost)
 }
 c.putImageData(this.frame,0,0)
 }
}
