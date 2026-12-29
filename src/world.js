export function landscape(){
 const stage=document.querySelector('#stage')
 const sky=document.createElement('div')
 sky.id='valley'
 stage.prepend(sky)
 const haze=document.createElement('div')
 haze.id='mist'
 sky.after(haze)
 return (time,distance)=>{
  sky.style.transform='translate3d('+(-3*Math.sin(distance*.023+time*.055))+'%,0,0)'
  haze.style.transform='translate3d('+(-((distance*1.7+time*1.2)%100))+'vw,0,0)'
 }
}
