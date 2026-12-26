import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {countries,episodes,dialogue,phrases} from '../data/content.mjs';
import {backpackersArcMoods,backpackersInterludes} from '../data/backpackers-interludes.mjs';
import {renderBackpackersInterlude} from '../lib/backpackers-interlude.mjs';
const target = episodes.filter(e=>Object.hasOwn(backpackersArcMoods,e.countryId));
assert.equal(Object.keys(backpackersArcMoods).length,31);
assert.equal(target.length,332);
assert.equal(Object.keys(backpackersInterludes).length,332);
assert.equal(new Set(target.map(e=>e.id)).size,332);
const scenes=new Set(), expressions=new Set();
for(const e of target){
  const row=backpackersInterludes[e.id];
  assert.equal(row?.length,3,e.id);
  assert.ok(row.every(v=>typeof v==='string' && v.trim().length>0),e.id);
  assert.ok(row[0].length>=30,e.id);
  assert.ok(/[A-Za-z]/.test(row[1]) && /[ぁ-んァ-ヶ一-龯]/.test(row[2]),e.id);
  assert.ok(!scenes.has(row[0])&&!expressions.has(row[1]),e.id);
  scenes.add(row[0]);expressions.add(row[1]);
  assert.ok(renderBackpackersInterlude(e).includes('data-backpackers-interlude="'+e.id+'"'),e.id);
  assert.ok(renderBackpackersInterlude(e,{showTranslation:false}).includes('class="dialogue-translation" hidden'),e.id);
}
for(const e of episodes.filter(e=>!target.includes(e))) assert.equal(renderBackpackersInterlude(e),'',e.id);
assert.equal(renderBackpackersInterlude({...target[0],status:'planned'}),'');
const root=process.argv[2];
if(root)for(const e of target){
  const f=path.join(root,'journeys',e.countryId,e.id,'index.html');
  const html=fs.readFileSync(f,'utf8');
  assert.equal((html.match(/data-backpackers-interlude=/g)||[]).length,1,e.id);
  assert.ok(html.includes('data-backpackers-interlude="'+e.id+'"'),e.id);
  assert.ok(html.includes('travel-revision-20261226'),e.id);
}
console.log(JSON.stringify({arcs:Object.keys(backpackersArcMoods).length,episodes:target.length,uniqueScenes:scenes.size,uniqueExpressions:expressions.size,preservedLines:dialogue.length,preservedPhrases:phrases.length,staticPages:root?target.length:0,otherEpisodes:episodes.length-target.length}));
