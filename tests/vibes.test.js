const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),matter=require('gray-matter');
const vibes=require('../_data/vibeSet'),lib=require('../lib/vibes');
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
test('card lines and bar texts stay short and free of drink promotion',()=>{
 for(const {data} of items('restaurants')){assert.ok(data.vibe_line&&data.vibe_line.length<=110,data.slug);if(data.kind==='bar')assert.doesNotMatch(JSON.stringify(data),/₺|happy hour|\braki\b|rak\u0131|vodka|whisk|\bgin\b|beer|cocktail/i,data.slug);}
 for(const {data} of items('hotels')){const line=lib.cardLine(data);assert.ok(line.length>20&&line.length<=106,`${data.slug}: ${line}`);}
});
