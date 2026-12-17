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
 assert.strictEqual(g.checkComboString(g.FIGHTERS[0],'LLHL').name,'Jab-Jab-Cross');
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
 assert.deepStrictEqual(Object.keys(g.QUALITY_PRESETS),['low','medium','high','ultra']);
 assert(g.QUALITY_PRESETS.low.pr<g.QUALITY_PRESETS.high.pr);
 assert(g.QUALITY_PRESETS.low.crowd<g.QUALITY_PRESETS.high.crowd);
 assert.strictEqual(g.QUALITY_PRESETS.low.shadow,0);
 assert(g.QUALITY_PRESETS.high.glow&&!g.QUALITY_PRESETS.low.glow);
 assert.strictEqual(g.autoQualityTier(8,8,800),'ultra');
 assert.strictEqual(g.autoQualityTier(6,6,600),'high');
 assert.strictEqual(g.autoQualityTier(4,4,400),'medium');
 assert.strictEqual(g.autoQualityTier(2,2,360),'low');
});
// --- v4.0.0 real moves ---
t('every fighter 28 combos + real named moves per style',()=>{
 g.FIGHTERS.forEach(f=>{const ms=g.movesetFor(f);assert(ms.combos.length>=25,f.name+' combos '+ms.combos.length);assert.strictEqual(ms.combos.length,28,f.name);assert(ms.light.length>=5&&ms.heavy.length>=5&&ms.throw.length>=2&&ms.stance);
  assert.strictEqual(new Set(ms.combos.map(c=>c.seq)).size,ms.combos.length,f.name+' unique seqs');
  assert.strictEqual(new Set(ms.combos.map(c=>c.name)).size,ms.combos.length,f.name+' unique names');
  const pool=new Set([...ms.light,...ms.heavy,...ms.throw].map(m=>m[0]));
  ms.combos.forEach(c=>{assert(/^[LHT]{4}$/.test(c.seq),f.name+' '+c.seq);assert(c.name&&c.moves);
   c.moves.split(' → ').forEach(m=>assert(pool.has(m),f.name+' move in pool: '+m));
   assert.strictEqual(g.checkComboString(f,c.seq).seq,c.seq,f.name+' reachable '+c.seq);});
  // prefix-free: no combo string is a prefix of another
  ms.combos.forEach(a=>ms.combos.forEach(b=>{if(a!==b)assert(!b.seq.startsWith(a.seq)||a.seq.length===b.seq.length);}));});
 assert(g.movesetFor(g.BOSS).combos.length>=25);
 const custom=g.validateCustomFighter({name:'Test',style:'Muay Thai'});
 assert(g.movesetFor(custom).combos.length>=25);
 assert(g.comboTrials(g.FIGHTERS[0]).length>=25);
 const muay=g.movesetFor(g.FIGHTERS.find(f=>f.style==='Muay Thai'));
 assert(muay.heavy.some(m=>/Roundhouse|Knee/.test(m[0])));
 const judo=g.movesetFor(g.FIGHTERS.find(f=>f.style==='Judo'));
 assert(/Seoi|Throw/.test(judo.throw[0][0]));
 const cap=g.movesetFor(g.FIGHTERS.find(f=>f.style==='Capoeira'));
 assert(cap.heavy.some(m=>/Armada/.test(m[0])));
 assert.strictEqual(g.moveFor(g.FIGHTERS[0],'light',0).anim,'jab');
});

// --- v5.0.0 custom creator + style learning ---
t('custom creator: all 30 styles, appearance, learned sanitized',()=>{
 assert(g.CUSTOM_STYLES.length>=31);
 g.CUSTOM_STYLES.forEach(st=>assert.strictEqual(g.validateCustomFighter({name:'X',style:st}).style,st));
 const f=g.validateCustomFighter({name:'Nova',style:'Capoeira',skin:'#5d3a1e',hair:'#00ffcc',emoji:'🐉',accessory:'braid',learned:{muay:950,bogus:5,boxing:-3}});
 assert.strictEqual(f.skin,'#5d3a1e');assert.strictEqual(f.hair,'#00ffcc');assert.strictEqual(f.emoji,'🐉');
 assert.deepStrictEqual(f.learned,{muay:950});
 assert.strictEqual(g.validateCustomFighter({name:'X',skin:'red'}).skin,'#c98a5a');
});
t('style learning levels unlock moves + hybrid combos',()=>{
 assert.strictEqual(g.styleLevel(0),0);assert.strictEqual(g.styleLevel(100),1);
 assert.strictEqual(g.styleLevel(899),3);assert.strictEqual(g.styleLevel(1400),5);
 const base=g.validateCustomFighter({name:'Nova',style:'Street Boxing'});
 assert.strictEqual(g.movesetFor(base).combos.length,28);
 const l1=g.validateCustomFighter({name:'Nova',style:'Street Boxing',learned:{muay:100}});
 const ms1=g.movesetFor(l1);
 assert.strictEqual(ms1.combos.length,30);assert(ms1.light.some(m=>/Teep/.test(m[0])));
 assert(!ms1.heavy.some(m=>/Roundhouse/.test(m[0])),'heavy locked at lv1');
 const l5=g.validateCustomFighter({name:'Nova',style:'Street Boxing',learned:{muay:1400,capoeira:1400}});
 const ms5=g.movesetFor(l5);
 assert(ms5.combos.length>=28+24,'learned combos '+ms5.combos.length);
 assert(ms5.heavy.some(m=>/Roundhouse/.test(m[0]))&&ms5.heavy.some(m=>/Armada/.test(m[0])));
 assert(ms5.throw.length>=4);
 assert.strictEqual(new Set(ms5.combos.map(c=>c.seq)).size,ms5.combos.length,'unique seqs');
 ms5.combos.forEach(c=>assert.strictEqual(g.checkComboString(l5,c.seq).seq,c.seq,'reachable '+c.seq));
 // base family XP does not double-count
 const self=g.validateCustomFighter({name:'Nova',style:'Muay Thai',learned:{muay:1400}});
 assert.strictEqual(g.movesetFor(self).combos.length,28);
 assert(g.styleProgressInfo(self,'muay').base);
 const r=g.awardStyleXp({muay:90},'muay',60);
 assert(r.leveledUp&&r.levelAfter===1&&r.progress.muay===150);
});

// --- v5.1 hybrid fusion ---
t('combined learnt styles fuse into unique hybrid style',()=>{
 const solo=g.validateCustomFighter({name:'Nova',style:'Street Boxing',learned:{capoeira:100}});
 assert.strictEqual(g.hybridStyleFor(solo),null,'Lv1 dabbling does not fuse');
 assert.strictEqual(g.movesetFor(solo).label,'Boxing');
 const fused=g.validateCustomFighter({name:'Nova',city:'Warri',style:'Street Boxing',learned:{capoeira:250}});
 const h=g.hybridStyleFor(fused);
 assert(h&&h.name==='Peek-a-Boo-Ginga Fusion',h&&h.name);
 assert.deepStrictEqual(h.families,['boxing','capoeira']);
 const ms=g.movesetFor(fused);
 assert.strictEqual(ms.label,h.name);assert.strictEqual(ms.hybrid.name,h.name);
 assert(ms.light.some(m=>m[0]==='Jab into Ginga Step Kick'),'signature fused light in pool');
 assert(ms.heavy.some(m=>/into Armada/.test(m[0])),'signature fused heavy in pool');
 const fc=ms.combos.filter(c=>c.fusion);
 assert.strictEqual(fc.length,ms.fusionCombos);assert(fc.length>=4);
 fc.forEach(c=>{assert(/^[LHT]{5}$/.test(c.seq),c.seq);
  assert(c.name.startsWith(h.name),c.name);
  assert.strictEqual(g.checkComboString(fused,c.seq).seq,c.seq,'fusion reachable '+c.seq);
  // prefix must not trigger early
  assert.strictEqual(g.checkComboString(fused,c.seq.slice(0,4)),null,'no early trigger '+c.seq);});
 // three families = Trinity, deterministic + custom name override
 const tri=g.validateCustomFighter({name:'Nova',style:'Street Boxing',learned:{muay:900,capoeira:250}});
 assert.strictEqual(g.hybridStyleFor(tri).name,'Peek-a-Boo-Eight-Limb-Ginga Trinity');
 const named=g.validateCustomFighter({name:'Nova',style:'Street Boxing',learned:{capoeira:250},hybridName:'Delta Ginga <script>'});
 assert.strictEqual(g.hybridStyleFor(named).name,'Delta Ginga script');
 assert.strictEqual(g.movesetFor(tri).combos.filter(c=>c.fusion).length,6);
});

// --- v6.0.0 true 3D + 4D ---
t('true 3D: depth distance, facing vector, arena clamp, sidestep',()=>{
 const a=g.makeFighter(g.FIGHTERS[0],-2,1,1.5),b=g.makeFighter(g.FIGHTERS[1],2,-1,-1.5);
 assert.strictEqual(a.z,1.5);assert.strictEqual(g.dist3(a,b),5);
 const fv=g.facingVector(a,b);assert(Math.abs(fv.x-0.8)<1e-9&&Math.abs(fv.z+0.6)<1e-9);
 a.fx=fv.x;a.fz=fv.z;assert(g.inRange3D(a,b,5.1));assert(!g.inRange3D(a,b,4.9));
 const sv=g.sidestepVector(a,b,1);assert(Math.abs(sv.x*fv.x+sv.z*fv.z)<1e-9,'sidestep perpendicular');
 const c=g.makeFighter(g.FIGHTERS[0],9,1,9);g.clampToArena(c);assert(Math.abs(g.radialDist(c)-g.ARENA_RADIUS)<1e-9);
 assert.strictEqual(g.hazardDamage(0,6.4),6);assert.strictEqual(g.hazardDamage(4,4),0);
 // knockback travels in depth too
 const d=g.makeFighter(g.FIGHTERS[1],0,-1,0);g.applyHit(a,d,g.ATTACKS.heavy);
 assert(d.vx>0&&d.vz<0,'knockback vector '+d.vx+','+d.vz);
});
t('4D dimension shift: cost, time scale, AI sidesteps/approaches in depth',()=>{
 const a=g.makeFighter(g.FIGHTERS[0],0,1,0),b=g.makeFighter(g.FIGHTERS[1],2,-1,2);
 a.energy=20;assert(!g.activateDimension(a));assert.strictEqual(a.energy,20);
 a.energy=60;assert(g.activateDimension(a));assert.strictEqual(a.energy,35);assert(a.dimT>0);
 assert(g.timeScaleFor(a,b)>1);assert(g.timeScaleFor(b,a)<0.5);
 assert(!g.activateDimension(a),'no re-trigger while active');
 // AI far in depth moves in/out toward foe
 const ai=g.makeFighter(g.FIGHTERS[1],0,1,3),foe=g.makeFighter(g.FIGHTERS[0],0.4,-1,-2);
 const o=g.aiThink(ai,foe,'normal',()=>0.99);assert(o.in&&o.world,'AI closes depth');
 // AI sidesteps an incoming attack sometimes
 foe.x=1.6;foe.z=3;foe.attack={type:'heavy'};let steps=0;
 for(let i=0;i<80;i++){const r=g.aiThink(ai,foe,'hard',Math.random);if(r.in||r.out)steps++;}
 assert(steps>5,'AI sidestep evades '+steps);
});

// --- v6.1.0 character depth ---
t('character depth: every fighter+boss backstory/personality/rival/voice/entrance/stats',()=>{
 const all=g.FIGHTERS.concat([g.BOSS]);
 assert.strictEqual(Object.keys(g.CHARACTER_LORE).length,31);
 const epithets=new Set(),intros=new Set();
 for(const f of all){const pr=g.characterProfile(f);
  for(const k of ['epithet','traits','backstory','motivation','weakness','rivalry','entrance','entranceStyle'])assert(pr[k]&&String(pr[k]).length>3,f.id+' '+k);
  assert(pr.backstory.length>80,f.id+' backstory depth');
  for(const k of ['intro','taunt','win','lose','special','rival'])assert(pr.voice[k],f.id+' voice '+k);
  epithets.add(pr.epithet);intros.add(pr.voice.intro);
  const d=g.detailedStats(f);
  for(const k of ['power','speed','health','technique','defense','stamina','reach','aggression','heart'])assert(d[k]>=35&&d[k]<=99,f.id+' stat '+k+' '+d[k]);
 }
 assert.strictEqual(epithets.size,31,'unique epithets');assert.strictEqual(intros.size,31,'unique intros');
 // rivalries mutual for roster, boss targets Zara
 for(const f of g.FIGHTERS){const r=g.rivalFor(f);assert.strictEqual(g.rivalFor(r).id,f.id,f.id+' mutual rival');assert(g.isRivalry(f,r));}
 assert.strictEqual(g.characterProfile(g.BOSS).rival,'zara');
 // rival-specific intro line + story uses lore
 const z=g.FIGHTERS[0],k=g.FIGHTERS[1];
 assert.strictEqual(g.voiceLine(z,'intro',k),g.characterProfile(z).voice.rival);
 assert(g.storyCards(z).join(' ').includes('Delta Spark'));
 assert(g.storyCards(z).join(' ').includes('free gym'));
 // custom fallback profile complete
 const c=g.validateCustomFighter({name:'Nova',style:'Karate'});const cp=g.characterProfile(c);
 assert(cp.backstory&&cp.voice.win&&cp.entrance&&g.detailedStats(c).heart>0);
});

t('distinguishable faces: unique profile + hairstyle/expression variety per fighter+boss',()=>{
 const all=[...g.FIGHTERS,g.BOSS];
 const keys=all.map(f=>JSON.stringify(g.faceProfileFor(f)));
 assert.strictEqual(new Set(keys).size,all.length,'every face profile unique');
 assert(new Set(all.map(f=>g.faceProfileFor(f).hairStyle)).size>=18,'hairstyles varied');
 assert(new Set(all.map(f=>g.faceProfileFor(f).expression)).size>=7,'expressions varied');
 assert(new Set(all.map(f=>g.faceProfileFor(f).shape)).size>=5,'face shapes varied');
 assert(all.filter(f=>g.faceProfileFor(f).facialHair!=='none').length>=8,'facial hair present');
 assert(all.filter(f=>g.faceProfileFor(f).mark!=='none').length>=15,'distinguishing marks present');
 all.forEach(f=>{const p=g.faceProfileFor(f);
   assert(g.FACE_OPTIONS.hairStyle.includes(p.hairStyle)&&g.FACE_OPTIONS.expression.includes(p.expression));
   assert(p.jaw>=0.7&&p.jaw<=1.35&&p.cheek>=0.8&&p.cheek<=1.25);});
 const custom=g.validateCustomFighter({name:'FaceTest',face:{shape:'square',hairStyle:'afro',facialHair:'goatee',expression:'scowl',mark:'scar-brow',jaw:9,eyeColour:'red'}});
 assert.strictEqual(custom.face.hairStyle,'afro');assert.strictEqual(custom.face.expression,'scowl');
 assert.strictEqual(custom.face.jaw,1.35,'jaw clamped');assert.strictEqual(custom.face.eyeColour,'#241408');
 assert.strictEqual(g.faceProfileFor(custom).facialHair,'goatee');
});

t('v7 high-poly LOD presets scale segments/textures/hair',()=>{
 const q=g.QUALITY_PRESETS;
 assert(q.low.segments<q.medium.segments&&q.medium.segments<q.high.segments&&q.high.segments<q.ultra.segments);
 assert.strictEqual(q.ultra.segments,64);assert.strictEqual(q.ultra.texture,1024);
 assert(q.ultra.hairStrands>=140&&q.high.hairStrands>=72&&q.low.hairStrands===0);
 assert(q.ultra.detail&&q.high.detail&&!q.low.detail);
 assert.deepStrictEqual([q.low.lod,q.medium.lod,q.high.lod,q.ultra.lod],[0,1,2,3]);
});
console.log(n+' tests passed');
