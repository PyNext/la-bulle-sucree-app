import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {packContents,packWords,packPhoto} from '../src/packaging.mjs';

test('neuf parfums, 500 ml et 1 L unitaires, 6 L en exactement deux pots de 3 L',()=>{
 assert.equal(Object.keys(packWords).length,9);
 for(const id of Object.keys(packWords)){
   for(const format of ['500ml','1l','6l']){
     const items=packContents(format,id);
     assert.deepEqual(items.map(p=>p.format),format==='6l'?['3l','3l']:[format]);
     for(const p of items)assert.ok(existsSync(new URL('../assets/'+packPhoto(p.id,p.format).image,import.meta.url)));
   }
 }
 assert.deepEqual(packContents('6l','oreo','vanille'),[{id:'oreo',format:'3l'},{id:'vanille',format:'3l'}]);
});
