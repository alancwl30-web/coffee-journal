const assert=require('node:assert/strict'),fs=require('node:fs');const C=require('./dist/matcha-core.js');
const base={style:'熱 Latte',title:'Test matcha',powder:3,water:40,milk:150,ice:80,sweetener:5,temp:80,whiskSeconds:30,rating:4,notes:'private',date:'2026-11-22',kind:'drink',tinId:'tin'};
assert.equal(C.scale(base,2).milk,300);assert.equal(C.scale(base,2,true).milk,150);assert.equal(C.scale(base,2,true).water,80);assert.equal(C.scale(base,2).temp,80);assert.equal(C.scale(base,2).whiskSeconds,30);assert.equal(base.powder,3);assert.throws(()=>C.scale(base,0));assert.throws(()=>C.validate({...base,powder:0}));
const tin={id:'tin',weight:30};assert.equal(C.remaining(tin,[base]),27);assert.equal(C.remaining(tin,[{...base,powder:4}]),26);assert.equal(C.remaining(tin,[{...base,_deleted:true}]),30);assert.equal(C.remaining(tin,[{...base,kind:'recipe'}]),30);assert.equal(C.remaining({...tin,id:'other'},[base]),30);
const recipe=C.recipe(base,'recipe');assert.equal(recipe.rating,undefined);assert.equal(recipe.date,undefined);assert.equal(recipe.notes,undefined);assert.equal(recipe.kind,'recipe');assert.equal(C.rebrew(base).rating,undefined);
// Comparison: choose a deterministic nearest, strictly earlier comparable drink.
const current={...base,id:'current',date:'2026-11-24T12:34'};
const first={...base,id:'first',date:'2026-11-22T13:45'},previous={...base,id:'previous',date:'2026-11-23T18:45'};
const candidates=[first,previous,current,
 {...base,id:'same-time',date:current.date},
 {...base,id:'later',date:'2026-11-24T12:35'},
 {...base,id:'other-tin',date:'2026-11-24T12:33',tinId:'other'},
 {...base,id:'deleted',date:'2026-11-24T12:33',_deleted:true},
 {...base,id:'recipe',date:'2026-11-24T12:33',kind:'recipe'},
 {...base,id:'missing',date:''},
 {...base,id:'invalid',date:'2026-11-24T12:99'},
 {...base,id:'invalid-day',date:'2026-11-31T12:00'},
 {...base,id:'same-day-unknown',date:'2026-11-24'},
 {...current,date:'2026-11-24T12:33'}];
Object.freeze(candidates);candidates.forEach(Object.freeze);
const snapshot=JSON.stringify(candidates);
assert.equal(C.previousComparable(current,candidates),previous);
assert.equal(C.previousComparable(current,[...candidates].reverse()),previous);
assert.equal(JSON.stringify(candidates),snapshot);
assert.equal(C.previousComparable(current,[]),null);
assert.equal(C.previousComparable(current,candidates.slice(2)),null);
assert.equal(C.previousComparable({...current,date:'not-a-date'},candidates),null);
assert.equal(C.previousComparable(undefined,candidates),null);
const tieA={...previous,id:'a'},tieZ={...previous,id:'z'};
assert.equal(C.previousComparable(current,[tieZ,tieA]),tieA);
assert.equal(C.previousComparable(current,[tieA,tieZ]),tieA);
const unlinked={...current,tinId:''},sameTitle={...previous,tinId:'other'};
assert.equal(C.previousComparable(unlinked,[sameTitle,{...sameTitle,id:'wrong-title',title:'Different matcha',date:'2026-11-24T12:33'}]),sameTitle);
assert.equal(C.previousComparable({...previous,tinId:'other'},[first]),null);
const unknownDay={...first,date:'2026-11-23'};
assert.equal(C.previousComparable(current,[unknownDay]),unknownDay);
assert.equal(C.previousComparable({...current,date:'2026-11-23'},[previous,unknownDay,first]),first);
const midnight={...first,id:'midnight',date:'2026-11-23T00:00'};
assert.equal(C.previousComparable(current,[unknownDay,midnight]),midnight);
const minuteEarlier={...previous,date:'2026-11-24T12:33'};
assert.equal(C.previousComparable(current,[previous,minuteEarlier]),minuteEarlier);
const preciseEarlier={...previous,date:'2026-11-24T12:33:59.9'};
assert.equal(C.previousComparable(current,[minuteEarlier,preciseEarlier]),preciseEarlier);
const validLeap={...previous,date:'2024-02-29T12:00'};
const badLeap={...previous,id:'bad-leap',date:'2025-02-29T12:00'};
assert.equal(C.previousComparable(current,[validLeap,badLeap]),validLeap);
const iced={...minuteEarlier,id:'iced',style:'凍 Latte'};
assert.equal(C.previousComparable(current,[iced,previous]),previous);
assert.equal(C.previousComparable(current,[previous,iced]),previous);
assert.equal(C.previousComparable(current,[iced]),null);
assert.equal(C.previousComparable(unlinked,[{...iced,tinId:''},{...previous,tinId:''}]).id,previous.id);
for(const style of ['純抹茶','凍 Latte']){
 const earlier={...previous,style};
 assert.equal(C.previousComparable({...current,style},[minuteEarlier,earlier]),earlier);
}
for(const style of [undefined,null,'','Hot latte','其他']){
 const legacy={...previous,style};
 assert.equal(C.previousComparable(current,[legacy]),null);
 assert.equal(C.previousComparable({...current,style},[legacy,previous]),null);
}
const cloud=fs.readFileSync('dist/matcha-cloud.mjs','utf8');assert(!cloud.includes("'brews'"));assert(cloud.includes("'matcha'"));assert(!cloud.includes('slowbrew-v1'));
console.log('Matcha: ratios, fixed milk, unchanged time/temperature, per-tin stock, edits/deletion, recipe cleanup, deterministic previous comparison and storage namespace separation passed.');
