import {heightAt} from './render.js'

// Each pose has a different shoulder height in the source atlas.
const poses=[[0,0,434],[1,0,434],[0,1,320],[1,1,320]]
export function eagle(){
 const sprite=document.createElement('div')
 sprite.id='eagle'
 document.querySelector('#world').after(sprite)
 let angle=0,phase=0,last=-1
 return (x,y,size,tilt,dt,run,pulse)=>{
  const pixels=innerHeight/(heightAt(0)-.104*y)
  const span=pixels*size*3.45
  angle+=(tilt-angle)*(1-Math.exp(-14*dt))
  phase+=dt*(run?2.3:1.2)
  if(pulse>.9)phase=0
  const frame=[0,1,2,3,3,2,2,2,2,1][Math.floor(phase*10)%10]
  const [col,row,anchor]=poses[frame]
  if(last!==frame){
   sprite.style.backgroundPosition=col*100+'% '+row*100+'%'
   last=frame
  }
  sprite.style.transform='translate('+x*pixels+'px,'+(-y*pixels/Math.hypot(1,.15))+'px) rotate('+(-angle)+'rad) scale('+span/640+') translate('+ (col?-305:-317)+'px,'+(-anchor)+'px)'
 }
}
