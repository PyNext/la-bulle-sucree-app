import test from 'node:test';
import assert from 'node:assert/strict';
import {lockAxis,slideDirection,dragProgress,wrapIndex,windowFor,glideStep,glideDuration} from '../src/swipe.mjs';
test('noise and vertical scrolling do not become a swipe',()=>{
 assert.equal(lockAxis(5,3),null);assert.equal(lockAxis(12,40),'y');assert.equal(lockAxis(-52,12),'x');
 assert.equal(slideDirection(-68,66,100),0);
});
test('both deliberate directions and quick flicks work; a short slow gesture cancels',()=>{
 assert.equal(slideDirection(-100,8,400),1);assert.equal(slideDirection(82,9,420),-1);
 assert.equal(slideDirection(-35,9,120),1);assert.equal(slideDirection(-35,9,401),0);
});
test('drag follows the full mobile width exactly and is clamped at the neighboring slide',()=>{
 for(const width of [280,320,375,390,430]){
  assert.equal(dragProgress(-width/2,width),-.5);assert.equal(dragProgress(width/4,width),.25);
  assert.equal(dragProgress(-width*2,width),-1);assert.equal(dragProgress(width*2,width),1);
 }
});
test('carousel wraps, and a direct pick substitutes only the chosen side',()=>{
 assert.deepEqual(windowFor(0,9),[8,0,1]);assert.deepEqual(windowFor(8,9),[7,8,0]);
 assert.deepEqual(windowFor(0,9,{side:1,index:6}),[8,0,6]);assert.deepEqual(windowFor(4,9,{side:-1,index:1}),[1,4,5]);
 assert.equal(wrapIndex(-1,9),8);
 assert.deepEqual(windowFor(0,9,{side:1,index:8}),[7,0,8]);
 assert.deepEqual(windowFor(8,9,{side:-1,index:0}),[0,8,1]);
});
test('a committed swipe cannot reverse or overshoot; only cancellations glide back',()=>{
 for(const [from,to] of [[-.27,-1],[.51,1],[0,-1],[0,1],[-.07,0],[.09,0]]){
   const dur=glideDuration(from,to);let prev=from;
   assert.equal(glideStep(from,to,0,dur),from);
   for(let ms=1;ms<=dur+6;ms++){
    const pose=glideStep(from,to,ms,dur);
    assert(pose>=Math.min(from,to)&&pose<=Math.max(from,to));
    assert(to>=from?pose>=prev:pose<=prev);
    prev=pose;
   }
   assert.equal(prev,to);
 }
});
test('recenter does not move the destination on screen, even for the wrap and a direct pick',()=>{
 for(const [current,next,d] of [[0,8,-1],[0,8,1],[8,0,1],[8,0,-1],[1,6,1],[5,1,-1]]){
   const before=windowFor(current,9,{index:next,side:d}).indexOf(next)-1;
   const after=windowFor(next,9).indexOf(next)-1;
   assert.equal(before-d,after);assert.equal(after,0);
 }
});
test('the color wave covers the viewport at commit and is outside it before the gesture',async()=>{
 const {glazeBox,glazePath,glazeEdge}=await import('../src/swipe.mjs');
 for(let x=0;x<=glazeBox.width;x+=5){
   assert(glazeEdge(0,x,21)<0);
   assert(glazeEdge(1,x)>glazeBox.height);
   let prior=glazeEdge(0,x);
   for(let i=1;i<=100;i++){const y=glazeEdge(i/100,x);assert(y>=prior-.45);prior=y;}
 }
 assert.match(glazePath(.5),/^M0,0 L390,0 L390,[\d.]+/);
});
test('ingredients arc independently and recenter without jumping on commit',async()=>{
 const {ingredientPose}=await import('../src/swipe.mjs');
 for(const direction of [-1,1]){
  const front=ingredientPose(direction*.5,-53),back=ingredientPose(direction*.5,37);
  assert(Math.abs(front.x-back.x)>40);
  assert(front.y<-25&&back.y<-15);
  assert(front.tilt*back.tilt<0);
  assert.deepEqual(ingredientPose(direction-direction,-53),ingredientPose(0,-53));
 }
});
test('the color wave starts later and continues after the pot settles',async()=>{
 const {glazePreview,glazeTiming,glazeTravel}=await import('../src/swipe.mjs');
 assert.equal(glazePreview(-.24),0);
 assert.equal(glazePreview(1),.24);
 assert.equal(glazeTravel(0,119),0);
 for(const from of [0,-.2,-.5,-1,.3,1]){
   const preview=glazePreview(from),{delay,duration}=glazeTiming(preview);
   assert.equal(glazeTravel(preview,0),preview);
   assert(glazeTravel(preview,Math.abs(from)===1?0:glideDuration(from,from>0?1:-1))<1);
   assert.equal(glazeTravel(preview,delay+duration),1);
   for(let ms=1;ms<=delay+duration;ms++) assert(glazeTravel(preview,ms)>=glazeTravel(preview,ms-1));
 }
});
