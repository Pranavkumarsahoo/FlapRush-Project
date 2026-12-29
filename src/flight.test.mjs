import {newRun,flap,advance,stepSize} from './flight.js'
import assert from 'node:assert/strict'
import test from 'node:test'

function fly(f,n,handler=()=>{}) {
 for(let i=0;i<n&&!f.hit;i++)advance(f,6.12,-6.8,handler)
}
test('no input after takeoff eventually hits floor',()=>{
 let f=newRun();flap(f);fly(f,300)
 assert.equal(f.hit,true);assert.equal(f.score,0);assert.ok(f.y< -6.4)
})
test('a flap has a predictable apex and is repeatable midair',()=>{
 const f=newRun();flap(f);fly(f,38)
 assert.ok(Math.abs(f.y-1)<.03)
 flap(f);fly(f,38)
 assert.ok(Math.abs(f.y-1.97)<.03)
})
test('a gate and coin count once each',()=>{
 const f=newRun(()=>.6), events=[]
 for(let i=0;i<4;i++){
  flap(f);fly(f,75,kind=>events.push(kind))
 }
 assert.deepEqual(events,['coin','gate'])
 assert.equal(f.score,2);assert.equal(f.passed,1);assert.equal(f.coins,1)
 assert.ok(!f.hit)
})
test('a missed coin does not prevent passing the gate',()=>{
 const f=newRun();fly(f,1)
 f.scroll=f.course[0].x+.85;f.y=f.course[0].center+.98;fly(f,12)
 assert.equal(f.score,1);assert.equal(f.passed,1);assert.equal(f.coins,0)
})
test('both upper and lower walls end the run',()=>{
 for(const sign of [-1,1]){
   const f=newRun();fly(f,1)
   f.scroll=f.course[0].x-1.21;f.y=f.course[0].center+sign*1.9;fly(f,1)
   assert.ok(f.hit)
 }
})
test('50 randomized courses, 100 gates each, feasible with flap-only flight',()=>{
 for(let seed=1;seed<=50;seed++){
   let n=seed
   const f=newRun(()=>((n=(1664525*n+1013904223)>>>0)/4294967296))
   flap(f)
   for(let i=0;i<240/stepSize&&f.passed<100&&!f.hit;i++){
     fly(f,1)
     const g=f.course.find(g=>!g.scored)
     if(f.y<g.center-.43&&f.vy<-.22)flap(f)
   }
   assert.equal(f.passed,100)
   assert.ok(f.course.length<=15)
   assert.equal(f.score,f.coins+f.passed)
 }
})
