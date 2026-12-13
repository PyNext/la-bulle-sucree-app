import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {slideTiming,lockAxis,slideDirection,dragOffset,offscreenOffset} from '../src/swipe.mjs';
test('noise and vertical scrolling do not become a swipe',()=>{
 assert.equal(lockAxis(5,3),null);assert.equal(lockAxis(12,40),'y');assert.equal(lockAxis(-52,12),'x');
 assert.equal(slideDirection(-68,66,100),0);
});
test('both deliberate directions and quick flicks work; a short slow gesture cancels',()=>{
 assert.equal(slideDirection(-100,8,400),1);assert.equal(slideDirection(82,9,420),-1);
 assert.equal(slideDirection(-35,9,120),1);assert.equal(slideDirection(-35,9,401),0);
});
test('the outgoing target stays farther in the direction of the drag on every mobile width',()=>{
 for(const width of [280,320,375,390,430,800]){
  for(const d of [-1,1]){
    const dragged=dragOffset(-d*990,width),exit=offscreenOffset(d,width);
    assert.equal(Math.sign(exit),Math.sign(dragged));assert(Math.abs(exit)>Math.abs(dragged));
  }
 }
});
test('the incoming Bézier cannot overshoot either end and the idle phase follows animation completion',()=>{
 const css=readFileSync(new URL('../src/app.css.txt',import.meta.url),'utf8');
 const rule=css.match(/\.bs-sw\.in\{animation:bsSlideIn [^;]*cubic-bezier\(([^)]*)\) both;/);
 assert(rule);
 const n=rule[1].split(',').map(Number);
 assert(n.every(x=>x>=0&&x<=1));assert(n[1]<=n[3]);
 for(let i=0,last=0;i<=100;i++){
   const t=i/100, y=3*(1-t)**2*t*n[1]+3*(1-t)*t*t*n[3]+t**3;
   assert(y>=last&&y<=1);last=y;
 }
 assert(slideTiming.leave+16+slideTiming.enter<slideTiming.settle);
 assert(slideTiming.wave<slideTiming.settle);
});
