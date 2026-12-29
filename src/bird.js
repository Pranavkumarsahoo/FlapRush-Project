import {model,group} from './render.js'
const lemon=[0xffdb19,0xffb708,0xffc01a,0xffa60b,0xfff475,0xfa790c]
const butter=[0xfff7ce,0xffde82,0xffdb84,0xffcf64,0xfff8cb,0xffb658]
const red=[0xff3942,0xd92231,0xe62328,0xe2202e,0xff7453,0xa41630]
const orange=[0xff8617,0xf85c0c,0xe85904,0xfa5e09,0xffbb21,0xd33611]
export function chick(){
 const pivot=group('Flight'),bird=group('Chick',pivot)
 const wing=[],eyes=[],ribbon=[]
 model('Tail',bird,40,b=>{
  b(0,-.24,-.86,.48,.19,.65,lemon,0,.26)
  b(.2,-.31,-.94,.28,.15,.58,orange,0,.13,.2)
 })
 for(const s of [-1,1]){
   model('Feet',bird,41,b=>{
    b(.38*s,-.85,.08,.21,.36,.21,0xf76711)
    b(.38*s,-.977,.19,.34,.16,.44,orange,1,-.17)
    b(.38*s,-.977,.39,.28,.13,.16,orange,2,-.17)
   })
   const w=group('Wing joint',bird,.7*s,-.12,-.12)
   wing.push(w)
   model('Feathers',w,s<0?49:39,b=>{
     b(s*.27,0,0,.64,.21,.78,butter,0)
     b(s*.65,0,-.11,.26,.2,.6,butter,1)
     b(s*.86,0,-.24,.2,.18,.36,butter,2)
     b(s*.27,.115,-.03,.48,.06,.52,0xffffff,3)
   })
 }
 model('Belly',bird,42,b=>{
   b(0,-.61,-.035,1.31,.49,1.17,lemon)
   b(0,-.68,.2,1.09,.34,.84,butter,1)
 })
 model('Scarf',bird,43,b=>{
  b(0,-.428,0,1.55,.226,1.39,red)
  b(-.64,-.455,-.62,.4,.31,.34,red,1)
 })
 for(let i=0;i<3;i++){
  const n=group('Scarf joint',i?ribbon[i-1]:bird,i?0:-.66,i?0:-.43,i?-.52:-.66)
  model('Ribbon',n,38-i,b=>b(0,0,-.256,.2,.221,.55,i===1?0xf02c2a:red))
  ribbon.push(n)
 }
 model('Head',bird,44,b=>{
   b(0,.227,0,1.54,1.12,1.4,lemon)
   b(0,.835,-.09,.38,.19,.45,lemon,1)
   b(-.02,1,-.27,.32,.19,.55,lemon,2,.34)
   b(.23,.92,-.12,.23,.19,.26,lemon,3,.22)
   for(const s of [-1,1]){
    b(.572*s,-.05,.712,.26,.106,.047,0xff8960,4)
    b(.762*s,-.05,.61,.034,.101,.18,0xff8353,4)
   }
 })
 for(const s of [-1,1]){
  const eye=model('Eye',bird,46,b=>{
   b(0,0,0,.226,.316,.074,[0x19203a,0x10132a,0x151735,0x17162e,0x413752,0x121427])
   b(-.043,.077,.044,.083,.085,.024,0xffffff,1)
   b(.05,-.059,.041,.042,.04,.019,0x8095ae,1)
  })
  eye.position.set(s*.434,.259,.72);eyes.push(eye)
 }
 model('Beak',bird,48,b=>{
  b(0,-.154,.85,.5,.122,.325,[0xff730d,0xe84d0b,0xff5c0e,0xce3a0a,0xfe8316,0xb63317])
  b(0,-.075,.886,.538,.064,.353,0x992b15,1)
  b(0,.032,.89,.624,.168,.43,orange,2)
  for(const s of [-1,1])b(.148*s,.118,.873,.068,.01,.05,0xef760a,3)
 })
 return {pivot,bird,animate(t,run,pulse){
   const a=run?.27+pulse*1.1-.58*Math.sin(t*19):.31+.58*Math.sin(6*t)
   wing[0].rotation.z=-a;wing[1].rotation.z=a
   wing[0].rotation.y=-.35;wing[1].rotation.y=.35
   for(let i=0;i<3;i++)ribbon[i].rotation.x=(i?0:.35)+.25*Math.sin(6*t-i*1.2)
   eyes.forEach(e=>e.scaling.y=t%4.5<.12?.09:1)
 }}
}
