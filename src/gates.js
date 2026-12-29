import {model,group} from './render.js'
function column(parent,up){
 const rock=[0x347984,0x236071,0x1e566c,0x236c74,0x6eb8ac,0x214359]
 const edge=[0x80b8ab,0x487776,0x518484,0x4d7786,0xc2e2b6,0x325f67]
 const lime=[0x76cd22,0x3a9724,0x368f29,0x4ca72c,0xbef043,0x398325]
 const gold=[0xffbd19,0xdb6f0d,0xd07b10,0xab7207,0xffed61,0xcb620c]
 let sign=up?1:-1
 return model(up?'Hanging ruins':'Garden ruins',parent,20,b=>{
   const stone=(x,y,z,w,h,d,c,o=0,r=0)=>b(x,y*sign,z,w,h,d,c,o,0,0,r)
   stone(0,7.54,0,1.29,13.4,1.12,rock,0)
   for(let i=0;i<16;i++){
    const y=1.38+i*.82
    stone(0,y,0,1.35,.785,1.17,i%3===1?0x40868a:0x478e8b,1)
    stone(-.51,y,.59,.14,.774,.055,0x6aa29d,2)
    stone(.44,y,.59,.24,.785,.02,0x307681,2)
    stone(i%2?.19:-.16,y-.18,.592,.23,.15,.028,0x397d81,2)
    if(i%4===2){
     stone(0,y,0,1.46,.31,1.28,edge,3)
     stone(0,y-.24,0,1.42,.126,1.24,0x2b5760,3)
    }
   }
   stone(0,.95,0,1.45,.24,1.23,0x244755,4)
   stone(0,.8,0,1.52,.15,1.28,gold,5)
   stone(0,.47,0,1.67,.55,1.38,edge,6)
   stone(0,.44,.694,1.42,.278,.04,0x44767a,7)
   stone(0,.46,.74,.465,.465,.105,0x285667,8,Math.PI/4)
   stone(0,.46,.808,.33,.33,.093,gold,9,Math.PI/4)
   stone(0,.46,.86,.165,.165,.042,0xfff48a,10,Math.PI/4)
   stone(0,.124,0,1.69,.251,1.42,lime,11)
   for(let j=0;j<3;j++){
    const x=[-.66,-.485,.6][j],size=[.54,.35,.67][j]
    stone(x,size*.5,.726,.164,size,.071,j===2?0x4db720:0x61bd21,12)
   }
   if(!up)for(const s of [-1,1]){
    stone(.53*s,-.067,.2,.078,.22,.104,0x6bd71a,13,.26*s)
    stone(.62*s,-.031,.22,.087,.144,.12,0x9de825,13,-.18*s)
   }
 })
}
function coin(parent){
 const colors=[0xffca11,0xe6890c,0xf6a109,0xffc119,0xfff281,0xf77908]
 return model('Gold coin',parent,25,b=>{
  for(let i=-1;i<=1;i++){
   b(0,i*.238,0,i?.52:.768,.26,.174,colors)
   b(0,i*.156,.089,i?.29:.49,.178,.026,0xf78c09,1)
  }
  b(0,0,.117,.218,.218,.06,0xfff568,2,0,0,Math.PI/4)
  b(-.155,.31,.105,.161,.055,.028,0xffffff,3)
 })
}
export function course(){
 const pool=[]
 return (f,x,scale,t,width)=>{
  let index=0
  for(const gate of f.course){
   const sx=x+scale*(gate.x-f.scroll)
   if(Math.abs(sx)>width/2+2) continue
   if(!pool[index]){
     const node=group('Gate')
     pool[index]={node,top:column(node,true),bottom:column(node,false),token:coin(node)}
   }
   const {node,top,bottom,token}=pool[index++]
   node.setEnabled(true);node.scaling.setAll(scale)
   node.position.set(sx,gate.center*scale,0)
   top.position.y=gate.half;bottom.position.y=-gate.half
   token.setEnabled(!gate.collected)
   token.rotation.y=Math.sin(4.6*t+gate.i)*1.14
   token.position.y=.055*Math.sin(5*t+gate.i)
  }
  for(let j=index;j<pool.length;j++)pool[j].node.setEnabled(false)
 }
}
