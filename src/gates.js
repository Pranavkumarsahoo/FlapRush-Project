import {model,group} from './render.js'
function column(parent,up){
 const sign=up?1:-1
 return model('Signal tower',parent,20,b=>{
  const plate=(x,y,z,w,h,d,c,o=0,r=0)=>b(x,sign*y,z,w,h,d,c,o,0,0,r*sign)
  plate(0,7,0,1.27,13,1.08,0x172128)
  for(let i=0;i<10;i++){
   const y=1.44+1.3*i
   plate(0,y,.54,1.18,1.26,.1,i%2?0x394246:0x414949,1)
   plate(0,y,.61,.78,.93,.06,0x222b30,2)
   for(const side of [-1,1]){
    plate(.61*side,y,.54,.13,1.29,.32,0x687070,3)
    plate(.35*side,y+.49,.68,.065,.065,.04,0x92948b,4)
   }
   for(let j=0;j<5;j++)plate(0,y-.25+j*.13,.65,.65,.047,.05,0x10171b,3)
  }
  plate(0,.47,0,1.62,.72,1.33,0x171e21,5)
  plate(0,.49,.67,1.5,.34,.05,0xb77529,6)
  for(let j=-2;j<=2;j++)plate(j*.28,.49,.71,.15,.39,.04,0x161c20,7,-.53)
  plate(0,.11,0,1.69,.22,1.44,0xff8c23,8)
  plate(0,.11,.73,1.59,.09,.04,0xffefbd,9)
 })
}
function coin(parent){
 return model('Gold ring',parent,25,b=>{
  for(let i=0;i<28;i++){
   const a=i*Math.PI/14
   b(.32*Math.cos(a),.32*Math.sin(a),0,.106,.085,.12,i<12?0xffde72:0xd38624,0,0,0,a)
  }
  b(0,0,0,.18,.18,.1,0xfff4b6,1,0,0,Math.PI/4)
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
