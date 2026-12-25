const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),matter=require('gray-matter');
const vibes=require('../_data/vibeSet'),lib=require('../lib/vibes'),ui=require('../lib/ui');
const items=kind=>fs.readdirSync(`content/${kind}`).filter(f=>f.endsWith('.md')).map(f=>({data:matter(fs.readFileSync(`content/${kind}/${f}`,'utf8')).data}));
test('every restaurant, bar and hotel has one to four known vibes',()=>{
 for(const [dir,kind] of [['restaurants','food'],['hotels','stay']]){const ids=new Set(vibes[kind].map(v=>v.id));
  for(const {data} of items(dir)){assert.ok(Array.isArray(data.vibes)&&data.vibes.length>=1&&data.vibes.length<=4,data.slug);assert.equal(new Set(data.vibes).size,data.vibes.length,data.slug);for(const v of data.vibes)assert.ok(ids.has(v),`${data.slug}: ${v}`);}}
});
test('each vibe has an icon, a tile picture and at least three places',()=>{
 for(const [dir,kind] of [['restaurants','food'],['hotels','stay']])for(const v of vibes[kind]){assert.ok(vibes.icons[v.icon],v.id);assert.ok(fs.existsSync(`images/vibes/${kind}-${v.id}.webp`),v.id);assert.ok(lib.vibeCount(items(dir),v.id)>=3,v.id);}
});
test('the mixed order keeps every place once, is not alphabetical and leads with photos',()=>{
 for(const [dir,kind] of [['restaurants','food'],['hotels','stay']]){const all=items(dir);
  for(const seed of ['2026-12-25','2027-01-08','2027-02-14']){const mixed=lib.mixOrder(all,kind,undefined,seed);assert.equal(new Set(mixed.map(i=>i.data.slug)).size,all.length);
   const names=mixed.slice(0,12).map(i=>i.data.title);assert.notDeepEqual(names,[...names].sort((a,b)=>a.localeCompare(b)));
   for(let n=1;n<12;n++)assert.notEqual(lib.dirArea(mixed[n].data,kind),lib.dirArea(mixed[n-1].data,kind),names[n]);}}
});
test('the most upscale places lead both pages, with other places in between',()=>{
 for(const [dir,kind] of [['restaurants','food'],['hotels','stay']]){const all=items(dir);
  assert.ok(vibes[kind].some(v=>v.id===vibes.top[kind].id));assert.equal(vibes[kind][0].id,vibes.top[kind].id);
  for(const seed of ['2026-12-25','2027-01-08','2027-02-14']){const mixed=lib.mixOrder(all,kind,undefined,seed).filter(i=>i.data.sponsored!==true);
   const first=mixed.slice(0,12);assert.equal(first.filter(i=>lib.isUpscale(i.data,kind)).length,9);
   for(const i of first)assert.ok(!lib.isSoft(ui.cardPhoto(i.data)),i.data.slug);}}
});
test('restaurant pages name no drink brand and give no alcohol price',()=>{
 const brand=/dom p\u00e9rignon|yeni rak\u0131|guinness|kilkenny|tuborg|\befes\b(?! (?:antique|ancient))|jameson|aperol|kavakl\u0131dere|doluca|kayra|suvla|buzba\u011f|asahi|tsingtao|chivas|happy hour/i;
 const price=/(?:rak\u0131|\bwine|\bbeer|cocktail|whisk|vodka|negroni)[^.;|\n]{0,40}?(?:\u20ba ?\d|\u20ac ?\d|\d ?TL)/i;
 for(const {data} of items('restaurants')){const f=fs.readdirSync('content/restaurants').find(n=>n===data.slug+'.md');if(!f)continue;
  const text=fs.readFileSync('content/restaurants/'+f,'utf8').replace(/alcohol-free cocktails|rak\u0131 sauce|white wine cream/gi,'');
  assert.doesNotMatch(text,brand,f);assert.doesNotMatch(text,price,f);}
});
test('card lines and bar texts stay short and free of drink promotion',()=>{
 for(const {data} of items('restaurants')){assert.ok(data.vibe_line&&data.vibe_line.length<=110,data.slug);if(data.kind==='bar')assert.doesNotMatch(JSON.stringify(data),/₺|happy hour|\braki\b|rak\u0131|vodka|whisk|\bgin\b|beer|cocktail/i,data.slug);}
 for(const {data} of items('hotels')){const line=lib.cardLine(data);assert.ok(line.length>20&&line.length<=106,`${data.slug}: ${line}`);}
});
