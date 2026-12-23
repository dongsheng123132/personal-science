import test from 'node:test';
import assert from 'node:assert/strict';
import {readFrames,measure,fileLimit} from './frame-table.mjs';

const header='frame_1based,pts_s,from_first_s,marked,jpeg';
const rows=['1,10,0,0,','2,10.02,0.019999999999999574,1,Frame-00002.jpg','3,10.42,0.41999999999999993,1,','4,10.44,0.44,0,'];
const csv=[header,...rows].join('\n');
const close=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-10);

test('offset and variable frame intervals are preserved',()=>{
 const {times,marks}=readFrames('\uFEFF'+csv.replaceAll('\n','\r\n')+'\r\n');
 assert.deepEqual(marks,[2,3]);
 assert.deepEqual(times,[10,10.02,10.42,10.44]);
 const {seconds,later,speed,next}=measure(times,...marks,50);
 close(seconds,0.4);close(later,0.42);close(speed,1.25);close(next,0.5/0.42);
});
test('unmarked tables, timing only and final frame',()=>{
 const {times,marks}=readFrames(`${header}\n1,0,0,0,\n2,2e-2,0.02,0,`);
 assert.deepEqual(marks,[]);
 assert.deepEqual(measure(times,1,2,null),{seconds:0.02,later:null,speed:null,next:null});
 assert.equal(measure(times,1,2,1).speed,0.5);
 assert.equal(measure([0,1,2],1,2,null).next,null);
});
test('reject wrong table, non-contiguous rows, invalid dates and malformed cells',()=>{
 for(const invalid of ['3,11,1,1,','2,10,0,1,','2,9,-1,1,','2,11,1,2,','2,11,1,1,other.jpg','2,11,1,1','2,11,1,1,,','2,11,0.5,1,','2,NaN,1,0,','2,Infinity,1,0,','2,1e900,1e900,0,','2,11,,0,','2,0xb,1,1,']){
  assert.throws(()=>readFrames([header,rows[0],invalid].join('\n')),/第 2 帧/);
 }
 for(const text of ['',header,header+'\n'+rows[0],csv.replace('pts_s','sample_s'),csv.replace('10,0,','10,1e-7,'),`${header}\n1,-1e308,0,0,\n2,1e308,1e308,0,`])assert.throws(()=>readFrames(text));
});
test('reject oversized input',()=>{
 assert.throws(()=>readFrames('x'.repeat(fileLimit+1)),/2 MB/);
 assert.throws(()=>readFrames(header+'\n1,0,0,0,'.repeat(30001)),/30000/);
});
test('reject invalid frame pairs, distances and non-finite output',()=>{
 for(const [a,b] of [[0,2],[1,4],[2,2],[3,1],[1.5,3],[1,NaN],[NaN,2]])assert.throws(()=>measure([0,1,2],a,b,50));
 for(const cm of [NaN,0,-1,Infinity,Number.MIN_VALUE])assert.throws(()=>measure([0,1],1,2,cm));
 assert.throws(()=>measure([0,Number.MIN_VALUE],1,2,100));
});
