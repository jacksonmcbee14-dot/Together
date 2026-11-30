import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
const modules = new Map();
function load(file) {
  file=path.resolve(file);
  if(modules.has(file))return modules.get(file).exports;
  const mod={exports:{}};
  modules.set(file,mod);
  const js=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
  new Function('require','module','exports',js)(specifier=>load(path.resolve(path.dirname(file),specifier+'.ts')),mod,mod.exports);
  return mod.exports;
}
const {computeWarmth,isHalved,warmthFor}=load('src/lib/game.ts');
const days=[{day:'2026-11-01',warmth:30,hearts:1},{day:'2026-11-09',warmth:20,hearts:1}];
assert.equal(computeWarmth(days,'2026-11-30'),50,'Rest days do not subtract warmth');
assert.equal(computeWarmth([{day:'2026-11-01',warmth:900,hearts:1}],'2026-11-30'),400);
assert.equal(isHalved({me:20,partner:0}),false);
assert.equal(warmthFor(5,true),5);
const {fits,deal,DATE_IDEAS}=load('src/data/dateIdeas.ts');
const quick={budget:0,minutes:20,prefs:['home','low'],quick:true};
assert.ok(deal(DATE_IDEAS,quick,5).every(i=>i.cost===0 && i.minutes<=20 && i.place!=='out' && i.energy!=='high'));
assert.equal(fits({cost:0,minutes:20,quick:true,place:'out',energy:'low'},quick),false);
const {EDITIONS}=load('src/themes/editions.ts');
assert.equal(EDITIONS.length,25);
assert.equal(new Set(EDITIONS.map(e=>e.id)).size,25);
// Main artwork is displayed as wide as 480 CSS pixels on high-density phones.
function rasterWidth(file) {
  const data=fs.readFileSync(file);
  if(data.subarray(1,4).toString()==='PNG')return data.readUInt32BE(16);
  if(data.readUInt16BE(0)===0xffd8) {
    for(let pos=2;pos+9<data.length;) {
      const marker=data[pos+1];
      if([0xc0,0xc1,0xc2].includes(marker))return data.readUInt16BE(pos+7);
      pos+=2+data.readUInt16BE(pos+2);
    }
  }
  throw new Error('Unsupported hero raster '+file);
}
for(const e of EDITIONS) {
  if(e.hero) assert.ok(rasterWidth(path.join('public',e.hero.src))>=950,e.id+': hero should be high-resolution');
  assert.ok(e.palette.bg && e.palette.ink && e.fonts.body && e.meter.kind,'Complete theme '+e.id);
  for(const asset of [e.hero?.src,e.preview,...(e.decor??[])].filter(Boolean)){
    assert.ok(fs.existsSync(path.join('public',asset)),e.id+': missing '+asset);
  }
}
console.log('Passed: warmth, date matching filters, all 25 theme configurations and referenced art assets.');
