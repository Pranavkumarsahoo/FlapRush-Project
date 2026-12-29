// Flight coordinates stay independent of device pixels and refresh rate.
export const stepSize=1/120
export function newRun(random=Math.random){
 const f={time:0,scroll:0,y:.05,vy:0,score:0,passed:0,coins:0,lastY:0,
    next:7.75,count:0,course:[],random,hit:false}
 return f
}
export function flap(f){ f.vy=6.18 }
export function advance(f,ceiling,floor,onScore){
 const dt=stepSize
 f.time+=dt
 f.vy=Math.max(f.vy-19.35*dt,-10)
 f.y+=f.vy*dt
 f.scroll+=dt*(4.05+Math.min(1.85,f.passed*.066))
 while(f.next<f.scroll+41){
   const i=f.count++
   let center=.48
   if(i>0){
    const range=1.83+Math.min(.92,i*.072)
    center=Math.max(-2.65,Math.min(2.65,f.lastY+(f.random()*2-1)*range))
    if(Math.abs(center-f.lastY)<.62)center+=center>0?-.99:.99
   }
   f.course.push({i,x:f.next,center,half:2.17-Math.min(.45,i*.017),collected:false,scored:false})
   f.next+=6.6+f.random()*.65
   f.lastY=center
 }
 while(f.course[0].x<f.scroll-45)f.course.shift()
 if(f.y>ceiling-.32 || f.y<floor+.32){f.hit=true;return}
 for(const g of f.course){
   let x=g.x-f.scroll,y=f.y-g.center
   if(Math.abs(x)>1.3)continue
   if(Math.abs(x)<1.22 && Math.abs(y)>g.half-.34){ f.hit=true;return }
   if(!g.collected && x*x+y*y<.76*.76){
     g.collected=true;f.coins++;f.score++;onScore('coin',x,g.center)
   }
   if(!g.scored && x<-.98){
     g.scored=true;f.passed++;f.score++;onScore('gate',x,g.center)
   }
 }
}
