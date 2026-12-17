'use strict';
/* Neon Fists: Global — original 3D arena fighter. Procedural models/art, synthesized sound. */
const FIGHTERS=[{"id": "zara", "name": "Zara", "city": "Warri", "style": "Street Boxing", "title": "Street Boxing Fighter", "color": "#19f0a0", "emoji": "⚡", "special": "Delta Surge", "specialType": "projectile", "accessory": "cap", "build": "slim", "skin": "#7a4a2b", "hair": "#19f0a0", "hp": 96, "speed": 2.9, "power": 0.92, "combos": [{"seq": "LLH", "name": "Jab-Jab-Cross"}, {"seq": "LHL", "name": "Hook Line"}], "bio": "Street Boxing representative from Warri. Distinct stance, combo strings and Delta Surge."}, {"id": "kade", "name": "Kade", "city": "Lagos", "style": "Afrobeat Brawler", "title": "Afrobeat Brawler Fighter", "color": "#ffd94d", "emoji": "🌆", "special": "Traffic Rush", "specialType": "dash", "accessory": "chain", "build": "stocky", "skin": "#5d3a1e", "hair": "#ffd94d", "hp": 103, "speed": 2.9, "power": 1.09, "combos": [{"seq": "LHH", "name": "Traffic Jam"}, {"seq": "HLL", "name": "Go-Slow Groove"}], "bio": "Afrobeat Brawler representative from Lagos. Distinct stance, combo strings and Traffic Rush."}, {"id": "vex", "name": "Vex", "city": "London", "style": "Savate", "title": "Savate Fighter", "color": "#2ee6ff", "emoji": "🌫️", "special": "Fog Needle", "specialType": "projectile", "accessory": "hood", "build": "slim", "skin": "#e8c39a", "hair": "#2ee6ff", "hp": 110, "speed": 3.3, "power": 0.94, "combos": [{"seq": "HLH", "name": "Fouetté Chain"}, {"seq": "LLL", "name": "Paris Rain"}], "bio": "Savate representative from London. Distinct stance, combo strings and Fog Needle."}, {"id": "ren", "name": "Ren", "city": "Tokyo", "style": "Karate", "title": "Karate Fighter", "color": "#ff2e88", "emoji": "🗡️", "special": "Static Slash", "specialType": "dash", "accessory": "headband", "build": "slim", "skin": "#f0c8a8", "hair": "#ff2e88", "hp": 117, "speed": 3.5, "power": 1.11, "combos": [{"seq": "LHL", "name": "Kizami Gyaku"}, {"seq": "HHL", "name": "Dojo Finisher"}], "bio": "Karate representative from Tokyo. Distinct stance, combo strings and Static Slash."}, {"id": "jax", "name": "Jax", "city": "New York", "style": "Heavyweight Boxing", "title": "Heavyweight Boxing Fighter", "color": "#ff7a00", "emoji": "🏙️", "special": "Subway Slam", "specialType": "slam", "accessory": "gloves", "build": "heavy", "skin": "#a06a42", "hair": "#ff7a00", "hp": 111, "speed": 3.2, "power": 1.04, "combos": [{"seq": "HH", "name": "Concrete Pair"}, {"seq": "LHH", "name": "Subway Combo"}], "bio": "Heavyweight Boxing representative from New York. Distinct stance, combo strings and Subway Slam."}, {"id": "luna", "name": "Luna", "city": "Rio", "style": "Capoeira", "title": "Capoeira Fighter", "color": "#c44dff", "emoji": "🎭", "special": "Samba Cyclone", "specialType": "spin", "accessory": "ponytail", "build": "slim", "skin": "#c98a5a", "hair": "#c44dff", "hp": 108, "speed": 3.9, "power": 1.13, "combos": [{"seq": "HLHL", "name": "Ginga Flow"}, {"seq": "LLHH", "name": "Roda Spin"}], "bio": "Capoeira representative from Rio. Distinct stance, combo strings and Samba Cyclone."}, {"id": "niran", "name": "Niran", "city": "Bangkok", "style": "Muay Thai", "title": "Muay Thai Fighter", "color": "#ff3c3c", "emoji": "🦵", "special": "Eight Limbs", "specialType": "spin", "accessory": "armband", "build": "stocky", "skin": "#8a5a34", "hair": "#ff3c3c", "hp": 115, "speed": 2.8, "power": 0.98, "combos": [{"seq": "LHLH", "name": "Eight Limbs"}, {"seq": "HHL", "name": "Clinch Knee"}], "bio": "Muay Thai representative from Bangkok. Distinct stance, combo strings and Eight Limbs."}, {"id": "minjun", "name": "Min-Jun", "city": "Seoul", "style": "Taekwondo", "title": "Taekwondo Fighter", "color": "#3c8aff", "emoji": "🌪️", "special": "Sky Kick", "specialType": "dash", "accessory": "headband", "build": "tall", "skin": "#f0d0b0", "hair": "#3c8aff", "hp": 99, "speed": 3.0, "power": 1.15, "combos": [{"seq": "LLHL", "name": "Sky Chain"}, {"seq": "HLH", "name": "Tornado Set"}], "bio": "Taekwondo representative from Seoul. Distinct stance, combo strings and Sky Kick."}, {"id": "mei", "name": "Mei", "city": "Shanghai", "style": "Kung Fu", "title": "Kung Fu Fighter", "color": "#ffb03c", "emoji": "🐉", "special": "Dragon Palm", "specialType": "projectile", "accessory": "bun", "build": "slim", "skin": "#7a4a2b", "hair": "#ffb03c", "hp": 106, "speed": 3.4, "power": 1.0, "combos": [{"seq": "LLLH", "name": "Dragon Chain"}, {"seq": "HLHL", "name": "Five Animals"}], "bio": "Kung Fu representative from Shanghai. Distinct stance, combo strings and Dragon Palm."}, {"id": "ivan", "name": "Ivan", "city": "Moscow", "style": "Wrestling", "title": "Wrestling Fighter", "color": "#b8c4d8", "emoji": "🐻", "special": "Bear Suplex", "specialType": "slam", "accessory": "beard", "build": "heavy", "skin": "#5d3a1e", "hair": "#b8c4d8", "hp": 123, "speed": 3.1, "power": 1.25, "combos": [{"seq": "HHL", "name": "Suplex Set"}, {"seq": "LHH", "name": "Bear Hug"}], "bio": "Wrestling representative from Moscow. Distinct stance, combo strings and Bear Suplex."}, {"id": "yuki", "name": "Yuki", "city": "Osaka", "style": "Judo", "title": "Judo Fighter", "color": "#f2f4ff", "emoji": "🥋", "special": "Neon Throw", "specialType": "slam", "accessory": "belt", "build": "stocky", "skin": "#e8c39a", "hair": "#f2f4ff", "hp": 97, "speed": 3.6, "power": 1.02, "combos": [{"seq": "HL", "name": "Ippon Entry"}, {"seq": "LHL", "name": "Neon Throw Set"}], "bio": "Judo representative from Osaka. Distinct stance, combo strings and Neon Throw."}, {"id": "noa", "name": "Noa", "city": "Tel Aviv", "style": "Krav Maga", "title": "Krav Maga Fighter", "color": "#8aff3c", "emoji": "🎯", "special": "Counter Strike", "specialType": "dash", "accessory": "cap", "build": "stocky", "skin": "#f0c8a8", "hair": "#8aff3c", "hp": 104, "speed": 2.7, "power": 1.19, "combos": [{"seq": "LLH", "name": "Counter Burst"}, {"seq": "HLH", "name": "Neutraliser"}], "bio": "Krav Maga representative from Tel Aviv. Distinct stance, combo strings and Counter Strike."}, {"id": "diego", "name": "Diego", "city": "Madrid", "style": "Savate Kickboxing", "title": "Savate Kickboxing Fighter", "color": "#ff5c3c", "emoji": "🔥", "special": "Flamenco Kick", "specialType": "spin", "accessory": "mohawk", "build": "slim", "skin": "#a06a42", "hair": "#ff5c3c", "hp": 111, "speed": 3.1, "power": 1.04, "combos": [{"seq": "HLHL", "name": "Flamenco Chain"}, {"seq": "LLH", "name": "Madrid Cross"}], "bio": "Savate Kickboxing representative from Madrid. Distinct stance, combo strings and Flamenco Kick."}, {"id": "ama", "name": "Ama", "city": "Accra", "style": "Dambe Boxing", "title": "Dambe Boxing Fighter", "color": "#ffb03c", "emoji": "🥊", "special": "Wrapped Fist", "specialType": "slam", "accessory": "armband", "build": "stocky", "skin": "#c98a5a", "hair": "#ffb03c", "hp": 118, "speed": 3.1, "power": 1.21, "combos": [{"seq": "HHL", "name": "Wrapped Hammer"}, {"seq": "LHH", "name": "Accra Rush"}], "bio": "Dambe Boxing representative from Accra. Distinct stance, combo strings and Wrapped Fist."}, {"id": "sana", "name": "Sana", "city": "Karachi", "style": "Pehlwani Wrestling", "title": "Pehlwani Wrestling Fighter", "color": "#3cf0c8", "emoji": "🌙", "special": "Mitti Slam", "specialType": "slam", "accessory": "beard", "build": "heavy", "skin": "#8a5a34", "hair": "#3cf0c8", "hp": 112, "speed": 3.0, "power": 1.14, "combos": [{"seq": "HH", "name": "Mitti Pair"}, {"seq": "HLH", "name": "Akhara Grip"}], "bio": "Pehlwani Wrestling representative from Karachi. Distinct stance, combo strings and Mitti Slam."}, {"id": "finn", "name": "Finn", "city": "Dublin", "style": "Bare-Knuckle Boxing", "title": "Bare-Knuckle Boxing Fighter", "color": "#3cff7a", "emoji": "☘️", "special": "Emerald Hook", "specialType": "dash", "accessory": "cap", "build": "stocky", "skin": "#f0d0b0", "hair": "#3cff7a", "hp": 109, "speed": 3.5, "power": 1.23, "combos": [{"seq": "LLHH", "name": "Dublin Rain"}, {"seq": "HLH", "name": "Emerald Chain"}], "bio": "Bare-Knuckle Boxing representative from Dublin. Distinct stance, combo strings and Emerald Hook."}, {"id": "anya", "name": "Anya", "city": "Kyiv", "style": "Sambo", "title": "Sambo Fighter", "color": "#ffe93c", "emoji": "⭐", "special": "Sambo Lock", "specialType": "slam", "accessory": "ponytail", "build": "slim", "skin": "#7a4a2b", "hair": "#ffe93c", "hp": 116, "speed": 3.9, "power": 1.08, "combos": [{"seq": "HLH", "name": "Sambo Chain"}, {"seq": "LHH", "name": "Lock Set"}], "bio": "Sambo representative from Kyiv. Distinct stance, combo strings and Sambo Lock."}, {"id": "mateo", "name": "Mateo", "city": "Mexico City", "style": "Lucha Libre", "title": "Lucha Libre Fighter", "color": "#ff2e5c", "emoji": "🎭", "special": "Top Rope Dive", "specialType": "dash", "accessory": "mask", "build": "stocky", "skin": "#5d3a1e", "hair": "#ff2e5c", "hp": 100, "speed": 2.8, "power": 0.93, "combos": [{"seq": "LHLH", "name": "Top Rope Chain"}, {"seq": "HHL", "name": "Masked Dive"}], "bio": "Lucha Libre representative from Mexico City. Distinct stance, combo strings and Top Rope Dive."}, {"id": "priya", "name": "Priya", "city": "Mumbai", "style": "Kalaripayattu", "title": "Kalaripayattu Fighter", "color": "#ff9a3c", "emoji": "🪔", "special": "Kalari Flow", "specialType": "spin", "accessory": "bun", "build": "slim", "skin": "#e8c39a", "hair": "#ff9a3c", "hp": 107, "speed": 3.2, "power": 1.1, "combos": [{"seq": "LLHL", "name": "Kalari Chain"}, {"seq": "HLHL", "name": "Animal Flow"}], "bio": "Kalaripayattu representative from Mumbai. Distinct stance, combo strings and Kalari Flow."}, {"id": "elias", "name": "Elias", "city": "Athens", "style": "Pankration", "title": "Pankration Fighter", "color": "#e8e0c8", "emoji": "🏛️", "special": "Olympus Grip", "specialType": "slam", "accessory": "headband", "build": "heavy", "skin": "#f0c8a8", "hair": "#e8e0c8", "hp": 124, "speed": 2.9, "power": 1.03, "combos": [{"seq": "HHL", "name": "Olympus Chain"}, {"seq": "LHL", "name": "Ancient Grip"}], "bio": "Pankration representative from Athens. Distinct stance, combo strings and Olympus Grip."}, {"id": "zola", "name": "Zola", "city": "Johannesburg", "style": "Zulu Stick Fighting", "title": "Zulu Stick Fighting Fighter", "color": "#c8ff3c", "emoji": "🛡️", "special": "Nguni Guard", "specialType": "projectile", "accessory": "armband", "build": "tall", "skin": "#a06a42", "hair": "#c8ff3c", "hp": 98, "speed": 3.4, "power": 1.12, "combos": [{"seq": "HLHL", "name": "Nguni Chain"}, {"seq": "LLH", "name": "Shield Breaker"}], "bio": "Zulu Stick Fighting representative from Johannesburg. Distinct stance, combo strings and Nguni Guard."}, {"id": "hana", "name": "Hana", "city": "Honolulu", "style": "Lua Martial Art", "title": "Lua Martial Art Fighter", "color": "#3cd8ff", "emoji": "🌺", "special": "Wave Breaker", "specialType": "spin", "accessory": "ponytail", "build": "slim", "skin": "#c98a5a", "hair": "#3cd8ff", "hp": 105, "speed": 3.8, "power": 0.97, "combos": [{"seq": "LLH", "name": "Wave Chain"}, {"seq": "HLHL", "name": "Tide Flow"}], "bio": "Lua Martial Art representative from Honolulu. Distinct stance, combo strings and Wave Breaker."}, {"id": "omar", "name": "Omar", "city": "Cairo", "style": "Tahtib Stick Art", "title": "Tahtib Stick Art Fighter", "color": "#ffd94d", "emoji": "☀️", "special": "Nile Staff", "specialType": "projectile", "accessory": "hood", "build": "tall", "skin": "#8a5a34", "hair": "#ffd94d", "hp": 112, "speed": 2.7, "power": 1.14, "combos": [{"seq": "HLH", "name": "Nile Chain"}, {"seq": "LLHL", "name": "Staff Rain"}], "bio": "Tahtib Stick Art representative from Cairo. Distinct stance, combo strings and Nile Staff."}, {"id": "ines", "name": "Ines", "city": "Lisbon", "style": "Jogo do Pau", "title": "Jogo do Pau Fighter", "color": "#7a5cff", "emoji": "🌊", "special": "Atlantic Sweep", "specialType": "spin", "accessory": "ponytail", "build": "slim", "skin": "#f0d0b0", "hair": "#7a5cff", "hp": 96, "speed": 3.1, "power": 0.99, "combos": [{"seq": "HLHL", "name": "Atlantic Chain"}, {"seq": "LHH", "name": "Harbour Sweep"}], "bio": "Jogo do Pau representative from Lisbon. Distinct stance, combo strings and Atlantic Sweep."}, {"id": "boris", "name": "Boris", "city": "Sofia", "style": "Kukeri Brawler", "title": "Kukeri Brawler Fighter", "color": "#ff7a3c", "emoji": "👹", "special": "Kukeri Charge", "specialType": "dash", "accessory": "mask", "build": "heavy", "skin": "#7a4a2b", "hair": "#ff7a3c", "hp": 113, "speed": 2.8, "power": 1.24, "combos": [{"seq": "HHL", "name": "Kukeri Rampage"}, {"seq": "LHH", "name": "Bell Charge"}], "bio": "Kukeri Brawler representative from Sofia. Distinct stance, combo strings and Kukeri Charge."}, {"id": "aiko", "name": "Aiko", "city": "Kyoto", "style": "Aikido", "title": "Aikido Fighter", "color": "#ffb8d8", "emoji": "🌸", "special": "Blossom Redirect", "specialType": "dash", "accessory": "bun", "build": "slim", "skin": "#5d3a1e", "hair": "#ffb8d8", "hp": 110, "speed": 3.5, "power": 1.01, "combos": [{"seq": "LHL", "name": "Blossom Redirect"}, {"seq": "HL", "name": "Harmony Throw"}], "bio": "Aikido representative from Kyoto. Distinct stance, combo strings and Blossom Redirect."}, {"id": "tane", "name": "Tane", "city": "Auckland", "style": "Mau Rakau", "title": "Mau Rakau Fighter", "color": "#3cffb8", "emoji": "🌿", "special": "Taiaha Strike", "specialType": "projectile", "accessory": "headband", "build": "tall", "skin": "#e8c39a", "hair": "#3cffb8", "hp": 117, "speed": 3.5, "power": 1.18, "combos": [{"seq": "HLHL", "name": "Taiaha Chain"}, {"seq": "LLH", "name": "Forest Strike"}], "bio": "Mau Rakau representative from Auckland. Distinct stance, combo strings and Taiaha Strike."}, {"id": "freya", "name": "Freya", "city": "Reykjavik", "style": "Glima Wrestling", "title": "Glima Wrestling Fighter", "color": "#a8e8ff", "emoji": "❄️", "special": "Glacier Throw", "specialType": "slam", "accessory": "braid", "build": "stocky", "skin": "#f0c8a8", "hair": "#a8e8ff", "hp": 101, "speed": 3.7, "power": 1.03, "combos": [{"seq": "HHL", "name": "Glacier Grip"}, {"seq": "HLH", "name": "Ice Chain"}], "bio": "Glima Wrestling representative from Reykjavik. Distinct stance, combo strings and Glacier Throw."}, {"id": "ravi", "name": "Ravi", "city": "Chennai", "style": "Silambam", "title": "Silambam Fighter", "color": "#ffcf3c", "emoji": "🌀", "special": "Silambam Whirl", "specialType": "spin", "accessory": "headband", "build": "slim", "skin": "#a06a42", "hair": "#ffcf3c", "hp": 108, "speed": 3.0, "power": 1.2, "combos": [{"seq": "LLHL", "name": "Whirl Chain"}, {"seq": "HLHL", "name": "Staff Cyclone"}], "bio": "Silambam representative from Chennai. Distinct stance, combo strings and Silambam Whirl."}, {"id": "nia", "name": "Nia", "city": "Nairobi", "style": "Maasai Spear Dance", "title": "Maasai Spear Dance Fighter", "color": "#ff4d6d", "emoji": "🦁", "special": "Savanna Leap", "specialType": "dash", "accessory": "beads", "build": "tall", "skin": "#c98a5a", "hair": "#ff4d6d", "hp": 115, "speed": 3.0, "power": 1.05, "combos": [{"seq": "LHLH", "name": "Savanna Chain"}, {"seq": "HLH", "name": "Leap Strike"}], "bio": "Maasai Spear Dance representative from Nairobi. Distinct stance, combo strings and Savanna Leap."}];
const ARENAS=[
 {id:'warri',name:'Warri Waterfront',sky:0x04121e,fog:0x06231f,floor:0x0d2b26,neon:0x19f0a0,accent:0xffd94d},
 {id:'lagos',name:'Lagos Skyline',sky:0x12082b,fog:0x241040,floor:0x1d0f38,neon:0xffd94d,accent:0xff2e88},
 {id:'tokyo',name:'Tokyo Arcade District',sky:0x0a0620,fog:0x2b0a3d,floor:0x180b30,neon:0xff2e88,accent:0x2ee6ff},
 {id:'nyc',name:'New York Rooftop',sky:0x060a1e,fog:0x12244d,floor:0x101a30,neon:0x2ea6ff,accent:0xff7a00},
 {id:'rio',name:'Rio Carnival Ring',sky:0x1e0628,fog:0x3d1152,floor:0x2b0f38,neon:0xc44dff,accent:0x19f0a0},
 {id:'bangkok',name:'Bangkok Temple Yard',sky:0x1e0a06,fog:0x3d1a0a,floor:0x2b180d,neon:0xff3c3c,accent:0xffd94d},
 {id:'paris',name:'Paris Neon Rooftops',sky:0x0d1026,fog:0x2a2450,floor:0x181430,neon:0x7a5cff,accent:0xffb8d8,transition:'Paris Metro Platform'},
 {id:'seoul',name:'Seoul Han River Deck',sky:0x061626,fog:0x10304d,floor:0x0d2233,neon:0x3c8aff,accent:0xffd94d,transition:'Seoul Arcade Basement'},
 {id:'mumbai',name:'Mumbai Monsoon Market',sky:0x160b26,fog:0x3d1a3d,floor:0x241430,neon:0xff9a3c,accent:0x3cf0c8,transition:'Mumbai Rooftop Cinema'},
 {id:'cairo',name:'Cairo Nile Promenade',sky:0x1a1206,fog:0x3d2c0a,floor:0x2b2010,neon:0xffd94d,accent:0x3cd8ff,transition:'Cairo Old Town Alley'}
];
const STORY=['The Global Circuit opens under neon lights. Thirty cities sent their best. Only one leaves champion.','The crowd is watching now. Every city back home is watching too.','Deeper into the ladder. Styles clash — adapt or fall.','No easy rounds left. This is where legends separate from contenders.','One fight from the final. Your city holds its breath.','THE FINAL. Champion of the Global Circuit — or another name on the wall.'];
const DIFF={easy:{label:'Easy',react:0.35,aggro:0.35,block:0.15,dmg:0.8},normal:{label:'Normal',react:0.6,aggro:0.6,block:0.35,dmg:1},hard:{label:'Hard',react:0.9,aggro:0.9,block:0.6,dmg:1.15}};
const ATTACKS={
 light:{dmg:5,range:1.55,startup:90,active:110,recover:170,knock:0.05,stun:210,energy:7},
 heavy:{dmg:11,range:1.65,startup:210,active:140,recover:330,knock:0.11,stun:330,energy:11},
 special:{dmg:16,range:1.9,startup:180,active:220,recover:420,knock:0.16,stun:420,energy:-50},
 throw:{dmg:12,range:1.05,startup:120,active:120,recover:380,knock:0.3,stun:650,energy:8,unblockable:true},
 air:{dmg:7,range:1.6,startup:80,active:140,recover:220,knock:0.09,stun:300,energy:8}
};
function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
/* ---- v6 true 3D arena + 4D dimension shift (pure logic, tested) ---- */
const ARENA_RADIUS=6.4;
const DIMENSION_COST=25,DIMENSION_MS=3200;
function dist3(a,b){const dx=(b.x||0)-(a.x||0),dz=(b.z||0)-(a.z||0);return Math.hypot(dx,dz);}
function radialDist(f){return Math.hypot(f.x||0,f.z||0);}
function clampToArena(f,r){r=r||ARENA_RADIUS;const d=radialDist(f);if(d>r){f.x*=r/d;f.z*=r/d;}return f;}
function facingVector(f,foe){const dx=foe.x-f.x,dz=(foe.z||0)-(f.z||0),d=Math.hypot(dx,dz)||1;return{x:dx/d,z:dz/d,dist:d,yaw:Math.atan2(dx,dz)};}
function inRange3D(att,def,range){const fv=facingVector(att,def);const dot=fv.x*(att.fx!=null?att.fx:att.facing)+fv.z*(att.fz||0);return fv.dist<=range&&dot>=-0.2;}
function sidestepVector(f,foe,dir){const fv=facingVector(f,foe);return{x:-fv.z*dir,z:fv.x*dir};}
function dimensionReady(f){return f.energy>=DIMENSION_COST&&!(f.dimT>0);}
function activateDimension(f){if(!dimensionReady(f))return false;f.energy-=DIMENSION_COST;f.dimT=DIMENSION_MS;return true;}
function timeScaleFor(f,foe){if(f.dimT>0)return 1.12;if(foe&&foe.dimT>0)return 0.32;return 1;}
const QUALITY_PRESETS={low:{label:'Low',pr:1,shadow:0,crowd:26,particles:0.45,props:0,glow:false},medium:{label:'Medium',pr:1.5,shadow:1024,crowd:56,particles:0.8,props:1,glow:true},high:{label:'High',pr:2,shadow:2048,crowd:96,particles:1.25,props:2,glow:true}};
function autoQualityTier(mem,cores,minSide){mem=mem||4;cores=cores||4;return (mem>=6&&cores>=6&&(minSide||0)>=500)?'high':(mem>=3&&cores>=4)?'medium':'low';}
function makeFighter(def,x,facing,z){return{def,x,z:z||0,y:0,vx:0,vz:0,vy:0,facing,fx:facing,fz:0,dimT:0,sidestep:0,hp:def.hp,maxhp:def.hp,energy:25,state:'idle',stateT:0,attack:null,hitDone:false,blocking:false,combo:0,comboT:0,wins:0,flash:0,walkPhase:0,inputSeq:'',seqT:0,ko:false,down:0,launched:0,personality:personalityFor(def)};}
function checkComboString(def,seq){
 const combos=movesetFor(def).combos.slice().sort((a,b)=>b.seq.length-a.seq.length);
 for(const c of combos){if(seq.endsWith(c.seq))return c;}
 return null;
}
function applyHit(att,def,atk,opts){
 opts=opts||{};if(def.hp<=0)return{hit:false};
 let dmgJuggle=false;const blocking=def.blocking&&def.y===0&&!atk.unblockable;
 const juggle=def.y>0.25||def.launched>0;
 if(juggle)dmgJuggle=true;
 let dmg=atk.dmg*att.def.power*(opts.dmgMul||1);
 if(opts.comboBonus)dmg*=1.35;
 if(dmgJuggle)dmg*=1.15;
 if(blocking)dmg*=0.12;
 def.hp=Math.max(0,def.hp-dmg);def.flash=140;
 const kb=atk.knock*(blocking?0.5:1);def.vx=(att.fx!=null?att.fx:att.facing)*kb;def.vz=(att.fz||0)*kb;
 if(!blocking){def.state='hit';def.stateT=atk.stun;def.attack=null;if(atk.unblockable||dmgJuggle||atk.knock>=0.16){def.launched=650;def.vy=Math.max(def.vy||0,0.13);def.y=Math.max(def.y,0.05);}if(atk.unblockable)def.down=900;}
 att.energy=clamp(att.energy+(atk.energy>0?atk.energy:0),0,100);
 def.energy=clamp(def.energy+5,0,100);
 if(!blocking){att.combo++;att.comboT=1100;}else att.combo=0;
 return{hit:true,blocked:blocking,dmg,ko:def.hp<=0,combo:att.combo,juggle:dmgJuggle,thrown:!!atk.unblockable};
}
function aiThink(ai,foe,diff,rnd){
 rnd=rnd||Math.random;const base=DIFF[diff]||DIFF.normal;const pers=PERSONALITIES[ai.personality||personalityFor(ai.def)]||PERSONALITIES.balanced;const d={react:clamp(base.react*pers.react,0,1),aggro:clamp(base.aggro*pers.aggro,0,1),block:clamp(base.block*pers.block,0,1),dmg:base.dmg};
 const dist=dist3(ai,foe),dx=foe.x-ai.x,dz=(foe.z||0)-(ai.z||0);
 const out={left:false,right:false,in:false,out:false,jump:false,block:false,light:false,heavy:false,special:false,throw:false,dimension:false,world:true};
 if(ai.state==='hit'||ai.attack)return out;
 if(ai.energy>=DIMENSION_COST&&dist<3.2&&foe.attack&&rnd()<0.3*d.react){out.dimension=true;return out;}
 if(foe.attack&&dist<3&&rnd()<d.react*0.45){if(rnd()<0.5)out.in=true;else out.out=true;return out;} // sidestep evade in depth
 if(foe.attack&&dist<3&&rnd()<d.block){out.block=true;return out;}
 if(ai.energy>=50&&dist>3.4&&dist<8.5&&rnd()<(ai.personality==='zoner'?d.aggro*0.9:d.aggro*0.5)){out.special=true;return out;}
 if(dist<1.15&&rnd()<(ai.personality==='grappler'?0.42:0.1)*d.aggro){out.throw=true;return out;}
 if(ai.personality==='turtle'&&dist>2.2&&rnd()<0.55){out.block=true;return out;}
 if(ai.personality==='counter'&&foe.attack&&dist<3.6&&rnd()<0.75){out.block=true;return out;}
 if(dist>1.65){if(Math.abs(dx)>0.35){if(dx>0)out.right=true;else out.left=true;}if(Math.abs(dz)>0.35){if(dz<0)out.in=true;else out.out=true;}if(rnd()<0.016*d.react)out.jump=true;return out;}
 if(Math.abs(dz)>0.9){if(dz<0)out.in=true;else out.out=true;return out;} // re-align in depth before striking
 const r=rnd();
 if(r<d.aggro*0.55)out.light=true;
 else if(r<d.aggro*0.8)out.heavy=true;
 else if(r<d.aggro*0.8+d.block*0.25)out.block=true;
 else if(rnd()<0.35){if(rnd()<0.5)out.in=true;else out.out=true;}else if(dx>0)out.left=true;else out.right=true;
 return out;
}
function roundWinner(p1,p2,timeLeft){
 if(p1.hp<=0&&p2.hp<=0)return'draw';
 if(p2.hp<=0)return'p1';if(p1.hp<=0)return'p2';
 if(timeLeft<=0){if(p1.hp===p2.hp)return'draw';return p1.hp>p2.hp?'p1':'p2';}
 return null;
}
function isCounterHold(def,now){return def.blocking&&def.blockStart&&now-def.blockStart<=200;}
function hazardDamage(x,z){return Math.hypot(x||0,z||0)>6.15?6:0;}
function exCost(energy){return energy>=50?'special':energy>=25?'ex':null;}

const PERSONALITIES={
 rushdown:{label:'Rushdown',aggro:1.45,block:0.55,react:1.15,desc:'Relentless pressure, chains lights, rarely retreats.'},
 turtle:{label:'Turtle',aggro:0.55,block:1.8,react:1.1,desc:'Blocks, waits, punishes mistakes.'},
 counter:{label:'Counter',aggro:0.8,block:1.5,react:1.45,desc:'Baits attacks, counter-holds, punishes.'},
 grappler:{label:'Grappler',aggro:1.1,block:0.8,react:0.95,desc:'Closes distance, throws and slams.'},
 zoner:{label:'Zoner',aggro:0.9,block:0.9,react:1.05,desc:'Controls space with specials/projectiles.'},
 trickster:{label:'Trickster',aggro:1.15,block:0.7,react:1.3,desc:'Jumps, cross-ups, unpredictable timing.'},
 balanced:{label:'Balanced',aggro:1,block:1,react:1,desc:'All-round game plan.'}};
function personalityFor(def){
 const st=(def&&def.style||'').toLowerCase();
 if(/wrestling|judo|sambo|glima|pehlwani|pankration|lucha/.test(st))return'grappler';
 if(/aikido|krav|lua/.test(st))return'counter';
 if(/stick|staff|silambam|tahtib|jogo|mau rakau|spear/.test(st))return'zoner';
 if(/capoeira|taekwondo|savate|kalaripayattu|kukeri/.test(st))return'trickster';
 if(/karate|kung fu|muay/.test(st))return'balanced';
 if(/boxing|dambe|brawler/.test(st))return'rushdown';
 const ids=FIGHTERS.map(f=>f.id);const i=ids.indexOf(def&&def.id);
 return['rushdown','turtle','counter','trickster','balanced'][Math.abs(i)%5];
}
const BOSS={id:'obsidian',name:'Obsidian',city:'Unknown',style:'Void Circuit Champion',title:'Final Boss',color:'#0a0a18',emoji:'👑',special:'Eclipse Slam',specialType:'slam',accessory:'mask',build:'heavy',skin:'#3a2a3a',hair:'#c44dff',hp:155,speed:3.4,power:1.32,combos:[{seq:'HHLH',name:'Eclipse Chain'},{seq:'LHLH',name:'Void Pressure'}],bio:'The undefeated champion of the Void Circuit. Unlock by clearing Arcade or winning 10 matches.'};
const SKINS=[
 {id:'classic',name:'Classic',color:null,unlock:0},
 {id:'gold',name:'Gold',color:'#ffd94d',unlock:5},
 {id:'void',name:'Void Blackout',color:'#14142c',unlock:10},
 {id:'crimson',name:'Crimson Neon',color:'#ff2e5c',unlock:15},
 {id:'ice',name:'Ice Circuit',color:'#a8e8ff',unlock:25},
 {id:'champion',name:'Champion Prism',color:'#c44dff',unlock:40}];
function frameData(){return Object.keys(ATTACKS).map(k=>{const a=ATTACKS[k];return{move:k,startup:Math.round(a.startup/16.7),active:Math.round(a.active/16.7),recovery:Math.round(a.recover/16.7),damage:a.dmg,range:a.range,onBlock:a.unblockable?'unblockable':(k==='light'?-2:k==='heavy'?-9:-14)};});}
function comboTrials(def){return movesetFor(def).combos.map((c,i)=>({n:i+1,seq:c.seq,name:c.name,goal:'Land '+c.seq.split('').join(' → ')+' ('+c.name+')'+(c.moves?' — '+c.moves:'')}));}
function rivalFor(def){const others=FIGHTERS.filter(f=>f.id!==def.id);let h=0;for(const ch of def.id)h=(h*31+ch.charCodeAt(0))%997;return others[h%others.length];}
function storyCards(def){const r=rivalFor(def);return[
 def.name+' of '+def.city+' enters the Global Circuit carrying '+def.style+' — and a point to prove.',
 'Rivalry ignites: '+r.name+' ('+r.style+', '+r.city+') has been calling '+def.name+' out across every neon feed.',
 'The bracket tightens. Crowds chant. '+def.special+' is loaded.',
 'Finals night. '+r.name+' waits under the lights. One champion leaves.'];}
function makeTournament(playerIdx,rnd){rnd=rnd||Math.random;const pool=FIGHTERS.map((f,i)=>i).filter(i=>i!==playerIdx);for(let i=pool.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}const entrants=[playerIdx].concat(pool.slice(0,7));return{entrants,round:0,alive:entrants.slice(),results:[]};}
function survivalScaling(wave){return{hpMul:1+wave*0.06,dmgMul:1+wave*0.04,speedMul:1+Math.min(0.35,wave*0.02),heal:22};}
function rankTier(points){const tiers=[[0,'Bronze'],[100,'Silver'],[250,'Gold'],[500,'Platinum'],[900,'Diamond'],[1400,'Neon Legend']];let t=tiers[0];for(const x of tiers)if(points>=x[0])t=x;return{name:t[1],points,next:tiers.find(x=>x[0]>points)||null};}
function checksum(str){let h=5381;for(let i=0;i<str.length;i++)h=((h<<5)+h+str.charCodeAt(i))>>>0;return h.toString(36);}
function encodeCode(prefix,obj){const json=JSON.stringify(obj);const b64=(typeof Buffer!=='undefined'?Buffer.from(json,'utf8').toString('base64'):btoa(unescape(encodeURIComponent(json)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');return prefix+'-'+b64+'.'+checksum(json);}
function decodeCode(code,prefix){try{const m=String(code).trim().match(new RegExp('^'+prefix+'-([A-Za-z0-9_-]+)\\.([a-z0-9]+)$'));if(!m)return null;let b64=m[1].replace(/-/g,'+').replace(/_/g,'/');while(b64.length%4)b64+='=';const json=typeof Buffer!=='undefined'?Buffer.from(b64,'base64').toString('utf8'):decodeURIComponent(escape(atob(b64)));if(checksum(json)!==m[2])return null;return JSON.parse(json);}catch(e){return null;}}
const CUSTOM_STYLES=['Street Boxing','Heavyweight Boxing','Bare-Knuckle Boxing','Dambe Boxing','Afrobeat Brawler','Muay Thai','Karate','Capoeira','Lua Martial Art','Wrestling','Judo','Sambo','Glima Wrestling','Pehlwani Wrestling','Pankration','Lucha Libre','Aikido','Kung Fu','Kalaripayattu','Krav Maga','Taekwondo','Savate','Savate Kickboxing','Zulu Stick Fighting','Tahtib Stick Art','Jogo do Pau','Silambam','Mau Rakau','Maasai Spear Dance','Kukeri Brawler','Custom Style'];
const SKIN_TONES=['#f0d0b0','#e8c39a','#c98a5a','#a06a42','#8a5a34','#7a4a2b','#5d3a1e'];
function sanitizeLearned(o){const out={};if(o&&typeof o==='object'){for(const k of Object.keys(STYLE_MOVES)){const xp=clamp(Math.round(+o[k]||0),0,5000);if(xp>0)out[k]=xp;}}return out;}
function validateCustomFighter(o){if(!o||typeof o!=='object')return null;const name=String(o.name||'').slice(0,18).trim();if(!name)return null;
 const hex=v=>/^#[0-9a-f]{6}$/i.test(v||'')?v:null;
 return{id:'custom-'+checksum(name+o.city+o.style),name,city:String(o.city||'Custom City').slice(0,20),
 style:CUSTOM_STYLES.includes(o.style)?o.style:'Custom Style',title:'Custom Fighter',
 color:hex(o.color)||'#ff2e88',emoji:['⭐','🔥','⚡','👑','🐉','🦁','💀','🌙','☀️','🎭'].includes(o.emoji)?o.emoji:'⭐',
 special:String(o.special||'Custom Special').slice(0,24),
 specialType:['projectile','dash','spin','slam'].includes(o.specialType)?o.specialType:'dash',
 accessory:['cap','mask','hood','headband','mohawk','ponytail','bun','beard','chain','armband','gloves','belt','braid','beads'].includes(o.accessory)?o.accessory:'cap',
 build:['slim','stocky','heavy','tall'].includes(o.build)?o.build:'stocky',
 skin:SKIN_TONES.includes(o.skin)?o.skin:'#c98a5a',hair:hex(o.hair)||hex(o.color)||'#ff2e88',
 hp:clamp(+o.hp||105,80,135),speed:clamp(+o.speed||3.2,2.4,4.2),power:clamp(+o.power||1.05,0.8,1.35),
 combos:[{seq:'LLH',name:name+' Chain'},{seq:'HLH',name:name+' Finisher'}],
 learned:sanitizeLearned(o.learned),hybridName:String(o.hybridName||'').replace(/[^A-Za-z0-9 '\-]/g,'').slice(0,32).trim(),bio:'Custom fighter created by a player. Base style: '+(CUSTOM_STYLES.includes(o.style)?o.style:'Custom Style')+'.',custom:true};}
const ARENA_TRANSITIONS={warri:'Warri Market Street',lagos:'Lagos Under-Bridge',tokyo:'Tokyo Subway Platform',nyc:'NYC Subway Car',rio:'Rio Street Carnival',bangkok:'Bangkok Night Market'};
function transitionName(arena){return arena.transition||ARENA_TRANSITIONS[arena.id]||(arena.name+' — Lower Level');}

/* ---- v4 real fight moves per style family ---- */
const STYLE_MOVES={
 boxing:{label:'Boxing',stance:'peek-a-boo guard, chin tucked, bouncing on toes',light:[['Jab','jab'],['Lead Hook','hook'],['Body Jab','bodyjab'],['Lead Uppercut','uppercut'],['Shovel Hook','hook']],heavy:[['Cross','cross'],['Rear Uppercut','uppercut'],['Overhand Right','overhand'],['Rear Hook','hook'],['Body Cross','cross']],throw:[['Clinch Shove','clinch'],['Clinch Uppercut Break','uppercut']],air:[['Leaping Hook','hook']],combos:[{seq:'LLHH',name:'Jab-Jab-Cross-Hook',moves:'Jab → Jab → Cross → Lead Hook'},{seq:'HLHL',name:'Cross-Hook-Uppercut',moves:'Cross → Lead Hook → Rear Uppercut → Jab'}]},
 muay:{label:'Muay Thai — Eight Limbs',stance:'upright, light lead leg checking kicks',light:[['Teep (push kick)','teep'],['Lead Elbow','elbow'],['Switch Kick','roundhouse'],['Lead Roundhouse','roundhouse'],['Push Elbow','elbow']],heavy:[['Rear Roundhouse','roundhouse'],['Clinch Knee','knee'],['Spinning Elbow','spinelbow'],['Jumping Switch Knee','knee'],['Overhand Elbow','elbow']],throw:[['Clinch Dump','clinch'],['Clinch Turn & Knee','knee']],air:[['Flying Knee','knee']],combos:[{seq:'LHLH',name:'Teep-Roundhouse-Elbow-Knee',moves:'Teep (push kick) → Rear Roundhouse → Lead Elbow → Clinch Knee'},{seq:'HHLL',name:'Eight Limbs Barrage',moves:'Rear Roundhouse → Clinch Knee → Lead Elbow → Teep (push kick)'}]},
 karate:{label:'Karate',stance:'kamae guard, hips coiled',light:[['Kizami-zuki (lead punch)','jab'],['Mae-geri (front kick)','frontkick'],['Shuto-uke chop','chop'],['Oi-zuki lunge punch','cross'],['Yoko-geri side kick','sidekick']],heavy:[['Gyaku-zuki (reverse punch)','cross'],['Mawashi-geri (round kick)','roundhouse'],['Uraken backfist','backfist'],['Ushiro-geri back kick','backkick'],['Empi elbow strike','elbow']],throw:[['O-soto-gari sweep','sweep'],['De-ashi-barai foot sweep','sweep']],air:[['Tobi-geri jumping kick','frontkick']],combos:[{seq:'LLHL',name:'Kizami-Gyaku-Mawashi',moves:'Kizami-zuki (lead punch) → Mae-geri (front kick) → Gyaku-zuki (reverse punch) → Shuto-uke chop'},{seq:'HLHH',name:'Dojo Barrage',moves:'Gyaku-zuki (reverse punch) → Mae-geri (front kick) → Mawashi-geri (round kick) → Uraken backfist'}]},
 grapple:{label:'Grappling',stance:'low crouch, hands reaching for grips',light:[['Collar Tie Snap','clinch'],['Low Single Entry','shoot'],['Arm Drag','clinch'],['Duck-Under Entry','shoot'],['Russian Tie Drag','clinch']],heavy:[['Double-Leg Takedown','shoot'],['Hip Toss','hipthrow'],['Suplex','suplex'],['Uchi-mata inner-thigh throw','hipthrow'],['Fireman Carry (kata-guruma)','hipthrow']],throw:[['Ippon Seoi-nage','hipthrow'],['Harai-goshi sweeping hip throw','hipthrow']],air:[['Flying Armbar Entry','lock']],combos:[{seq:'LHHL',name:'Snap-Double-Suplex',moves:'Collar Tie Snap → Double-Leg Takedown → Suplex → Arm Drag'},{seq:'HLHL',name:'Grip-to-Throw Chain',moves:'Hip Toss → Collar Tie Snap → Double-Leg Takedown → Arm Drag'}]},
 capoeira:{label:'Capoeira',stance:'ginga sway, never still',light:[['Ginga Step Kick','capkick'],['Meia-lua de frente','capkick'],['Negativa Sweep','sweep'],['Ponteira front kick','frontkick'],['Chapa side kick','sidekick']],heavy:[['Armada (spinning kick)','spinkick'],['Queixada','capkick'],['Au Batido','spinkick'],['Meia-lua de compasso','capkick'],['Martelo hammer kick','roundhouse']],throw:[['Tesoura Scissor Takedown','sweep'],['Rasteira sweep','sweep']],air:[['Macaco Flip Kick','spinkick']],combos:[{seq:'HLHL',name:'Ginga-Armada Flow',moves:'Armada (spinning kick) → Ginga Step Kick → Queixada → Negativa Sweep'},{seq:'LLHH',name:'Roda Cyclone',moves:'Meia-lua de frente → Negativa Sweep → Armada (spinning kick) → Au Batido'}]},
 kick:{label:'Kicking Arts',stance:'bladed stance, rear leg loaded',light:[['Front Snap Kick','frontkick'],['Side Kick','sidekick'],['Axe Kick','axekick'],['Crescent Kick','roundhouse'],['Push Kick','teep']],heavy:[['Roundhouse Kick','roundhouse'],['Back Kick','backkick'],['Spinning Hook Kick','spinkick'],['Tornado Kick','spinkick'],['Jumping Side Kick','sidekick']],throw:[['Leg Sweep','sweep'],['Catch & Sweep','sweep']],air:[['Jumping Back Kick','backkick']],combos:[{seq:'LLHL',name:'Snap-Side-Roundhouse',moves:'Front Snap Kick → Side Kick → Roundhouse Kick → Axe Kick'},{seq:'HLHH',name:'Tornado Chain',moves:'Roundhouse Kick → Front Snap Kick → Spinning Hook Kick → Back Kick'}]},
 kungfu:{label:'Kung Fu',stance:'low horse stance, flowing hands',light:[['Chain Punch','jab'],['Palm Strike','palm'],['Crane Beak','chop'],['Snake Hand Strike','chop'],['Low Sweep Kick','sweep']],heavy:[['Dragon Palm','palm'],['Tiger Claw Rake','claw'],['Whirlwind Kick','spinkick'],['Leopard Fist','jab'],['Iron Broom Sweep','sweep']],throw:[['Shuai Jiao Throw','hipthrow'],['Chin Na Joint Lock','lock']],air:[['Butterfly Kick','spinkick']],combos:[{seq:'LLLH',name:'Chain-Palm-Dragon',moves:'Chain Punch → Chain Punch → Palm Strike → Dragon Palm'},{seq:'HLHL',name:'Five Animals Flow',moves:'Tiger Claw Rake → Crane Beak → Whirlwind Kick → Palm Strike'}]},
 krav:{label:'Krav Maga / Self-Defence',stance:'hands up, scanning, explosive',light:[['Palm Heel Strike','palm'],['Groin Kick','frontkick'],['Hammerfist','hammer'],['Eye Jab Feint','jab'],['Low Side Kick','sidekick']],heavy:[['Elbow Strike','elbow'],['Knee Strike','knee'],['360 Defence Counter','cross'],['Bursting Palm','palm'],['Spinning Back Elbow','spinelbow']],throw:[['Headlock Takedown','hipthrow'],['Arm-Bar Takedown','lock']],air:[['Jumping Hammerfist','hammer']],combos:[{seq:'LLHH',name:'Burst Counter',moves:'Palm Heel Strike → Groin Kick → Elbow Strike → Knee Strike'},{seq:'HLHL',name:'Neutraliser Chain',moves:'Elbow Strike → Palm Heel Strike → Knee Strike → Hammerfist'}]},
 weapon:{label:'Stick / Staff Arts',stance:'weapon chambered, bouncing footwork',light:[['Angle-1 Strike','stick'],['Punyo Thrust','stick'],['Low Sweep Strike','sweep'],['Angle-2 Backhand Strike','stick'],['Redonda Round Strike','stickspin']],heavy:[['Abanico Fan Strike','stickspin'],['Overhead Smash','hammer'],['Spinning Staff','stickspin'],['Witik Whip Strike','stick'],['Largo Mano Power Strike','hammer']],throw:[['Disarm & Sweep','sweep'],['Stick Trap & Throw','hipthrow']],air:[['Leaping Overhead','hammer']],combos:[{seq:'HLHL',name:'Abanico Chain',moves:'Abanico Fan Strike → Angle-1 Strike → Spinning Staff → Punyo Thrust'},{seq:'LLHH',name:'Staff Rain',moves:'Angle-1 Strike → Low Sweep Strike → Overhead Smash → Abanico Fan Strike'}]},
 brawler:{label:'Street Brawler',stance:'loose guard, swinging from the hips',light:[['Haymaker Jab','jab'],['Body Shot','bodyjab'],['Headbutt Feint Hook','hook'],['Slap Hook','hook'],['Shin Kick','frontkick']],heavy:[['Wild Overhand','overhand'],['Shoulder Charge','shoulder'],['Ground Pound','hammer'],['Running Knee','knee'],['Spinning Backfist','backfist']],throw:[['Bear Hug Slam','suplex'],['Headlock Slam','hipthrow']],air:[['Diving Elbow','elbow']],combos:[{seq:'LHHL',name:'Street Barrage',moves:'Haymaker Jab → Wild Overhand → Shoulder Charge → Body Shot'},{seq:'HLHH',name:'No Rules Chain',moves:'Wild Overhand → Headbutt Feint Hook → Ground Pound → Shoulder Charge'}]}
};
function styleFamily(def){const s=(def&&def.style||'').toLowerCase();
 if(/muay/.test(s))return'muay';
 if(/capoeira|lua/.test(s))return'capoeira';
 if(/wrestling|judo|sambo|glima|pehlwani|pankration|lucha|aikido/.test(s))return'grapple';
 if(/karate/.test(s))return'karate';
 if(/kung|kalaripayattu/.test(s))return'kungfu';
 if(/krav/.test(s))return'krav';
 if(/stick|staff|silambam|tahtib|jogo|mau|spear/.test(s))return'weapon';
 if(/taekwondo|savate/.test(s))return'kick';
 if(/boxing|dambe/.test(s))return'boxing';
 return'brawler';}
/* v4.1: 28 combos per fighter. All strings are 4 inputs over L=Light, H=Heavy,
   T=Throw-finisher, so no combo is a prefix of another and every string is
   actually reachable in play (a shorter string would trigger early and
   block any longer string built on it). Signature combos are kept first,
   padded to 4 inputs; the rest are generated per fighter from the style
   family's real move pool with city-flavoured names. */
const COMBO_SEQS=['LLHH','LHLH','LHHL','HLLH','HLHL','HHLL','LLLH','LLHL','LHLL','HLLL','HLHH','HHLH','HHHL','LHHH','LLHT','LHLT','LHHT','HLLT','HLHT','HHLT','LLLT','HHHT','LHTT','HLTT','LLTT','HHTT','LTLH','HTHL','TLHL','THLH','TLLH','THHL'];
const COMBO_EPITHETS={boxing:['Peek-a-Boo','Pocket','Rope-a-Dope','Southpaw'],muay:['Eight Limbs','Clinch','Nak Muay','Teep Wall'],karate:['Kamae','Dojo','Kata','Zanshin'],grapple:['Grip Fight','Tatami','Mat Return','Top Pressure'],capoeira:['Ginga','Roda','Berimbau','Negativa'],kick:['Bladed','Tornado','Skyline','Axe Fall'],kungfu:['Horse Stance','Five Animals','Iron Palm','Flowing Water'],krav:['Burst','Neutraliser','360','Retzev'],weapon:['Abanico','Redonda','Largo','Sinawali'],brawler:['No Rules','Bar Room','Street','Concrete']};
const COMBO_SUFFIXES=['Chain','Barrage','Flow','Pressure','Sequence','Rush','Trap'];
function comboMovesBreakdown(fam,seq,seed){
 let li=0,hi=0;const out=[];
 for(const ch of seq){
  if(ch==='L'){out.push(fam.light[(seed+li)%fam.light.length][0]);li++;}
  else if(ch==='H'){out.push(fam.heavy[(seed+hi)%fam.heavy.length][0]);hi++;}
  else out.push(fam.throw[seed%fam.throw.length][0]);
 }
 return out.join(' → ');
}

/* ---- v5 style learning: learn other families, unlock moves + hybrid combos ---- */
const STYLE_LEVEL_XP=[0,100,250,500,900,1400]; // index = level 0..5
const LEARNED_COMBOS_BY_LEVEL=[0,2,4,6,9,12];
function styleLevel(xp){let lvl=0;for(let i=1;i<STYLE_LEVEL_XP.length;i++)if((xp||0)>=STYLE_LEVEL_XP[i])lvl=i;return lvl;}
function styleProgressInfo(def,family){
 const base=styleFamily(def)===family;
 const xp=base?STYLE_LEVEL_XP[5]:((def.learned||{})[family]||0);
 const lvl=base?5:styleLevel(xp);
 const next=lvl<5?STYLE_LEVEL_XP[lvl+1]:null;
 return{family,label:STYLE_MOVES[family].label,base,xp,level:lvl,nextXp:next,
  combosUnlocked:base?28:LEARNED_COMBOS_BY_LEVEL[lvl],
  movesUnlocked:base?'all':(lvl===0?'none':lvl===1?'2 light':lvl===2?'3 light + 2 heavy':lvl===3?'4 light + 3 heavy + throw/air':lvl===4?'all light/heavy + throw/air':'ALL moves')};
}
function learnedUnlocks(def){
 // returns merged extra moves + hybrid combos from every learned family
 const extra={light:[],heavy:[],throw:[],air:[]},combos=[];
 const baseFam=styleFamily(def);
 for(const famKey of Object.keys(STYLE_MOVES)){
  if(famKey===baseFam)continue;
  const lvl=styleLevel((def.learned||{})[famKey]||0);
  if(lvl<1)continue;
  const fam=STYLE_MOVES[famKey];
  const nL=[0,2,3,4,5,5][lvl],nH=[0,0,2,3,5,5][lvl];
  fam.light.slice(0,nL).forEach(m=>extra.light.push(m));
  fam.heavy.slice(0,nH).forEach(m=>extra.heavy.push(m));
  if(lvl>=3){extra.throw.push(fam.throw[0]);extra.air.push(fam.air[0]);}
  if(lvl>=5){extra.throw.push(fam.throw[1]);}
  // hybrid combos on input strings the base 28 do not use (throw-openers etc.)
  const pool=[];
  for(const a of 'LHT')for(const b of 'LHT')for(const c of 'LHT')for(const d of 'LHT'){
   const seq=a+b+c+d;
   if(!COMBO_SEQS.includes(seq)&&seq.includes('T'))pool.push(seq);
  }
  const seed=String(def.id||'').split('').reduce((x,c)=>x+c.charCodeAt(0),0)+famKey.length*7;
  for(let i=0;i<LEARNED_COMBOS_BY_LEVEL[lvl];i++){
   const seq=pool[(seed+i*5)%pool.length];
   if(combos.some(c=>c.seq===seq))continue;
   combos.push({seq,name:STYLE_MOVES[famKey].label.split(' ')[0]+' Hybrid '+(i+1),moves:comboMovesBreakdown(fam,seq,seed+i),learned:famKey});
  }
 }
 return{extra,combos};
}
function awardStyleXp(progress,family,amount){
 // progress: {family:xp} plain object (mutated copy returned with level-up info)
 const before=(progress||{})[family]||0;
 const after=clamp(before+amount,0,5000);
 const out=Object.assign({},progress);out[family]=after;
 return{progress:out,xp:after,gained:after-before,levelBefore:styleLevel(before),levelAfter:styleLevel(after),leveledUp:styleLevel(after)>styleLevel(before)};
}
/* ---- v5.1 hybrid fusion: combined learnt styles become a unique style ----
   When a fighter has truly learnt another family (level >= 2) on top of
   their base style, the combination fuses into its own named style:
   deterministic unique name (or the player's hybridName), a blended
   stance, signature fused moves in the pools, and 5-input fusion combos
   whose move breakdown alternates between the fused families. Fusion
   combo strings start with a 4-input prefix that is NOT an existing
   combo, so they stay reachable (nothing triggers early and clears the
   input sequence before the 5th input lands). */
const FUSION_WORDS={boxing:'Peek-a-Boo',muay:'Eight-Limb',karate:'Kamae',grapple:'Tatami',capoeira:'Ginga',kick:'Tornado',kungfu:'Dragon',krav:'Retzev',weapon:'Abanico',brawler:'Concrete'};
const FUSION_SUFFIX={2:'Fusion',3:'Trinity',4:'Circuit'};
function fusedFamilies(def){
 const base=styleFamily(def);
 const learnt=Object.keys(STYLE_MOVES)
  .filter(k=>k!==base&&styleLevel((def.learned||{})[k]||0)>=2)
  .sort((a,b)=>styleLevel((def.learned||{})[b]||0)-styleLevel((def.learned||{})[a]||0));
 return [base].concat(learnt);
}
function hybridStyleFor(def){
 const families=fusedFamilies(def);
 if(families.length<2)return null;
 const words=families.map(k=>FUSION_WORDS[k]);
 const autoName=words.join('-')+' '+(FUSION_SUFFIX[Math.min(families.length,4)]||'Circuit');
 const name=(def.hybridName&&String(def.hybridName).trim())||autoName;
 const stance=families.map(k=>STYLE_MOVES[k].stance).join(', flowing into ');
 // signature fused moves: first family's opener flowing into the second's finisher
 const a=STYLE_MOVES[families[0]],b=STYLE_MOVES[families[1]];
 const signature={
  light:[[a.light[0][0]+' into '+b.light[0][0],b.light[0][1]]],
  heavy:[[a.heavy[0][0]+' into '+b.heavy[0][0],b.heavy[0][1]]],
  throw:[[a.throw[0][0]+' into '+b.throw[0][0],b.throw[0][1]]],
  air:[[a.air[0][0]+' into '+b.air[0][0],b.air[0][1]]]};
 return{name,autoName,families,labels:families.map(k=>STYLE_MOVES[k].label),stance,signature,
  levels:families.map(k=>k===families[0]?5:styleLevel((def.learned||{})[k]||0))};
}
function fusionComboBreakdown(families,seq,seed){
 const idx={L:0,H:0,T:0};const out=[];
 seq.split('').forEach((ch,i)=>{
  const fam=STYLE_MOVES[families[i%families.length]];
  const pool=ch==='L'?fam.light:ch==='H'?fam.heavy:fam.throw;
  out.push(pool[(seed+idx[ch])%pool.length][0]);idx[ch]++;
 });
 return out.join(' → ');
}
function fusionCombosFor(def,hybrid,takenSeqs){
 if(!hybrid)return[];
 const seed=String(def.id||def.name||'').split('').reduce((x,c)=>x+c.charCodeAt(0),0);
 // candidate 5-input strings: first 4 inputs must not be an existing combo
 const pool=[];
 for(const a of 'LHT')for(const b of 'LHT')for(const c of 'LHT')for(const d of 'LHT')for(const e of 'LHT'){
  const seq=a+b+c+d+e;
  if(takenSeqs.has(seq.slice(0,4)))continue;
  if(!seq.includes('T'))continue;
  pool.push(seq);
 }
 const count=Math.min(6,2+hybrid.families.length*2);
 const epithets=hybrid.families.flatMap(k=>COMBO_EPITHETS[k]||[]);
 const combos=[];
 for(let i=0;i<count;i++){
  const seq=pool[(seed*3+i*17)%pool.length];
  if(combos.some(c=>c.seq===seq))continue;
  combos.push({seq,name:hybrid.name+' '+epithets[(seed+i)%epithets.length]+' '+COMBO_SUFFIXES[(seed+i)%COMBO_SUFFIXES.length],
   moves:fusionComboBreakdown(hybrid.families,seq,seed+i),fusion:true,families:hybrid.families.slice()});
 }
 return combos;
}
function movesetFor(def){const famKey=styleFamily(def),fam=STYLE_MOVES[famKey];
 const seed=String(def.id||def.name||'').split('').reduce((a,c)=>a+c.charCodeAt(0),0);
 const combos=[],usedSeq=new Set(),usedName=new Set();
 const add=(seq,name,moves)=>{
  seq=String(seq).toUpperCase();
  while(seq.length<4)seq+='L';
  seq=seq.slice(0,4);
  if(usedSeq.has(seq))return;
  if(usedName.has(name))name=name+' '+seq;
  usedSeq.add(seq);usedName.add(name);
  combos.push({seq,name,moves:moves||comboMovesBreakdown(fam,seq,seed+combos.length)});
 };
 (def.combos||[]).forEach(c=>add(c.seq,c.name,c.moves));
 fam.combos.forEach(c=>add(c.seq,c.name,c.moves));
 const epithets=COMBO_EPITHETS[famKey]||COMBO_EPITHETS.brawler;
 for(const seq of COMBO_SEQS){
  if(combos.length>=28)break;
  const i=combos.length;
  const name=(def.city?def.city+' ':'')+epithets[i%epithets.length]+' '+COMBO_SUFFIXES[Math.floor(i/epithets.length)%COMBO_SUFFIXES.length]+(seq.endsWith('T')?' Finish':'');
  add(seq,name);
 }
 const lu=learnedUnlocks(def);
 const seenSeq=new Set(combos.map(c=>c.seq));
 lu.combos.forEach(c=>{if(!seenSeq.has(c.seq)){combos.push(c);seenSeq.add(c.seq);}});
 const merge=(base,extra)=>{const names=new Set(base.map(m=>m[0]));return base.concat(extra.filter(m=>!names.has(m[0])));};
 const hybrid=hybridStyleFor(def);
 let light=merge(fam.light,lu.extra.light),heavy=merge(fam.heavy,lu.extra.heavy),
     thr=merge(fam.throw,lu.extra.throw),air=merge(fam.air,lu.extra.air);
 let fusionCombos=[];
 if(hybrid){
  light=merge(light,hybrid.signature.light);heavy=merge(heavy,hybrid.signature.heavy);
  thr=merge(thr,hybrid.signature.throw);air=merge(air,hybrid.signature.air);
  fusionCombos=fusionCombosFor(def,hybrid,new Set(combos.map(c=>c.seq)));
  fusionCombos.forEach(c=>combos.push(c));
 }
 return{family:famKey,label:hybrid?hybrid.name:fam.label,baseLabel:fam.label,
  stance:hybrid?hybrid.stance:fam.stance,light,heavy,throw:thr,air,combos,
  learnedCombos:lu.combos.length,hybrid,fusionCombos:fusionCombos.length};}
function moveFor(def,type,idx){const ms=movesetFor(def);const list=ms[type]||ms.light;const m=list[Math.abs(idx||0)%list.length];return{name:m[0],anim:m[1],type};}

if(typeof module!=='undefined'&&module.exports){module.exports={QUALITY_PRESETS,autoQualityTier,FIGHTERS,ARENAS,ATTACKS,DIFF,PERSONALITIES,personalityFor,BOSS,SKINS,frameData,comboTrials,rivalFor,storyCards,makeTournament,survivalScaling,rankTier,encodeCode,decodeCode,validateCustomFighter,transitionName,STYLE_MOVES,COMBO_SEQS,styleFamily,movesetFor,moveFor,CUSTOM_STYLES,SKIN_TONES,STYLE_LEVEL_XP,LEARNED_COMBOS_BY_LEVEL,styleLevel,styleProgressInfo,learnedUnlocks,awardStyleXp,sanitizeLearned,FUSION_WORDS,fusedFamilies,hybridStyleFor,fusionCombosFor,fusionComboBreakdown,makeFighter,applyHit,aiThink,roundWinner,checkComboString,clamp,isCounterHold,hazardDamage,exCost,ARENA_RADIUS,DIMENSION_COST,DIMENSION_MS,dist3,radialDist,clampToArena,facingVector,inRange3D,sidestepVector,dimensionReady,activateDimension,timeScaleFor};}

