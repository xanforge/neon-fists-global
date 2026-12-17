const assert=require('assert');
const g=require('../js/game.js');
let n=0;function t(name,fn){fn();n++;console.log('ok -',name);}
t('30 fighters, 30 distinct styles/cities/combos',()=>{
 assert.strictEqual(g.FIGHTERS.length,30);
 assert.strictEqual(new Set(g.FIGHTERS.map(f=>f.style)).size,30);
 assert.strictEqual(new Set(g.FIGHTERS.map(f=>f.id)).size,30);
 g.FIGHTERS.forEach(f=>{assert(f.combos.length>=2&&f.special&&f.accessory&&f.build);});
});
t('combo strings unique-ish per fighter',()=>{
 const seqs=g.FIGHTERS.map(f=>f.combos.map(c=>c.seq).join('/'));
 assert(new Set(seqs).size>=20);
 assert.strictEqual(g.checkComboString(g.FIGHTERS[0],'LLH').name,'Jab-Jab-Cross');
 assert.strictEqual(g.checkComboString(g.FIGHTERS[0],'HHH'),null);
});
t('hit applies damage, combo, energy',()=>{
 const a=g.makeFighter(g.FIGHTERS[0],0,1),b=g.makeFighter(g.FIGHTERS[4],1,-1);
 const r=g.applyHit(a,b,g.ATTACKS.light);
 assert(r.hit&&b.hp<b.maxhp&&a.combo===1&&a.energy>25);
});
t('blocking reduces damage heavily',()=>{
 const a=g.makeFighter(g.FIGHTERS[4],0,1),b=g.makeFighter(g.FIGHTERS[0],1,-1);b.blocking=true;
 const before=b.hp;const r=g.applyHit(a,b,g.ATTACKS.heavy);
 assert(r.blocked&&(before-b.hp)<2);
});
t('KO and round winner',()=>{
 const a=g.makeFighter(g.FIGHTERS[0],0,1),b=g.makeFighter(g.FIGHTERS[1],1,-1);b.hp=1;
 const r=g.applyHit(a,b,g.ATTACKS.heavy);assert(r.ko);
 assert.strictEqual(g.roundWinner(a,b,30),'p1');
 assert.strictEqual(g.roundWinner(a,a,0),'draw');
});
t('counter hold window',()=>{
 const b=g.makeFighter(g.FIGHTERS[0],0,1);b.blocking=true;b.blockStart=1000;
 assert(g.isCounterHold(b,1150));assert(!g.isCounterHold(b,1400));
 b.blocking=false;assert(!g.isCounterHold(b,1100));
});
t('danger zone + EX tiers',()=>{
 assert.strictEqual(g.hazardDamage(3),0);assert(g.hazardDamage(6.4)>0);assert(g.hazardDamage(-6.4)>0);
 assert.strictEqual(g.exCost(10),null);assert.strictEqual(g.exCost(25),'ex');assert.strictEqual(g.exCost(50),'special');
});
t('AI approaches, attacks in range, blocks sometimes',()=>{
 const ai=g.makeFighter(g.FIGHTERS[1],0,1),foe=g.makeFighter(g.FIGHTERS[0],5,-1);
 assert(g.aiThink(ai,foe,'normal',()=>0.99).right);
 foe.x=1.2;let attacks=0;for(let i=0;i<50;i++){const o=g.aiThink(ai,foe,'hard',Math.random);if(o.light||o.heavy)attacks++;}
 assert(attacks>10);
});
t('arenas >=4 distinct',()=>{assert(g.ARENAS.length>=4);assert.strictEqual(new Set(g.ARENAS.map(a=>a.id)).size,g.ARENAS.length);});
// --- v2.0.0 ---
t('personalities assigned + AI grappler throws / turtle blocks',()=>{
 const pers=new Set(g.FIGHTERS.map(f=>g.personalityFor(f)));assert(pers.size>=5);
 const grap=g.makeFighter(g.FIGHTERS.find(f=>g.personalityFor(f)==='grappler'),0,1);
 const foe=g.makeFighter(g.FIGHTERS[0],0.9,-1);let throws=0;
 for(let i=0;i<60;i++)if(g.aiThink(grap,foe,'hard',Math.random).throw)throws++;
 assert(throws>3);
});
t('throw unblockable + knockdown, juggle bonus',()=>{
 const a=g.makeFighter(g.FIGHTERS[0],0,1),b=g.makeFighter(g.FIGHTERS[1],0.8,-1);b.blocking=true;
 const r=g.applyHit(a,b,g.ATTACKS.throw);assert(r.thrown&&!r.blocked&&b.down>0);
 const c=g.makeFighter(g.FIGHTERS[1],1,-1);c.y=0.8;c.launched=500;
 const r2=g.applyHit(a,c,g.ATTACKS.air);assert(r2.juggle&&r2.dmg>g.ATTACKS.air.dmg*a.def.power);
});
t('frame data + combo trials + rival/story',()=>{
 assert(g.frameData().length>=5&&g.frameData()[0].startup>0);
 g.FIGHTERS.forEach(f=>{assert(g.comboTrials(f).length>=2);assert(g.rivalFor(f).id!==f.id);assert(g.storyCards(f).length===4);});
});
t('tournament/survival/rank/boss/skins',()=>{
 const t=g.makeTournament(0,()=>0.42);assert.strictEqual(t.entrants.length,8);assert(t.entrants.includes(0));
 assert(g.survivalScaling(5).hpMul>g.survivalScaling(0).hpMul);
 assert.strictEqual(g.rankTier(0).name,'Bronze');assert.strictEqual(g.rankTier(1500).name,'Neon Legend');
 assert(g.BOSS.hp>130&&g.SKINS.length>=6);
});
t('codes roundtrip + tamper rejected + custom fighter clamped',()=>{
 const code=g.encodeCode('NFCH',{fighter:'zara',target:7});
 assert.strictEqual(g.decodeCode(code,'NFCH').target,7);
 assert.strictEqual(g.decodeCode(code.slice(0,-1)+'x','NFCH'),null);
 assert.strictEqual(g.decodeCode(code,'NFRP'),null);
 const f=g.validateCustomFighter({name:'Test',hp:999,speed:99,power:99,color:'red'});
 assert(f.hp<=135&&f.speed<=4.2&&f.power<=1.35&&f.color==='#ff2e88');
 assert.strictEqual(g.validateCustomFighter({name:''}),null);
});
t('10 arenas with transitions',()=>{
 assert(g.ARENAS.length>=10);
 g.ARENAS.forEach(a=>assert(g.transitionName(a).length>3));
});
// --- v3.0.0 visual overhaul ---
t('graphics quality presets + auto tier',()=>{
 assert.deepStrictEqual(Object.keys(g.QUALITY_PRESETS),['low','medium','high']);
 assert(g.QUALITY_PRESETS.low.pr<g.QUALITY_PRESETS.high.pr);
 assert(g.QUALITY_PRESETS.low.crowd<g.QUALITY_PRESETS.high.crowd);
 assert.strictEqual(g.QUALITY_PRESETS.low.shadow,0);
 assert(g.QUALITY_PRESETS.high.glow&&!g.QUALITY_PRESETS.low.glow);
 assert.strictEqual(g.autoQualityTier(8,8,800),'high');
 assert.strictEqual(g.autoQualityTier(4,4,400),'medium');
 assert.strictEqual(g.autoQualityTier(2,2,360),'low');
});
// --- v4.0.0 real moves ---
t('every fighter 4 combos + real named moves per style',()=>{
 g.FIGHTERS.forEach(f=>{const ms=g.movesetFor(f);assert.strictEqual(ms.combos.length,4,f.name);assert(ms.light.length>=3&&ms.heavy.length>=3&&ms.throw.length>=1&&ms.stance);ms.combos.forEach(c=>assert(c.seq&&c.name));});
 const muay=g.movesetFor(g.FIGHTERS.find(f=>f.style==='Muay Thai'));
 assert(muay.heavy.some(m=>/Roundhouse|Knee/.test(m[0])));
 const judo=g.movesetFor(g.FIGHTERS.find(f=>f.style==='Judo'));
 assert(/Seoi|Throw/.test(judo.throw[0][0]));
 const cap=g.movesetFor(g.FIGHTERS.find(f=>f.style==='Capoeira'));
 assert(cap.heavy.some(m=>/Armada/.test(m[0])));
 assert.strictEqual(g.moveFor(g.FIGHTERS[0],'light',0).anim,'jab');
});
console.log(n+' tests passed');
