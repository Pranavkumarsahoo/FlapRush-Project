import {group,model,locate,heightAt,aspect} from './render.js'
let seed=934234
const rand=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296)
const pick=a=>a[Math.floor(rand()*a.length)]
const bark=0x8e4927
const sod=[0x76d426,0x3ab431,0x53c02d,0x58bf1c,0xa9ed39,0x297834]
const cloud=[0xffffff,0xe9f9ff,0xf2fcff,0xdceeff,0xffffff,0xc4ebff]
function oak(b,x,z,s,y=0){
 const f=(a,c,d,w,h,l,color,i)=>b(x+a*s,y+c*s,z+d*s,w*s,h*s,l*s,color,i)
 f(0,.025,0,1.55,.045,1.03,0x61bf20,6)
 f(0,.7,0,.42,1.45,.43,bark,7)
 f(-.26,1.04,0,.49,.2,.19,0x91421a,7)
 f(.46,1.33,.06,1.38,.71,1.35,0x188b43,8)
 f(-.41,1.58,.05,1.43,.94,1.55,0x3cb729,9)
 f(.31,1.99,0,1.43,1.04,1.51,0x62ce21,10)
 f(-.11,2.55,-.14,1.45,.64,1.34,0x83dc26,11)
 f(.39,2.49,.69,.57,.4,.35,0x96e124,12)
 f(-.57,1.95,.7,.77,.6,.48,0x72d128,12)
}
function pine(b,x,z,s){
 b(x,.54*s,z,.36*s,1.1*s,.35*s,bark,7)
 for(let j=0;j<3;j++)b(x,(.9+j*.54)*s,z,(1.53-j*.39)*s,.74*s,(1.53-j*.39)*s,[0x058653,0x16ac51,0x60ce37][j],8+j)
}
function flower(b,x,z,c,s){
 b(x,.18*s,z,.069*s,.4*s,.07*s,0x368d2b,14)
 b(x+.08*s,.18*s,z,.12*s,.11*s,.09*s,0x20a832,14)
 b(x,.44*s,z,.36*s,.17*s,.17*s,c,15)
 b(x,.44*s,z,.17*s,.36*s,.18*s,c,15)
 b(x,.44*s,z+.1*s,.13*s,.13*s,.08*s,0xffc01b,16)
}
function isle(side,kind,layer,fog){
 const n=model('Sky island',null,layer,b=>{
  const earth=[0x935022,0xad5b2e,0xb96c38,0x985125,0xc47c3d]
  b(0,-1.11,0,4.96,1.74,3.88,0x804624,1)
  b(.23,-2.15,-.02,3.67,.8,2.84,0x794338,0)
  b(-.14,-2.8,-.2,1.87,.88,1.55,0x653e36,0)
  for(let i=0;i<7;i++){
   const x=i*.7-2.1
   b(x,-1,1.94,.71,1.23,.18,pick(earth),2)
   b(x,-1.64,.74,.71,rand()*.9+.36,2.53,pick(earth),2)
   b(x,-.57,1.99,.69,.23+rand()*.45,.25,pick([0x3aa421,0x56b61f,0x79cf18]),4)
   if(rand()>.28)b(x+.15,-1.04-rand()*.57,2.04,.3,.32,.04,pick(earth),3)
  }
  b(0,-.26,0,5.17,.5,4.28,sod,5)
  for(let i=0;i<6;i++){
   const x=2.49*-side,z=(i-2.5)*.653
   b(x,-1.27,z,.13,1.28+rand()*.61,.65,pick(earth),2)
   b(x,-.55,z,.15,.14+rand()*.55,.56,0x329628,4)
  }
  if(kind===0){
   oak(b,.46,-.49,1.13)
   pine(b,-1.27,-.66,.78)
  }else if(kind===1){
   pine(b,-.06,-.58,1.21)
   pine(b,1.47,.15,.79)
   oak(b,-1.38,-.4,.59)
  }else{
   oak(b,-.36,-.25,.96);pine(b,1.2,-.45,.72)
  }
  for(let j=0;j<16;j++){
    const x=4.44*rand()-2.22,z=1.6*rand()+.24,w=.15+rand()*.4
    b(x,.016,z,w,.028,.25,rand()<.5?0x8fdb26:0xc7f741,12)
    if(j%3===0)b(x,w*.31,z,w*.27,w*.62,.13,0x6dc916,13)
  }
  for(let j=0;j<5;j++) flower(b,-1.99+j*.92+rand()*.32,.79+rand()*.99,[0xff4252,0xffffff,0xffcf11,0xff4879,0xfffbfc][j],.57+rand()*.45)
  if(kind!==2){
   const x=-1.32*side
   b(x,.018,1.77,.96,.052,.95,0x4ee6ff,17)
   b(x,-2.56,2.225,.96,5.14,.18,0x16b9ff,18)
   b(x-.27,-2.65,2.343,.2,5.26,.09,0x63e6ff,19)
   b(x+.27,-2.56,2.345,.16,5.11,.08,0x3ad1ff,19)
   b(x,-.06,2.25,1,.19,.24,0x99faff,20)
   b(x+.1,-.51,2.39,.11,.9,.028,0xc8fbff,20)
   b(x-.27,-1.67,2.4,.15,.68,.025,0xb9faff,20)
  }
  b(-side*2.98,-1.09,.28,.48,.52,.5,0x9d623a,4)
  b(-side*2.98,-.74,.28,.52,.22,.53,sod,5)
  b(-side*2.75,-1.96,-.04,.25,.27,.27,0x76463b,4)
 },fog)
 n.rotation.y=side*.32
 return n
}
function balloon(){
 const n=model('Balloon',null,4,b=>{
  const stripe=0xff3f39,white=0xfff8db
  const sizes=[.76,1.15,1.66,1.98,2.2,2.19,1.93,1.37]
  sizes.forEach((w,i)=>{
   let y=i*.32
   b(0,y,0,w,.321,w,stripe,1+i)
   for(const s of [-1,1]){
    for(const k of [1])b(s*w*.29,y,k*(w*.5+.01),w*.2,.324,.027,white,1.2+i)
    for(const k of [-1])b(k*(w*.5+.01),y,s*w*.29,.027,.326,w*.2,white,1.2+i)
   }
  })
  for(const x of [-.25,.25])for(const z of [-.25,.25])b(x,-.46,z,.046,.77,.046,0x703820)
  b(0,-.96,0,.69,.48,.62,0xa86428)
  b(0,-.79,0,.74,.098,.68,0xffb22d,1)
  b(0,-.14,0,.83,.18,.82,0xe89518,1)
 },.08)
 n.rotation.y=-.45
 return n
}
export function landscape(){
 const clouds=[],islands=[],far=[],air=balloon()
 for(let j=0;j<23;j++){
   const near=j<5
   let c=model('Cloud',null,near?3:j>16?3:1,b=>{
    b(0,0,0,4.2,.57,1.4,cloud)
    b(-.41,.43,0,1.84,.6+rand()*.68,1.34,cloud,1)
    b(.79,.29,0,.94,.69,1.42,cloud,2)
    b(-1.65,.19,.14,.86,.63,1.18,cloud,1)
    b(1.55,-.06,.41,1.72,.42,1.05,cloud,2)
    b(-.4,-.21,.51,2.28,.41,1.11,cloud,2)
   },near?.035:.25)
   c.rotation.y=rand()*.58-.29
   const [u,v,s]=[[.02,.168,.077],[.962,.258,.07],[.178,.449,.044],[.755,.54,.04],[.61,.06,.03]][j]||[rand()*1.4-.2,j>16?.94+rand()*.13:.60+rand()*.16,.063+rand()*.09]
   clouds.push({c,u,v,s,z:near?-28:-68})
 }
 for(let i=0;i<10;i++){
   const c=model('Cloud bank',null,3,b=>{
     b(0,-1,0,4.34,2,1.9,cloud)
     b(.13,.24,0,2.42,.84,1.24,cloud,2)
     b(.61,.71,.03,1.17,.5,1.21,cloud,3)
   },.29)
   clouds.push({c,u:(i+.5)*.17-.35,v:.956+rand()*.084,s:.068+rand()*.035,z:-32})
 }
 for(let i=0;i<30;i++){
   const m=model('Highlands',null,2,b=>{
    b(0,-8,0,4.9,16,4,0x3999be)
    b(.05,-.21,0,5.05,.69,4.23,0x1dbd7e,1)
    b(.4,.47,.13,2.31,1.02,2.4,0x48c798,2)
    if(rand()<.6)pine(b,-.74,.41,.86)
   },.65+rand()*.23)
   m.rotation.y=rand()-.5
   far.push({m,v:.66+rand()*.26,u:(i+.5)/30*1.6-.3,s:.032+rand()*.039})
 }
 for(const [u,v,s,z,kind,side] of [[.058,.68,.083,-5,0,-1],[.946,.719,.094,-4,1,1],[.278,.548,.025,-21,2,-1],[.782,.45,.03,-22,0,1],[.704,.815,.019,-30,2,1],[-.34,.64,.056,-12,2,-1],[1.29,.69,.07,-10,1,1]]){
  const n=isle(side,kind,z>-9?10:6,z>-9?0:z>-16?.18:.32)
  islands.push({u,v,z,s,n})
 }
 const banks=[]
 for(const side of [-1,1]){
  const b=model('Meadow',null,12,f=>{
   f(0,-.43,0,6.36,.86,4.9,sod)
   f(-side*2.22,-.7,1,3,.6,3.32,0x63ce23)
   for(let i=0;i<7;i++){
    const x=-side*(i*.65-1.58),z=rand()*2.8-1
    f(x,.19,z,.68,.46,.54,pick([0x58bd1b,0x37a928,0x70d620,0x89da21]),2)
    if(i%2)flower(f,x+.15,z+.29,i===3?0xff4d56:0xffffff,1.34)
   }
   for(let i=0;i<17;i++)f(rand()*5-2.5,.024,rand()*4-2,.35,.045,.34,0x8fda22,1)
  })
  b.rotation.y=side*.42;banks.push([b,side])
 }
 const wrap=(v,m)=>v-m*Math.floor((v+(m-1)/2)/m)
 return function landscapeStep(t,distance,blend){
  const ratio=Math.min(1,aspect/1.33)
  const shift=distance/aspect
  for(const {u,v,s,z,c} of clouds)
    locate(c,wrap(u+Math.sin(t*.23+u*7)*.014-shift*.0035,1.7),v+(aspect<.94&&z===-28&&v<.33?-.055:0),z,s*heightAt(z)*Math.max(.52,ratio))
  for(const {u,v,s,m} of far)
    locate(m,wrap(u-shift*.005,1.6),v+blend*.053,-49,s*heightAt(-49)*Math.max(.65,ratio))
  for(const {n,u,v,s,z} of islands){
    const close=z>-9
    const x=wrap(u-shift*(close?.034:.013)+(aspect<.88&&!close?(u<.5?-.073:.082):0),2)
    locate(n,x,v+.006*Math.sin(t*1.16+u*16)+blend*(close?.24:.11),z,s*heightAt(z)*Math.max(.28,ratio)*(1-blend*.22))
  }
  for(const [b,side] of banks)locate(b,.5+side*.477,.935+blend*.38,-1,heightAt(-1)*.091*ratio)
  locate(air,wrap(.18-shift*.008,1.6),(aspect<.94?.36:.306)+.011*Math.sin(t*.96),-15,heightAt(-15)*.036*Math.max(.56,ratio))
  air.rotation.y=.5+.14*Math.sin(t*.61)
 }
}
