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
const QUALITY_PRESETS={low:{label:'Low',pr:1,shadow:0,crowd:26,particles:0.45,props:0,glow:false,lod:0,segments:12,texture:256,hairStrands:0,detail:false},medium:{label:'Medium',pr:1.5,shadow:1024,crowd:56,particles:0.8,props:1,glow:true,lod:1,segments:24,texture:512,hairStrands:24,detail:true},high:{label:'High',pr:2,shadow:2048,crowd:96,particles:1.25,props:2,glow:true,lod:2,segments:40,texture:1024,hairStrands:72,detail:true},ultra:{label:'Ultra — Realistic',pr:2,shadow:2048,crowd:110,particles:1.4,props:2,glow:true,lod:3,segments:64,texture:1024,hairStrands:140,detail:true}};
function autoQualityTier(mem,cores,minSide){mem=mem||4;cores=cores||4;return (mem>=8&&cores>=8&&(minSide||0)>=700)?'ultra':(mem>=6&&cores>=6&&(minSide||0)>=500)?'high':(mem>=3&&cores>=4)?'medium':'low';}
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
/* ---- v6.1 character depth: backstory, personality, rivalries, stats, voice, entrances ---- */
const CHARACTER_LORE={
zara:{epithet:'The Delta Spark',age:23,height:'5\'6"',record:'18-2',traits:'Fearless, loyal, quick-tempered',backstory:'Raised around Warri waterfront gyms, Zara learned to box between boat shifts and street tournaments. A viral clip of her dropping a much bigger challenger put the Delta on the Global Circuit map.',motivation:'Win enough to build a free gym for waterfront kids.',weakness:'Rushes in when insulted; patient counter-punchers can bait her.',rival:'kade',rivalry:'Warri vs Lagos pride. Kade called her a "small-town spark" on a livestream; Zara has promised to switch his lights off in person.',entrance:'Sprints in shadow-boxing, kisses her gloves and points at the crowd.',entranceStyle:'bounce',pitch:1.25,rate:1.12,stats:{technique:78,defense:70,stamina:88,reach:72,aggression:94,heart:96},voice:{intro:'Warri no dey carry last. Make we run am!',taunt:'You dey fear? Come closer na.',win:'Delta spark don land. Next!',lose:'I go learn. I go come back harder.',special:'Delta Surge — make thunder talk!',rival:'Kade, today Lagos go hear word.'}},
kade:{epithet:'Go-Slow Groove',age:26,height:'5\'10"',record:'21-4',traits:'Charismatic, rhythmic, cocky',backstory:'A Lagos bus-park brawler turned Afrobeat dancer, Kade fights on the beat he hears in traffic. Promoters first booked him as entertainment; he kept knocking out the headliners.',motivation:'Turn fight money into a Lagos music-and-boxing studio.',weakness:'Showboats for the crowd and drops his guard after big moments.',rival:'zara',rivalry:'He respects Zara but cannot resist teasing Warri. Their feud sells out every Nigerian card.',entrance:'Dances in through the crowd, chain swinging, conducting the chant.',entranceStyle:'bounce',pitch:0.9,rate:1.05,stats:{technique:76,defense:72,stamina:90,reach:80,aggression:89,heart:87},voice:{intro:'Lagos don arrive. Make the beat drop.',taunt:'You no fit dance, you no fit fight.',win:'Go-slow groove, champion move!',lose:'Beat miss small. We go remix am.',special:'Traffic Rush — no road for you!',rival:'Zara, small spark no fit burn Lagos.'}},
vex:{epithet:'The Fog Needle',age:24,height:'5\'8"',record:'17-3',traits:'Cold, precise, sarcastic',backstory:'A London courier who trained savate in railway-arch gyms, Vex mapped every shortcut in the city and fights the same way: angles nobody sees until the boot lands.',motivation:'Prove elegance beats brute force.',weakness:'Light frame; grapplers who corner her can smother the kicks.',rival:'diego',rivalry:'Savate purist vs flamenco showman. Diego calls her style "fencing with feet"; she calls his "a dance recital".',entrance:'Glides out of dry-ice fog, toe-taps the canvas twice, bows with a smirk.',entranceStyle:'glide',pitch:1.1,rate:0.98,stats:{technique:93,defense:84,stamina:80,reach:88,aggression:74,heart:82},voice:{intro:'Mind the gap. It is where you fall.',taunt:'Was that an attack or weather?',win:'Precision. As scheduled.',lose:'Noted. The fog will be thicker next time.',special:'Fog Needle — stitch this!',rival:'Diego, darling, the recital is cancelled.'}},
diego:{epithet:'The Flamenco Blade',age:27,height:'5\'11"',record:'19-5',traits:'Theatrical, proud, romantic',backstory:'Madrid dance-hall bouncer turned savate kickboxer, Diego choreographs every combination like a flamenco routine and refuses to win ugly.',motivation:'Make the world chant his name in rhythm.',weakness:'Telegraphs spins when chasing a highlight finish.',rival:'vex',rivalry:'He insists Vex fights without soul; she has beaten him twice on points and he wants the knockout rematch.',entrance:'Stamps a flamenco rhythm, spins, and blows a kiss to the cameras.',entranceStyle:'spin',pitch:0.95,rate:1.08,stats:{technique:88,defense:74,stamina:84,reach:90,aggression:86,heart:85},voice:{intro:'¡Vamos! The music starts with my feet.',taunt:'You call that rhythm? Ay, por favor.',win:'Olé! Beauty wins again.',lose:'The song ended early. Encore soon.',special:'Flamenco Kick — feel the fire!',rival:'Vex, tonight the fog dances for me.'}},
ren:{epithet:'Static Blade',age:22,height:'5\'9"',record:'20-1',traits:'Disciplined, quiet, relentless',backstory:'Tokyo dojo prodigy who left a national-team path after his sensei was disgraced by federation politics. Ren now fights to restore the dojo name one clean strike at a time.',motivation:'Restore his sensei and dojo honour.',weakness:'Predictable honour code; dirty tactics and feints frustrate him.',rival:'aiko',rivalry:'Karate directness vs aikido redirection. Aiko once threw him without throwing a strike; he has replayed it daily since.',entrance:'Walks in silence, bows to the arena, snaps into kamae.',entranceStyle:'salute',pitch:0.85,rate:0.95,stats:{technique:94,defense:86,stamina:87,reach:82,aggression:82,heart:91},voice:{intro:'One strike. One truth.',taunt:'Your stance is already broken.',win:'The dojo stands taller.',lose:'I accept this lesson.',special:'Static Slash — cut!',rival:'Aiko. This time, I will not be redirected.'}},
aiko:{epithet:'Blossom Redirect',age:25,height:'5\'5"',record:'16-2',traits:'Gentle, witty, unshakeable',backstory:'Kyoto aikido instructor who teaches self-defence to schoolgirls. She entered the Circuit after a promoter mocked aikido as "falling practice" on live TV.',motivation:'Show that softness, timed right, defeats force.',weakness:'Low damage output; must win by control and counters.',rival:'ren',rivalry:'She admires Ren and teases him mercilessly. He is the only opponent who makes her genuinely nervous.',entrance:'Drifts in like falling blossom, palms open, smiling at her opponent.',entranceStyle:'glide',pitch:1.3,rate:0.96,stats:{technique:95,defense:94,stamina:82,reach:70,aggression:58,heart:89},voice:{intro:'Please, attack first. I insist.',taunt:'You are pushing against the river.',win:'Harmony, restored.',lose:'Even blossoms fall. They also return.',special:'Blossom Redirect — over you go!',rival:'Ren, breathe. Falling is also flying.'}},
jax:{epithet:'Subway Slam',age:31,height:'6\'3"',record:'24-6',traits:'Gruff, protective, old-school',backstory:'New York transit worker who boxed Golden Gloves between night shifts. Jax fights for the union hall kids who train in his basement gym.',motivation:'Keep his basement gym open another decade.',weakness:'Slowing feet; movers who circle make him chase.',rival:'finn',rivalry:'Heavyweight craft vs bare-knuckle chaos. Finn split his brow in Dublin; Jax wants the receipt in New York.',entrance:'Marches in rolling his shoulders, slaps the canvas like a subway door.',entranceStyle:'stomp',pitch:0.65,rate:0.92,stats:{technique:80,defense:82,stamina:85,reach:92,aggression:84,heart:93},voice:{intro:'Last train. You are not on it.',taunt:'That all you got, kid?',win:'New York stand up!',lose:'I been hit harder by rent day.',special:'Subway Slam — mind the doors!',rival:'Finn, bring that bare-knuckle luck here.'}},
finn:{epithet:'The Emerald Hook',age:28,height:'5\'10"',record:'22-7',traits:'Cheerful, reckless, loyal',backstory:'Dublin dockworker and bare-knuckle circuit legend who laughs through cuts. Finn joined the Global Circuit after being banned from three pubs for defending strangers.',motivation:'Buy his mam a house with a garden.',weakness:'Cuts easily and brawls when he should box.',rival:'jax',rivalry:'He respects Jax like an older brother and still wants to be the first man to drop him clean.',entrance:'Bounces in grinning, shadow-hooks the air, winks at the front row.',entranceStyle:'bounce',pitch:0.95,rate:1.15,stats:{technique:74,defense:66,stamina:92,reach:79,aggression:95,heart:97},voice:{intro:'Grand day for a scrap, eh?',taunt:'Come on then, hit me properly!',win:'Emerald hook, lights out!',lose:'Ah sure, I will feel that tomorrow.',special:'Emerald Hook — timber!',rival:'Jax, old man, let us finish the story.'}},
luna:{epithet:'Samba Cyclone',age:24,height:'5\'7"',record:'18-3',traits:'Joyful, deceptive, fearless',backstory:'Rio capoeira roda star who turned street performance into prize fighting. Luna smiles widest right before the spinning kick.',motivation:'Fund rodas in every favela that raised her.',weakness:'Acrobatics burn stamina; long clinch fights drain her.',rival:'hana',rivalry:'Capoeira flow vs lua wave-breaking. Their first bout ended in a draw and a dance-off; neither accepts it.',entrance:'Cartwheels in to drums, lands in ginga, beckons her opponent closer.',entranceStyle:'spin',pitch:1.2,rate:1.1,stats:{technique:90,defense:78,stamina:83,reach:84,aggression:88,heart:90},voice:{intro:'The roda is open. Enter if you dare.',taunt:'Too slow, meu amor.',win:'Samba cyclone takes all!',lose:'The music stops... for now.',special:'Samba Cyclone — spin with me!',rival:'Hana, your wave meets my cyclone.'}},
hana:{epithet:'Wave Breaker',age:26,height:'5\'8"',record:'17-4',traits:'Calm, spiritual, explosive',backstory:'Honolulu lifeguard trained in lua by her grandfather. Hana has pulled more people from riptides than she has knocked out, and treats both as sacred work.',motivation:'Carry Hawaiian martial heritage to the world stage.',weakness:'Hesitates to finish hurt opponents.',rival:'luna',rivalry:'Two ocean styles, one unresolved draw. Hana meditates on Luna weekly.',entrance:'Walks in barefoot-calm, touches the canvas, rises like a swell.',entranceStyle:'glide',pitch:1.15,rate:0.94,stats:{technique:89,defense:87,stamina:89,reach:81,aggression:76,heart:94},voice:{intro:'The tide always returns.',taunt:'You fight the ocean. You will tire.',win:'Wave breaker. Aloha.',lose:'The sea teaches. I listen.',special:'Wave Breaker — crash down!',rival:'Luna, let us settle the tide.'}},
niran:{epithet:'Eight Limbs',age:25,height:'5\'9"',record:'31-8',traits:'Humble, vicious in clinch, devout',backstory:'Bangkok stadium veteran who started muay thai at nine to support his family. Niran bows to every opponent and then dismantles them with elbows.',motivation:'Retire his parents from street-vendor life.',weakness:'Scar tissue over both eyes; cuts stop his fights.',rival:'minjun',rivalry:'Muay thai clinch vs taekwondo range. Min-Jun outpointed him once by refusing to engage; Niran calls it running.',entrance:'Performs wai kru bow, seals the ring corners, taps his armbands.',entranceStyle:'salute',pitch:0.9,rate:0.97,stats:{technique:92,defense:83,stamina:93,reach:83,aggression:87,heart:92},voice:{intro:'Respect first. Then eight limbs.',taunt:'Come into the clinch. Please.',win:'Bangkok style. Thank you.',lose:'I will train. I will return.',special:'Eight Limbs — everything strikes!',rival:'Min-Jun, no running tonight.'}},
minjun:{epithet:'Sky Kick',age:23,height:'6\'0"',record:'19-2',traits:'Proud, fast, perfectionist',backstory:'Seoul taekwondo champion who quit the national team after a scoring scandal. Min-Jun fights to prove his kicks need no judges.',motivation:'A title no official can take away.',weakness:'Hands drop when he admires his own kicks.',rival:'niran',rivalry:'He calls Niran a brawler with good PR. Their rematch is the most requested in Asia.',entrance:'Sprint-steps in, launches a spinning kick over the ropes of air.',entranceStyle:'leap',pitch:1.0,rate:1.06,stats:{technique:91,defense:80,stamina:85,reach:95,aggression:85,heart:84},voice:{intro:'The sky is my ring.',taunt:'You cannot block what you cannot see.',win:'Sky kick. Perfect score.',lose:'Impossible... review the tape.',special:'Sky Kick — from above!',rival:'Niran, catch a kick first.'}},
mei:{epithet:'Dragon Palm',age:27,height:'5\'6"',record:'20-3',traits:'Patient, scholarly, deadly',backstory:'Shanghai kung fu lineage holder and part-time calligrapher. Mei treats every fight as a character she is writing with her palms.',motivation:'Preserve her family forms in a modern arena.',weakness:'Starts slow while reading opponents; fast starters steal rounds.',rival:'priya',rivalry:'Kung fu animals vs kalari flow — two ancient systems arguing through two modern women who secretly exchange training notes.',entrance:'Flows through a five-animal form, ends in dragon palm guard.',entranceStyle:'glide',pitch:1.18,rate:0.95,stats:{technique:96,defense:88,stamina:86,reach:78,aggression:73,heart:88},voice:{intro:'The dragon writes. You are the page.',taunt:'Your form has no root.',win:'Stroke complete.',lose:'A character unfinished. I rewrite.',special:'Dragon Palm — release!',rival:'Priya, let our ancestors watch.'}},
priya:{epithet:'Kalari Flow',age:24,height:'5\'7"',record:'18-4',traits:'Graceful, analytical, fierce',backstory:'Mumbai physiotherapist and kalaripayattu practitioner who maps pressure points for a living. Priya entered the Circuit to fund a women-led kalari school.',motivation:'Build a kalari school for girls in Mumbai.',weakness:'Overthinks mid-exchange against pure brawlers.',rival:'mei',rivalry:'Friendly rivalry of ancient arts; both want the other at her absolute best, then want to beat her anyway.',entrance:'Salutes the ground, flows through animal postures into guard.',entranceStyle:'salute',pitch:1.22,rate:1.0,stats:{technique:94,defense:86,stamina:88,reach:82,aggression:79,heart:90},voice:{intro:'Flow finds every opening.',taunt:'I know exactly where that hurts.',win:'Kalari flow prevails.',lose:'The body learns. So do I.',special:'Kalari Flow — unstoppable river!',rival:'Mei, dragon meets river tonight.'}},
ivan:{epithet:'The Bear',age:32,height:'6\'4"',record:'26-5',traits:'Stoic, dry humour, immovable',backstory:'Moscow wrestling coach who still trains in a freezing hall he refuses to heat. Ivan joined the Circuit when his gym roof collapsed and pride would not let him ask for help.',motivation:'Rebuild the hall for his students.',weakness:'Knee injuries; low kicks and movement trouble him.',rival:'anya',rivalry:'Wrestling mass vs sambo locks. Anya once heel-hooked him in training and he has called her "little wolf" ever since.',entrance:'Trudges in like winter, cracks his neck, spreads his arms wide.',entranceStyle:'stomp',pitch:0.6,rate:0.88,stats:{technique:84,defense:85,stamina:90,reach:94,aggression:83,heart:95},voice:{intro:'Winter is here. Dress warm.',taunt:'You push bear. Bear pushes back.',win:'Bear sleeps now. You also.',lose:'Roof still broken. Ivan still standing.',special:'Bear Suplex — fly, little bird!',rival:'Anya, little wolf, no tricks.'}},
anya:{epithet:'Little Wolf',age:24,height:'5\'8"',record:'19-3',traits:'Sharp, brave, sarcastic',backstory:'Kyiv sambo champion who coached displaced kids in basement gyms. Anya fights with a smile that opponents learn to fear.',motivation:'Keep her kids gym funded through every season.',weakness:'Gives up size in every clinch; must finish locks fast.',rival:'ivan',rivalry:'She respects Ivan and studies his bad knee like homework. He knows. She knows he knows.',entrance:'Jogs in shadow-grappling, snaps an imaginary leg lock, grins.',entranceStyle:'bounce',pitch:1.24,rate:1.08,stats:{technique:92,defense:84,stamina:91,reach:77,aggression:88,heart:96},voice:{intro:'Little wolf, big teeth.',taunt:'Nice leg. Shame if it bent.',win:'Sambo lock. Sleep tight.',lose:'Kids still need me. I return.',special:'Sambo Lock — tap or snap!',rival:'Ivan, the wolf learned new tricks.'}},
yuki:{epithet:'Neon Throw',age:23,height:'5\'6"',record:'17-5',traits:'Bright, stubborn, technical',backstory:'Osaka judo black belt who failed Olympic trials by one shido. Yuki rebuilt herself on the neon circuit, throwing giants for highlight reels.',motivation:'Prove the trials judges wrong on a bigger stage.',weakness:'Grip-fighting specialists can stall her entries.',rival:'freya',rivalry:'Judo throws vs glima belt wrestling. Freya is the only fighter Yuki cannot lift — yet.',entrance:'Bows, grips an invisible gi, snaps a shadow ippon throw.',entranceStyle:'salute',pitch:1.28,rate:1.09,stats:{technique:93,defense:85,stamina:87,reach:74,aggression:81,heart:89},voice:{intro:'Big or small, everyone flies.',taunt:'Grab me. I dare you.',win:'Ippon! Neon throw!',lose:'One shido from glory again...',special:'Neon Throw — up and over!',rival:'Freya, today the glacier moves.'}},
freya:{epithet:'Glacier Throw',age:28,height:'5\'11"',record:'18-4',traits:'Warm, immovable, fearless',backstory:'Reykjavik glima wrestler and search-and-rescue volunteer. Freya has carried strangers out of blizzards; carrying opponents is the easy part.',motivation:'Put Icelandic glima on the world map.',weakness:'Slow first step; stick-and-move fighters score early.',rival:'yuki',rivalry:'She adores Yuki and still plans to sit on her game plan like a glacier.',entrance:'Stomps in shaking out her shoulders, belt-grip stance, big grin.',entranceStyle:'stomp',pitch:1.05,rate:0.98,stats:{technique:86,defense:90,stamina:94,reach:85,aggression:78,heart:93},voice:{intro:'The glacier does not hurry. It wins.',taunt:'Push. I enjoy it.',win:'Glacier throw. Warm hugs after.',lose:'Even glaciers calve. I return.',special:'Glacier Throw — avalanche!',rival:'Yuki, little comet, meet the ice.'}},
noa:{epithet:'Counter Strike',age:29,height:'5\'9"',record:'21-4',traits:'Vigilant, blunt, protective',backstory:'Tel Aviv krav maga instructor who trains medics and teachers. Noa fights the way she teaches: end the threat, go home safe.',motivation:'Fund free self-defence classes for night-shift workers.',weakness:'Allergic to showmanship; crowd-pleasing styles bait her forward.',rival:'mateo',rivalry:'Reality vs theatre. Mateo calls her joyless; she calls his mask a target. Both are half right.',entrance:'Scans the arena exits, nods once, hands up, all business.',entranceStyle:'stride',pitch:1.02,rate:1.04,stats:{technique:90,defense:92,stamina:88,reach:80,aggression:84,heart:91},voice:{intro:'Threat assessed. Proceeding.',taunt:'That move gets people hurt. Watch.',win:'Threat neutralised. Go home safe.',lose:'Lesson logged. Adjusting.',special:'Counter Strike — end it now!',rival:'Mateo, theatre ends tonight.'}},
mateo:{epithet:'The Masked Comet',age:25,height:'5\'10"',record:'20-6',traits:'Showman, brave, sentimental',backstory:'Mexico City luchador who inherited his mask from his grandfather. Mateo fights for the kids who wear cardboard copies of it in the stands.',motivation:'Honour the mask and his grandfather name.',weakness:'Takes insane risks for the crowd pop.',rival:'noa',rivalry:'He wants Noa to smile once. She wants his mask in a display case. The feud writes itself.',entrance:'Sprints, springboards off the arena edge, lands pointing skyward.',entranceStyle:'leap',pitch:1.0,rate:1.14,stats:{technique:85,defense:72,stamina:90,reach:82,aggression:92,heart:95},voice:{intro:'¡La máscara nunca cae!',taunt:'The crowd wants more, amigo!',win:'Top rope dive! For abuelo!',lose:'The mask stays. I rise again.',special:'Top Rope Dive — comet incoming!',rival:'Noa, smile. It is lucha night.'}},
ama:{epithet:'Wrapped Fist',age:27,height:'5\'9"',record:'22-3',traits:'Regal, powerful, generous',backstory:'Accra dambe champion whose wrapped right fist is feared across West Africa. Ama funds a girls boxing club with every purse.',motivation:'Make dambe respected as a world martial art.',weakness:'One-handed reputation; southpaw movers circle her power side.',rival:'zola',rivalry:'Dambe fist vs Zulu stick. Zola outranged her once; Ama has trained left hooks ever since.',entrance:'Raises the wrapped fist, drums answer, slow regal walk in.',entranceStyle:'stride',pitch:1.08,rate:0.99,stats:{technique:82,defense:80,stamina:92,reach:86,aggression:90,heart:94},voice:{intro:'Accra is watching. I will not blink.',taunt:'That fist has a name. Fear it.',win:'Wrapped fist decides!',lose:'Ghana, forgive me. I return stronger.',special:'Wrapped Fist — thunder from Accra!',rival:'Zola, your stick cannot stop thunder.'}},
zola:{epithet:'Nguni Guard',age:26,height:'6\'1"',record:'19-4',traits:'Proud, disciplined, watchful',backstory:'Johannesburg stick-fighting champion and heritage teacher. Zola carries his grandfather shield patterns painted on his gear.',motivation:'Carry Zulu martial heritage worldwide with dignity.',weakness:'Disarmed or crowded, his range game collapses.',rival:'ama',rivalry:'He respects Ama power and studies her wrapped fist like a storm warning.',entrance:'Advances behind shield guard, stick tapping a war rhythm.',entranceStyle:'stride',pitch:0.82,rate:0.96,stats:{technique:89,defense:91,stamina:89,reach:96,aggression:80,heart:92},voice:{intro:'The guard does not break.',taunt:'Come past the stick. Try.',win:'Nguni guard stands!',lose:'Heritage is patient. So am I.',special:'Nguni Guard — shield and strike!',rival:'Ama, thunder meets the shield.'}},
sana:{epithet:'Mitti Slam',age:30,height:'6\'0"',record:'23-5',traits:'Gentle giant, disciplined, spiritual',backstory:'Karachi pehlwani wrestler raised in an akhara where earth, milk and dawn training shaped him. Sana still touches soil before every bout.',motivation:'Restore his akhara and mentor street kids.',weakness:'Too respectful early; ruthless starters steal momentum.',rival:'elias',rivalry:'Pehlwani earth vs pankration antiquity — two ancient wrestling souls arguing over whose ancestors were tougher.',entrance:'Touches the canvas like earth, salutes the crowd, settles low.',entranceStyle:'crouch',pitch:0.78,rate:0.93,stats:{technique:87,defense:88,stamina:95,reach:88,aggression:79,heart:93},voice:{intro:'Earth gives strength. I borrow it.',taunt:'Grip me, brother. Feel the akhara.',win:'Mitti slam. Alhamdulillah.',lose:'Earth humbles everyone. Even me.',special:'Mitti Slam — return to earth!',rival:'Elias, ancient one, let us wrestle.'}},
elias:{epithet:'Olympus Grip',age:33,height:'6\'2"',record:'25-7',traits:'Philosophical, durable, proud',backstory:'Athens pankration revivalist and history teacher. Elias lectures on ancient Olympics by day and recreates them by night.',motivation:'Prove pankration belongs beside every modern art.',weakness:'Age and scar tissue; younger speed troubles him late.',rival:'sana',rivalry:'He calls Sana the only modern wrestler his ancestors would respect — then tries to choke him respectfully.',entrance:'Raises both arms to the lights like a statue come alive.',entranceStyle:'stomp',pitch:0.72,rate:0.94,stats:{technique:88,defense:87,stamina:93,reach:91,aggression:82,heart:94},voice:{intro:'Olympus watches. Fight worthy.',taunt:'History will record your mistake.',win:'Olympus grip endures!',lose:'Even statues crack. I rebuild.',special:'Olympus Grip — gods decide!',rival:'Sana, earth against Olympus.'}},
omar:{epithet:'Nile Staff',age:28,height:'6\'1"',record:'18-5',traits:'Serene, rhythmic, exact',backstory:'Cairo tahtib master from a family of stick dancers at weddings. Omar turned celebration art into a duelling system nobody can read.',motivation:'Show tahtib as living heritage, not museum piece.',weakness:'Staff-dependent; clinch fighters smother the spin.',rival:'ines',rivalry:'Tahtib vs jogo do pau, Nile vs Atlantic. Their stick duels look like choreography until someone bleeds.',entrance:'Staff whirling in a wedding rhythm that slowly turns menacing.',entranceStyle:'spin',pitch:0.88,rate:1.0,stats:{technique:91,defense:86,stamina:88,reach:97,aggression:81,heart:87},voice:{intro:'The Nile flows. The staff follows.',taunt:'Dance closer. I insist.',win:'Nile staff prevails!',lose:'The river bends. It does not break.',special:'Nile Staff — flood incoming!',rival:'Ines, Atlantic, meet the Nile.'}},
ines:{epithet:'Atlantic Sweep',age:25,height:'5\'8"',record:'17-3',traits:'Bold, laughing, relentless',backstory:'Lisbon jogo do pau fighter and harbour tour guide. Ines learned staff work from dockside elders and fights like Atlantic weather.',motivation:'Save her elders harbour gym from developers.',weakness:'Overcommits to sweeps against jumpers.',rival:'omar',rivalry:'She calls Omar a wedding dancer. He calls her a storm with a stick. Both keep requesting the rematch.',entrance:'Staff spinning overhead, laughing, sweeping the canvas edge.',entranceStyle:'spin',pitch:1.16,rate:1.1,stats:{technique:90,defense:82,stamina:90,reach:93,aggression:87,heart:89},voice:{intro:'Atlantic weather, coming through!',taunt:'Jump, then. I love jumpers.',win:'Atlantic sweep! Harbour saved!',lose:'Storm passes. I return with tide.',special:'Atlantic Sweep — down you go!',rival:'Omar, wedding is over.'}},
boris:{epithet:'Kukeri Charge',age:30,height:'6\'2"',record:'21-8',traits:'Wild, festive, terrifying',backstory:'Sofia kukeri performer who wears ritual bells to chase evil spirits. Boris discovered the bells also chase opponents around the arena.',motivation:'Keep kukeri tradition alive for his village.',weakness:'Charges in straight lines; sidesteps make him look foolish.',rival:'tane',rivalry:'Kukeri bells vs mau rakau taiaha. Tane sidestepped his charge into a barrier once; the clip has millions of views.',entrance:'Charges in bells ringing, mask on, roaring at the lights.',entranceStyle:'stomp',pitch:0.7,rate:1.02,stats:{technique:72,defense:74,stamina:91,reach:89,aggression:96,heart:90},voice:{intro:'Bells ring. Evil runs. So will you!',taunt:'Stand still and be cleansed!',win:'Kukeri charge! Spirits gone!',lose:'Bells quiet... tomorrow louder.',special:'Kukeri Charge — avalanche of bells!',rival:'Tane, no sidestep saves you now.'}},
tane:{epithet:'Taiaha Strike',age:27,height:'6\'0"',record:'19-4',traits:'Grounded, proud, precise',backstory:'Auckland mau rakau practitioner and youth mentor. Tane carries his taiaha training into every bout with haka intensity and control.',motivation:'Carry Maori martial heritage to the world with mana.',weakness:'Emotional starts; baiting him early opens counters.',rival:'boris',rivalry:'He respects the kukeri spirit and still plans to sidestep Boris into another barrier for the fans.',entrance:'Performs a fierce pukana stare, taiaha guard, stomps the challenge.',entranceStyle:'stomp',pitch:0.8,rate:1.0,stats:{technique:90,defense:85,stamina:92,reach:94,aggression:88,heart:95},voice:{intro:'Mana stands with me.',taunt:'Charge again. The barrier misses you.',win:'Taiaha strike! For my people!',lose:'I carry this. I return.',special:'Taiaha Strike — full force!',rival:'Boris, bells meet taiaha.'}},
ravi:{epithet:'Silambam Whirl',age:24,height:'5\'9"',record:'18-4',traits:'Cheerful, spinning, tireless',backstory:'Chennai silambam performer who busked with a staff before promoters noticed. Ravi still warms up by entertaining the front row.',motivation:'Open a silambam academy for street performers.',weakness:'Dizzying style leaves his back exposed mid-spin.',rival:'nia',rivalry:'Staff whirl vs spear dance. Nia leapt over his best sweep; he has been designing a higher one since.',entrance:'Staff becomes a blur, he bows through the whirl to applause.',entranceStyle:'spin',pitch:1.02,rate:1.12,stats:{technique:91,defense:81,stamina:93,reach:92,aggression:85,heart:88},voice:{intro:'Catch the whirl if you can!',taunt:'Which end hit you? Guess!',win:'Silambam whirl wins!',lose:'Spin stopped. Heart did not.',special:'Silambam Whirl — cyclone staff!',rival:'Nia, jump higher this time.'}},
nia:{epithet:'Savanna Leap',age:23,height:'5\'11"',record:'17-2',traits:'Regal, joyful, spring-loaded',backstory:'Nairobi athlete blending Maasai jumping dance with spear-form footwork. Nia out-jumped every scout who measured her and chose fighting over track.',motivation:'Build a Nairobi academy for girls in sport.',weakness:'Airborne habits; patient grapplers catch her landing.',rival:'ravi',rivalry:'She respects Ravi artistry and treats his staff like a hurdle with opinions.',entrance:'Bounding leaps down the ramp, beads flying, lands in guard.',entranceStyle:'leap',pitch:1.26,rate:1.08,stats:{technique:87,defense:83,stamina:94,reach:90,aggression:86,heart:93},voice:{intro:'The savanna rises with me!',taunt:'Look up. That is where I live.',win:'Savanna leap! Nairobi stand up!',lose:'Landing is part of leaping. Again!',special:'Savanna Leap — from the sky!',rival:'Ravi, your whirl is my hurdle.'}},
obsidian:{epithet:'The Void Champion',age:0,height:'6\'5"',record:'40-0',traits:'Silent, merciless, theatrical',backstory:'Nobody knows who Obsidian was before the Void Circuit. He appeared undefeated, masked, collecting champions like trophies and refusing every interview.',motivation:'Remain the final door nobody opens.',weakness:'Arrogance: he toys with challengers who survive round one.',rival:'zara',rivalry:'He has singled out Zara spark as the only light worth extinguishing personally.',entrance:'Lights die. A single purple beam. Obsidian is simply there.',entranceStyle:'glide',pitch:0.5,rate:0.85,stats:{technique:97,defense:95,stamina:96,reach:95,aggression:93,heart:90},voice:{intro:'Kneel to the void.',taunt:'Your light is... temporary.',win:'The void remains undefeated.',lose:'Impossible. The void... cracks?',special:'Eclipse Slam — darkness falls!',rival:'Little spark. I came to end you.'}}
};
function characterProfile(def){
 const lore=CHARACTER_LORE[def&&def.id];
 if(lore)return Object.assign({},lore,{id:def.id,name:def.name,city:def.city,style:def.style});
 return{epithet:'Custom Challenger',age:'—',height:'—',record:'0-0',traits:'Player-created, unpredictable',backstory:(def?def.name:'Custom fighter')+' was created by a player and enters the Global Circuit with '+(def?def.style:'a custom style')+'. Their story is written fight by fight.',motivation:'Prove a created fighter can rule the Circuit.',weakness:'Untested against the full roster.',rival:null,rivalry:'No fixed rival yet — the whole roster is watching.',entrance:'Walks in to their own music, unknown and dangerous.',entranceStyle:'stride',pitch:1,rate:1,stats:{technique:80,defense:80,stamina:85,reach:82,aggression:82,heart:88},voice:{intro:'My story starts now.',taunt:'You do not know my moves yet.',win:'Created. Crowned. Remember me.',lose:'First draft. I will rewrite.',special:(def?def.special:'Custom Special')+'!',rival:'Rival or not, you fall tonight.'}};
}
function detailedStats(def){
 const p=characterProfile(def);
 const clamp100=v=>Math.max(35,Math.min(99,Math.round(v)));
 return{power:clamp100(def.power*78),speed:clamp100(def.speed*24),health:clamp100(def.hp*0.75),technique:p.stats.technique,defense:p.stats.defense,stamina:p.stats.stamina,reach:p.stats.reach,aggression:p.stats.aggression,heart:p.stats.heart};
}
function voiceLine(def,kind,opp){
 const p=characterProfile(def);
 if(kind==='intro'&&opp&&p.rival===opp.id)return p.voice.rival;
 return p.voice[kind]||p.voice.intro;
}
function isRivalry(a,b){if(!a||!b)return false;const pa=characterProfile(a),pb=characterProfile(b);return pa.rival===b.id||pb.rival===a.id;}

const SKINS=[
 {id:'classic',name:'Classic',color:null,unlock:0},
 {id:'gold',name:'Gold',color:'#ffd94d',unlock:5},
 {id:'void',name:'Void Blackout',color:'#14142c',unlock:10},
 {id:'crimson',name:'Crimson Neon',color:'#ff2e5c',unlock:15},
 {id:'ice',name:'Ice Circuit',color:'#a8e8ff',unlock:25},
 {id:'champion',name:'Champion Prism',color:'#c44dff',unlock:40}];
function frameData(){return Object.keys(ATTACKS).map(k=>{const a=ATTACKS[k];return{move:k,startup:Math.round(a.startup/16.7),active:Math.round(a.active/16.7),recovery:Math.round(a.recover/16.7),damage:a.dmg,range:a.range,onBlock:a.unblockable?'unblockable':(k==='light'?-2:k==='heavy'?-9:-14)};});}
function comboTrials(def){return movesetFor(def).combos.map((c,i)=>({n:i+1,seq:c.seq,name:c.name,goal:'Land '+c.seq.split('').join(' → ')+' ('+c.name+')'+(c.moves?' — '+c.moves:'')}));}
function rivalFor(def){const p=characterProfile(def);const r=FIGHTERS.find(f=>f.id===p.rival);if(r)return r;const others=FIGHTERS.filter(f=>f.id!==def.id);let h=0;for(const ch of String(def.id))h=(h*31+ch.charCodeAt(0))%997;return others[h%others.length];}
function storyCards(def){const r=rivalFor(def),p=characterProfile(def),rp=characterProfile(r);return[
 p.epithet+' — '+p.backstory,
 'Motivation: '+p.motivation+' Weakness to overcome: '+p.weakness,
 'Rivalry ignites: '+p.rivalry+' '+r.name+' ('+rp.epithet+', '+r.style+', '+r.city+') waits in the bracket.',
 'Finals night. \u201c'+voiceLine(def,'intro',r)+'\u201d '+def.special+' is loaded. One champion leaves.'];}
function makeTournament(playerIdx,rnd){rnd=rnd||Math.random;const pool=FIGHTERS.map((f,i)=>i).filter(i=>i!==playerIdx);for(let i=pool.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}const entrants=[playerIdx].concat(pool.slice(0,7));return{entrants,round:0,alive:entrants.slice(),results:[]};}
function survivalScaling(wave){return{hpMul:1+wave*0.06,dmgMul:1+wave*0.04,speedMul:1+Math.min(0.35,wave*0.02),heal:22};}
function rankTier(points){const tiers=[[0,'Bronze'],[100,'Silver'],[250,'Gold'],[500,'Platinum'],[900,'Diamond'],[1400,'Neon Legend']];let t=tiers[0];for(const x of tiers)if(points>=x[0])t=x;return{name:t[1],points,next:tiers.find(x=>x[0]>points)||null};}
function checksum(str){let h=5381;for(let i=0;i<str.length;i++)h=((h<<5)+h+str.charCodeAt(i))>>>0;return h.toString(36);}
function encodeCode(prefix,obj){const json=JSON.stringify(obj);const b64=(typeof Buffer!=='undefined'?Buffer.from(json,'utf8').toString('base64'):btoa(unescape(encodeURIComponent(json)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');return prefix+'-'+b64+'.'+checksum(json);}
function decodeCode(code,prefix){try{const m=String(code).trim().match(new RegExp('^'+prefix+'-([A-Za-z0-9_-]+)\\.([a-z0-9]+)$'));if(!m)return null;let b64=m[1].replace(/-/g,'+').replace(/_/g,'/');while(b64.length%4)b64+='=';const json=typeof Buffer!=='undefined'?Buffer.from(b64,'base64').toString('utf8'):decodeURIComponent(escape(atob(b64)));if(checksum(json)!==m[2])return null;return JSON.parse(json);}catch(e){return null;}}
const CUSTOM_STYLES=['Street Boxing','Heavyweight Boxing','Bare-Knuckle Boxing','Dambe Boxing','Afrobeat Brawler','Muay Thai','Karate','Capoeira','Lua Martial Art','Wrestling','Judo','Sambo','Glima Wrestling','Pehlwani Wrestling','Pankration','Lucha Libre','Aikido','Kung Fu','Kalaripayattu','Krav Maga','Taekwondo','Savate','Savate Kickboxing','Zulu Stick Fighting','Tahtib Stick Art','Jogo do Pau','Silambam','Mau Rakau','Maasai Spear Dance','Kukeri Brawler','Custom Style'];
const SKIN_TONES=['#f0d0b0','#e8c39a','#c98a5a','#a06a42','#8a5a34','#7a4a2b','#5d3a1e'];

/* ---- v6.1 distinguishable drawn faces (Def Jam direction) ----
   Every roster fighter + boss has a hand-authored face profile: face shape,
   jaw/cheek width, brow, eyes, nose, lips, hairstyle, facial hair, resting
   expression, distinguishing mark and eye colour. No two profiles match.
   Custom fighters pick theirs in the Creator (sanitized + share-coded). */
const FACE_OPTIONS={
 shape:['oval','square','round','long','heart','diamond'],
 brow:['arched','straight','thick','thin','angled','soft'],
 eyes:['almond','round','narrow','deep-set','hooded','bright'],
 nose:['straight','broad','narrow','button','aquiline','flat'],
 lips:['full','medium','thin','wide','small'],
 hairStyle:['braids','fade','slick','spiky','buzz','curls','undercut','fringe','bun','bald','bob','crop','mohawk','locs','wavy','side-part','ponytail','shaved-side','long','twists','topknot','waves','afro','curtain','quiff','shag','braid','headwrap'],
 facialHair:['none','goatee','stubble','full-beard','mustache','chinstrap','soul-patch','sideburns'],
 expression:['smirk','grin','scowl','calm','intense','playful','stern','focused','confident','cold'],
 mark:['scar-brow','freckles','mole','tattoo','gold-tooth','earring','nose-ring','brow-slit','birthmark','face-paint','none','dimples','gap-tooth']};
// [shape,jaw,cheek,brow,eyes,nose,lips,hairStyle,facialHair,expression,mark,eyeColour]
const FACE_PROFILES={
 zara:['heart',0.82,1.05,'arched','bright','button','full','braids','none','confident','earring','#2a1608'],
 kade:['square',1.12,1.02,'thick','deep-set','broad','full','fade','chinstrap','grin','gold-tooth','#1a0f06'],
 vex:['long',0.8,0.9,'thin','narrow','aquiline','thin','slick','none','cold','brow-slit','#3c5a78'],
 ren:['oval',0.86,0.94,'straight','narrow','straight','medium','spiky','none','focused','scar-brow','#201408'],
 jax:['square',1.25,1.1,'thick','deep-set','broad','medium','buzz','full-beard','scowl','scar-brow','#241206'],
 luna:['round',0.84,1.12,'arched','round','button','full','curls','none','playful','dimples','#3a1c08'],
 niran:['oval',0.95,0.98,'angled','almond','flat','medium','undercut','stubble','intense','none','#1c1006'],
 minjun:['heart',0.8,0.96,'soft','almond','narrow','small','fringe','none','calm','mole','#241408'],
 mei:['oval',0.78,0.95,'arched','almond','button','small','bun','none','focused','none','#2a1608'],
 ivan:['square',1.2,1.08,'thick','deep-set','broad','thin','bald','full-beard','stern','scar-brow','#4a5a68'],
 yuki:['round',0.85,1.06,'soft','round','button','small','bob','none','calm','freckles','#201408'],
 noa:['diamond',0.88,1.08,'straight','hooded','straight','medium','crop','stubble','intense','none','#3a2a12'],
 diego:['long',0.9,0.92,'angled','deep-set','aquiline','medium','mohawk','goatee','smirk','earring','#241206'],
 ama:['oval',1.0,1.04,'thick','bright','broad','full','locs','none','confident','face-paint','#160c04'],
 sana:['oval',1.05,1.0,'straight','deep-set','straight','medium','wavy','full-beard','calm','none','#201206'],
 finn:['square',1.08,0.98,'thick','round','button','medium','side-part','stubble','grin','freckles','#2e5a3c'],
 anya:['heart',0.8,1.0,'arched','bright','narrow','full','ponytail','none','intense','mole','#3c5a78'],
 mateo:['oval',0.98,1.0,'angled','almond','straight','wide','slick','mustache','playful','gold-tooth','#241206'],
 priya:['oval',0.84,0.98,'arched','almond','straight','full','long','none','calm','nose-ring','#1c0e06'],
 elias:['long',1.1,0.95,'thick','deep-set','aquiline','thin','curls','full-beard','stern','none','#3a2a12'],
 zola:['diamond',0.92,1.1,'straight','bright','broad','full','shaved-side','none','confident','tattoo','#160c04'],
 hana:['round',0.82,1.08,'soft','round','button','medium','wavy','none','playful','dimples','#2a1608'],
 omar:['long',0.95,0.92,'thick','hooded','aquiline','medium','headwrap','goatee','cold','none','#201206'],
 ines:['heart',0.82,0.97,'arched','almond','narrow','medium','ponytail','none','smirk','mole','#2e4a2c'],
 boris:['square',1.18,1.12,'thick','deep-set','flat','thin','buzz','full-beard','scowl','scar-brow','#3a3a42'],
 aiko:['oval',0.76,0.93,'soft','almond','button','small','bun','none','calm','none','#241408'],
 tane:['diamond',1.02,1.06,'angled','narrow','broad','medium','topknot','stubble','intense','tattoo','#1c1006'],
 freya:['oval',0.88,0.99,'straight','bright','straight','medium','braid','none','focused','freckles','#3c6a8a'],
 ravi:['oval',0.9,0.96,'thick','almond','straight','medium','waves','mustache','grin','gap-tooth','#201206'],
 nia:['heart',0.84,1.04,'arched','bright','broad','full','afro','none','confident','earring','#160c04'],
 obsidian:['diamond',1.15,1.02,'angled','narrow','aquiline','thin','shaved-side','soul-patch','cold','tattoo','#c44dff']};
const FACE_HAIR_COLOURS={zara:'#140d08',kade:'#100a06',vex:'#3a2415',ren:'#16100c',jax:'#140d08',luna:'#2e1a0e',niran:'#120c07',minjun:'#16100c',mei:'#120c07',ivan:'#8a8f98',yuki:'#1a120c',noa:'#4a2e18',diego:'#140d08',ama:'#0e0906',sana:'#140d08',finn:'#8a4a22',anya:'#d8b25e',mateo:'#140d08',priya:'#100a06',elias:'#c8c4bc',zola:'#0e0906',hana:'#3a2412',omar:'#140d08',ines:'#4a2c16',boris:'#3a2a1a',aiko:'#16100c',tane:'#120c07',freya:'#e0c078',ravi:'#100a06',nia:'#0e0906',obsidian:'#3a1a5e'};
function faceFromTuple(t,id){return{hairColour:FACE_HAIR_COLOURS[id]||'#241408',shape:t[0],jaw:t[1],cheek:t[2],brow:t[3],eyes:t[4],nose:t[5],lips:t[6],hairStyle:t[7],facialHair:t[8],expression:t[9],mark:t[10],eyeColour:t[11]};}
function sanitizeFace(o){
 o=(o&&typeof o==='object')?o:{};
 const pick=(k,def)=>FACE_OPTIONS[k].includes(o[k])?o[k]:def;
 return{shape:pick('shape','oval'),jaw:clamp(+o.jaw||0.95,0.7,1.35),cheek:clamp(+o.cheek||1,0.8,1.25),
  brow:pick('brow','straight'),eyes:pick('eyes','almond'),nose:pick('nose','straight'),lips:pick('lips','medium'),
  hairStyle:pick('hairStyle','crop'),facialHair:pick('facialHair','none'),expression:pick('expression','confident'),
  mark:pick('mark','none'),hairColour:/^#[0-9a-f]{6}$/i.test(o.hairColour||'')?o.hairColour:null,eyeColour:/^#[0-9a-f]{6}$/i.test(o.eyeColour||'')?o.eyeColour:'#241408'};}
function faceProfileFor(def){
 if(!def)return sanitizeFace(null);
 if(def.face)return sanitizeFace(def.face);
 if(FACE_PROFILES[def.id])return faceFromTuple(FACE_PROFILES[def.id],def.id);
 // deterministic distinct face for any other/custom def without one
 let h=0;const s=String(def.id||def.name||'fighter');for(const ch of s)h=(h*31+ch.charCodeAt(0))>>>0;
 const at=(arr,shift)=>arr[(h>>shift)%arr.length];
 return sanitizeFace({shape:at(FACE_OPTIONS.shape,0),jaw:0.8+((h>>3)%45)/100,cheek:0.88+((h>>5)%30)/100,
  brow:at(FACE_OPTIONS.brow,7),eyes:at(FACE_OPTIONS.eyes,9),nose:at(FACE_OPTIONS.nose,11),lips:at(FACE_OPTIONS.lips,13),
  hairStyle:at(FACE_OPTIONS.hairStyle,15),facialHair:at(FACE_OPTIONS.facialHair,19),expression:at(FACE_OPTIONS.expression,21),
  mark:at(FACE_OPTIONS.mark,24),eyeColour:'#241408'});}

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
 learned:sanitizeLearned(o.learned),face:sanitizeFace(o.face||o),hybridName:String(o.hybridName||'').replace(/[^A-Za-z0-9 '\-]/g,'').slice(0,32).trim(),bio:'Custom fighter created by a player. Base style: '+(CUSTOM_STYLES.includes(o.style)?o.style:'Custom Style')+'.',custom:true};}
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

if(typeof module!=='undefined'&&module.exports){module.exports={QUALITY_PRESETS,autoQualityTier,FIGHTERS,ARENAS,ATTACKS,DIFF,PERSONALITIES,personalityFor,BOSS,CHARACTER_LORE,characterProfile,detailedStats,voiceLine,isRivalry,SKINS,frameData,comboTrials,rivalFor,storyCards,makeTournament,survivalScaling,rankTier,encodeCode,decodeCode,validateCustomFighter,transitionName,STYLE_MOVES,COMBO_SEQS,styleFamily,movesetFor,moveFor,CUSTOM_STYLES,SKIN_TONES,STYLE_LEVEL_XP,LEARNED_COMBOS_BY_LEVEL,styleLevel,styleProgressInfo,learnedUnlocks,awardStyleXp,sanitizeLearned,FACE_OPTIONS,FACE_PROFILES,sanitizeFace,faceProfileFor,FUSION_WORDS,fusedFamilies,hybridStyleFor,fusionCombosFor,fusionComboBreakdown,makeFighter,applyHit,aiThink,roundWinner,checkComboString,clamp,isCounterHold,hazardDamage,exCost,ARENA_RADIUS,DIMENSION_COST,DIMENSION_MS,dist3,radialDist,clampToArena,facingVector,inRange3D,sidestepVector,dimensionReady,activateDimension,timeScaleFor};}

