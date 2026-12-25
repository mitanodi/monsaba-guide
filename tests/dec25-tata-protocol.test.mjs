import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { stageImageFor, pickerOrder, emptyTeam, encodeTeam, decodeTeam, protocolEffect, ZOMBIE_PROTOCOLS } from '../team-builder/team-core.js';
const read = file => JSON.parse(fs.readFileSync(new URL('../'+file, import.meta.url), 'utf8'));
const db=read('data/tatari.json'), images=read('data/tata-images.json'), zr=read('data/zombie-rush/skills.json');
const byId=new Map(images.families.map(f=>[f.familyId,f]));
test('released rock and water families are selectable without speculative ratings',()=>{
  const expected={papitsu:['パピツ','ワンピツ','ペンシロング','ダックスカール'],sherupa:['シェルパ','パルーチェ','ソプラリア','オペラグーナ']};
  for (const [id,names] of Object.entries(expected)) {
    const family=db.families.find(f=>f.id===id);
    assert.deepEqual(family.evolutions.map(e=>e.name),names);
    assert(family.evolutions.every(e=>e.nameEn===null && e.nameZhHans===null));
    assert.equal(family.verification.implementation,'official-store-confirmed');
    assert.deepEqual(zr.byFamily[id].skills.map(s=>s.level),[3,5,7]);
    assert(!read('data/tier-ratings.json').overall.byFamily[id]);
    assert(pickerOrder(db.families,{tierData:read('data/tata-tier.json'),positionData:read('data/zombie-rush/position-tiers.json')},'zombie').some(f=>f.id===id));
    for(const stage of [1,2,3,4]) {
      const image=stageImageFor(family,stage,byId);
      if (id==='papitsu'&&stage===1) assert.equal(image.src,'/assets/official/tata/papitsu/t1-512.webp');
      else assert.equal(image,null,'do not mislabel a different evolution portrait');
    }
  }
  assert(!db.families.some(f=>f.familyName==='ゴルディ'));
});
test('protocol effects cover all 12 existing IDs and preserve sharing',()=>{
  assert.equal(Object.keys(ZOMBIE_PROTOCOLS).length,12);
  for (const key of Object.keys(ZOMBIE_PROTOCOLS)) for(const l of ['ja','en','zh-CN']) assert(protocolEffect(key,l));
  const team=emptyTeam(); team.protocols={1:'boss-focus',2:'water-ban'};
  const chips=read('data/zombie-rush/chips.json').chips;
  assert.deepEqual(decodeTeam(encodeTeam(team,db.families,chips),db.families,chips).protocols,team.protocols);
});
