import {loop,resize,aspect,canvas,model,heightAt} from './render.js'
import {landscape} from './world.js'
import {chick} from './bird.js'
import {newRun,flap,advance,stepSize} from './flight.js'
import {course} from './gates.js'
const $=id=>document.getElementById(id)
const bg=landscape(),hero=chick(),drawGates=course()
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
const lerp=(a,b,v)=>a+(b-a)*v
function read(key){try{return localStorage.getItem('flaprush.'+key)}catch{return null}}
function write(key,val){try{localStorage.setItem('flaprush.'+key,val)}catch{}}
let best=Number(read('best'))||0,muted=read('muted')==='1',audio
$('best').textContent=best
function icon(id,name,label){
 const el=$(id)
 el.querySelector('use').setAttribute('href','#'+name)
 if(label){el.setAttribute('aria-label',label);el.title=label}
}
function unlock(){
 if(muted)return
 try{
  if(!audio)audio=new(window.AudioContext||window.webkitAudioContext)()
  if(audio.state==='suspended')audio.resume()
 }catch{}
}
function chirp(from,to,span,vol=.08,type='sine'){
 if(!audio||muted)return
 const sound=audio.createOscillator(),env=audio.createGain(),t=audio.currentTime
 sound.type=type
 sound.frequency.setValueAtTime(from,t);sound.frequency.exponentialRampToValueAtTime(to,t+span)
 env.gain.setValueAtTime(.001,t);env.gain.exponentialRampToValueAtTime(vol,t+.012)
 env.gain.exponentialRampToValueAtTime(.001,t+span)
 sound.connect(env).connect(audio.destination)
 sound.start();sound.stop(t+span+.01)
}
const showSound=()=>icon('audio',muted?'silent':'sound',muted?'Enable sound':'Mute sound')
showSound()
$('audio').onclick=()=>{
 muted=!muted;write('muted',muted?1:0);showSound();unlock();chirp(550,990,.13)
}
if(!document.fullscreenEnabled)$('screen').style.display='none'
$('screen').onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen()
 else await document.documentElement.requestFullscreen()}
 catch{$('screen').style.display='none'}
}
document.addEventListener('fullscreenchange',()=>{
 const full=!!document.fullscreenElement
 icon('screen',full?'collapse':'expand',full?'Exit fullscreen':'Enter fullscreen')
 resize()
})
const pool=Array.from({length:34},(_,i)=>{
 const mesh=model('Trail',null,30,b=>b(0,0,0,1,1,1,i<17?0xffffff:i%2?0xffd32b:0xff9423))
 mesh.setEnabled(false)
 return {mesh,life:0}
})
function particle(x,y,vx,vy,duration,size,bright=false,stretch=1){
 const p=pool.slice(bright?17:0,bright?34:17).find(p=>p.life<=0)
 if(!p)return
 p.mesh.setEnabled(true)
 p.mesh.position.set(x,y,.85)
 Object.assign(p,{life:duration,duration,size,vx,vy,stretch,spin:stretch>1?0:Math.random()*6-3})
 p.mesh.rotation.set(0,0,0)
}
function burst(x,y){
 for(let i=0;i<14;i++){
   const a=i*Math.PI/7,sp=2+Math.random()*3.7
   particle(x,y,Math.cos(a)*sp,Math.sin(a)*sp,.27+Math.random()*.28,.07+Math.random()*.12,true)
 }
}
function clear(){for(const p of pool){p.life=0;p.mesh.setEnabled(false)}}
let f=newRun(),mode='home',prev=0,clock=1.2,acc=0,pulse=0,trail=0,hitTime=0,originalBest=best
let scale=1,playerX=0,viewWidth=0
function fit(){
 resize()
 viewWidth=heightAt(0)*aspect
 playerX=-Math.min(5.6,viewWidth*.205)
 scale=clamp(aspect/.99,.56,1)
}
fit()
window.addEventListener('resize',fit)
const setMode=m=>{mode=m;document.body.dataset.mode=m}
function home(){
 f=newRun();setMode('home');clear()
}
function start(){
 f=newRun();originalBest=best;hitTime=0;acc=0;trail=0
 $('score').textContent='0';clear();setMode('run')
 jump()
}
function jump(){
 unlock();flap(f);pulse=1
 chirp(310,730,.118,.06,'triangle')
}
function crash(){
 setMode('hit')
 burst(hero.pivot.position.x,hero.pivot.position.y)
 chirp(235,52,.31,.14,'triangle')
 canvas.animate([{filter:'brightness(1.48)'},{filter:'none'}],{duration:170})
}
function dialog(paused){
 $('title').textContent=paused?'PAUSED':'GAME OVER'
 $('total').textContent=f.score
 $('record').textContent=best
 $('note').textContent=paused?'Each gate and coin is worth 1 point':(f.score>originalBest?'New best!  ':'')+f.passed+(f.passed===1?' gate':' gates')+'  •  '+f.coins+(f.coins===1?' coin':' coins')
 icon('again',paused?'triangle':'redo')
 $('again').querySelector('span').textContent=paused?'RESUME':'RETRY'
 setMode(paused?'paused':'end')
}
function pause(){
 if(mode==='run')dialog(true)
 else if(mode==='paused'){prev=performance.now()/1000;setMode('run');unlock()}
}
function action(){
 if(mode==='run')jump()
 else if(mode==='home'||mode==='end')start()
 else if(mode==='paused')pause()
}
$('play').onclick=action
$('stop').onclick=pause
$('again').onclick=action
$('home').onclick=home
canvas.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0)return
 e.preventDefault()
 if(mode==='home'||mode==='run')action()
})
window.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey)return
 if(['Space','ArrowUp','KeyW','KeyP','Escape','Enter'].includes(e.code)){
   if((e.code==='Enter'||e.code==='Space') && e.target.tagName==='BUTTON')return
   e.preventDefault()
   if(e.repeat)return
   if(e.code==='KeyP'||e.code==='Escape')pause()
   else action()
 }
})
for(const b of document.querySelectorAll('button'))b.addEventListener('click',()=>b.blur())
window.addEventListener('blur',()=>{if(mode==='run')pause()})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='run')pause()})
function scored(kind,x,y){
 if(f.score>best){
   best=f.score;write('best',best);$('best').textContent=best
 }
 $('score').textContent=f.score
 $('score').animate([{transform:'translateX(-50%) scale(1.22)',color:'#ffe42d'},{transform:'translateX(-50%) scale(1)',color:'#fff'}],{duration:205})
 if(kind==='coin'){
   burst(playerX+x*scale,y*scale)
   chirp(1000,1820,.15,.075)
 }else chirp(610,875,.117,.064)
}
loop(now=>{
 const dt=prev?clamp(now-prev,0,.05):0;prev=now
 if(mode==='paused'||mode==='end')return
 const idle=mode==='home'
 clock+=dt;pulse=Math.max(0,pulse-dt*5.5)
 if(mode==='run'){
   acc+=dt
   while(acc>=stepSize){
    acc-=stepSize
    advance(f,6.12/scale,-6.8/scale,scored)
    if(f.hit){crash();break}
   }
 }else if(mode==='hit'){
   hitTime+=dt
   if(hitTime>=.44)dialog(false)
 }
 const blend=idle?0:1-Math.pow(1-Math.min(f.time/.43,1),3)
 bg(clock,f.scroll*scale,blend)
 drawGates(f,playerX,scale,clock,viewWidth)
 const size=lerp(Math.min(1.46,aspect*1.82),.427*scale,blend)
 const x=playerX*blend
 const y=lerp(.55+.12*Math.sin(clock*3.7),f.y*scale,blend)+hitTime*(2.8-11*hitTime)
 hero.pivot.position.set(x,y,0);hero.pivot.scaling.setAll(size)
 hero.bird.rotation.y=lerp(.8+.084*Math.sin(clock*1.45),1.22,blend)
 const tilt=lerp(.024*Math.sin(clock*3.5),clamp(f.vy*.067,-.69,.4),blend)
 hero.pivot.rotation.z=lerp(hero.pivot.rotation.z,tilt,1-Math.exp(-14*dt))-hitTime*.22
 hero.animate(clock,!idle,pulse)
 for(const p of pool){
   if(p.life<=0)continue
   p.life-=dt
   if(p.life<=0){p.mesh.setEnabled(false);continue}
   p.mesh.position.x+=p.vx*dt;p.mesh.position.y+=p.vy*dt
   p.mesh.rotation.z+=p.spin*dt
   const w=p.size*Math.sqrt(p.life/p.duration)
   p.mesh.scaling.set(w*p.stretch,w,w)
 }
 trail-=dt
 if(trail<0&&!f.hit){
   trail=idle?.116:.052
   const r=Math.random()
   particle(x-size*(idle?1.48:1.04),y+size*(idle?(r-.54)*1.2:(r-.5)*.43),idle?-3.1:-4.26*scale,(r-.5)*.42,idle?.69:.37,idle?.068+Math.random()*.075:.082*scale,false,idle&&r>.55?4.2:1)
 }
})
