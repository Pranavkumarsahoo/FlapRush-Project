// Babylon.js drives both renderers. The canvas path projects the same box vertices
// for devices where neither WebGL 2 nor WebGL 1 is enabled.
import {Engine} from '@babylonjs/core/Engines/engine.js'
import {NullEngine} from '@babylonjs/core/Engines/nullEngine.js'
import {Scene} from '@babylonjs/core/scene.js'
import {Vector3,Matrix} from '@babylonjs/core/Maths/math.vector.js'
import {Color4} from '@babylonjs/core/Maths/math.color.js'
import {FreeCamera} from '@babylonjs/core/Cameras/freeCamera.js'
import {TransformNode} from '@babylonjs/core/Meshes/transformNode.js'
import {Mesh} from '@babylonjs/core/Meshes/mesh.js'
import {VertexData} from '@babylonjs/core/Meshes/mesh.vertexData.js'
import {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial.js'

export let canvas = document.querySelector('#world')
let engine,ctx,material
const opts = {alpha:true,antialias:true,premultipliedAlpha:true,stencil:false}
try {
 const gl=canvas.getContext('webgl2',opts)||canvas.getContext('webgl',opts)
 if(gl) engine = new Engine(canvas,true,opts)
} catch(e){console.warn(e)}
if(!engine){
 ctx=canvas.getContext('2d')
 if(!ctx){
  const safe=canvas.cloneNode()
  canvas.replaceWith(safe);canvas=safe;ctx=canvas.getContext('2d')
 }
 engine=new NullEngine({renderWidth:1000,renderHeight:1000})
}
const scene=new Scene(engine)
scene.useRightHandedSystem=true
scene.clearColor=new Color4(0,0,0,0)
const camera=new FreeCamera('Side view',new Vector3(0,2.7,18),scene)
camera.setTarget(Vector3.Zero())
camera.minZ=0.5
camera.maxZ=180
camera.fov=2*Math.atan(.35)
camera.inputs.clear()
scene.activeCamera=camera
const view=camera.getViewMatrix(true), projection=Matrix.Identity()
export let aspect=1
export const heightAt=z=>.7*(18-z)*Math.hypot(1,.15)
export function locate(n,u,v,z,scale=1){
 const h=heightAt(z), dy=(.5-v)*h/(1/Math.hypot(1,.15)+(.5-v)*.7*.15/Math.hypot(1,.15))
 n.position.set((u-.5)*(h-.104*dy)*aspect,.15*z+dy,z)
 n.scaling.setAll(scale)
 return n
}
export function resize(){
 const w=canvas.clientWidth,h=canvas.clientHeight
 const factor=Math.min(2,devicePixelRatio,Math.sqrt((ctx?2200000:3600000)/(w*h)))
 aspect=w/h
 if(ctx){canvas.width=Math.round(w*factor);canvas.height=Math.round(h*factor)}
 else engine.setSize(Math.round(w*factor),Math.round(h*factor))
 Matrix.PerspectiveFovRHToRef(camera.fov,aspect,camera.minZ,camera.maxZ,projection)
}
resize()
if(!ctx){
 material=new ShaderMaterial('Brushed steel',scene,{
 vertexSource:`
 precision highp float;
 attribute vec3 position;
 attribute vec4 color;
 uniform mat4 worldViewProjection;
 varying vec4 v; varying vec3 local;
 void main(){
   gl_Position = worldViewProjection * vec4(position, 1.0);
   v = color; local = position;
 }`,
 fragmentSource:`
 precision highp float;
 varying vec4 v; varying vec3 local;
 void main(){
   
   vec2 uv = local.xy + local.z * vec2(.72,.23);
   float grit = fract(sin(dot(floor(uv*103.),vec2(12.9898,78.233)))*43758.5453);
   float streak = sin(uv.x*97.+sin(uv.y*2.))*sin(uv.x*43.);
   float light = .94 + .22*grit + .08*streak + .24*uv.x;
   vec3 steel = v.rgb*light + vec3(.14,.085,.03)*pow(max(uv.x*.8,0.),5.);
   gl_FragColor = vec4(mix(steel,v.rgb,step(.85,v.r)),1.0);
 }`
 },{attributes:['position','color'],uniforms:['worldViewProjection']})
 material.backFaceCulling=false
}
const batches=[]
export function group(name,parent,x=0,y=0,z=0){
 const n=new TransformNode(name,scene)
 if(parent)n.parent=parent
 n.position.set(x,y,z)
 return n
}
const corners=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]]
const faces=[[4,5,6,7],[0,4,7,3],[5,1,2,6],[1,0,3,2],[3,7,6,2],[0,1,5,4]]
function paint(color,face,fog){
 const c=Array.isArray(color)?color[face]||color[0]:color
 let rgb=[c>>16,(c>>8)&255,c&255]
 if(!Array.isArray(color)){
 const k=[1,.79,.86,.72,1.16,.62][face]
 rgb=rgb.map((x,i)=>Math.min(255,x*k+(face===4?[8,12,9][i]:face===0?0:[0,2,15][i])))
 }
 return rgb.map((x,i)=>Math.round(x*(1-fog)+[178,231,255][i]*fog))
}
export function model(name,parent,layer,build,fog=0){
 const n=group(name,parent),boxes=[]
 const vd=new VertexData(),p=[],ix=[],colors=[]
 function box(x,y,z,w,h,d,color,order=0,rx=0,ry=0,rz=0){
  const rot=Matrix.RotationYawPitchRoll(ry,rx,rz)
  const pts=corners.map(([a,b,c])=>{
   const v=Vector3.TransformCoordinates(new Vector3(w*a/2,h*b/2,d*c/2),rot)
   return [v.x+x,v.y+y,v.z+z]
  })
  const paints=faces.map((f,i)=>paint(color,i,fog))
  if(ctx) boxes.push({pts,paints:paints.map(c=>'rgb('+c.join(',')+')'),order,x,y,z})
  else faces.forEach((face,i)=>{
   const off=p.length/3
   for(const j of face){p.push(...pts[j]);colors.push(...paints[i].map(v=>v/255),1)}
   ix.push(off,off+1,off+2,off,off+2,off+3)
  })
 }
 build(box)
 if(ctx)batches.push({n,layer,boxes})
 else {
   const mesh=new Mesh(name+' geometry',scene)
   mesh.parent=n
   vd.positions=p;vd.indices=ix;vd.colors=colors;vd.applyToMesh(mesh)
   mesh.material=material
   mesh.isPickable=false
 }
 return n
}
const vp=Matrix.Identity(),mvp=Matrix.Identity(),mv=Matrix.Identity()
const X=new Float64Array(8),Y=new Float64Array(8)
function drawBoxes(){
 const W=canvas.width,H=canvas.height
 ctx.clearRect(0,0,W,H);ctx.lineWidth=.62
 view.multiplyToRef(projection,vp)
 const ordered=[]
 for(const b of batches){
  if(!b.n.isEnabled()) continue
  const world=b.n.computeWorldMatrix(true)
  world.multiplyToRef(view,mv)
  const q=mv.m
  b.depth=q[14];b.world=world
  ordered.push(b)
 }
 ordered.sort((a,b)=>a.layer-b.layer||a.depth-b.depth)
 for(const b of ordered){
  b.world.multiplyToRef(vp,mvp)
  const m=mvp.m
  for(const f of b.boxes)f.depth=-(f.x*m[3]+f.y*m[7]+f.z*m[11])
  b.boxes.sort((a,b)=>a.order-b.order||a.depth-b.depth)
  for(const {pts,paints} of b.boxes){
   let mask=15
   for(let j=0;j<8;j++){
     const a=pts[j],x=a[0],y=a[1],z=a[2],s=.5/(m[3]*x+m[7]*y+m[11]*z+m[15])
     const px=X[j]=W*(.5+(m[0]*x+m[4]*y+m[8]*z+m[12])*s)
     const py=Y[j]=H*(.5-(m[1]*x+m[5]*y+m[9]*z+m[13])*s)
     mask&=(px<0?1:px>W?2:0)|(py<0?4:py>H?8:0)
   }
   if(mask)continue
   for(let j=0;j<6;j++){
    const [a,c,d,e]=faces[j]
    if((X[c]-X[a])*(Y[d]-Y[a])>=(Y[c]-Y[a])*(X[d]-X[a]))continue
    ctx.fillStyle=ctx.strokeStyle=paints[j]
    ctx.beginPath();ctx.moveTo(X[a],Y[a]);ctx.lineTo(X[c],Y[c]);ctx.lineTo(X[d],Y[d]);ctx.lineTo(X[e],Y[e]);ctx.closePath()
    ctx.fill();ctx.stroke()
   }
  }
 }
}
export function loop(step){
 
 engine.runRenderLoop(()=>{
  if(document.hidden)return
  step(performance.now()/1000)
  if(ctx)drawBoxes()
  else scene.render()
 })
}
