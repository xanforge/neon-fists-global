// Neon Fists Global v7.2.0 — combo inputs + keyframed animation (Godot v3.3 port) + high-poly realistic + true 3D + 4D — browser/UI/rendering (loaded after game.js logic)
const $=id=>document.getElementById(id);
let save={wins:0,losses:0,kos:0,bestCombo:0,arcadeClears:0,unlockedGold:false,difficulty:'normal',sound:true,beaten:[],custom:[],skin:'classic',rankPoints:0,survivalBest:0,tournamentWins:0,storyClears:0,trialsDone:{},bossUnlocked:false,lastReplay:null,announcer:true,music:true,quality:'auto',shake:true,flash:true,styleProgress:{}};
try{Object.assign(save,JSON.parse(localStorage.getItem('neonFistsSave')||'{}'));}catch(e){}
function persist(){try{localStorage.setItem('neonFistsSave',JSON.stringify(save));}catch(e){}}
function progressFor(id){save.styleProgress=save.styleProgress||{};return save.styleProgress[id]||{xp:{},focus:null};}
function withProgress(def){const pr=progressFor(def.id);const learned=Object.assign({},def.learned||{});for(const k in (pr.xp||{}))learned[k]=Math.max(learned[k]||0,pr.xp[k]);return Object.assign({},def,{learned,focusStyle:pr.focus||null});}
function roster(){const r=FIGHTERS.map(withProgress);(save.custom||[]).forEach(c=>{const v=validateCustomFighter(c);if(v)r.push(withProgress(v));});if(save.bossUnlocked||save.arcadeClears>0||save.wins>=10)r.push(withProgress(BOSS));return r;}
let lastXpNote='';
function awardFocusXp(def,amount,reason){
 if(!def||mode==='2p')return null;
 const pr=progressFor(def.id);const focus=pr.focus;
 if(!focus||focus===styleFamily(def))return null;
 const res=awardStyleXp(pr.xp||{},focus,amount);
 save.styleProgress[def.id]={xp:res.progress,focus};persist();
 lastXpNote='+'+res.gained+' '+STYLE_MOVES[focus].label+' XP ('+reason+') — Lv '+res.levelAfter+(res.leveledUp?' 🎉 LEVEL UP! New moves/combos unlocked in Dojo':'');
 if(res.leveledUp)setTimeout(()=>announce(STYLE_MOVES[focus].label.toUpperCase()+' LV '+res.levelAfter+'!',1600),600);
 return res;
}
function curSkin(){return SKINS.find(x=>x.id===save.skin&&save.wins>=x.unlock)||SKINS[0];}
const QUALITY=QUALITY_PRESETS;
function qualityTier(){if(save.quality&&QUALITY[save.quality])return save.quality;return autoQualityTier(navigator.deviceMemory,navigator.hardwareConcurrency,Math.min(innerWidth,innerHeight));}
function Q(){return QUALITY[qualityTier()];}
let mode='menu',selFighter=0,selArena=1,selP2=4,arcadeStep=0,ladder=[],goldSkin=false,hitStop=0,impactFlash=0,storyStep=0,tourney=null,survivalWave=0,survivalHp=null,challengeTarget=null,replayRec=null,replayPlay=null,transitioned=false,trialIdx=0;
let p1=null,p2=null,projectiles=[],particles=[],props=[],pickups=[],crowd=[],crowdEnergy=0,pickupTimer=9000,finisher=false,shake=0,round=1,timeLeft=60,phase='menu',phaseT=0,paused=false,lastTs=0,aiTimer=0,aiInput={},simTime=0;
let camAngle=0,camManual=0,camZoom=1,camPitch=0.32,dimGhostT=0,tesseract=null;
const keys={},touch={};
let audioCtx=null;
function beep(freq,dur,type,vol,slide){if(!save.sound)return;try{audioCtx=audioCtx||new(window.AudioContext||window.webkitAudioContext)();const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type=type||'square';o.frequency.setValueAtTime(freq,audioCtx.currentTime);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,freq+slide),audioCtx.currentTime+dur);g.gain.setValueAtTime(vol||0.07,audioCtx.currentTime);g.gain.exponentialRampToValueAtTime(0.001,audioCtx.currentTime+dur);o.connect(g).connect(audioCtx.destination);o.start();o.stop(audioCtx.currentTime+dur);}catch(e){}}
function noiseBurst(dur,vol,freq){if(!save.sound)return;try{audioCtx=audioCtx||new(window.AudioContext||window.webkitAudioContext)();const len=audioCtx.sampleRate*dur,buf=audioCtx.createBuffer(1,len,audioCtx.sampleRate),d=buf.getChannelData(0);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*(1-i/len);const src=audioCtx.createBufferSource();src.buffer=buf;const f=audioCtx.createBiquadFilter();f.type='lowpass';f.frequency.value=freq||900;const g=audioCtx.createGain();g.gain.value=vol||0.12;src.connect(f).connect(g).connect(audioCtx.destination);src.start();}catch(e){}}
function announcerSay(txt){if(!save.announcer||!save.sound)return;try{if(window.speechSynthesis){speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(txt);u.rate=1.05;u.pitch=0.7;u.volume=0.7;speechSynthesis.speak(u);}}catch(e){}}
function fighterSay(def,kind,opp){if(!save.announcer||!save.sound)return;try{if(window.speechSynthesis){const pr=characterProfile(def);const u=new SpeechSynthesisUtterance(voiceLine(def,kind,opp));u.rate=pr.rate||1;u.pitch=pr.pitch||1;u.volume=0.85;speechSynthesis.speak(u);}}catch(e){}}
let musicTimer=null,musicStep=0;
function stageMusic(){stopMusic();if(!save.music||!save.sound)return;const scales={warri:[110,130.8,164.8,196],lagos:[98,146.8,174.6,220],tokyo:[130.8,155.6,196,261.6],nyc:[87.3,130.8,164.8,196],rio:[146.8,174.6,220,293.7],bangkok:[110,164.8,220,246.9],paris:[123.5,164.8,196,246.9],seoul:[130.8,196,261.6,329.6],mumbai:[98,146.8,220,293.7],cairo:[110,138.6,164.8,220]};const notes=scales[arena().id]||scales.lagos;musicTimer=setInterval(()=>{if(paused||phase==='menu')return;const n=notes[musicStep%notes.length];beep(n,0.22,'triangle',0.035);if(musicStep%2===0)noiseBurst(0.05,0.02,3000);if(musicStep%4===0)beep(n/2,0.3,'sine',0.05);musicStep++;},240);}
function stopMusic(){if(musicTimer){clearInterval(musicTimer);musicTimer=null;}}
function crowdCheer(big){noiseBurst(big?0.9:0.4,big?0.16:0.07,700);}
function sfx(n){if(n==='light')beep(220,.08,'square',.06,-120);else if(n==='heavy')beep(120,.16,'sawtooth',.1,-70);else if(n==='block')beep(520,.06,'triangle',.05);else if(n==='special')beep(300,.35,'sawtooth',.09,700);else if(n==='ko'){beep(90,.6,'sawtooth',.14,-50);setTimeout(()=>beep(660,.3,'square',.08,440),180);}else if(n==='select')beep(880,.07,'square',.05,220);else if(n==='jump')beep(400,.09,'sine',.04,250);else if(n==='combo'){beep(990,.12,'square',.07,330);crowdCheer(false);}else if(n==='throw'){noiseBurst(.18,.14,600);beep(80,.25,'sawtooth',.12,-30);}}
function arena(){return ARENAS[selArena];}
function show(html){$('screen').innerHTML=html;}
function hideScreen(){$('screen').innerHTML='';}
function statBar(label,v,max){return '<div class="stat-row"><span>'+label+'</span><span class="stat"><i style="width:'+Math.round(clamp(v/max*100,4,100))+'%"></i></span></div>';}

/* ---------- THREE scene ---------- */
let renderer;
try{renderer=new THREE.WebGLRenderer({canvas:$('game'),antialias:true,powerPreference:'high-performance'});}
catch(e){document.getElementById('screen').innerHTML='<div class="panel"><h2>Neon Fists</h2><p class="story">This device/browser could not start WebGL, so the 3D arena cannot load. Try a recent Chrome/Edge/Safari with hardware acceleration on, or another device.</p></div>';throw e;}
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
if('outputColorSpace' in renderer)renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.18;
function applyQuality(){const q=Q();renderer.setPixelRatio(Math.min(devicePixelRatio||1,q.pr));renderer.shadowMap.enabled=q.shadow>0;keyLight.castShadow=q.shadow>0;if(q.shadow)keyLight.shadow.mapSize.set(q.shadow,q.shadow);if(keyLight.shadow.map){keyLight.shadow.map.dispose();keyLight.shadow.map=null;}resize();}
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(46,16/9,0.1,200);
camera.position.set(0,3.1,11.5);
let arenaGroup=null,model1=null,model2=null,projMeshes=[];
const hemi=new THREE.HemisphereLight(0xbdd0ff,0x1a0f2e,0.95);scene.add(hemi);
const keyLight=new THREE.DirectionalLight(0xffffff,1.6);
keyLight.position.set(4,9,6);keyLight.castShadow=true;
keyLight.shadow.mapSize.set(1024,1024);keyLight.shadow.camera.left=-9;keyLight.shadow.camera.right=9;keyLight.shadow.camera.top=9;keyLight.shadow.camera.bottom=-4;
scene.add(keyLight);
const rim=new THREE.PointLight(0xff2e88,60,30);rim.position.set(-6,4,-4);scene.add(rim);
const rim2=new THREE.PointLight(0x2ee6ff,50,30);rim2.position.set(6,3,-4);scene.add(rim2);
const spotL=new THREE.SpotLight(0xffffff,180,34,0.5,0.55,1.6);spotL.position.set(-7,10,5);scene.add(spotL);scene.add(spotL.target);
const spotR=new THREE.SpotLight(0xffffff,180,34,0.5,0.55,1.6);spotR.position.set(7,10,5);scene.add(spotR);scene.add(spotR.target);
const floorGlow=new THREE.PointLight(0xff2e88,26,15,1.8);floorGlow.position.set(0,0.7,2.5);scene.add(floorGlow);
let searchlights=[],ambientFx=[],reflection1=null,reflection2=null;
function canvasTexture(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.anisotropy=4;if('colorSpace' in t)t.colorSpace=THREE.SRGBColorSpace;return t;}
function beamTexture(){return canvasTexture(64,256,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'rgba(255,255,255,0.95)');gr.addColorStop(0.55,'rgba(255,255,255,0.35)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,w,h);});}
function hexCss(n){return '#'+n.toString(16).padStart(6,'0');}
function signTexture(text,sub,neon,accent){return canvasTexture(1024,192,(g,w,h)=>{g.fillStyle='#07071a';g.fillRect(0,0,w,h);g.strokeStyle=hexCss(neon);g.lineWidth=8;g.shadowColor=hexCss(neon);g.shadowBlur=26;g.strokeRect(14,14,w-28,h-28);g.textAlign='center';g.fillStyle='#fff';g.shadowColor=hexCss(accent);g.shadowBlur=30;g.font='italic 900 74px system-ui,sans-serif';g.fillText(text.toUpperCase(),w/2,96);g.shadowBlur=16;g.fillStyle=hexCss(accent);g.font='800 34px system-ui,sans-serif';g.fillText(sub.toUpperCase(),w/2,152);});}
function floorTexture(a){return canvasTexture(1024,1024,(g,w,h)=>{const cx=w/2,cy=h/2;const grad=g.createRadialGradient(cx,cy,40,cx,cy,512);grad.addColorStop(0,'#2a2f55');grad.addColorStop(.55,hexCss(a.floor));grad.addColorStop(1,'#05050f');g.fillStyle=grad;g.fillRect(0,0,w,h);g.strokeStyle='rgba(255,255,255,.13)';g.lineWidth=2;for(let r=70;r<520;r+=56){g.beginPath();g.arc(cx,cy,r,0,7);g.stroke();}for(let i=0;i<36;i++){const t=i/36*Math.PI*2;g.beginPath();g.moveTo(cx+Math.cos(t)*70,cy+Math.sin(t)*70);g.lineTo(cx+Math.cos(t)*512,cy+Math.sin(t)*512);g.stroke();}
 g.shadowColor=hexCss(a.neon);g.shadowBlur=24;g.strokeStyle=hexCss(a.neon);g.lineWidth=10;g.beginPath();g.arc(cx,cy,452,0,7);g.stroke();g.strokeStyle=hexCss(a.accent);g.beginPath();g.arc(cx,cy,238,0,7);g.stroke();
 g.shadowBlur=18;g.fillStyle='rgba(255,255,255,.92)';g.textAlign='center';g.font='italic 1000 92px system-ui,sans-serif';g.fillText('NEON',cx,cy-8);g.fillText('FISTS',cx,cy+82);g.shadowBlur=0;g.fillStyle=hexCss(a.accent);g.font='800 30px system-ui,sans-serif';g.fillText(a.name.toUpperCase(),cx,cy+138);});}
function buildingTexture(a,seed){return canvasTexture(256,512,(g,w,h)=>{g.fillStyle='#0a0a20';g.fillRect(0,0,w,h);let x=seed;const rnd=()=>{x=(x*16807)%2147483647;return x/2147483647;};for(let r=0;r<18;r++)for(let c=0;c<7;c++){if(rnd()>0.42){g.fillStyle=rnd()>0.5?'rgba(255,217,77,.95)':hexCss(rnd()>0.5?a.neon:a.accent);g.globalAlpha=0.35+rnd()*0.65;g.fillRect(16+c*33,18+r*27,19,14);}}g.globalAlpha=1;});}
function clothTexture(main,dark,emblem){return canvasTexture(256,256,(g,w,h)=>{g.fillStyle=main;g.fillRect(0,0,w,h);g.fillStyle=dark;for(let i=0;i<6;i++)g.fillRect(0,i*46,w,15);g.fillStyle='rgba(255,255,255,.92)';g.textAlign='center';g.font='italic 1000 92px system-ui,sans-serif';g.shadowColor=main;g.shadowBlur=16;g.fillText(emblem,w/2,158);});}
function mat(color,rough,metal,emissive){return new THREE.MeshPhysicalMaterial({color,roughness:rough==null?0.65:rough,metalness:metal||0.05,emissive:emissive||0x000000,emissiveIntensity:emissive?0.9:0,clearcoat:0.16,clearcoatRoughness:0.55,sheen:0.35,sheenRoughness:0.7});}
function box(w,h,d,color,x,y,z,emissive){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(color,0.7,0.05,emissive));m.position.set(x||0,y||0,z||0);m.castShadow=true;m.receiveShadow=true;return m;}
function stageProps(a){
 const g=new THREE.Group();const neon=a.neon,accent=a.accent;
 const add=m=>{g.add(m);return m;};
 if(a.id==='tokyo'){ // torii gate + arcade cabinets
   [-3.4,3.4].forEach(x=>add(box(0.42,5.6,0.42,0xc2183a,x,2.8,-8.6)));
   add(box(8.6,0.5,0.55,0xc2183a,0,5.7,-8.6));add(box(7.2,0.34,0.45,0x8f1030,0,4.7,-8.6));
   [-6.8,6.8].forEach((x,i)=>{const cab=box(1.1,2.1,0.8,0x14142c,x,1.05,-4.5);add(cab);add(box(0.85,0.8,0.06,i?neon:accent,x,1.55,-4.05,i?neon:accent));});
 }else if(a.id==='rio'){ // carnival flags + palms
   for(let i=0;i<14;i++){const f=box(0.55,0.4,0.03,[neon,accent,0xffd94d,0x19f0a0][i%4],-7+i*1.08,5.6-Math.sin(i/13*Math.PI)*0.7,-7.5,[neon,accent,0xffd94d,0x19f0a0][i%4]);f.rotation.z=0.2;add(f);}
   [-7.6,7.6].forEach(x=>{const trunk=new THREE.Mesh(new THREE.CylinderGeometry(0.13,0.2,4.6,8),mat(0x4a3018,0.9));trunk.position.set(x,2.3,-5);trunk.rotation.z=x<0?0.16:-0.16;add(trunk);for(let i=0;i<6;i++){const leaf=box(1.9,0.07,0.34,0x0f7a4a,x+Math.cos(i)*0.8,4.75,-5+Math.sin(i)*0.5);leaf.rotation.y=i;leaf.rotation.z=Math.cos(i)*0.45;add(leaf);}});
 }else if(a.id==='bangkok'){ // temple pillars + roof tiers
   [-5.5,-2.8,2.8,5.5].forEach(x=>{add(box(0.5,5,0.5,0x8a5a1e,x,2.5,-8.8));add(box(0.8,0.35,0.8,0xffd94d,x,5.1,-8.8,0xffd94d));});
   [0,1,2].forEach(i=>{const roof=new THREE.Mesh(new THREE.ConeGeometry(5.6-i*1.3,1.15,4),mat(i%2?0xc2183a:0xff7a00,0.6,0.1,i%2?neon:0));roof.position.set(0,5.9+i*0.95,-8.8);roof.rotation.y=Math.PI/4;add(roof);});
 }else if(a.id==='nyc'){ // bridge towers + cables
   [-6.5,6.5].forEach(x=>add(box(0.7,8.5,0.7,0x22345e,x,4.25,-9.5)));
   add(box(14,0.35,0.4,0x2ea6ff,0,7.6,-9.5,0x2ea6ff));
   for(let i=0;i<9;i++)add(box(0.07,3.4-Math.abs(i-4)*0.55,0.07,0x9fd8ff,-5.6+i*1.4,5.9,-9.5,0x2ea6ff));
 }else if(a.id==='paris'){ // tower silhouette
   const tower=new THREE.Group();
   [[-1.5,-0.55],[1.5,0.55]].forEach(([x,r])=>{const leg=box(0.34,6.4,0.34,0x2a2450,x,3.2,0);leg.rotation.z=r*0.42;tower.add(leg);});
   [1.6,3.4,5].forEach((y,i)=>tower.add(box(3.4-i*0.9,0.28,0.4,0x7a5cff,0,y,0,0x7a5cff)));
   const spire=new THREE.Mesh(new THREE.ConeGeometry(0.5,2.2,4),mat(0xffb8d8,0.5,0.1,0xffb8d8));spire.position.y=6.4;tower.add(spire);
   tower.position.set(0,0,-11);add(tower);
 }else if(a.id==='cairo'){ // pyramids + palms
   [[-6.5,3.4],[5.8,4.4],[0.5,2.6]].forEach(([x,h])=>{const py=new THREE.Mesh(new THREE.ConeGeometry(h*1.25,h,4),mat(0x6e5220,0.85));py.position.set(x,h/2,-11);py.rotation.y=Math.PI/4;add(py);});
 }else if(a.id==='seoul'){ // river bridge arc
   const arc=new THREE.Mesh(new THREE.TorusGeometry(7.5,0.16,8,48,Math.PI),mat(neon,0.35,0.1,neon));arc.position.set(0,0.4,-9.5);add(arc);
   for(let i=0;i<7;i++)add(box(0.09,2.6,0.09,accent,-6+i*2,1.6,-9.5,accent));
 }else if(a.id==='mumbai'){ // market stalls + lanterns
   [-6.4,6.4].forEach((x,i)=>{add(box(2.2,1.5,1.1,0x3a1c10,x,0.75,-5.2));const awn=box(2.6,0.12,1.5,i?neon:accent,x,1.85,-5.2,i?neon:accent);awn.rotation.x=0.28;add(awn);});
   for(let i=0;i<9;i++){const l=new THREE.Mesh(new THREE.SphereGeometry(0.17,12,10),mat([neon,accent,0xffd94d][i%3],0.4,0,[neon,accent,0xffd94d][i%3]));l.position.set(-6.4+i*1.6,4.9-Math.sin(i/8*Math.PI)*0.8,-6.8);add(l);}
 }else{ // warri / lagos: waterfront cranes, market stalls, boats
   [-6.8,6.8].forEach((x,i)=>{add(box(0.3,5.6,0.3,0x33415e,x,2.8,-7.5));const arm=box(3.6,0.24,0.24,i?neon:accent,x+(i?-1.5:1.5),5.5,-7.5,i?neon:accent);add(arm);add(box(0.06,1.7,0.06,0xffffff,x+(i?-3:3),4.6,-7.5));});
   [-5.2,5.2].forEach((x,i)=>{add(box(2,1.3,1,0x2b1a10,x,0.65,-4.6));const awn=box(2.4,0.12,1.4,i?accent:neon,x,1.62,-4.6,i?accent:neon);awn.rotation.x=0.3;add(awn);});
 }
 return g;
}
function buildArena(){
 if(arenaGroup){scene.remove(arenaGroup);arenaGroup.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material&&o.material.map)o.material.map.dispose();});}
 arenaGroup=new THREE.Group();ambientFx=[];const a=arena(),q=Q();
 scene.background=new THREE.Color(a.sky);scene.fog=new THREE.Fog(a.fog,q.props===0?18:15,q.props===0?34:46);
 rim.color.setHex(a.neon);rim2.color.setHex(a.accent);floorGlow.color.setHex(a.neon);
 spotL.color.setHex(a.accent);spotR.color.setHex(a.neon);
 // reflective neon arena floor
 const floorMat=new THREE.MeshStandardMaterial({map:floorTexture(a),roughness:q.props===0?0.55:0.22,metalness:q.props===0?0.25:0.72});
 const floor=new THREE.Mesh(new THREE.CylinderGeometry(7.7,8.25,0.36,64),floorMat);
 floor.position.y=-0.18;floor.receiveShadow=true;arenaGroup.add(floor);
 const apron=new THREE.Mesh(new THREE.CylinderGeometry(8.35,8.9,0.5,64,1,true),mat(0x0a0a22,0.5,0.4));
 apron.position.y=-0.42;arenaGroup.add(apron);
 [[7.55,a.neon,0.075],[5.6,a.accent,0.04],[3.4,a.accent,0.035]].forEach(([r,c,t])=>{
   const ring=new THREE.Mesh(new THREE.TorusGeometry(r,t,10,90),mat(c,0.25,0.15,c));
   ring.rotation.x=Math.PI/2;ring.position.y=0.025;arenaGroup.add(ring);
   if(q.glow){const halo=new THREE.Mesh(new THREE.TorusGeometry(r,t*3.2,8,72),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:0.13,blending:THREE.AdditiveBlending,depthWrite:false}));halo.rotation.x=Math.PI/2;halo.position.y=0.03;arenaGroup.add(halo);}
 });
 // danger-zone edge posts with animated warning lights
 for(let i=0;i<16;i++){
   const ang=i/16*Math.PI*2,c=i%2?a.neon:a.accent;
   const post=box(0.13,1.05,0.13,0x14142c,Math.cos(ang)*7.55,0.52,Math.sin(ang)*7.55);
   const lamp=new THREE.Mesh(new THREE.SphereGeometry(0.11,12,10),mat(c,0.3,0.1,c));
   lamp.position.set(Math.cos(ang)*7.55,1.14,Math.sin(ang)*7.55);
   arenaGroup.add(post,lamp);ambientFx.push({m:lamp,kind:'lamp',phase:i*0.8});
 }
 // skyline with lit windows
 let seed=selArena*97+13;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
 const bTex=[buildingTexture(a,seed+7),buildingTexture(a,seed+31),buildingTexture(a,seed+77)];
 const nB=q.props===0?26:q.props===1?40:54;
 for(let i=0;i<nB;i++){
   const ang=(i/nB)*Math.PI*2,rad=17+rnd()*11,h=3.5+rnd()*11,w=1.7+rnd()*2.8;
   const bMat=new THREE.MeshStandardMaterial({color:0x8a93b8,map:bTex[i%3],roughness:0.85,emissive:0x222244,emissiveMap:bTex[i%3],emissiveIntensity:0.85});
   const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,w),bMat);
   b.position.set(Math.cos(ang)*rad,h/2-0.4,Math.sin(ang)*rad-4);b.lookAt(0,h/2,0);arenaGroup.add(b);
   if(q.props===2&&i%5===0){const ant=box(0.06,1.6,0.06,a.neon,b.position.x,h+0.4,b.position.z,a.neon);ant.castShadow=false;arenaGroup.add(ant);}
 }
 // neon light pillars
 for(let i=0;i<8;i++){
   const ang=i/8*Math.PI*2,c=i%2?a.neon:a.accent;
   const p=box(0.16,4.8,0.16,c,Math.cos(ang)*8.7,2.4,Math.sin(ang)*8.7,c);
   arenaGroup.add(p);
   if(q.glow){const beam=new THREE.Mesh(new THREE.CylinderGeometry(0.34,0.55,4.8,12,1,true),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:0.1,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));beam.position.copy(p.position);arenaGroup.add(beam);}
 }
 // main sign + side billboards
 const sign=new THREE.Mesh(new THREE.BoxGeometry(7.6,1.42,0.16),new THREE.MeshStandardMaterial({map:signTexture(a.name,'Neon Fists Global',a.neon,a.accent),emissive:0xffffff,emissiveMap:signTexture(a.name,'Neon Fists Global',a.neon,a.accent),emissiveIntensity:0.75,roughness:0.5}));
 sign.position.set(0,7,-10.5);arenaGroup.add(sign);
 if(q.props>=1)[[-8.6,'FIGHT',a.accent],[8.6,'GLOBAL',a.neon]].forEach(([x,txt,c])=>{
   const bb=new THREE.Mesh(new THREE.BoxGeometry(2.7,1.15,0.12),new THREE.MeshStandardMaterial({map:signTexture(txt,'30 Styles',c,a.accent),emissive:0xffffff,emissiveIntensity:0.6,roughness:0.5}));
   bb.position.set(x,4.6,-7.5);bb.rotation.y=x<0?0.5:-0.5;arenaGroup.add(bb);
 });
 arenaGroup.add(stageProps(a));
 // searchlight cones
 searchlights=[];
 if(q.props>=1)[[-8,a.accent],[8,a.neon]].forEach(([x,c],i)=>{
   const cone=new THREE.Mesh(new THREE.ConeGeometry(2.1,11,20,1,true),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:0.07,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));
   cone.position.set(x,5.5,-6);arenaGroup.add(cone);searchlights.push({m:cone,phase:i*2.4,x});
 });
 // tiered crowd with varied colours, heads, raised arms
 crowd=[];
 const skins=[0x7a4a2b,0x5d3a1e,0xe8c39a,0xc98a5a,0xf0d0b0,0x8a5a34];
 for(let i=0;i<q.crowd;i++){
   const ang=(i/q.crowd)*Math.PI*2,tier=i%3,rad=9.35+tier*1.15;
   const c=new THREE.Group();
   const shirt=[a.neon,a.accent,0x334466,0x66334d,0x2b5e4a,0x775522][i%6];
   const body=new THREE.Mesh(new THREE.CapsuleGeometry(0.23,0.52,4,10),mat(shirt,0.85));
   body.position.y=0.66;c.add(body);
   const hd=new THREE.Mesh(new THREE.SphereGeometry(0.195,12,10),mat(skins[i%skins.length],0.65));hd.position.y=1.3;c.add(hd);
   const cap=new THREE.Mesh(new THREE.SphereGeometry(0.205,12,8,0,Math.PI*2,0,Math.PI*0.5),mat([a.neon,a.accent,0x14142c][i%3],0.8));cap.position.y=1.34;c.add(cap);
   if(q.props>=1&&i%2===0){[-0.3,0.3].forEach(x=>{const arm=new THREE.Mesh(new THREE.CapsuleGeometry(0.065,0.42,3,8),mat(skins[(i+2)%skins.length],0.7));arm.position.set(x,1.15,0);arm.rotation.z=x<0?2.6:-2.6;c.add(arm);});}
   c.position.set(Math.cos(ang)*rad,0.35+tier*0.62,Math.sin(ang)*rad-1.5);
   c.lookAt(0,1,0);arenaGroup.add(c);crowd.push({g:c,phase:i*0.7,baseY:0.35+tier*0.62});
 }
 // floating dust/confetti motes
 if(q.props>=1){
   const n=q.props===2?220:110,pos=new Float32Array(n*3);
   for(let i=0;i<n;i++){pos[i*3]=(Math.random()-0.5)*22;pos[i*3+1]=Math.random()*8;pos[i*3+2]=(Math.random()-0.5)*16-2;}
   const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
   const motes=new THREE.Points(geo,new THREE.PointsMaterial({color:a.accent,size:0.055,transparent:true,opacity:0.75,blending:THREE.AdditiveBlending,depthWrite:false}));
   arenaGroup.add(motes);ambientFx.push({m:motes,kind:'motes',phase:0});
 }
 // ---- v6 arena depth: tiered steps, crowd barrier, speaker stacks, truss, jumbotron, volumetric beams, light pools, graffiti walls ----
 const ground=new THREE.Mesh(new THREE.CircleGeometry(34,48),mat(0x070714,0.9,0.1));ground.rotation.x=-Math.PI/2;ground.position.y=-0.72;ground.receiveShadow=true;arenaGroup.add(ground);
 [[8.7,-0.28],[9.7,-0.5],[10.8,-0.72]].forEach(([r,y],i)=>{const step=new THREE.Mesh(new THREE.CylinderGeometry(r,r+0.25,0.34,64),mat(i%2?0x14142c:0x1b1b3a,0.55,0.35));step.position.y=y;step.receiveShadow=true;arenaGroup.add(step);
  const trim=new THREE.Mesh(new THREE.TorusGeometry(r,0.035,8,80),mat(i%2?a.accent:a.neon,0.3,0.1,i%2?a.accent:a.neon));trim.rotation.x=Math.PI/2;trim.position.y=y+0.18;arenaGroup.add(trim);});
 const barrier=new THREE.Mesh(new THREE.TorusGeometry(8.55,0.055,8,80),mat(0xc8d2ff,0.3,0.8));barrier.rotation.x=Math.PI/2;barrier.position.y=0.95;arenaGroup.add(barrier);
 const barrier2=new THREE.Mesh(new THREE.TorusGeometry(8.55,0.04,8,80),mat(a.neon,0.3,0.2,a.neon));barrier2.rotation.x=Math.PI/2;barrier2.position.y=0.5;arenaGroup.add(barrier2);
 for(let i=0;i<24;i++){const ang=i/24*Math.PI*2;arenaGroup.add(box(0.09,1.0,0.09,0x2a2f55,Math.cos(ang)*8.55,0.48,Math.sin(ang)*8.55));}
 // speaker stacks + graffiti panels at diagonals (Def Jam club depth)
 for(let i=0;i<4;i++){const ang=Math.PI/4+i*Math.PI/2,x=Math.cos(ang)*9.1,z=Math.sin(ang)*9.1;
  const stack=new THREE.Group();
  [0,1,2].forEach(k=>{const cab=box(1.15-k*0.16,0.85,0.8,0x0c0c1e,0,0.45+k*0.88,0);stack.add(cab);
   const cone=new THREE.Mesh(new THREE.CylinderGeometry(0.3-k*0.05,0.36-k*0.05,0.1,20),mat(i%2?a.neon:a.accent,0.4,0.2,i%2?a.neon:a.accent));cone.rotation.x=Math.PI/2;cone.position.set(0,0.45+k*0.88,0.44);stack.add(cone);});
  stack.position.set(x,-0.25,z);stack.lookAt(0,0.6,0);arenaGroup.add(stack);}
 if(q.props>=1)for(let i=0;i<6;i++){const ang=i/6*Math.PI*2+0.26;
  const panel=new THREE.Mesh(new THREE.BoxGeometry(4.6,2.0,0.14),new THREE.MeshStandardMaterial({map:signTexture(['NEON','FISTS','GLOBAL','30 STYLES','WARRI','CHAMPION'][i],a.name,i%2?a.accent:a.neon,i%2?a.neon:a.accent),emissive:0xffffff,emissiveIntensity:0.45,roughness:0.6}));
  panel.position.set(Math.cos(ang)*13.2,2.6+(i%2)*1.1,Math.sin(ang)*13.2);panel.lookAt(0,2.4,0);arenaGroup.add(panel);}
 // overhead lighting truss ring + cross beams
 const truss=new THREE.Mesh(new THREE.TorusGeometry(8.8,0.11,8,64),mat(0x2a2f55,0.4,0.7));truss.rotation.x=Math.PI/2;truss.position.y=6.6;arenaGroup.add(truss);
 const truss2=new THREE.Mesh(new THREE.TorusGeometry(8.8,0.07,8,64),mat(a.neon,0.35,0.2,a.neon));truss2.rotation.x=Math.PI/2;truss2.position.y=6.32;arenaGroup.add(truss2);
 for(let i=0;i<8;i++){const ang=i/8*Math.PI*2;arenaGroup.add(box(0.1,0.72,0.1,0x2a2f55,Math.cos(ang)*8.8,6.45,Math.sin(ang)*8.8));
  const lamp=new THREE.Mesh(new THREE.SphereGeometry(0.17,14,10),mat(i%2?a.accent:a.neon,0.25,0.1,i%2?a.accent:a.neon));lamp.position.set(Math.cos(ang)*8.8,6.15,Math.sin(ang)*8.8);arenaGroup.add(lamp);ambientFx.push({m:lamp,kind:'lamp',phase:i*1.1});}
 // hanging rotating jumbotron cube
 const jumboTex=signTexture('NEON FISTS',a.name,a.neon,a.accent);
 const jumbo=new THREE.Mesh(new THREE.BoxGeometry(1.9,1.15,1.9),new THREE.MeshStandardMaterial({map:jumboTex,emissive:0xffffff,emissiveMap:jumboTex,emissiveIntensity:0.85,roughness:0.4}));
 jumbo.position.y=6.9;arenaGroup.add(jumbo);ambientFx.push({m:jumbo,kind:'jumbo',phase:0});
 arenaGroup.add(box(0.07,1.4,0.07,0x2a2f55,0,7.9,0));
 // volumetric light beams (gradient cones) + floor light pools
 const beamTex=beamTexture();
 for(let i=0;i<4;i++){const ang=Math.PI/4+i*Math.PI/2,c=i%2?a.accent:a.neon;
  const from=new THREE.Vector3(Math.cos(ang)*7.6,6.3,Math.sin(ang)*7.6),to=new THREE.Vector3(Math.cos(ang)*1.6,0,Math.sin(ang)*1.6);
  const len=from.distanceTo(to);
  const beam=new THREE.Mesh(new THREE.CylinderGeometry(0.22,2.0,len,18,1,true),new THREE.MeshBasicMaterial({map:beamTex,color:c,transparent:true,opacity:q.glow?0.16:0.07,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));
  beam.position.copy(from).add(to).multiplyScalar(0.5);
  beam.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),from.clone().sub(to).normalize());
  arenaGroup.add(beam);ambientFx.push({m:beam,kind:'beam',phase:i*1.7});
  const pool=new THREE.Mesh(new THREE.CircleGeometry(2.1,32),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:0.15,blending:THREE.AdditiveBlending,depthWrite:false}));
  pool.rotation.x=-Math.PI/2;pool.position.set(to.x,0.045,to.z);arenaGroup.add(pool);}
 // floating holo rings at varied depth
 if(q.props>=1)for(let i=0;i<3;i++){const ring=new THREE.Mesh(new THREE.TorusGeometry(2.6+i*0.9,0.045,8,56),new THREE.MeshBasicMaterial({color:i%2?a.accent:a.neon,transparent:true,opacity:0.5,blending:THREE.AdditiveBlending,depthWrite:false}));
  ring.rotation.x=Math.PI/2.25;ring.position.y=4.6+i*0.85;arenaGroup.add(ring);ambientFx.push({m:ring,kind:'holo',phase:i*2.1});}
 scene.add(arenaGroup);
 resetProps();
}
function resetProps(){
 props.forEach(pr=>scene.remove(pr.mesh));props=[];
 pickups.forEach(pk=>scene.remove(pk.mesh));pickups=[];
 const defs=[{x:-4.6,z:-2.3,type:'crate'},{x:4.6,z:2.2,type:'barrel'},{x:-1.8,z:2.7,type:'barrel'},{x:1.8,z:-2.8,type:'crate'}];
 defs.forEach(d=>{
   let mesh;
   if(d.type==='crate'){mesh=box(0.72,0.72,0.72,0x8a6410,d.x,0.36,d.z);const trim=box(0.76,0.1,0.76,arena().neon,d.x,0.72,d.z,arena().neon);mesh.userData.trim=trim;scene.add(trim);}
   else{mesh=new THREE.Mesh(new THREE.CylinderGeometry(0.34,0.34,0.85,16),mat(0x33415e,0.4,0.4));mesh.position.set(d.x,0.43,d.z);mesh.castShadow=true;
     const band=new THREE.Mesh(new THREE.TorusGeometry(0.35,0.04,8,24),mat(arena().accent,0.3,0.1,arena().accent));band.rotation.x=Math.PI/2;band.position.set(d.x,0.65,d.z);mesh.userData.trim=band;scene.add(band);}
   scene.add(mesh);
   props.push({x:d.x,z:d.z,type:d.type,hp:14,mesh,vx:0,vz:0,vy:0,thrown:false,owner:null,dead:false});
 });
 crowdEnergy=0;pickupTimer=9000;
}
function spawnPickup(){
 const kinds=['health','energy','bling'];
 const kind=kinds[Math.floor(Math.random()*3)];
 const color=kind==='health'?0x19f0a0:kind==='energy'?0x2ea6ff:0xffd94d;
 const mesh=new THREE.Mesh(new THREE.OctahedronGeometry(0.26),mat(color,0.25,0.2,color));
 const ang=Math.random()*Math.PI*2,rad=1+Math.random()*4.2,x=Math.cos(ang)*rad,z=Math.sin(ang)*rad;mesh.position.set(x,1.0,z);scene.add(mesh);
 pickups.push({x,z,kind,mesh,t:0});
 announce(kind.toUpperCase()+' DROP!',650);
}
function limb(upperColor,lowerColor,len,rad,skin){
 const g=new THREE.Group();
 const upper=new THREE.Mesh(new THREE.CylinderGeometry(rad*0.82,rad*1.02,len*0.5,Q().segments,8),mat(upperColor,0.62));
 upper.position.y=-len*0.25;upper.castShadow=true;g.add(upper);
 const delt=new THREE.Mesh(new THREE.SphereGeometry(rad*1.02,Q().segments,Math.max(10,Q().segments*0.7|0)),mat(upperColor,0.6));
 delt.position.y=-len*0.05;delt.scale.set(1,1.25,1);delt.castShadow=true;g.add(delt);
 const joint=new THREE.Group();joint.position.y=-len*0.5;g.add(joint);
 const elbow=new THREE.Mesh(new THREE.SphereGeometry(rad*0.78,Q().segments,Math.max(10,Q().segments*0.7|0)),mat(skin||lowerColor,0.6));
 elbow.castShadow=true;joint.add(elbow);
 const lower=new THREE.Mesh(new THREE.CylinderGeometry(rad*0.52,rad*0.78,len*0.5,Q().segments,8),mat(lowerColor,0.62));
 lower.position.y=-len*0.25;lower.castShadow=true;joint.add(lower);
 const calf=new THREE.Mesh(new THREE.SphereGeometry(rad*0.82,Q().segments,Math.max(10,Q().segments*0.7|0)),mat(lowerColor,0.6));
 calf.position.set(0,-len*0.16,-rad*0.35);calf.scale.set(0.9,1.4,0.9);joint.add(calf);
 g.userData.joint=joint;return g;
}
/* ---- v6.1 drawn face portraits: every fighter gets a distinct illustrated
   face (shape/jaw/cheeks, brows, eyes, nose, lips, hairstyle, facial hair,
   expression, mark) — used on select cards, preview, VS and HUD. ---- */
function shadeHex(hex,f){const n=parseInt(String(hex).slice(1),16);const c=v=>Math.max(0,Math.min(255,Math.round(v*f)));return '#'+[c(n>>16&255),c(n>>8&255),c(n&255)].map(v=>v.toString(16).padStart(2,'0')).join('');}
function facePortrait(def,size){
 const p=faceProfileFor(def),skin=def.skin,acc=def.accessory;
 const hair=(p.hairStyle==='mohawk'||p.hairStyle==='spiky')?def.hair:(p.hairColour||def.hair);
 const W={oval:34,square:37,round:38,long:30,heart:35,diamond:33}[p.shape];
 const jawW=W*p.jaw,cheekW=W*p.cheek;
 const chinY=p.shape==='long'?104:p.shape==='round'?94:99;
 const face='M60 18 C '+(60+cheekW)+' 18 '+(60+cheekW+2)+' 44 '+(60+jawW)+' 72 C '+(60+jawW*0.72)+' 92 70 '+chinY+' 60 '+chinY+' C 50 '+chinY+' '+(60-jawW*0.72)+' 92 '+(60-jawW)+' 72 C '+(60-cheekW-2)+' 44 '+(60-cheekW)+' 18 60 18 Z';
 const eyeY=56,eyeDX=p.eyes==='deep-set'?13.5:p.eyes==='bright'?15:14.5;
 const eyeW=p.eyes==='round'||p.eyes==='bright'?6.4:p.eyes==='narrow'?5.4:6;
 const eyeH=p.eyes==='narrow'||p.eyes==='hooded'?2.2:p.eyes==='round'?4.6:3.6;
 const browT=p.brow==='thick'?4.6:p.brow==='thin'?1.8:3;
 const browLift=p.expression==='scowl'||p.expression==='intense'?2.5:p.expression==='playful'||p.expression==='grin'?-1.5:0;
 const browAng=(p.brow==='angled'?5:p.brow==='arched'?-3:p.expression==='scowl'?6:1.5);
 const noseW={broad:7,flat:7.5,button:4.5,narrow:3.6,aquiline:4.6,straight:5}[p.nose];
 const noseL=p.nose==='aquiline'?17:p.nose==='button'?11:14;
 const lipW={full:13,wide:15,medium:11,thin:10,small:8}[p.lips];
 const lipH=p.lips==='full'?4.6:p.lips==='thin'?1.8:3;
 const mouthY=84,smile={grin:6,playful:5,confident:3,smirk:2,calm:1,focused:0,stern:-1,intense:-2,scowl:-4,cold:-1}[p.expression];
 const smirk=p.expression==='smirk'?3:0;
 let hairSvg='';
 const cap='M60 8 C '+(60+cheekW+6)+' 8 '+(60+cheekW+7)+' 34 '+(60+cheekW+3)+' 48 C '+(60+cheekW-4)+' 30 44 22 60 22 C 76 22 '+(60-cheekW+4)+' 30 '+(60-cheekW-3)+' 48 C '+(60-cheekW-7)+' 34 '+(60-cheekW-6)+' 8 60 8 Z';
 const hs=p.hairStyle;
 if(hs==='bald')hairSvg='<path d="M38 34 C44 16 76 16 82 34 C72 24 48 24 38 34Z" fill="'+shadeHex(skin,1.12)+'" opacity=".55"/>';
 else if(hs==='afro')hairSvg='<circle cx="60" cy="26" r="30" fill="'+hair+'"/><circle cx="36" cy="38" r="16" fill="'+hair+'"/><circle cx="84" cy="38" r="16" fill="'+hair+'"/>';
 else if(hs==='mohawk')hairSvg='<path d="M52 44 L56 4 L62 30 L66 2 L70 44 C64 34 56 34 52 44Z" fill="'+hair+'"/>';
 else if(hs==='spiky'||hs==='quiff')hairSvg='<path d="M28 46 L34 18 L44 32 L50 8 L60 28 L70 6 L76 30 L86 16 L92 46 C80 28 40 28 28 46Z" fill="'+hair+'"/>';
 else if(hs==='braids'||hs==='locs'||hs==='twists'){hairSvg='<path d="'+cap+'" fill="'+hair+'"/>';[-3,-2,2,3].forEach(i=>{hairSvg+='<path d="M'+(60+i*11)+' 24 q '+(i*2)+' 34 '+(i*3)+' 62" stroke="'+hair+'" stroke-width="6" fill="none" stroke-linecap="round"/>';});}
 else if(hs==='braid')hairSvg='<path d="'+cap+'" fill="'+hair+'"/><path d="M88 34 q10 30 2 58" stroke="'+hair+'" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M84 48 l10 6 M83 64 l10 6 M84 80 l8 6" stroke="'+shadeHex(hair,0.55)+'" stroke-width="3"/>';
 else if(hs==='ponytail')hairSvg='<path d="'+cap+'" fill="'+hair+'"/><path d="M90 26 q16 34 6 66" stroke="'+hair+'" stroke-width="11" fill="none" stroke-linecap="round"/><circle cx="89" cy="24" r="5" fill="'+def.color+'"/>';
 else if(hs==='bun'||hs==='topknot')hairSvg='<path d="'+cap+'" fill="'+hair+'"/><circle cx="60" cy="8" r="'+(hs==='bun'?12:9)+'" fill="'+hair+'"/>';
 else if(hs==='long'||hs==='wavy'||hs==='shag')hairSvg='<path d="M24 96 C16 40 30 6 60 6 C90 6 104 40 96 96 L82 96 C88 56 84 30 60 28 C36 30 32 56 38 96Z" fill="'+hair+'"/>';
 else if(hs==='bob'||hs==='curtain')hairSvg='<path d="M26 78 C20 34 34 8 60 8 C86 8 100 34 94 78 L80 74 C86 44 78 26 60 26 C42 26 34 44 40 74Z" fill="'+hair+'"/>';
 else if(hs==='headwrap')hairSvg='<path d="M24 44 C28 12 92 12 96 44 L88 50 C84 28 36 28 32 50Z" fill="'+def.color+'"/><circle cx="84" cy="22" r="9" fill="'+def.color+'"/><path d="M30 38 q30 -14 60 0" stroke="#ffd94d" stroke-width="4" fill="none"/>';
 else if(hs==='buzz'||hs==='fade'||hs==='waves')hairSvg='<path d="M28 44 C32 16 88 16 92 44 C80 28 40 28 28 44Z" fill="'+hair+'" opacity="'+(hs==='buzz'?0.75:0.95)+'"/>'+(hs==='waves'?'<path d="M36 32 q12 -7 24 0 q12 7 24 0" stroke="'+shadeHex(hair,1.5)+'" stroke-width="2.5" fill="none"/>':'');
 else if(hs==='curls')hairSvg='<circle cx="36" cy="34" r="13" fill="'+hair+'"/><circle cx="50" cy="20" r="14" fill="'+hair+'"/><circle cx="68" cy="18" r="14" fill="'+hair+'"/><circle cx="84" cy="32" r="13" fill="'+hair+'"/>';
 else if(hs==='shaved-side')hairSvg='<path d="M34 48 C36 14 84 10 92 40 C78 24 52 24 40 40Z" fill="'+hair+'"/><path d="M28 52 q2 -18 10 -26 l4 24Z" fill="'+hair+'" opacity=".45"/>';
 else hairSvg='<path d="'+cap+'" fill="'+hair+'"/>';
 if(acc==='cap')hairSvg+='<path d="M26 34 C32 10 88 10 94 34Z" fill="'+def.color+'"/><path d="M24 34 h72 l8 7 h-88Z" fill="'+shadeHex(def.color,0.7)+'"/>';
 if(acc==='headband'||acc==='beads')hairSvg+='<path d="M26 42 q34 -18 68 0 l-2 10 q-32 -15 -64 0Z" fill="'+def.color+'"/>';
 if(acc==='hood')hairSvg='<path d="M14 108 C8 34 30 2 60 2 C90 2 112 34 106 108 L92 108 C96 52 86 24 60 24 C34 24 24 52 28 108Z" fill="'+shadeHex(def.color,0.45)+'"/>'+hairSvg;
 let fh='';
 const fhC=shadeHex(hair,0.55);
 if(p.facialHair==='full-beard'||acc==='beard')fh='<path d="M'+(60-jawW)+' 66 C '+(60-jawW)+' 96 46 108 60 108 C 74 108 '+(60+jawW)+' 96 '+(60+jawW)+' 66 C '+(60+jawW*0.7)+' 88 '+(60-jawW*0.7)+' 88 '+(60-jawW)+' 66Z" fill="'+fhC+'"/>';
 else if(p.facialHair==='goatee')fh='<path d="M51 89 h18 l-3 16 h-12Z" fill="'+fhC+'"/>';
 else if(p.facialHair==='mustache')fh='<path d="M44 79 q16 -7 32 0 q-16 6 -32 0Z" fill="'+fhC+'"/>';
 else if(p.facialHair==='chinstrap')fh='<path d="M'+(60-jawW)+' 62 C '+(60-jawW)+' 94 48 104 60 104 C 72 104 '+(60+jawW)+' 94 '+(60+jawW)+' 62 l-5 2 C '+(60+jawW-6)+' 90 68 98 60 98 C 52 98 '+(60-jawW+6)+' 90 '+(60-jawW+5)+' 64Z" fill="'+fhC+'"/>';
 else if(p.facialHair==='soul-patch')fh='<ellipse cx="60" cy="93" rx="6" ry="5" fill="'+fhC+'"/>';
 else if(p.facialHair==='sideburns')fh='<path d="M'+(60-cheekW-1)+' 48 h7 v30 h-7Z M'+(60+cheekW-6)+' 48 h7 v30 h-7Z" fill="'+fhC+'"/>';
 else if(p.facialHair==='stubble')fh='<path d="M'+(60-jawW)+' 70 C '+(60-jawW)+' 94 48 102 60 102 C 72 102 '+(60+jawW)+' 94 '+(60+jawW)+' 70 C '+(60+jawW*0.65)+' 88 '+(60-jawW*0.65)+' 88 '+(60-jawW)+' 70Z" fill="'+fhC+'" opacity=".32"/>';
 let mark='';
 if(p.mark==='scar-brow')mark='<path d="M38 44 l7 12" stroke="#e8b8a0" stroke-width="2.6" stroke-linecap="round"/>';
 else if(p.mark==='freckles')mark=[-16,-9,9,16].map(x=>'<circle cx="'+(60+x)+'" cy="68" r="1.7" fill="'+shadeHex(skin,0.62)+'"/>').join('');
 else if(p.mark==='mole')mark='<circle cx="76" cy="72" r="2.4" fill="#2a1608"/>';
 else if(p.mark==='birthmark')mark='<ellipse cx="40" cy="66" rx="7" ry="10" fill="'+shadeHex(skin,0.72)+'" opacity=".7"/>';
 else if(p.mark==='tattoo')mark='<path d="M84 58 l6 10 l-8 2 l6 8" stroke="'+def.color+'" stroke-width="2.6" fill="none"/>';
 else if(p.mark==='face-paint')mark='<path d="M30 62 h16 M74 62 h16" stroke="'+def.color+'" stroke-width="4" stroke-linecap="round"/>';
 else if(p.mark==='earring')mark='<circle cx="'+(60-cheekW-3)+'" cy="66" r="4" fill="none" stroke="#ffd94d" stroke-width="2.6"/>';
 else if(p.mark==='nose-ring')mark='<circle cx="'+(60+noseW+1)+'" cy="'+(eyeY+noseL)+'" r="3.4" fill="none" stroke="#ffd94d" stroke-width="2.2"/>';
 else if(p.mark==='brow-slit')mark='<path d="M72 '+(eyeY-13+browLift)+' l4 7" stroke="'+skin+'" stroke-width="3"/>';
 else if(p.mark==='dimples')mark='<path d="M42 80 q3 4 0 8 M78 80 q-3 4 0 8" stroke="'+shadeHex(skin,0.66)+'" stroke-width="2.2" fill="none"/>';
 const teeth=(p.expression==='grin'||p.mark==='gold-tooth'||p.mark==='gap-tooth')?'<path d="M'+(60-lipW*0.7)+' '+mouthY+' h'+(lipW*1.4)+' l-3 6 h-'+(lipW*1.4-6)+'Z" fill="#fff"/>'+(p.mark==='gold-tooth'?'<rect x="60" y="'+mouthY+'" width="6" height="6" fill="#ffd94d"/>':'')+(p.mark==='gap-tooth'?'<rect x="59" y="'+mouthY+'" width="2.6" height="6" fill="#3a1420"/>':''):'';
 const mask=acc==='mask'?'<path d="M26 30 C34 12 86 12 94 30 L90 92 C76 104 44 104 30 92Z" fill="'+def.color+'" stroke="#c44dff" stroke-width="2.5"/><path d="M60 16 L66 44 L60 96 L54 44Z" fill="#c44dff" opacity=".55"/><ellipse cx="'+(60-eyeDX)+'" cy="'+eyeY+'" rx="8" ry="5" fill="#0a0a18"/><ellipse cx="'+(60+eyeDX)+'" cy="'+eyeY+'" rx="8" ry="5" fill="#0a0a18"/><circle cx="'+(60-eyeDX)+'" cy="'+eyeY+'" r="2.6" fill="#e8c8ff"/><circle cx="'+(60+eyeDX)+'" cy="'+eyeY+'" r="2.6" fill="#e8c8ff"/><path d="M44 84 q16 8 32 0" stroke="#c44dff" stroke-width="4" fill="none"/>':'';
 return '<svg class="face-svg" width="'+(size||120)+'" height="'+(size||120)+'" viewBox="0 0 120 120" role="img" aria-label="'+def.name+' face">'
 +'<rect width="120" height="120" rx="16" fill="'+(def.id==='obsidian'?'#2a1540':shadeHex(def.color,0.32))+'"/>'
 +'<path d="M18 120 C24 100 42 94 60 94 C78 94 96 100 102 120Z" fill="'+def.color+'"/>'
 +'<rect x="50" y="86" width="20" height="18" rx="6" fill="'+shadeHex(skin,0.88)+'"/>'
 +'<ellipse cx="'+(60-cheekW-2)+'" cy="60" rx="6" ry="9" fill="'+skin+'"/><ellipse cx="'+(60+cheekW+2)+'" cy="60" rx="6" ry="9" fill="'+skin+'"/>'
 +'<path d="'+face+'" fill="'+skin+'"/>'
 +'<ellipse cx="'+(60-cheekW*0.62)+'" cy="68" rx="8" ry="6" fill="'+shadeHex(skin,1.1)+'" opacity=".5"/><ellipse cx="'+(60+cheekW*0.62)+'" cy="68" rx="8" ry="6" fill="'+shadeHex(skin,1.1)+'" opacity=".5"/>'
 +fh+hairSvg
 +'<path d="M'+(60-eyeDX-eyeW-2)+' '+(eyeY-11+browLift)+' q '+(eyeW+2)+' '+(-browAng)+' '+(eyeW*2+4)+' 0" stroke="'+fhC+'" stroke-width="'+browT+'" fill="none" stroke-linecap="round"/>'
 +'<path d="M'+(60+eyeDX-eyeW-2)+' '+(eyeY-11+browLift)+' q '+(eyeW+2)+' '+(-browAng)+' '+(eyeW*2+4)+' 0" stroke="'+fhC+'" stroke-width="'+browT+'" fill="none" stroke-linecap="round"/>'
 +[-1,1].map(s=>'<ellipse cx="'+(60+s*eyeDX)+'" cy="'+eyeY+'" rx="'+eyeW+'" ry="'+eyeH+'" fill="#fff"/><circle cx="'+(60+s*eyeDX)+'" cy="'+eyeY+'" r="'+(eyeH*0.72)+'" fill="'+p.eyeColour+'"/><circle cx="'+(60+s*eyeDX+1)+'" cy="'+(eyeY-1)+'" r="1.1" fill="#fff"/>').join('')
 +'<path d="M60 '+(eyeY+3)+' q '+(noseW*0.7)+' '+(noseL*0.6)+' '+noseW+' '+noseL+' q -'+noseW+' 4 -'+(noseW*2)+' 0" stroke="'+shadeHex(skin,0.68)+'" stroke-width="2.6" fill="none" stroke-linecap="round"/>'
 +teeth
 +'<path d="M'+(60-lipW)+' '+mouthY+' q '+lipW+' '+(smile+lipH)+' '+(lipW*2)+' '+(-smirk)+' q -'+lipW+' '+(lipH+2)+' -'+(lipW*2)+' '+smirk+'Z" fill="#7a3040"/>'
 +mark+mask+'</svg>';
}
function faceLabel(def){const p=faceProfileFor(def);return p.hairStyle+' hair, '+p.shape+' face, '+p.expression+' expression'+(p.facialHair!=='none'?', '+p.facialHair:'')+(p.mark!=='none'?', '+p.mark:'');}

/* ---- v7.0 high-poly realistic character layer ----
   Procedural PBR canvas textures (skin pores / cloth weave+folds / denim /
   tattoo ink), sculpted muscle ellipsoids, strand hair, fingers, veins,
   cloth wrinkle rings and seam stitching. Density follows the LOD quality
   preset (Low 12 seg / Medium 24 / High 40 / Ultra 64 + 140 hair strands).
   Honest limit: procedural Three.js, not mocap/hand-sculpted game assets. */
const _texCache={};
function _seedRand(seed){let x=seed||1234567;return()=>{x=(x*16807)%2147483647;return x/2147483647;};}
function _hashStr(str){let h=2166136261;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619);}return Math.abs(h);}
function pbrTexture(kind,base,accent,seed){
 const size=Q().texture,key=kind+base+accent+seed+size;
 if(_texCache[key])return _texCache[key];
 const rnd=_seedRand(seed);
 const map=canvasTexture(size,size,(g,w,h)=>{
  g.fillStyle=base;g.fillRect(0,0,w,h);
  if(kind==='skin'){
   const gr=g.createRadialGradient(w*0.5,h*0.38,10,w*0.5,h*0.5,w*0.75);
   gr.addColorStop(0,'rgba(255,235,215,0.20)');gr.addColorStop(0.55,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(40,10,0,0.22)');
   g.fillStyle=gr;g.fillRect(0,0,w,h);
   for(let i=0;i<size*7;i++){g.fillStyle=rnd()>0.5?'rgba(255,230,205,0.10)':'rgba(45,18,5,0.12)';g.beginPath();g.arc(rnd()*w,rnd()*h,0.6+rnd()*1.7,0,7);g.fill();}
   for(let i=0;i<46;i++){g.strokeStyle='rgba(90,45,25,0.10)';g.lineWidth=1;g.beginPath();const x=rnd()*w,y=rnd()*h;g.moveTo(x,y);g.quadraticCurveTo(x+18-rnd()*36,y+24,x+8-rnd()*16,y+52);g.stroke();}
   for(let i=0;i<90;i++){g.fillStyle='rgba(70,35,15,0.20)';g.beginPath();g.arc(rnd()*w,rnd()*h,0.8+rnd()*1.4,0,7);g.fill();}
  }else if(kind==='cloth'||kind==='denim'){
   for(let y=0;y<h;y+=3){g.fillStyle=y%6?'rgba(255,255,255,0.045)':'rgba(0,0,0,0.10)';g.fillRect(0,y,w,1.4);}
   for(let x=0;x<w;x+=3){g.fillStyle=x%6?'rgba(255,255,255,0.03)':'rgba(0,0,0,0.08)';g.fillRect(x,0,1.2,h);}
   for(let i=0;i<15;i++){const x=rnd()*w;const gr=g.createLinearGradient(x-22,0,x+22,0);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(0.5,'rgba(0,0,0,0.28)');gr.addColorStop(1,'rgba(255,255,255,0.10)');g.fillStyle=gr;g.fillRect(x-22,0,44,h);}
   g.strokeStyle='rgba(255,255,255,0.55)';g.lineWidth=Math.max(2,size/256);g.setLineDash([size/42,size/64]);
   [0.08,0.92].forEach(f=>{g.beginPath();g.moveTo(w*f,0);g.lineTo(w*f,h);g.stroke();g.beginPath();g.moveTo(0,h*f);g.lineTo(w,h*f);g.stroke();});
   g.setLineDash([]);
   if(kind==='cloth'){g.fillStyle=accent;g.globalAlpha=0.88;g.textAlign='center';g.font='italic 1000 '+(size*0.34)+'px system-ui,sans-serif';g.shadowColor=accent;g.shadowBlur=size/42;g.fillText('NF',w/2,h*0.58);g.globalAlpha=1;g.shadowBlur=0;}
   for(let i=0;i<260;i++){g.fillStyle='rgba(255,255,255,0.10)';g.fillRect(rnd()*w,rnd()*h,2,1);}
  }else if(kind==='tattoo'){
   g.clearRect(0,0,w,h);g.strokeStyle=accent;g.fillStyle=accent;g.lineCap='round';
   for(let i=0;i<8;i++){g.lineWidth=size*(0.008+rnd()*0.014);g.globalAlpha=0.72+rnd()*0.28;g.beginPath();
    const y=h*(0.08+i*0.115);g.moveTo(w*0.08,y);
    g.bezierCurveTo(w*0.35,y-h*0.09,w*0.62,y+h*0.09,w*0.92,y-h*0.04);g.stroke();}
   g.globalAlpha=0.9;g.font='1000 '+(size*0.13)+'px system-ui,sans-serif';g.textAlign='center';
   g.fillText('GLOBAL',w/2,h*0.52);
   for(let i=0;i<22;i++){g.beginPath();g.arc(rnd()*w,rnd()*h,size*0.008+rnd()*size*0.018,0,7);g.fill();}
   g.globalAlpha=1;
  }else if(kind==='hair'){
   for(let i=0;i<size*1.4;i++){g.strokeStyle=rnd()>0.72?'rgba(255,255,255,0.20)':'rgba(0,0,0,0.28)';g.lineWidth=1+rnd()*1.6;g.beginPath();const x=rnd()*w;g.moveTo(x,0);g.quadraticCurveTo(x+10-rnd()*20,h*0.5,x+5-rnd()*10,h);g.stroke();}
  }
 });
 map.wrapS=map.wrapT=THREE.RepeatWrapping;map.anisotropy=8;
 const bump=canvasTexture(Math.min(512,size),Math.min(512,size),(g,w,h)=>{
  g.fillStyle='#808080';g.fillRect(0,0,w,h);const r2=_seedRand(seed+99);
  for(let i=0;i<w*8;i++){const v=96+r2()*72|0;g.fillStyle='rgb('+v+','+v+','+v+')';g.fillRect(r2()*w,r2()*h,1.6,1.6);}
  if(kind==='cloth'||kind==='denim'){for(let y=0;y<h;y+=4){g.fillStyle='rgba(255,255,255,0.22)';g.fillRect(0,y,w,1);}for(let x=0;x<w;x+=4){g.fillStyle='rgba(0,0,0,0.20)';g.fillRect(x,0,1,h);}}
 });
 bump.wrapS=bump.wrapT=THREE.RepeatWrapping;
 _texCache[key]={map,bump};return _texCache[key];
}
function pbrMat(kind,base,accent,seed,rough){
 const t=pbrTexture(kind,base,accent,seed);
 return new THREE.MeshPhysicalMaterial({map:t.map,bumpMap:t.bump,bumpScale:kind==='skin'?0.55:1.15,roughness:rough==null?0.62:rough,metalness:0.02,clearcoat:kind==='skin'?0.28:0.08,clearcoatRoughness:0.5,sheen:kind==='cloth'||kind==='denim'?0.65:0.25,sheenRoughness:0.62,transparent:kind==='tattoo',alphaTest:kind==='tattoo'?0.03:0,side:kind==='tattoo'?THREE.DoubleSide:THREE.FrontSide});
}
function sculpt(geo,amt,seed){
 const pos=geo.attributes.position,rnd=_seedRand(seed),ph=rnd()*9;
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),d=Math.hypot(x,y,z)||1;
  const n=Math.sin(Math.atan2(z,x)*5+ph)*Math.cos(y*14+ph)*amt+Math.sin(y*23+x*9)*amt*0.45;
  pos.setXYZ(i,x+x/d*n,y,z+z/d*n);
 }
 geo.computeVertexNormals();return geo;
}
function ellipsoid(parent,material,x,y,z,sx,sy,sz,rz){
 const m=new THREE.Mesh(sculpt(new THREE.SphereGeometry(1,Q().segments,Math.max(12,Q().segments*0.72|0)),0.012,_hashStr(''+x+y+z)),material);
 m.position.set(x,y,z);m.scale.set(sx,sy,sz);if(rz)m.rotation.z=rz;m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;
}
function tube(parent,material,points,radius){
 const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(p[0],p[1],p[2])));
 const m=new THREE.Mesh(new THREE.TubeGeometry(curve,Math.max(8,Q().segments>>1),radius,Math.max(6,Q().segments>>2),false),material);
 m.castShadow=true;parent.add(m);return m;
}
function addRealisticDetail(ctx){
 const {g,def,fp,bulk,skin,main,mainCss,dark,torso,hips,headG,armL,armR,legL,legR}=ctx;
 const seed=_hashStr(def.id||def.name),lod=Q().lod,seg=Q().segments;
 const skinCss='#'+skin.toString(16).padStart(6,'0');
 const skinMat=pbrMat('skin',skinCss,mainCss,seed,0.48);
 const clothMat=pbrMat('cloth',mainCss,'#ffffff',seed+7,0.72);
 const denimMat=pbrMat('denim','#'+dark.toString(16).padStart(6,'0'),mainCss,seed+13,0.82);
 const hairMat=pbrMat('hair','#'+new THREE.Color(fp.hairColour||def.hair).getHex().toString(16).padStart(6,'0'),mainCss,seed+21,0.86);
 // swap flat skin/cloth surfaces for textured PBR equivalents
 g.traverse(o=>{
  if(!o.isMesh||!o.material||!o.material.color)return;
  const c=o.material.color.getHex();
  if(c===skin)o.material=skinMat;
  else if(c===dark&&o.geometry&&o.geometry.type!=='BoxGeometry')o.material=denimMat;
 });
 // sculpted anatomy: lats, obliques, abs blocks, serratus, traps, neck tendons
 [-1,1].forEach(side=>{
  ellipsoid(torso,skinMat,side*0.24*bulk,0.52,-0.1,0.13*bulk,0.27,0.1,side*0.28); // lat
  ellipsoid(torso,skinMat,side*0.19*bulk,0.27,0.1,0.075*bulk,0.17,0.075,side*-0.22); // oblique
  ellipsoid(torso,skinMat,side*0.2*bulk,0.5,0.13,0.055*bulk,0.13,0.05,side*0.18); // serratus
  ellipsoid(torso,skinMat,side*0.075*bulk,0.34,0.165,0.062*bulk,0.075,0.038); // upper abs
  ellipsoid(torso,skinMat,side*0.075*bulk,0.2,0.16,0.06*bulk,0.07,0.036); // lower abs
  tube(torso,skinMat,[[side*0.07,1.0,0.06],[side*0.12,0.88,0.1],[side*0.2*bulk,0.78,0.08]],0.026); // sternocleidomastoid
  ellipsoid(headG,skinMat,side*0.105*fp.cheek,0.075,0.1,0.075,0.045,0.07); // brow ridge
  ellipsoid(headG,skinMat,side*0.13*fp.cheek,-0.1,0.07,0.055,0.09,0.065); // masseter / jaw muscle
 });
 ellipsoid(torso,skinMat,0,0.82,-0.08,0.3*bulk,0.1,0.11); // trapezius shelf
 // face detail overlay: pores, contour, stubble shadow, scar/freckle field
 if(lod>=1){
  const faceTex=canvasTexture(Q().texture,Q().texture,(c,w,h)=>{
   c.clearRect(0,0,w,h);const rnd=_seedRand(seed+31);
   const shade=(x,y,r,col)=>{const gr=c.createRadialGradient(x,y,2,x,y,r);gr.addColorStop(0,col);gr.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=gr;c.beginPath();c.arc(x,y,r,0,7);c.fill();};
   shade(w*0.5,h*0.28,w*0.34,'rgba(255,240,220,0.20)');
   shade(w*0.2,h*0.58,w*0.24,'rgba(120,45,25,0.20)');shade(w*0.8,h*0.58,w*0.24,'rgba(120,45,25,0.20)');
   shade(w*0.5,h*0.9,w*0.36,'rgba(35,12,5,0.24)');
   for(let i=0;i<w*5;i++){c.fillStyle=rnd()>0.5?'rgba(255,235,215,0.13)':'rgba(45,18,5,0.15)';c.beginPath();c.arc(rnd()*w,rnd()*h,0.7+rnd()*1.8,0,7);c.fill();}
   if(fp.facialHair!=='none'||def.accessory==='beard')for(let i=0;i<w*2.2;i++){c.fillStyle='rgba(18,10,6,0.34)';c.fillRect(w*0.16+rnd()*w*0.68,h*0.68+rnd()*h*0.3,1.5,2.6);}
   if(fp.mark==='freckles')for(let i=0;i<130;i++){c.fillStyle='rgba(80,42,18,0.42)';c.beginPath();c.arc(w*0.18+rnd()*w*0.64,h*0.48+rnd()*h*0.24,1+rnd()*2.2,0,7);c.fill();}
   if(fp.mark==='scar-brow'){c.strokeStyle='rgba(240,190,165,0.9)';c.lineWidth=w*0.008;c.beginPath();c.moveTo(w*0.3,h*0.34);c.lineTo(w*0.36,h*0.48);c.stroke();}
  });
  const overlay=new THREE.Mesh(
   new THREE.SphereGeometry(0.199,seg,Math.max(16,seg*0.72|0),Math.PI/2-0.92,1.84,0.42,2.15),
   new THREE.MeshPhysicalMaterial({map:faceTex,transparent:true,roughness:0.46,clearcoat:0.32,clearcoatRoughness:0.42,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));
  overlay.scale.set(0.9*fp.cheek,1.1,0.97);headG.add(overlay);
  // eyelids, eye shine, nostril shadow, lip volume
  [-1,1].forEach(side=>{
   ellipsoid(headG,skinMat,side*0.07,0.062,0.178,0.042,0.014,0.018);
   const shine=new THREE.Mesh(new THREE.SphereGeometry(0.008,10,8),new THREE.MeshBasicMaterial({color:0xffffff}));
   shine.position.set(side*0.07+0.012,0.042,0.214);headG.add(shine);
  });
  ellipsoid(headG,new THREE.MeshPhysicalMaterial({color:0x8a3a48,roughness:0.34,clearcoat:0.55}),0,-0.118,0.18,0.052,0.016,0.02);
  ellipsoid(headG,new THREE.MeshPhysicalMaterial({color:0x6e2b3a,roughness:0.38,clearcoat:0.5}),0,-0.142,0.176,0.046,0.014,0.018);
 }
 // arms/legs: muscle bellies, veins, tattoo sleeve, fingers, cloth folds
 [[armL,-1],[armR,1]].forEach(([arm,side],idx)=>{
  ellipsoid(arm,skinMat,0,-0.17,0.055,0.085*bulk,0.17,0.085*bulk,side*0.08); // biceps
  ellipsoid(arm,skinMat,0,-0.18,-0.06,0.08*bulk,0.18,0.08*bulk,side*-0.06); // triceps
  ellipsoid(arm.userData.joint,skinMat,0,-0.17,0.035,0.07*bulk,0.16,0.07*bulk); // forearm flexors
  ellipsoid(arm.userData.joint,skinMat,0,-0.2,-0.045,0.062*bulk,0.15,0.062*bulk); // extensors
  if(lod>=1)tube(arm.userData.joint,mat(0x4a6a8a,0.42),[[side*0.045,-0.03,0.075],[side*0.02,-0.16,0.09],[side*0.05,-0.3,0.07]],0.008); // vein
  if(idx===1&&lod>=1){ // tattoo sleeve on right forearm
   const sleeve=new THREE.Mesh(new THREE.CylinderGeometry(0.082*bulk,0.07*bulk,0.34,seg,6,true),
    pbrMat('tattoo','#000000','rgba(16,16,34,0.92)',seed+41,0.5));
   sleeve.position.y=-0.18;sleeve.scale.z=0.92;arm.userData.joint.add(sleeve);
  }
  // fingers curled over glove front + thumb nail detail
  if(lod>=1&&arm.userData.glove)for(let k=0;k<4;k++){
   const f=new THREE.Mesh(new THREE.CapsuleGeometry(0.026,0.075,6,Math.max(10,seg>>1)),skinMat);
   f.position.set(-0.07+k*0.047,0.01,0.125);f.rotation.x=1.15;f.castShadow=true;arm.userData.glove.add(f);
  }
  // sleeve wrinkle rings
  if(lod>=2)for(let k=0;k<4;k++){
   const ring=new THREE.Mesh(new THREE.TorusGeometry(0.105*bulk-k*0.006,0.012,8,seg),clothMat);
   ring.rotation.x=Math.PI/2;ring.position.y=-0.06-k*0.09;ring.scale.z=0.88;arm.add(ring);
  }
 });
 [[legL,-1],[legR,1]].forEach(([leg,side])=>{
  ellipsoid(leg,denimMat,0,-0.2,0.055,0.125*bulk,0.23,0.115*bulk,side*0.05); // quad mass under pants
  ellipsoid(leg,denimMat,side*0.07,-0.22,0,0.075*bulk,0.2,0.1*bulk); // vastus lateralis
  ellipsoid(leg.userData.joint,skinMat,0,-0.16,-0.055,0.085*bulk,0.17,0.085*bulk); // calf
  ellipsoid(leg.userData.joint,skinMat,side*0.045,-0.2,-0.04,0.05*bulk,0.13,0.06*bulk); // soleus
  if(lod>=2)for(let k=0;k<5;k++){
   const ring=new THREE.Mesh(new THREE.TorusGeometry(0.14*bulk-k*0.009,0.013,8,seg),denimMat);
   ring.rotation.x=Math.PI/2;ring.position.y=-0.08-k*0.1;ring.scale.z=0.86;leg.add(ring);
  }
  // shoe tread blocks
  if(lod>=2&&leg.userData.shoe)for(let k=0;k<6;k++)leg.userData.shoe.add(box(0.17,0.018,0.035,0x181828,0,-0.07,-0.14+k*0.065));
 });
 // chest/back tattoo ink + jacket seam stitching
 if(lod>=1){
  const chestInk=new THREE.Mesh(new THREE.PlaneGeometry(0.34*bulk,0.3,seg>>1,seg>>2),
   pbrMat('tattoo','#000000','rgba(14,14,30,0.88)',seed+53,0.5));
  chestInk.position.set(0,0.48,0.222);chestInk.rotation.x=-0.08;torso.add(chestInk);
  [-1,1].forEach(side=>tube(torso,mat(0xffffff,0.6),[[side*0.3*bulk,0.82,0.14],[side*0.34*bulk,0.5,0.18],[side*0.28*bulk,0.14,0.16]],0.007));
 }
 // strand hair (count by LOD), shaped by hairstyle family
 const strands=Q().hairStrands;
 if(strands>0&&fp.hairStyle!=='bald'&&def.accessory!=='mask'){
  const rnd=_seedRand(seed+67),long=/long|wavy|shag|braid|locs|twists|ponytail|bob|curtain/.test(fp.hairStyle);
  const afro=fp.hairStyle==='afro'||fp.hairStyle==='curls';
  for(let i=0;i<strands;i++){
   const a=rnd()*Math.PI*2,rr=0.1+rnd()*0.1;
   const x=Math.cos(a)*rr*fp.cheek,z=Math.sin(a)*rr-0.035,y=0.15+rnd()*0.11-(afro?0:Math.abs(Math.cos(a))*0.035);
   const drop=afro?0.1+rnd()*0.12:long?0.34+rnd()*0.42:0.13+rnd()*0.2;
   const sway=(rnd()-0.5)*0.09;
   tube(headG,hairMat,[[x,y,z],[x*1.14+sway,y-drop*0.5,z-0.035-rnd()*0.05],[x*1.2+sway*1.6,y-drop,z-0.06-rnd()*0.07]],afro?0.009:0.0065);
  }
 }
 g.userData.realistic={lod,segments:seg,texture:Q().texture,hairStrands:strands};
}


function buildModel(def,gold){
 const g=new THREE.Group();
 const skinHex=skin=>skin;
 const main=gold===true?0xffd94d:typeof gold==='string'?new THREE.Color(gold).getHex():new THREE.Color(def.color).getHex();
 const mainCss='#'+main.toString(16).padStart(6,'0');
 const dark=new THREE.Color(def.color).multiplyScalar(0.42).getHex();
 const darker=new THREE.Color(def.color).multiplyScalar(0.22).getHex();
 const skin=new THREE.Color(def.skin).getHex();
 const hairC=new THREE.Color(def.hair).getHex();
 const kickStyle=/Taekwondo|Savate|Capoeira|Muay|Karate|Kung|Silambam|Kalaripayattu|Lua|Jogo|Stick|Tahtib|Mau/.test(def.style);
 const grappleStyle=/Wrestling|Judo|Sambo|Glima|Pehlwani|Pankration|Lucha/.test(def.style);
 const scale=def.build==='tall'?1.1:def.build==='heavy'?1.04:0.99;
 const bulk=(def.build==='heavy'?1.38:def.build==='stocky'?1.18:0.92)*(grappleStyle?1.12:1);
 const legLen=kickStyle?1.06:0.97,armLen=grappleStyle?0.84:0.79;
 const cloth=pbrMat('cloth',mainCss,'#ffffff',_hashStr(def.id||def.name)+7,0.72);
 const hips=new THREE.Group();hips.position.y=1.04;g.add(hips);
 // shorts / pelvis with side stripes
 const pelvis=new THREE.Mesh(new THREE.CapsuleGeometry(0.225*bulk,0.18,12,Q().segments),mat(dark,0.7));
 pelvis.scale.set(1.15,0.82,0.85);pelvis.castShadow=true;hips.add(pelvis);
 [-1,1].forEach(side=>{const stripe=box(0.07,0.3,0.3,main,side*0.3*bulk,-0.05,0,main);hips.add(stripe);});
 const torso=new THREE.Group();torso.position.y=0.13;hips.add(torso);
 // tapered torso: abdomen + chest + pecs + open jacket panels
 const abdomen=new THREE.Mesh(new THREE.CylinderGeometry(0.2*bulk,0.155*bulk,0.42,Q().segments,10),mat(skin,0.58));
 abdomen.position.y=0.24;abdomen.scale.set(1.12,1,0.74);abdomen.castShadow=true;torso.add(abdomen);
 const chest=new THREE.Mesh(new THREE.CylinderGeometry(0.265*bulk,0.19*bulk,0.52,Q().segments,12),cloth);
 chest.position.y=0.56;chest.scale.set(1.28,1,0.76);chest.castShadow=true;torso.add(chest);
 [-1,1].forEach(side=>{
   const pec=new THREE.Mesh(new THREE.SphereGeometry(0.125*bulk,Q().segments,Math.max(12,Q().segments*0.7|0)),mat(skin,0.55));
   pec.position.set(side*0.13*bulk,0.6,0.17);pec.scale.set(1.2,0.8,0.5);torso.add(pec);
   const panel=box(0.2*bulk,0.62,0.07,darker,side*0.27*bulk,0.42,0.19);
   panel.rotation.z=side*-0.16;panel.rotation.y=side*0.35;torso.add(panel);
   const shoulder=new THREE.Mesh(new THREE.SphereGeometry(0.135*bulk,Q().segments,Math.max(12,Q().segments*0.7|0)),mat(main,0.5,0.12,main));
   shoulder.position.set(side*0.37*bulk,0.76,0);shoulder.castShadow=true;torso.add(shoulder);
 });
 const emblem=new THREE.Mesh(new THREE.OctahedronGeometry(0.11),mat(0xffffff,0.25,0.2,main));
 emblem.position.set(0,0.52,0.3);torso.add(emblem);
 const belt=box(0.52*bulk,0.12,0.38,gold?0xfff2b0:0x101024,0,0.05,0,gold?0xffd94d:0);torso.add(belt);
 const buckle=box(0.16,0.1,0.05,0xffd94d,0,0.05,0.2,0xffd94d);torso.add(buckle);
 // neck + detailed head/face
 const neck=new THREE.Mesh(new THREE.CylinderGeometry(0.1,0.13,0.22,Q().segments,6),mat(skin,0.6));
 neck.position.y=0.9;torso.add(neck);
 const headG=new THREE.Group();headG.position.y=1.08;torso.add(headG);
 // v6.1 distinct face: shape/jaw/cheeks/brows/eyes/nose/lips/hair/facial hair/mark per fighter
 const fp=faceProfileFor(def);
 const hairHex=(fp.hairStyle==='mohawk'||fp.hairStyle==='spiky')?hairC:new THREE.Color(fp.hairColour||def.hair).getHex();
 const shapeScale={oval:[0.9,1.12],square:[0.98,1.02],round:[1.0,0.98],long:[0.82,1.24],heart:[0.94,1.08],diamond:[0.88,1.1]}[fp.shape];
 const head=new THREE.Mesh(new THREE.SphereGeometry(0.195,Q().segments,Math.max(18,Q().segments*0.75|0)),mat(skin,0.5));
 head.scale.set(shapeScale[0]*fp.cheek,shapeScale[1],0.96);head.castShadow=true;headG.add(head);
 const jaw=new THREE.Mesh(new THREE.SphereGeometry(0.135,Q().segments,Math.max(14,Q().segments*0.7|0)),mat(skin,0.55));
 jaw.position.set(0,-0.12,0.04);jaw.scale.set(0.95*fp.jaw,0.75,0.9);headG.add(jaw);
 const chin=new THREE.Mesh(new THREE.SphereGeometry(0.07,14,10),mat(skin,0.55));
 chin.position.set(0,-0.185,0.1);chin.scale.set(fp.jaw,0.72,0.8);headG.add(chin);
 const faceParts={brows:[],eyes:[],pupils:[],mouth:null,profile:fp};
 const browT=fp.brow==='thick'?0.034:fp.brow==='thin'?0.014:0.023;
 const browBase=fp.brow==='angled'?-0.5:fp.brow==='arched'?0.22:fp.expression==='scowl'?-0.55:-0.18;
 const eyeDX=fp.eyes==='deep-set'?0.062:fp.eyes==='bright'?0.074:0.07;
 const eyeR=fp.eyes==='round'||fp.eyes==='bright'?0.037:fp.eyes==='narrow'?0.03:0.033;
 const eyeSquash=fp.eyes==='narrow'||fp.eyes==='hooded'?0.55:fp.eyes==='round'?1.05:0.85;
 [-1,1].forEach(side=>{
   const ear=new THREE.Mesh(new THREE.SphereGeometry(0.055,10,8),mat(skin,0.6));
   ear.position.set(side*0.175*fp.cheek,0,0);ear.scale.set(0.55,1,0.8);headG.add(ear);
   const cheek=new THREE.Mesh(new THREE.SphereGeometry(0.07,14,10),mat(skin,0.52));
   cheek.position.set(side*0.105*fp.cheek,-0.045,0.115);cheek.scale.set(1,0.75,0.65);headG.add(cheek);
   const eye=new THREE.Mesh(new THREE.SphereGeometry(eyeR,12,10),mat(0xffffff,0.22,0,main));
   eye.position.set(side*eyeDX,0.03,0.172);eye.scale.set(1.25,eyeSquash,0.62);headG.add(eye);faceParts.eyes.push(eye);
   const iris=new THREE.Mesh(new THREE.SphereGeometry(eyeR*0.52,10,8),mat(new THREE.Color(fp.eyeColour).getHex(),0.3));
   iris.position.set(side*eyeDX,0.03,0.194);iris.scale.set(1,eyeSquash,0.5);headG.add(iris);faceParts.pupils.push(iris);
   const brow=box(0.09,browT,0.03,new THREE.Color(fp.hairColour||def.hair).multiplyScalar(0.85).getHex(),side*(eyeDX+0.006),0.092,0.18);
   brow.rotation.z=side*browBase;headG.add(brow);faceParts.brows.push(brow);
   if(fp.eyes==='hooded'){const lid=box(0.085,0.02,0.03,skin,side*eyeDX,0.058,0.185);lid.rotation.z=side*-0.12;headG.add(lid);}
 });
 const noseW={broad:0.062,flat:0.066,button:0.038,narrow:0.032,aquiline:0.04,straight:0.046}[fp.nose];
 const nose=new THREE.Mesh(new THREE.ConeGeometry(noseW,fp.nose==='aquiline'?0.14:0.11,10),mat(skin,0.55));
 nose.position.set(0,-0.03,0.19);nose.rotation.x=Math.PI/2.3;headG.add(nose);
 [-1,1].forEach(side=>{const nostril=new THREE.Mesh(new THREE.SphereGeometry(0.016,8,6),mat(skin,0.6));
   nostril.position.set(side*noseW*0.72,-0.072,0.185);headG.add(nostril);});
 const lipW={full:0.115,wide:0.13,medium:0.095,thin:0.085,small:0.07}[fp.lips];
 const lipH=fp.lips==='full'?0.04:fp.lips==='thin'?0.016:0.027;
 const mouth=box(lipW,lipH,0.03,0x7a3040,0,-0.125,0.168);
 mouth.rotation.z=fp.expression==='smirk'?0.16:fp.expression==='scowl'?-0.06:0;headG.add(mouth);faceParts.mouth=mouth;
 if(fp.expression==='grin'||fp.mark==='gold-tooth'||fp.mark==='gap-tooth'){
   const teeth=box(lipW*0.72,0.026,0.012,0xffffff,0,-0.112,0.184);headG.add(teeth);
   if(fp.mark==='gold-tooth')headG.add(box(0.028,0.026,0.014,0xffd94d,0.022,-0.112,0.19,0xffd94d));}
 if(fp.mark==='scar-brow'){const scar=box(0.014,0.07,0.012,0xe8b8a0,-0.085,0.075,0.19);scar.rotation.z=0.5;headG.add(scar);}
 else if(fp.mark==='freckles')[-0.1,-0.06,0.06,0.1].forEach(x=>{const f=new THREE.Mesh(new THREE.SphereGeometry(0.009,6,6),mat(0x6a4020,0.7));f.position.set(x,-0.05,0.175);headG.add(f);});
 else if(fp.mark==='mole'){const m=new THREE.Mesh(new THREE.SphereGeometry(0.013,8,6),mat(0x2a1608,0.7));m.position.set(0.095,-0.085,0.16);headG.add(m);}
 else if(fp.mark==='tattoo'||fp.mark==='face-paint')[-1,1].forEach(side=>{const t=box(0.07,0.018,0.012,main,side*0.125,-0.02,0.145,main);t.rotation.z=side*-0.5;headG.add(t);});
 else if(fp.mark==='earring'){const e=new THREE.Mesh(new THREE.TorusGeometry(0.032,0.01,8,16),mat(0xffd94d,0.25,0.8,0xffd94d));e.position.set(-0.185*fp.cheek,-0.07,0);headG.add(e);}
 else if(fp.mark==='nose-ring'){const e=new THREE.Mesh(new THREE.TorusGeometry(0.024,0.008,8,16),mat(0xffd94d,0.25,0.8,0xffd94d));e.position.set(noseW+0.012,-0.075,0.185);headG.add(e);}
 const hairMat=mat(hairHex,0.85);
 const hairCap=(ry,op)=>{const h=new THREE.Mesh(new THREE.SphereGeometry(0.21,24,16,0,Math.PI*2,0,Math.PI*(ry||0.58)),op?new THREE.MeshStandardMaterial({color:hairHex,roughness:0.9,transparent:true,opacity:op}):hairMat);
   h.position.set(0,0.045,-0.015);h.scale.set(0.98*fp.cheek,1,1);headG.add(h);return h;};
 const hs=fp.hairStyle;
 if(hs==='bald'){}
 else if(hs==='afro'){const a=new THREE.Mesh(new THREE.SphereGeometry(0.27,20,16),hairMat);a.position.set(0,0.16,-0.03);a.scale.set(1.05,0.95,1);headG.add(a);}
 else if(hs==='mohawk'){for(let i=0;i<6;i++){const spike=new THREE.Mesh(new THREE.ConeGeometry(0.065,0.36-i*0.025,8),mat(main,0.6,0,main));spike.position.set(0,0.37,-0.2+i*0.09);spike.rotation.x=-0.3+i*0.12;headG.add(spike);}}
 else if(hs==='spiky'||hs==='quiff'){hairCap(0.5);for(let i=-2;i<=2;i++){const spike=new THREE.Mesh(new THREE.ConeGeometry(0.055,0.24,8),hairMat);spike.position.set(i*0.07,0.3,0.05-Math.abs(i)*0.03);spike.rotation.z=i*-0.28;spike.rotation.x=-0.35;headG.add(spike);}}
 else if(hs==='braids'||hs==='locs'||hs==='twists'){hairCap(0.52);for(let i=-3;i<=3;i++){const b=new THREE.Mesh(new THREE.CapsuleGeometry(0.032,0.42,4,8),hairMat);b.position.set(i*0.062,-0.12,-0.1-Math.abs(i)*0.028);b.rotation.z=i*0.09;headG.add(b);}}
 else if(hs==='braid'){hairCap(0.55);const b=new THREE.Mesh(new THREE.CapsuleGeometry(0.055,0.5,5,10),hairMat);b.position.set(0.17,-0.18,-0.16);b.rotation.z=0.18;headG.add(b);}
 else if(hs==='ponytail'){hairCap(0.55);const p=new THREE.Mesh(new THREE.CapsuleGeometry(0.07,0.5,5,10),hairMat);p.position.set(0,-0.14,-0.29);p.rotation.x=0.3;headG.add(p);
   const tie=new THREE.Mesh(new THREE.TorusGeometry(0.065,0.024,8,16),mat(main,0.4,0,main));tie.position.set(0,0.13,-0.24);headG.add(tie);}
 else if(hs==='bun'||hs==='topknot'){hairCap(0.55);const b=new THREE.Mesh(new THREE.SphereGeometry(hs==='bun'?0.125:0.095,16,12),hairMat);b.position.set(0,0.31,-0.07);headG.add(b);}
 else if(hs==='long'||hs==='wavy'||hs==='shag'||hs==='bob'||hs==='curtain'){hairCap(0.62);
   [-1,1].forEach(side=>{const fall=new THREE.Mesh(new THREE.CapsuleGeometry(0.075,hs==='bob'||hs==='curtain'?0.3:0.52,5,10),hairMat);
     fall.position.set(side*0.185*fp.cheek,-0.16,-0.05);fall.rotation.z=side*0.08;headG.add(fall);});}
 else if(hs==='curls'){for(let i=-2;i<=2;i++){const c=new THREE.Mesh(new THREE.SphereGeometry(0.095,14,10),hairMat);c.position.set(i*0.085,0.2-Math.abs(i)*0.025,-0.02);headG.add(c);}}
 else if(hs==='headwrap'){const w=new THREE.Mesh(new THREE.SphereGeometry(0.23,24,14,0,Math.PI*2,0,Math.PI*0.52),mat(main,0.65,0,main));w.position.y=0.06;w.scale.set(fp.cheek,1,1);headG.add(w);
   const knot=new THREE.Mesh(new THREE.SphereGeometry(0.085,14,10),mat(main,0.65,0,main));knot.position.set(0.16,0.24,-0.02);headG.add(knot);}
 else if(hs==='buzz')hairCap(0.5,0.72);
 else if(hs==='shaved-side'){const h=hairCap(0.58);h.position.x=0.045;h.scale.x*=0.92;}
 else hairCap(hs==='fringe'?0.66:0.58);
 const acc=def.accessory;
 const fh=acc==='beard'&&fp.facialHair==='none'?'full-beard':fp.facialHair;
 const fhMat=mat(new THREE.Color(fp.hairColour||def.hair).multiplyScalar(0.8).getHex(),0.92);
 const fhHex=new THREE.Color(fp.hairColour||def.hair).multiplyScalar(0.8).getHex();
 if(fh==='full-beard'){const bd=new THREE.Mesh(new THREE.CapsuleGeometry(0.155,0.2,5,14),fhMat);bd.position.set(0,-0.2,0.11);bd.scale.set(1.05*fp.jaw,1,0.72);headG.add(bd);}
 else if(fh==='goatee'){const gd=new THREE.Mesh(new THREE.CapsuleGeometry(0.07,0.14,5,12),fhMat);gd.position.set(0,-0.19,0.15);gd.scale.set(1,1,0.65);headG.add(gd);}
 else if(fh==='mustache'){headG.add(box(0.13,0.032,0.035,fhHex,0,-0.095,0.175));}
 else if(fh==='chinstrap'){const cs=new THREE.Mesh(new THREE.TorusGeometry(0.145*fp.jaw,0.028,8,22,Math.PI),fhMat);cs.position.set(0,-0.1,0.06);cs.rotation.z=Math.PI;cs.rotation.y=0.25;headG.add(cs);}
 else if(fh==='soul-patch'){const sp=new THREE.Mesh(new THREE.SphereGeometry(0.035,10,8),fhMat);sp.position.set(0,-0.165,0.16);sp.scale.set(1,1.25,0.6);headG.add(sp);}
 else if(fh==='sideburns')[-1,1].forEach(side=>{headG.add(box(0.04,0.17,0.05,fhHex,side*0.17*fp.cheek,-0.04,0.03));});
 else if(fh==='stubble'){const st=new THREE.Mesh(new THREE.SphereGeometry(0.15,18,12),new THREE.MeshStandardMaterial({color:fhHex,roughness:0.95,transparent:true,opacity:0.34}));
   st.position.set(0,-0.13,0.05);st.scale.set(0.98*fp.jaw,0.8,0.92);headG.add(st);}
 if(acc==='cap'){const c=new THREE.Mesh(new THREE.SphereGeometry(0.26,20,12,0,Math.PI*2,0,Math.PI*0.5),mat(main,0.6));c.position.y=0.07;headG.add(c);const brim=box(0.4,0.045,0.32,main,0,0.1,0.34,main);brim.rotation.x=0.12;headG.add(brim);}
 else if(acc==='headband'||acc==='beads'){const b=new THREE.Mesh(new THREE.TorusGeometry(0.245,0.05,10,28),mat(main,0.4,0.05,main));b.rotation.x=Math.PI/2;b.position.y=0.11;headG.add(b);[-0.1,0.1].forEach(x=>{const tail=box(0.07,0.34,0.03,main,x,-0.08,-0.25,main);tail.rotation.x=0.3;headG.add(tail);});}
 else if(acc==='mask'){const m=new THREE.Mesh(new THREE.SphereGeometry(0.255,24,18,0,Math.PI*2,0,Math.PI*0.92),mat(main,0.45,0.15,main));m.scale.set(0.94,1.06,0.98);headG.add(m);[-1,1].forEach(side=>{const e=new THREE.Mesh(new THREE.SphereGeometry(0.04,10,8),mat(0xffffff,0.2,0,0xffffff));e.position.set(side*0.09,0.04,0.235);headG.add(e);});}
 else if(acc==='hood'){const h=new THREE.Mesh(new THREE.ConeGeometry(0.38,0.68,20,1,true),new THREE.MeshStandardMaterial({color:darker,roughness:0.85,side:THREE.DoubleSide}));h.position.y=0.17;headG.add(h);}
 if(acc==='chain'||acc==='gloves'||acc==='armband'){const ch=new THREE.Mesh(new THREE.TorusGeometry(0.21,0.035,10,28),mat(0xffd94d,0.22,0.85,0xffd94d));ch.position.y=0.72;ch.rotation.x=1.25;torso.add(ch);const pendant=new THREE.Mesh(new THREE.OctahedronGeometry(0.07),mat(0xffd94d,0.2,0.8,0xffd94d));pendant.position.set(0,0.55,0.3);torso.add(pendant);}
 // arms: sleeved upper, skin forearm, detailed gloves with cuff + thumb
 const armL=limb(main,skin,armLen,0.11*bulk,skin),armR=limb(main,skin,armLen,0.11*bulk,skin);
 armL.position.set(-0.38*bulk,0.74,0);armR.position.set(0.38*bulk,0.74,0);torso.add(armL,armR);
 [armL,armR].forEach((a,idx)=>{
   const glove=new THREE.Group();glove.position.y=-0.44;
   const fist=new THREE.Mesh(new THREE.SphereGeometry(0.125,Q().segments,Math.max(14,Q().segments*0.7|0)),mat(main,0.42,0.12,main));
   fist.scale.set(1,1.12,1.08);fist.castShadow=true;glove.add(fist);
   const cuff=new THREE.Mesh(new THREE.CylinderGeometry(0.13,0.145,0.13,16),mat(0xf2f4ff,0.55));
   cuff.position.y=0.14;glove.add(cuff);
   const thumb=new THREE.Mesh(new THREE.CapsuleGeometry(0.045,0.09,4,8),mat(main,0.45,0,main));
   thumb.position.set(idx? -0.12:0.12,-0.05,0.08);thumb.rotation.z=idx?0.7:-0.7;glove.add(thumb);
   a.userData.joint.add(glove);a.userData.glove=glove;
 });
 if(acc==='armband'){const band=new THREE.Mesh(new THREE.TorusGeometry(0.14,0.045,8,20),mat(0xffd94d,0.3,0.6,0xffd94d));band.rotation.x=Math.PI/2;band.position.y=-0.18;armR.add(band);}
 // legs: pants thigh, skin shin, knee pads, detailed shoes
 const legL=limb(dark,dark,legLen,0.155*bulk,skin),legR=limb(dark,dark,legLen,0.155*bulk,skin);
 legL.position.set(-0.19,0,0);legR.position.set(0.19,0,0);hips.add(legL,legR);
 [legL,legR].forEach(l=>{
   const pad=new THREE.Mesh(new THREE.SphereGeometry(0.13*bulk,14,10),mat(main,0.5,0.1,main));
   pad.position.set(0,0,0.09);pad.scale.set(1,1,0.55);l.userData.joint.add(pad);
   const shoe=new THREE.Group();shoe.position.set(0,-0.52,0.05);
   const sole=box(0.18,0.055,0.4,0xf2f4ff,0,-0.035,0.03);shoe.add(sole);
   const upperS=box(0.17,0.11,0.34,main,0,0.035,0.02,main);shoe.add(upperS);
   const toe=new THREE.Mesh(new THREE.SphereGeometry(0.09,14,10),mat(main,0.45,0,main));toe.position.set(0,0.03,0.2);toe.scale.set(0.95,0.7,1);shoe.add(toe);
   l.userData.joint.add(shoe);l.userData.shoe=shoe;
 });
 // clothing detail: jacket zipper/collar, abs lines, chain, tattoo, watch, pants stripes
 const zip=box(0.035,0.5,0.03,0xf2f4ff,0,0.55,0.205);torso.add(zip);
 const collar=new THREE.Mesh(new THREE.TorusGeometry(0.16,0.045,8,20),mat(darker,0.7));collar.rotation.x=Math.PI/2.3;collar.position.y=0.84;torso.add(collar);
 [-0.07,0.07].forEach(x=>[0.16,0.28].forEach(y=>{const ab=box(0.09,0.02,0.02,new THREE.Color(def.skin).multiplyScalar(0.7).getHex(),x,y,0.145);torso.add(ab);}));
 const tat=new THREE.Mesh(new THREE.TorusGeometry(0.085*bulk,0.02,6,18),mat(0x14142c,0.6));tat.rotation.x=Math.PI/2;tat.position.y=-0.22;armR.userData.joint.add(tat);
 const watch=box(0.11,0.05,0.11,0xffd94d,0,-0.34,0,0xffd94d);armL.userData.joint.add(watch);
 [legL,legR].forEach((l,i)=>{const st=box(0.035,0.42,0.035,main,(i?1:-1)*0.11,-0.24,0.06,main);l.add(st);const cuff2=new THREE.Mesh(new THREE.CylinderGeometry(0.085,0.095,0.09,14),mat(main,0.6,0,main));cuff2.position.y=-0.44;l.userData.joint.add(cuff2);});
 // ---- v6 streetwear detail: hood, pocket, drawstrings, pads, knuckles, back emblem, chunky sneakers, contact shadow ----
 const hood=new THREE.Mesh(new THREE.TorusGeometry(0.24,0.09,10,22,Math.PI*1.25),mat(darker,0.8));
 hood.position.set(0,0.88,-0.14);hood.rotation.set(0.5,0,Math.PI*0.87);torso.add(hood);
 const pocket=box(0.34*bulk,0.2,0.06,darker,0,0.16,0.2);pocket.rotation.x=-0.12;torso.add(pocket);
 [-0.07,0.07].forEach(x=>{const str=new THREE.Mesh(new THREE.CylinderGeometry(0.016,0.016,0.3,6),mat(0xf2f4ff,0.7));str.position.set(x,0.66,0.24);str.rotation.z=x*1.4;torso.add(str);
  const tip=new THREE.Mesh(new THREE.SphereGeometry(0.028,8,8),mat(0xffd94d,0.3,0.7,0xffd94d));tip.position.set(x*1.5,0.5,0.25);torso.add(tip);});
 const backPanel=box(0.42*bulk,0.56,0.05,darker,0,0.48,-0.21);torso.add(backPanel);
 const backEmblem=new THREE.Mesh(new THREE.OctahedronGeometry(0.13),mat(0xffffff,0.25,0.2,main));backEmblem.position.set(0,0.55,-0.27);torso.add(backEmblem);
 [-1,1].forEach(side=>{const pouch=box(0.13,0.16,0.09,darker,side*0.3*bulk,0.02,0.12);hips.add(pouch);
  const trap=new THREE.Mesh(new THREE.SphereGeometry(0.13*bulk,14,10),mat(skin,0.58));trap.position.set(side*0.2*bulk,0.86,-0.03);trap.scale.set(1.25,0.62,0.9);torso.add(trap);});
 [armL,armR].forEach((a,idx)=>{
  const elbowPad=new THREE.Mesh(new THREE.SphereGeometry(0.105*bulk,14,10),mat(darker,0.55,0.1,main));elbowPad.position.set(0,0,-0.07);elbowPad.scale.set(1,1,0.6);a.userData.joint.add(elbowPad);
  const wrist=new THREE.Mesh(new THREE.TorusGeometry(0.095,0.032,8,18),mat(idx?0xffd94d:main,0.4,0.4,idx?0xffd94d:main));wrist.rotation.x=Math.PI/2;wrist.position.y=-0.3;a.userData.joint.add(wrist);
  for(let k=0;k<4;k++){const kn=new THREE.Mesh(new THREE.SphereGeometry(0.042,10,8),mat(skin,0.5));kn.position.set(-0.075+k*0.05,0.045,0.115);a.userData.glove.add(kn);}
 });
 [legL,legR].forEach(l=>{
  const shin=new THREE.Mesh(new THREE.CylinderGeometry(0.1*bulk,0.12*bulk,0.34,14,1,true),mat(main,0.5,0.1,main));shin.position.set(0,-0.28,0.045);l.userData.joint.add(shin);
  const lace1=box(0.13,0.025,0.05,0xffffff,0,0.1,0.13);lace1.rotation.x=-0.35;l.userData.shoe.add(lace1);
  const lace2=box(0.13,0.025,0.05,0xffffff,0,0.085,0.05);lace2.rotation.x=-0.35;l.userData.shoe.add(lace2);
  const heel=box(0.19,0.09,0.1,darker,0,-0.01,-0.16);l.userData.shoe.add(heel);
 });
 addRealisticDetail({g,def,fp,bulk,skin,main,mainCss,dark,torso,hips,headG,armL,armR,legL,legR});
 const blob=new THREE.Mesh(new THREE.CircleGeometry(0.55,28),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:0.42,depthWrite:false}));
 blob.rotation.x=-Math.PI/2;blob.position.y=0.02;g.add(blob);
 // aura ring + soft blob shadow catcher accent
 const aura=new THREE.Mesh(new THREE.TorusGeometry(0.62,0.035,8,48),new THREE.MeshBasicMaterial({color:main,transparent:true,opacity:0.65,blending:THREE.AdditiveBlending,depthWrite:false}));
 aura.rotation.x=Math.PI/2;aura.position.y=0.04;g.add(aura);
 g.scale.setScalar(scale);
 g.userData={hips,torso,headG,faceParts,armL,armR,legL,legR,main,def,aura,emblem,blob,backEmblem,pose:{},koT:0,trailT:0};
 return g;
}
function setModels(){
 if(reflection1){scene.remove(reflection1,reflection2);reflection1=reflection2=null;}
 if(model1)scene.remove(model1);if(model2)scene.remove(model2);
 model1=buildModel(p1.def,p1.skinColor||p1.gold);model2=buildModel(p2.def,false);
 model1.position.set(p1.x,0,p1.z||0);model2.position.set(p2.x,0,p2.z||0);
 scene.add(model1,model2);
}
function resize(){
 const w=innerWidth,h=innerHeight;
 renderer.setSize(w,h,false);camera.aspect=w/h;
 camera.fov=w<h?62:46;camera.updateProjectionMatrix();
}
addEventListener('resize',resize);applyQuality();

function menu(){
 phase='menu';mode='menu';$('hud').classList.add('hidden');$('touch').classList.add('hidden');
 document.body.classList.remove('cinematic');
 selArena=1;buildArena();
 p1=makeFighter(FIGHTERS[0],-2.2,1,1.35);p2=makeFighter(FIGHTERS[4],2.2,-1,-1.35);setModels();
 stopMusic();show('<div class="panel title-panel"><div class="logo">NEON FISTS<span class="global">GLOBAL</span></div><div class="tag">30 fighters &bull; 30 styles &bull; True 3D + 4D arena fighter</div>'+
 (save.wins===0?'<p class="small-note">New here? Start with Versus AI or Training — Arcade Ladder is the long climb.</p>':'')+
 '<div class="menu"><button class="btn'+(save.wins>0?' primary':'')+'" id="mArcade"><span>🏆 Arcade Ladder</span></button><button class="btn" id="mStory"><span>🎬 Story Mode</span></button><button class="btn" id="mTourney"><span>🏟️ Tournament (8)</span></button><button class="btn" id="mSurvival"><span>🌊 Survival Endless</span></button><button class="btn" id="mRanked"><span>📈 Ranked (Async Ladder)</span></button><button class="btn'+(save.wins===0?' primary':'')+'" id="mVersus"><span>⚔️ Versus AI'+(save.wins===0?' — start here':'')+'</span></button><button class="btn'+(save.wins===0?' primary':'')+'" id="mTrain"><span>🥋 Training + Trials</span></button><button class="btn" id="mCreator"><span>⭐ Custom Fighter Creator</span></button><button class="btn" id="mDojo"><span>🥋 Style Dojo — Learn Other Styles</span></button><button class="btn" id="mCodes"><span>🔑 Challenge / Replay Codes</span></button><button class="btn" id="m2p"><span>👥 Local 2P (keyboard)</span></button></div>'+
 '<div class="row"><label>Difficulty <select id="diffSel">'+Object.keys(DIFF).map(k=>'<option value="'+k+'"'+(save.difficulty===k?' selected':'')+'>'+DIFF[k].label+'</option>').join('')+'</select></label>'+
 '<label>Graphics <select id="qualitySel"><option value="auto"'+(save.quality==='auto'?' selected':'')+'>Auto ('+QUALITY[qualityTier()].label+')</option>'+Object.keys(QUALITY).map(k=>'<option value="'+k+'"'+(save.quality===k?' selected':'')+'>'+QUALITY[k].label+'</option>').join('')+'</select></label>'+
 '<button class="btn small" id="mSettings"><span>⚙️ Settings</span></button><button class="btn small" id="mStats"><span>Stats &amp; Unlocks</span></button><button class="btn small" id="mSupport"><span>💛 Support the Dev</span></button></div>'+
 '<details class="controls-details"><summary>Controls &amp; combos</summary><p>Best of 3 rounds.<br>P1: <kbd>A</kbd><kbd>D</kbd> strafe <kbd>Q</kbd>/<kbd>E</kbd> sidestep in/out of depth <kbd>W</kbd> jump <kbd>S</kbd> block <kbd>F</kbd> light <kbd>G</kbd> heavy <kbd>H</kbd> special <kbd>T</kbd> throw <kbd>R</kbd> 4D Dimension Shift (25 energy, slows rival). Drag to orbit camera, wheel zoom, <kbd>C</kbd> reset. Touch on mobile.<br>Every move is its own button combination: tap directions then Light/Heavy/Throw (e.g. Boxing: <kbd>F</kbd> Jab, toward+<kbd>F</kbd> Lead Hook, out,toward+<kbd>F</kbd> Lead Uppercut, <kbd>G</kbd> Cross) — full move list in Training (pause). No same-button cycling. Chain Light/Heavy in your fighter\'s combo sequence for bonus damage. Special at 25 energy = EX dash strike, 50 = full special. Perfectly timed block = counter hold. Watch danger zones, break crates/barrels into opponents, grab pickups, feed the crowd.</p></details><p class="small-note">Wins '+save.wins+' &bull; KOs '+save.kos+' &bull; Best combo '+save.bestCombo+(save.unlockedGold?' &bull; ✨ Gold skin unlocked':'')+'<br>A Blxkhearted Xvn game.</p></div>');
 $('diffSel').onchange=e=>{save.difficulty=e.target.value;persist();};
 $('qualitySel').onchange=e=>{save.quality=e.target.value;persist();applyQuality();buildArena();setModels();menu();};
 $('mArcade').onclick=()=>{mode='arcade';selectScreen();};
 $('mStory').onclick=()=>{mode='story';selectScreen();};
 $('mTourney').onclick=()=>{mode='tournament';selectScreen();};
 $('mSurvival').onclick=()=>{mode='survival';selectScreen();};
 $('mRanked').onclick=()=>{mode='ranked';selectScreen();};
 $('mCreator').onclick=creatorScreen;$('mDojo').onclick=()=>dojoScreen(selFighter);
 $('mCodes').onclick=codesScreen;
 $('mVersus').onclick=()=>{mode='versus';selectScreen();};
 $('mTrain').onclick=()=>{mode='training';selectScreen();};
 $('m2p').onclick=()=>{mode='2p';selectScreen();};
 $('mSettings').onclick=settingsScreen;
 $('mStats').onclick=statsScreen;$('mSupport').onclick=supportScreen;
}
function settingsScreen(){
 phase='select';
 const tog=(id,label,on)=>'<button class="btn small" id="'+id+'"><span>'+label+': '+(on?'ON':'OFF')+'</span></button>';
 show('<div class="panel"><h2>⚙️ Settings</h2>'+
 '<p class="story"><b>Graphics quality</b> — Auto detects your device. Ultra/High add high-poly realistic characters (64/40-segment sculpted meshes, 1024px skin/cloth/tattoo textures, strand hair), reflections, denser crowd and glow; Low keeps 60fps on weaker phones.</p>'+
 '<div class="row"><label>Quality <select id="setQuality"><option value="auto"'+(save.quality==='auto'?' selected':'')+'>Auto ('+QUALITY[qualityTier()].label+')</option>'+Object.keys(QUALITY).map(k=>'<option value="'+k+'"'+(save.quality===k?' selected':'')+'>'+QUALITY[k].label+'</option>').join('')+'</select></label>'+
 '<label>Difficulty <select id="setDiff">'+Object.keys(DIFF).map(k=>'<option value="'+k+'"'+(save.difficulty===k?' selected':'')+'>'+DIFF[k].label+'</option>').join('')+'</select></label></div>'+
 '<div class="row">'+tog('setSound','Sound',save.sound)+tog('setMusic','Music',save.music)+tog('setAnn','Announcer',save.announcer)+'</div>'+
 '<p class="story"><b>Accessibility</b></p><div class="row">'+tog('setShake','Screen Shake',save.shake!==false)+tog('setFlash','Impact Flash',save.flash!==false)+'</div>'+
 '<p class="small-note">Current tier: <b>'+QUALITY[qualityTier()].label+'</b> &bull; pixel ratio '+Q().pr+' &bull; shadows '+(Q().shadow?Q().shadow+'px':'off')+' &bull; crowd '+Q().crowd+'</p>'+
 '<div class="row"><button class="btn small" id="backBtn"><span>Back</span></button></div></div>');
 $('setQuality').onchange=e=>{save.quality=e.target.value;persist();applyQuality();buildArena();setModels();settingsScreen();};
 $('setDiff').onchange=e=>{save.difficulty=e.target.value;persist();};
 $('setSound').onclick=()=>{save.sound=!save.sound;persist();settingsScreen();};
 $('setMusic').onclick=()=>{save.music=!save.music;persist();settingsScreen();};
 $('setAnn').onclick=()=>{save.announcer=!save.announcer;persist();settingsScreen();};
 $('setShake').onclick=()=>{save.shake=save.shake===false;persist();settingsScreen();};
 $('setFlash').onclick=()=>{save.flash=save.flash===false;persist();settingsScreen();};
 $('backBtn').onclick=menu;
}
function statsScreen(){
 show('<div class="panel"><h2>Stats &amp; Unlocks</h2><p class="story">Wins: <b>'+save.wins+'</b> &bull; Losses: <b>'+save.losses+'</b><br>Knockouts: <b>'+save.kos+'</b> &bull; Best combo: <b>'+save.bestCombo+' hits</b><br>Arcade clears: <b>'+save.arcadeClears+'</b> &bull; Fighters beaten: <b>'+(save.beaten||[]).length+'/30</b></p>'+
 '<p class="story">Rank: <b>'+rankTier(save.rankPoints).name+'</b> ('+save.rankPoints+' pts) &bull; Survival best: <b>'+save.survivalBest+' waves</b><br>Tournament wins: <b>'+save.tournamentWins+'</b> &bull; Story clears: <b>'+save.storyClears+'</b> &bull; Boss: <b>'+((save.bossUnlocked||save.arcadeClears>0||save.wins>=10)?'👑 Obsidian unlocked':'🔒 clear Arcade or win 10')+'</b><br>Skins: '+SKINS.map(sk=>(save.wins>=sk.unlock?'✅ ':'🔒 ')+sk.name+' ('+sk.unlock+' wins)').join(' &bull; ')+'</p>'+
 '<div class="row"><button class="btn small" id="shareBtn">📸 Share score card</button><button class="btn small" id="backBtn">Back</button></div></div>');
 $('backBtn').onclick=menu;$('shareBtn').onclick=shareCard;
}
function supportScreen(){
 show('<div class="panel"><h2>💛 Support the Dev</h2><p class="story">Neon Fists: Global is free to play, and cosmetic skins unlock free by wins. If the fights feed you, tip Blxkhearted Xvn on Selar — it keeps new fighters, arenas and updates coming. Support happens on Selar, never inside the game.</p><div class="row"><a class="btn small" href="https://selar.com/m/sevradar" target="_blank" rel="noopener noreferrer"><span>Support on Selar ↗</span></a><button class="btn small" id="backBtn">Back</button></div></div>');
 $('backBtn').onclick=menu;
}
function shareCard(){
 const c=document.createElement('canvas');c.width=1080;c.height=1080;const g=c.getContext('2d');
 const grad=g.createLinearGradient(0,0,1080,1080);grad.addColorStop(0,'#12082b');grad.addColorStop(1,'#3d0a2b');g.fillStyle=grad;g.fillRect(0,0,1080,1080);
 g.textAlign='center';g.fillStyle='#fff';g.font='1000 110px system-ui';g.fillText('NEON FISTS',540,240);
 g.font='800 54px system-ui';g.fillStyle='#ffd94d';g.fillText('GLOBAL',540,320);
 g.fillStyle='#fff';g.font='700 58px system-ui';
 g.fillText(save.wins+' WINS  •  '+save.kos+' KOs',540,520);
 g.fillText('BEST COMBO '+save.bestCombo+' HITS',540,620);
 g.fillText('ARCADE CLEARS '+save.arcadeClears,540,720);
 g.font='600 42px system-ui';g.fillStyle='#b9c4ff';g.fillText('30 fighters. 30 styles. One champion.',540,880);
 c.toBlob(async b=>{const file=new File([b],'neon-fists-card.png',{type:'image/png'});
  if(navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file],title:'Neon Fists: Global'});return;}catch(e){}}
  const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='neon-fists-card.png';a.click();});
}

function creatorScreen(editIdx){
 phase='select';
 const customs=(save.custom||[]).map(c=>validateCustomFighter(c)).filter(Boolean);
 const ed=(editIdx!=null&&customs[editIdx])?customs[editIdx]:null;
 const styleOpts=CUSTOM_STYLES.map(st=>'<option'+(ed&&ed.style===st?' selected':'')+'>'+st+'</option>').join('');
 const skinNames=['Porcelain','Sand','Honey','Bronze','Umber','Mahogany','Ebony'];
 const skinOpts=SKIN_TONES.map((t,i)=>'<option value="'+t+'"'+(ed&&ed.skin===t?' selected':'')+'>'+skinNames[i]+'</option>').join('');
 const accOpts=['cap','mask','hood','headband','mohawk','ponytail','bun','beard','chain','armband','gloves','belt','braid','beads'].map(a=>'<option'+(ed&&ed.accessory===a?' selected':'')+'>'+a+'</option>').join('');
 const edFace=ed?faceProfileFor(ed):null;
 const faceOpts=(k,def)=>FACE_OPTIONS[k].map(v=>'<option'+((edFace?edFace[k]:def)===v?' selected':'')+'>'+v+'</option>').join('');
 const emojiOpts=['⭐','🔥','⚡','👑','🐉','🦁','💀','🌙','☀️','🎭'].map(e=>'<option'+(ed&&ed.emoji===e?' selected':'')+'>'+e+'</option>').join('');
 show('<div class="panel"><h2>⭐ Custom Fighter Creator</h2><p class="story">'+(ed?'Editing <b>'+ed.name+'</b>. ':'Build your own fighter, choose any of 30 fighting styles, save them to the roster, then take them to the <b>Style Dojo</b> to learn other styles and unlock hybrid moves/combos. ')+'Live preview behind this panel. Stats clamped for balance.</p>'+
 '<div class="row"><label>Name <input id="cfName" maxlength="18" value="'+(ed?ed.name:'Nova')+'"></label><label>City <input id="cfCity" maxlength="20" value="'+(ed?ed.city:'Warri')+'"></label><label>Emoji <select id="cfEmoji">'+emojiOpts+'</select></label></div>'+
 '<div class="row"><label>Fighting Style <select id="cfStyle">'+styleOpts+'</select></label>'+
 '<label>Special <input id="cfSpecial" maxlength="24" value="'+(ed?ed.special:'Nova Burst')+'"></label><label>Type <select id="cfType">'+['dash','projectile','spin','slam'].map(t=>'<option'+(ed&&ed.specialType===t?' selected':'')+'>'+t+'</option>').join('')+'</select></label></div>'+
 '<div class="row"><label>Hybrid style name (optional, once styles fuse at Lv2+) <input id="cfHybrid" maxlength="32" placeholder="auto-generated" value="'+(ed&&ed.hybridName?ed.hybridName:'')+'"></label></div>'+
 '<p class="small-note" id="cfStyleInfo"></p>'+
 '<div class="row"><label>Outfit <input type="color" id="cfColor" value="'+(ed?ed.color:'#ff2e88')+'"></label><label>Hair <input type="color" id="cfHair" value="'+(ed?ed.hair:'#ff2e88')+'"></label><label>Skin tone <select id="cfSkin">'+skinOpts+'</select></label><label>Build <select id="cfBuild">'+['slim','stocky','heavy','tall'].map(b=>'<option'+((ed?ed.build:'stocky')===b?' selected':'')+'>'+b+'</option>').join('')+'</select></label>'+
 '<label>Accessory <select id="cfAcc">'+accOpts+'</select></label></div>'+
 '<div class="row"><span><b>🎭 Face</b></span><label>Shape <select id="cfFaceShape">'+faceOpts('shape','oval')+'</select></label><label>Hairstyle <select id="cfHairStyle">'+faceOpts('hairStyle','crop')+'</select></label><label>Facial hair <select id="cfFacialHair">'+faceOpts('facialHair','none')+'</select></label><label>Expression <select id="cfExpression">'+faceOpts('expression','confident')+'</select></label><label>Brows <select id="cfBrow">'+faceOpts('brow','straight')+'</select></label><label>Eyes <select id="cfEyes">'+faceOpts('eyes','almond')+'</select></label><label>Nose <select id="cfNose">'+faceOpts('nose','straight')+'</select></label><label>Lips <select id="cfLips">'+faceOpts('lips','medium')+'</select></label><label>Mark <select id="cfMark">'+faceOpts('mark','none')+'</select></label></div>'+
 '<div class="row"><label>HP <input type="range" id="cfHp" min="80" max="135" value="'+(ed?ed.hp:105)+'"></label><label>Speed <input type="range" id="cfSpeed" min="24" max="42" value="'+(ed?Math.round(ed.speed*10):32)+'"></label><label>Power <input type="range" id="cfPower" min="80" max="135" value="'+(ed?Math.round(ed.power*100):105)+'"></label></div>'+
 '<div class="row"><button class="btn primary" id="cfSave">'+(ed?'Save Changes':'Save to Roster')+'</button><button class="btn" id="cfShare">Copy Share Code</button><button class="btn" id="cfDojo">🥋 Style Dojo</button>'+(ed?'<button class="btn small" id="cfDelete">🗑 Delete</button>':'')+'<button class="btn small" id="backBtn">Back</button></div>'+
 '<p class="small-note" id="cfMsg"></p>'+
 (customs.length?'<p class="story"><b>Saved custom fighters ('+customs.length+'):</b><br>'+customs.map((c,i)=>{const pr=progressFor(c.id);const learned=Object.keys(STYLE_MOVES).filter(k=>styleLevel((withProgress(c).learned||{})[k]||0)>0&&k!==styleFamily(c)).map(k=>STYLE_MOVES[k].label.split(' ')[0]+' Lv'+styleLevel(withProgress(c).learned[k])).join(', ');return c.emoji+' <b>'+c.name+'</b> — '+c.style+(learned?' + '+learned:'')+(pr.focus?' (learning '+STYLE_MOVES[pr.focus].label+')':'')+' <button class="btn small" data-edit="'+i+'">Edit</button>';}).join('<br>')+'</p>':'<p class="small-note">No custom fighters yet. Import codes in Challenge / Replay Codes.</p>')+
 '</div>');
 const build=()=>validateCustomFighter({name:$('cfName').value,city:$('cfCity').value,style:$('cfStyle').value,special:$('cfSpecial').value,specialType:$('cfType').value,color:$('cfColor').value,hair:$('cfHair').value,skin:$('cfSkin').value,emoji:$('cfEmoji').value,build:$('cfBuild').value,accessory:$('cfAcc').value,hp:+$('cfHp').value,speed:+$('cfSpeed').value/10,power:+$('cfPower').value/100,learned:ed?ed.learned:{},face:{shape:$('cfFaceShape').value,hairStyle:$('cfHairStyle').value,facialHair:$('cfFacialHair').value,expression:$('cfExpression').value,brow:$('cfBrow').value,eyes:$('cfEyes').value,nose:$('cfNose').value,lips:$('cfLips').value,mark:$('cfMark').value,jaw:edFace?edFace.jaw:0.95,cheek:edFace?edFace.cheek:1,eyeColour:edFace?edFace.eyeColour:'#241408'},hybridName:$('cfHybrid')?$('cfHybrid').value:''});
 const refresh=()=>{const f=build();if(!f)return;const ms=movesetFor(withProgress(f));$('cfStyleInfo').innerHTML='<b>'+f.style+'</b> ('+ms.label+')'+(ms.hybrid?' 🧬 <b>FUSED STYLE: '+ms.hybrid.name+'</b> = '+ms.hybrid.labels.join(' + ')+' — +'+ms.fusionCombos+' fusion combos (5 inputs), signature fused moves in rotation.':'')+' — stance: <i>'+ms.stance+'</i><br>Moves (each its own input): '+moveListFor(withProgress(f)).map(m=>'<b>'+m.input+'</b> '+m.name).join(' &bull; ')+'<br>'+ms.combos.length+' combos. Learn other styles in the Dojo to add hybrid moves + combos.';
  p1=makeFighter(f,-2.2,1,1.35);if(!p2)p2=makeFighter(FIGHTERS[4],2.2,-1,-1.35);setModels();};
 ['cfName','cfCity','cfStyle','cfHybrid','cfSpecial','cfType','cfColor','cfHair','cfSkin','cfBuild','cfAcc','cfEmoji','cfFaceShape','cfHairStyle','cfFacialHair','cfExpression','cfBrow','cfEyes','cfNose','cfLips','cfMark','cfHp','cfSpeed','cfPower'].forEach(id=>{$(id).addEventListener('input',refresh);$(id).addEventListener('change',refresh);});
 refresh();
 $('cfSave').onclick=()=>{const f=build();if(!f){$('cfMsg').textContent='Give your fighter a name.';return;}save.custom=save.custom||[];
  if(ed)save.custom=save.custom.filter(c=>validateCustomFighter(c).id!==ed.id);
  save.custom=save.custom.filter(c=>validateCustomFighter(c).id!==f.id);save.custom.push(f);persist();
  $('cfMsg').textContent='✅ '+f.name+' ('+f.style+') saved to roster. Pick a style to learn in the Dojo! Code: '+encodeCode('NFCF',f);sfx('combo');};
 $('cfShare').onclick=async()=>{const code=encodeCode('NFCF',build());try{await navigator.clipboard.writeText(code);$('cfMsg').textContent='📋 Copied: '+code;}catch(e){$('cfMsg').textContent=code;}};
 $('cfDojo').onclick=()=>{const f=build();const R=roster();const idx=R.findIndex(x=>x.id===(f&&f.id));dojoScreen(idx>=0?idx:selFighter);};
 const del=$('cfDelete');if(del)del.onclick=()=>{save.custom=(save.custom||[]).filter(c=>validateCustomFighter(c).id!==ed.id);persist();creatorScreen();};
 document.querySelectorAll('[data-edit]').forEach(el=>el.onclick=()=>creatorScreen(+el.dataset.edit));
 $('backBtn').onclick=menu;
}
function dojoScreen(fighterIdx){
 phase='select';const R=roster();
 if(fighterIdx==null||!R[fighterIdx])fighterIdx=selFighter;
 const f=R[fighterIdx],pr=progressFor(f.id);
 const cards=Object.keys(STYLE_MOVES).map(k=>{
  const info=styleProgressInfo(f,k);
  const pct=info.nextXp?Math.round(clamp((info.xp-(STYLE_LEVEL_XP[info.level]||0))/Math.max(1,info.nextXp-(STYLE_LEVEL_XP[info.level]||0))*100,0,100)):100;
  return '<div class="preview" style="--pc:'+f.color+'"><h3>'+info.label+'</h3><div class="sub">'+(info.base?'⭐ BASE STYLE — mastered':pr.focus===k?'🎯 LEARNING NOW':'Lv '+info.level+' / 5')+'</div>'+
   statBar('XP '+info.xp+(info.nextXp?' / '+info.nextXp:''),pct,100)+
   '<p>Unlocked: <b>'+info.movesUnlocked+'</b> moves &bull; <b>'+info.combosUnlocked+'</b> combos'+(info.base?'':'<br><small>Lv1: 2 light + 2 hybrid combos &bull; Lv2: +heavy, 4 combos &bull; Lv3: +throw/air, 6 &bull; Lv4: all light/heavy, 9 &bull; Lv5: ALL + 12 combos</small>')+'</p>'+
   (info.base?'':'<button class="btn small" data-focus="'+k+'"><span>'+(pr.focus===k?'🎯 Focus set':'Learn this style')+'</span></button>')+'</div>';
 }).join('');
 show('<div class="panel"><h2>🥋 Style Dojo</h2><p class="story">Choose a fighter and a style to learn. Earn XP fighting with them: <b>win +60, loss +25, KO +20, combo landed +5, new trial +10</b>. Levels unlock that style\'s real moves into your rotation plus hybrid combos (throw-opener strings) in every mode.</p>'+
 '<div class="row"><label>Fighter <select id="dojoFighter">'+R.map((x,i)=>'<option value="'+i+'"'+(i===fighterIdx?' selected':'')+'>'+x.emoji+' '+x.name+' — '+x.style+(x.custom?' (custom)':'')+'</option>').join('')+'</select></label>'+
 '<button class="btn primary" id="dojoTrain">Train in Training Mode</button><button class="btn" id="dojoCreator">⭐ Creator</button><button class="btn small" id="backBtn">Back</button></div>'+
 (lastXpNote?'<p class="small-note">Last XP: '+lastXpNote+'</p>':'')+
 (()=>{const ms=movesetFor(f);return ms.hybrid?'<p class="story">🧬 <b>FUSED STYLE: '+ms.hybrid.name+'</b> — '+ms.hybrid.labels.join(' + ')+' combined into something unique: signature fused moves + '+ms.fusionCombos+' five-input fusion combos. Rename it in the Creator.</p>':'<p class="small-note">🧬 Learn another style to <b>Level 2</b> and it fuses with your base into a unique hybrid style — its own name, signature moves and 5-input fusion combos.</p>';})()+
 '<p class="story"><b>'+f.name+'</b> — base <b>'+f.style+'</b> &bull; total combos available: <b>'+movesetFor(f).combos.length+'</b>'+(pr.focus?' &bull; learning <b>'+STYLE_MOVES[pr.focus].label+'</b>':' &bull; <b>no focus set — pick a style below</b>')+'</p>'+
 '<div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(230px,1fr))">'+cards+'</div></div>');
 $('dojoFighter').onchange=e=>dojoScreen(+e.target.value);
 document.querySelectorAll('[data-focus]').forEach(el=>el.onclick=()=>{save.styleProgress=save.styleProgress||{};const cur=progressFor(f.id);save.styleProgress[f.id]={xp:cur.xp||{},focus:el.dataset.focus};persist();sfx('combo');dojoScreen(fighterIdx);});
 $('dojoTrain').onclick=()=>{selFighter=fighterIdx;mode='training';stageSelectScreen();};
 $('dojoCreator').onclick=()=>creatorScreen();
 $('backBtn').onclick=menu;
 p1=makeFighter(f,-2.2,1,1.35);if(!p2)p2=makeFighter(FIGHTERS[4],2.2,-1,-1.35);setModels();
}
function codesScreen(){
 phase='select';
 const myChallenge=encodeCode('NFCH',{fighter:roster()[selFighter].id,arena:selArena,difficulty:save.difficulty,target:save.bestCombo||5,wins:save.wins});
 show('<div class="panel"><h2>🔑 Challenge / Replay Codes</h2>'+
 '<p class="story"><b>Async multiplayer:</b> real-time online versus needs a server/accounts and is the next step — not faked here. Instead: challenge codes (beat my setup), ghost replay codes, and custom fighter codes work today, no account needed.</p>'+
 '<p class="story">Your challenge code:<br><code style="word-break:break-all">'+myChallenge+'</code></p>'+
 '<div class="row"><button class="btn small" id="copyCh">Copy Challenge</button>'+(save.lastReplay?'<button class="btn small" id="copyRp">Copy Last Replay</button><button class="btn small" id="watchRp">▶ Watch Replay</button>':'')+'</div>'+
 '<div class="row"><input id="codeIn" placeholder="Paste NFCH- / NFRP- / NFCF- code" style="width:min(520px,92%);padding:12px;border-radius:10px"></div>'+
 '<div class="row"><button class="btn primary" id="codeGo">Use Code</button><button class="btn small" id="backBtn">Back</button></div><p class="small-note" id="codeMsg"></p></div>');
 $('copyCh').onclick=async()=>{try{await navigator.clipboard.writeText(myChallenge);$('codeMsg').textContent='Copied challenge code.';}catch(e){$('codeMsg').textContent=myChallenge;}};
 const cr=$('copyRp');if(cr)cr.onclick=async()=>{const code=encodeCode('NFRP',save.lastReplay);try{await navigator.clipboard.writeText(code);$('codeMsg').textContent='Copied replay code.';}catch(e){$('codeMsg').textContent=code;}};
 const wr=$('watchRp');if(wr)wr.onclick=()=>startReplay(save.lastReplay);
 $('codeGo').onclick=()=>{
   const code=$('codeIn').value.trim();
   const ch=decodeCode(code,'NFCH'),rp=decodeCode(code,'NFRP'),cf=decodeCode(code,'NFCF');
   if(cf){const f=validateCustomFighter(cf);if(!f){$('codeMsg').textContent='Invalid fighter code.';return;}save.custom=save.custom||[];if(!save.custom.some(c=>validateCustomFighter(c).id===f.id))save.custom.push(f);persist();$('codeMsg').textContent='✅ Imported custom fighter '+f.name+' to roster.';return;}
   if(rp){startReplay(rp);return;}
   if(ch){const R=roster();const idx=R.findIndex(f=>f.id===ch.fighter);selP2=idx>=0?idx:4;selArena=clamp(ch.arena||0,0,ARENAS.length-1);if(DIFF[ch.difficulty])save.difficulty=ch.difficulty;challengeTarget=ch;mode='versus';announce('CHALLENGE: BEAT '+(ch.target||5)+' COMBO',1200);startMatch();return;}
   $('codeMsg').textContent='❌ Invalid or tampered code.';
 };
 $('backBtn').onclick=menu;
}
function startReplay(rp){
 if(!rp||!Array.isArray(rp.events))return;
 const R=roster();selFighter=Math.max(0,R.findIndex(f=>f.id===rp.fighter));selP2=Math.max(0,R.findIndex(f=>f.id===rp.opp));selArena=clamp(rp.arena||0,0,ARENAS.length-1);
 mode='training';startMatch();
 replayPlay={events:rp.events,start:simTime+1700,dur:(rp.dur||30000)+2000};
 announce('GHOST REPLAY',1000);
}
function tournamentScreen(){
 phase='select';const R=roster();
 const names=tourney.alive.map(i=>R[i].name).join(' • ');
 show('<div class="panel"><div class="tag">Tournament — '+(tourney.round===0?'Quarter-final':tourney.round===1?'Semi-final':'FINAL')+'</div><h2>🏟️ Bracket</h2>'+
 '<p class="story">Alive: <b>'+names+'</b></p>'+(tourney.results.length?'<p class="story">'+tourney.results.join('<br>')+'</p>':'')+
 '<p class="story">You fight first. Other matches simulate between rounds.</p>'+
 '<div class="menu"><button class="btn primary" id="tGo">Fight Your Match</button><button class="btn" id="menuBtn">Main Menu</button></div></div>');
 $('tGo').onclick=()=>{const others=tourney.alive.filter(i=>i!==selFighter);selP2=others[Math.floor(Math.random()*others.length)];selArena=Math.floor(Math.random()*ARENAS.length);startMatch();};
 $('menuBtn').onclick=menu;
}

function fighterCard(f,i,selected){
 return '<button class="card'+(selected?' sel':'')+'" data-fighter="'+i+'" style="--pc:'+f.color+'" aria-label="'+f.name+', '+f.style+'"><div class="face">'+facePortrait(f,84)+'</div><h3>'+f.name+'</h3><p><b>'+f.city+'</b></p><p style="color:'+f.color+';font-weight:800">'+f.style+'</p></button>';
}
function fighterPreview(f){
 return '<div class="preview" style="--pc:'+f.color+'" data-initial="'+f.name[0]+'"><div class="face">'+facePortrait(f,150)+'</div><h3>'+f.name+'</h3><div class="sub">'+f.city+' &bull; '+f.style+'</div>'+
 '<p class="face-note">🎭 '+faceLabel(f)+'</p>'+(()=>{const d=detailedStats(f);return statBar('Power '+d.power,d.power,100)+statBar('Speed '+d.speed,d.speed,100)+statBar('Health '+d.health,d.health,100)+statBar('Technique '+d.technique,d.technique,100)+statBar('Defense '+d.defense,d.defense,100)+statBar('Stamina '+d.stamina,d.stamina,100)+statBar('Reach '+d.reach,d.reach,100)+statBar('Aggression '+d.aggression,d.aggression,100)+statBar('Heart '+d.heart,d.heart,100);})()+
 (()=>{const ms=movesetFor(f);return '<p>AI personality: <b>'+PERSONALITIES[personalityFor(f)].label+'</b> &bull; Stance: <i>'+ms.stance+'</i><br>Special: <b>'+f.special+'</b> ('+f.specialType+')<br><b>Real moves (each its own input):</b><br>'+moveListFor(f).map(m=>'<b>'+m.input+'</b> '+m.name).join(' &bull; ')+(ms.hybrid?'<br>🧬 <b>Fused style: '+ms.hybrid.name+'</b> ('+ms.hybrid.labels.join(' + ')+') &bull; +'+ms.fusionCombos+' fusion combos':'')+(ms.learnedCombos?'<br>🥋 Learned hybrid combos: <b>+'+ms.learnedCombos+'</b>':'')+(f.focusStyle?'<br>🎯 Learning: <b>'+STYLE_MOVES[f.focusStyle].label+'</b> (XP from fights)':'')+'<br><b>Combos ('+ms.combos.length+'):</b> L=Light H=Heavy T=Throw<br>'+ms.combos.slice(0,6).map(c=>'<b>'+c.seq+'</b> '+c.name+(c.moves?'<br><small>'+c.moves+'</small>':'')).join('<br>')+'<br><small>+ '+(ms.combos.length-6)+' more — full list in Training (pause)</small>'+'</p>'+(()=>{const pr=characterProfile(f);const rv=pr.rival?FIGHTERS.find(x=>x.id===pr.rival):null;return '<div class="lore"><p class="quote">\u201c'+voiceLine(f,'intro')+'\u201d</p><p><b>'+pr.epithet+'</b> &bull; Age '+pr.age+' &bull; '+pr.height+' &bull; Record '+pr.record+'<br><b>Personality:</b> '+pr.traits+'<br>'+pr.backstory+'<br><b>Motivation:</b> '+pr.motivation+'<br><b>Weakness:</b> '+pr.weakness+(rv?'<br><b>Rival:</b> '+rv.name+' ('+rv.city+', '+rv.style+') — '+pr.rivalry:'')+'<br><b>Entrance:</b> '+pr.entrance+'<br><b>Voice lines:</b> Taunt \u201c'+pr.voice.taunt+'\u201d &bull; Win \u201c'+pr.voice.win+'\u201d &bull; Special \u201c'+pr.voice.special+'\u201d</p></div>';})()+'</div>';})();
}
function selectScreen(){
 phase='select';
 const R=roster(),f=R[selFighter];
 show('<div class="panel"><h2>'+(mode==='2p'?'Player 1 — choose fighter':'Choose your fighter')+' <span style="font-size:14px;color:#93a2dd">30 fighters / 30 styles</span></h2>'+
 '<div class="select-layout">'+fighterPreview(f)+'<div><div class="grid">'+R.map((x,i)=>fighterCard(x,i,i===selFighter)).join('')+'</div>'+
 '<div class="row"><label>Skin <select id="skinSel">'+SKINS.map(sk=>'<option value="'+sk.id+'"'+(save.skin===sk.id?' selected':'')+(save.wins<sk.unlock?' disabled':'')+'>'+sk.name+(save.wins<sk.unlock?' 🔒'+sk.unlock:'')+'</option>').join('')+'</select></label></div>'+
 '<div class="row"><button class="btn primary" id="fightBtn"><span>'+(mode==='arcade'||mode==='story'?'Choose Stage →':mode==='training'?'Start Training':'Choose Stage →')+'</span></button></div>'+
 '<div class="row"><button class="btn small" id="backBtn"><span>Back</span></button></div></div></div></div>');
 document.querySelectorAll('[data-fighter]').forEach(el=>{el.onclick=()=>{selFighter=+el.dataset.fighter;sfx('select');previewFighter();selectScreen();};el.onmouseenter=()=>{if(selFighter!==+el.dataset.fighter){selFighter=+el.dataset.fighter;previewFighter();selectScreen();}};});
 const ss=$('skinSel');if(ss)ss.onchange=e=>{save.skin=e.target.value;goldSkin=save.skin==='gold';persist();previewFighter();};
 $('backBtn').onclick=menu;
 $('fightBtn').onclick=()=>{sfx('select');stageSelectScreen();};
 previewFighter();
}
function stageSelectScreen(){
 phase='select';
 show('<div class="panel"><h2>Choose your arena</h2><p class="tag">'+ARENAS.length+' neon stages &bull; danger zones &bull; interactables</p>'+
 '<div class="stage-grid">'+ARENAS.map((a,i)=>'<button class="stage-card'+(i===selArena?' sel':'')+'" data-arena="'+i+'" style="--sky:'+hexCss(a.sky)+';--floor:'+hexCss(a.floor)+';--neon:'+hexCss(a.neon)+'" aria-label="'+a.name+'"><b>'+a.name+'</b><span>Transition: '+transitionName(a)+'</span></button>').join('')+'</div>'+
 '<div class="row"><button class="btn primary" id="stageGo"><span>'+(mode==='arcade'?'Start Arcade':mode==='story'?'Start Story':mode==='training'?'Start Training':'FIGHT')+'</span></button></div>'+
 '<div class="row"><button class="btn small" id="backBtn"><span>Back</span></button></div></div>');
 document.querySelectorAll('[data-arena]').forEach(el=>el.onclick=()=>{selArena=+el.dataset.arena;sfx('select');buildArena();stageSelectScreen();});
 $('backBtn').onclick=selectScreen;
 $('stageGo').onclick=()=>{
  const R=roster();
  if(mode==='arcade'||mode==='story'){
   ladder=R.map((f,i)=>i).filter(i=>i!==selFighter);
   for(let i=ladder.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[ladder[i],ladder[j]]=[ladder[j],ladder[i]];}
   const rivalIdx=R.findIndex(f=>f.id===rivalFor(R[selFighter]).id);
   if(mode==='story'&&rivalIdx>=0){ladder=ladder.filter(i=>i!==rivalIdx);ladder.push(rivalIdx);}
   ladder=ladder.slice(0,6);arcadeStep=0;storyStep=0;storyCard();
  }else if(mode==='tournament'){tourney=makeTournament(selFighter);tournamentScreen();}
  else if(mode==='survival'){survivalWave=0;survivalHp=null;selP2=(selFighter+1)%R.length;vsScreen(()=>startMatch());}
  else if(mode==='2p')p2SelectScreen();
  else{selP2=(selFighter+1+Math.floor(Math.random()*(R.length-1)))%R.length;vsScreen(()=>startMatch());}
 };
}
function vsScreen(next){
 phase='select';const R=roster(),a=R[selFighter],b=R[selP2];
 buildArena();
 p1=makeFighter(a,-2.2,1,1.35);p1.gold=save.skin==='gold';p1.skinColor=curSkin().color;
 p2=makeFighter(b,2.2,-1,-1.35);setModels();
 const pa=characterProfile(a),pb=characterProfile(b),riv=isRivalry(a,b);
 show('<div class="panel"><div class="tag">'+arena().name+' &bull; Best of 3'+(riv?' &bull; 🔥 RIVALRY MATCH':'')+'</div>'+
 '<div class="vs-layout"><div class="vs-card" style="--pc:'+a.color+'"><div class="face">'+facePortrait(a,150)+'</div><h3>'+a.name+'</h3><p><i>'+pa.epithet+'</i></p><p>'+a.city+' &bull; '+a.style+' &bull; '+pa.record+'</p><p>Special: <b>'+a.special+'</b></p><p class="quote">\u201c'+voiceLine(a,'intro',b)+'\u201d</p><p><small>Entrance: '+pa.entrance+'</small></p></div>'+
 '<div class="vs-badge">VS</div>'+
 '<div class="vs-card right" style="--pc:'+b.color+'"><div class="face">'+facePortrait(b,150)+'</div><h3>'+b.name+'</h3><p><i>'+pb.epithet+'</i></p><p>'+b.city+' &bull; '+b.style+' &bull; '+pb.record+'</p><p>Special: <b>'+b.special+'</b></p><p class="quote">\u201c'+voiceLine(b,'intro',a)+'\u201d</p><p><small>Entrance: '+pb.entrance+'</small></p></div></div>'+
 (riv?'<p class="story">🔥 '+pa.rivalry+'</p>':'')+
 '<div class="menu"><button class="btn primary" id="vsGo"><span>⚔️ FIGHT</span></button></div></div>');
 announcerSay(a.name+' versus '+b.name);fighterSay(a,'intro',b);fighterSay(b,'intro',a);
 $('vsGo').onclick=()=>{sfx('select');next();};
}
function previewFighter(){
 p1=makeFighter(roster()[selFighter],-2.2,1,1.35);p1.gold=save.skin==='gold';p1.skinColor=curSkin().color;
 if(!p2)p2=makeFighter(FIGHTERS[4],2.2,-1,-1.35);
 setModels();
}
function p2SelectScreen(){
 phase='select';const R=roster();
 show('<div class="panel"><h2>Player 2 — choose fighter</h2><div class="select-layout">'+fighterPreview(R[selP2])+'<div><div class="grid">'+R.map((f,i)=>fighterCard(f,i,i===selP2)).join('')+'</div>'+
 '<div class="row"><button class="btn primary" id="p2Go"><span>FIGHT</span></button><button class="btn small" id="backBtn"><span>Back</span></button></div></div></div></div>');
 document.querySelectorAll('[data-fighter]').forEach(el=>el.onclick=()=>{selP2=+el.dataset.fighter;sfx('select');p2SelectScreen();});
 $('p2Go').onclick=()=>vsScreen(()=>startMatch());
 $('backBtn').onclick=selectScreen;
}
function storyCard(){
 const R=roster(),opp=R[ladder[arcadeStep]],me=R[selFighter];
 if(mode!=='story'&&arcadeStep>0)selArena=arcadeStep%ARENAS.length;
 buildArena();
 p1=makeFighter(me,-2.2,1,1.35);p1.gold=save.skin==='gold';p1.skinColor=curSkin().color;p2=makeFighter(opp,2.2,-1,-1.35);setModels();
 const cards=mode==='story'?storyCards(me):null;
 const storyText=cards?cards[Math.min(arcadeStep,cards.length-1)]:STORY[Math.min(arcadeStep,STORY.length-1)];
 show('<div class="panel"><div class="tag">'+(mode==='story'?'Story':'Arcade')+' — Fight '+(arcadeStep+1)+' of '+ladder.length+' &bull; '+arena().name+'</div>'+
 '<div class="vs-layout"><div class="vs-card" style="--pc:'+me.color+'"><div class="face">'+facePortrait(me,150)+'</div><h3>'+me.name+'</h3><p>'+me.city+' &bull; '+me.style+'</p></div>'+
 '<div class="vs-badge">VS</div>'+
 '<div class="vs-card right" style="--pc:'+opp.color+'"><div class="face">'+facePortrait(opp,150)+'</div><h3>'+opp.name+'</h3><p>'+opp.city+' &bull; '+opp.style+'</p><p>Special: <b>'+opp.special+'</b> &bull; Combos: '+movesetFor(opp).combos.length+' strings'+'</p></div></div>'+
 '<p class="story">'+storyText+'</p><p class="quote">'+opp.name+': \u201c'+voiceLine(opp,'intro',me)+'\u201d</p><p><small>Entrance: '+characterProfile(opp).entrance+(isRivalry(me,opp)?' &bull; 🔥 Rivalry match':'')+'</small></p><div class="menu"><button class="btn primary" id="goBtn"><span>⚔️ FIGHT</span></button></div></div>');
 $('goBtn').onclick=()=>{selP2=ladder[arcadeStep];startMatch();};
}
function startMatch(){
 hideScreen();buildArena();
 p1=makeFighter(roster()[selFighter],-2.4,1,1.5);p1.gold=save.skin==='gold';p1.skinColor=curSkin().color;
 p2=makeFighter(roster()[selP2],2.4,-1,-1.5);
 if(mode==='survival'){const sc=survivalScaling(survivalWave);p2.hp=p2.maxhp=Math.round(p2.maxhp*sc.hpMul);p2.def=Object.assign({},p2.def,{power:p2.def.power*sc.dmgMul,speed:p2.def.speed*sc.speedMul});if(survivalHp!=null)p1.hp=clamp(survivalHp+sc.heal,1,p1.maxhp);}
 if(mode==='ranked'){const tier=rankTier(save.rankPoints).name;announce(tier.toUpperCase()+' RANKED',900);}
 replayRec={fighter:roster()[selFighter].id,opp:roster()[selP2].id,arena:selArena,events:[],t0:simTime};transitioned=false;stageMusic();
 round=1;clearProjectiles();particles=[];paused=false;finisher=false;resetProps();setModels();
 $('hud').classList.remove('hidden');
 if('ontouchstart' in window&&mode!=='2p')$('touch').classList.remove('hidden');else $('touch').classList.add('hidden');
 updateNames();startRound();
 if(mode==='training')setTimeout(()=>announce('TRAINING',900),1700);
}
function clearProjectiles(){projMeshes.forEach(m=>scene.remove(m));projMeshes=[];projectiles=[];}
function updateNames(){
 $('p1name').textContent=p1.def.name+' • '+p1.def.style;
 $('p2name').textContent=p2.def.name+' • '+p2.def.style;
 $('p1wins').textContent='●'.repeat(p1.wins)+'○'.repeat(Math.max(0,2-p1.wins));
 $('p2wins').textContent='●'.repeat(p2.wins)+'○'.repeat(Math.max(0,2-p2.wins));
 const pp1=$('p1portrait'),pp2=$('p2portrait');
 pp1.style.setProperty('--pc',p1.def.color);pp1.innerHTML=facePortrait(p1.def,74);
 pp2.style.setProperty('--pc',p2.def.color);pp2.innerHTML=facePortrait(p2.def,74);
}
function startRound(){
 const w1=p1.wins,w2=p2.wins,gold=p1.gold,skinColor=p1.skinColor,hpCarry=(mode==='survival'&&round===1)?p1.hp:null,max2=p2.maxhp,def2=p2.def;
 p1=Object.assign(makeFighter(p1.def,-2.4,1,1.5),{wins:w1,gold,skinColor});if(hpCarry)p1.hp=hpCarry;
 p2=Object.assign(makeFighter(def2,2.4,-1,-1.5),{wins:w2});p2.maxhp=max2;p2.hp=max2;transitioned=false;
 clearProjectiles();timeLeft=60;phase='intro';phaseT=1500;setModels();announce('ROUND '+round);announcerSay('Round '+round);updateNames();
}
function announce(txt,ms){const el=$('announce');el.textContent=txt;el.classList.remove('hidden');if(ms)setTimeout(()=>el.classList.add('hidden'),ms);}
function hideAnnounce(){$('announce').classList.add('hidden');}

function inputFor(who){
 if(who===1){
  return{left:keys.KeyA||touch.left,right:keys.KeyD||touch.right,in:keys.KeyQ||touch.in,out:keys.KeyE||touch.out,jump:keys.KeyW||touch.jump,block:keys.KeyS||touch.block,light:keys.KeyF||touch.light,heavy:keys.KeyG||touch.heavy,special:keys.KeyH||touch.special,throw:keys.KeyT||touch.throw,dimension:keys.KeyR||keys.ShiftLeft||touch.dimension};
 }
 if(mode==='2p')return{left:keys.ArrowLeft,right:keys.ArrowRight,in:keys.BracketLeft,out:keys.BracketRight,jump:keys.ArrowUp,block:keys.ArrowDown,light:keys.Comma,heavy:keys.Period,special:keys.Slash,throw:keys.ShiftRight,dimension:keys.Enter};
 if(mode==='training')return{};
 return aiInput;
}
const prevInput={1:{},2:{}};
function pressed(who,inp,key){const now=!!inp[key],was=!!prevInput[who][key];prevInput[who][key]=now;return now&&!was;}
/* ---- v7.2 combo inputs: direction taps + button, longest match wins ---- */
function towardSign(f,foe){ // +1 if pressing screen-right moves toward the foe
 const rx=Math.cos(camAngle),rz=-Math.sin(camAngle);
 const dx=foe.x-f.x,dz=(foe.z||0)-(f.z||0);
 return (dx*rx+dz*rz)>=0?1:-1;
}
function dirTokenFor(f,foe,key){ // left/right = screen strafe, in/out = depth
 if(key==='in')return 'U';
 if(key==='out')return 'D';
 const pressed=key==='right'?1:-1;
 return pressed===towardSign(f,foe)?'F':'B';
}
function heldDirToken(f,foe,inp){
 const horiz=(inp.right?1:0)-(inp.left?1:0),depth=(inp.in?1:0)-(inp.out?1:0);
 if(!horiz&&!depth)return '';
 if(depth&&!horiz)return depth>0?'U':'D';
 return horiz===towardSign(f,foe)?'F':'B';
}
function pushDirInput(f,tok){
 f.dirBuffer=f.dirBuffer||[];
 f.dirBuffer.push({tok,t:simTime});
 while(f.dirBuffer.length>8)f.dirBuffer.shift();
}
function recentDirTokens(f){
 return (f.dirBuffer||[]).filter(e=>simTime-e.t<=COMBO_BUFFER_MS).map(e=>e.tok);
}
function isHuman(who){return who===1||mode==='2p';}
function startAttack(f,foe,type,opts){
 opts=opts||{};
 const inputType=type;
 let atk=ATTACKS[type];
 if(type==='special'){
   const tier=exCost(f.energy);
   if(!tier)return;
   if(tier==='ex'){ // EX dash strike: 25 energy, enhanced, armour through light hits
     f.energy-=25;f.vx=f.fx*0.3;f.vz=f.fz*0.3;f.exArmour=420;
     f.attack={type:'ex',move:moveFor(f.def,'heavy',2),t:0,atk:{dmg:13,range:1.8,startup:110,active:180,recover:300,knock:0.14,stun:380,energy:0}};
     f.hitDone=false;f.state='attack';announce('EX!',450);sfx('special');return;
   }
   f.energy-=50;announce(f.def.special.toUpperCase()+'!',800);fighterSay(f.def,'special',foe.def);
   if(f.def.specialType==='projectile'){
     const m=new THREE.Group();const core=new THREE.Mesh(new THREE.SphereGeometry(0.2,18,14),new THREE.MeshBasicMaterial({color:0xffffff}));const halo=new THREE.Mesh(new THREE.SphereGeometry(0.38,18,14),new THREE.MeshBasicMaterial({color:new THREE.Color(f.def.color).getHex(),transparent:true,opacity:0.4,blending:THREE.AdditiveBlending,depthWrite:false}));const ringP=new THREE.Mesh(new THREE.TorusGeometry(0.34,0.035,8,32),new THREE.MeshBasicMaterial({color:new THREE.Color(f.def.color).getHex(),transparent:true,opacity:0.9,blending:THREE.AdditiveBlending,depthWrite:false}));m.add(core,halo,ringP);m.userData.ring=ringP;
     m.position.set(f.x+f.fx*0.7,1.45,f.z+f.fz*0.7);scene.add(m);projMeshes.push(m);
     projectiles.push({x:f.x+f.fx*0.7,z:f.z+f.fz*0.7,y:1.45,vx:f.fx*9,vz:f.fz*9,owner:f,mesh:m,life:1400});
   }else if(f.def.specialType==='dash'||f.def.specialType==='spin'){f.vx=f.fx*0.22;f.vz=f.fz*0.22;}
   else if(f.def.specialType==='slam'){f.vy=0.16;f.y=Math.max(f.y,0.01);}
 }
 /* Move selection: humans get the exact move their directional combo
    names (buffer consumed); AI picks at random from the pool. Nobody
    cycles through moves by mashing one button. */
 let entry=opts.entry||null;
 if(type!=='special'&&!entry){
   if(opts.human){
     const btn=inputType==='light'?'L':inputType==='throw'?'T':'H';
     entry=resolveMoveInput(f.def,btn,recentDirTokens(f),opts.held||'');
     f.dirBuffer=[];
   }else{
     const pool=type==='heavy'?poolInputsFor(f.def,'heavy').concat(poolInputsFor(f.def,'air')):poolInputsFor(f.def,type);
     entry=pool[Math.floor(Math.random()*pool.length)];
   }
 }
 let mv;
 if(type==='special'){mv=moveFor(f.def,'heavy',0);}
 else{
   mv=moveFor(f.def,entry.type,entry.idx);
   type=entry.type;
   if(mv.atk)atk=mv.atk;
   f.lastMove=mv.name;f.lastInput=entry.input;f.lastMoveT=simTime;
   if(type==='air'&&f.y===0){f.vy=Math.max(f.vy||0,0.13);f.y=0.01;} // leaping/flying move hops in
   if(type==='heavy'||type==='throw'||type==='air')announce(mv.name.toUpperCase(),520);
 }
 f.attack={type,t:0,atk,move:mv};f.hitDone=false;f.state='attack';
 if(type!=='special'){
   f.inputSeq=(f.inputSeq+(inputType==='light'?'L':inputType==='throw'?'T':'H')).slice(-5);f.seqT=1400;
   const c=checkComboString(f.def,f.inputSeq);
   if(c){f.pendingCombo=c;f.inputSeq='';}
 }
 sfx(type==='special'?'special':type==='throw'?'throw':type==='air'?'light':type);
}
function burst(x,y,color,n,z){
 const count=Math.round((n||14)*Q().particles);
 for(let i=0;i<count;i++){
  const geo=i%3===0?new THREE.TetrahedronGeometry(0.09):new THREE.BoxGeometry(0.16,0.035,0.035);
  const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color,transparent:true,opacity:0.95,blending:THREE.AdditiveBlending,depthWrite:false}));
  m.position.set(x,y,(z||0)+(Math.random()-0.5)*0.4);scene.add(m);
  const vx=(Math.random()-0.5)*6,vy=Math.random()*4.5;
  m.rotation.z=Math.atan2(vy,vx);
  particles.push({mesh:m,vx,vy,vz:(Math.random()-0.5)*3.5,life:380+Math.random()*300,maxLife:680});
 }
}
function shockwave(x,y,color,big,z){
 if(!Q().glow)return;
 const m=new THREE.Mesh(new THREE.TorusGeometry(0.22,0.045,8,48),new THREE.MeshBasicMaterial({color,transparent:true,opacity:0.9,blending:THREE.AdditiveBlending,depthWrite:false}));
 m.position.set(x,y,(z||0)+0.25);m.rotation.y=camAngle;scene.add(m);
 particles.push({mesh:m,vx:0,vy:0,vz:0,life:big?520:340,maxLife:big?520:340,ring:true,big:!!big});
}
function trailGhost(x,y,color,z,tall){
 if(!Q().glow)return;
 const m=new THREE.Mesh(tall?new THREE.CapsuleGeometry(0.3,1.05,4,12):new THREE.SphereGeometry(0.16,12,10),new THREE.MeshBasicMaterial({color,transparent:true,opacity:tall?0.3:0.4,blending:THREE.AdditiveBlending,depthWrite:false}));
 m.position.set(x,y,(z||0)+0.15);scene.add(m);
 particles.push({mesh:m,vx:0,vy:0,vz:0,life:190,maxLife:190,ghost:true});
}
function resolveAttack(att,def){
 const a=att.attack;if(!a||att.hitDone)return;
 const t=a.t;
 if(t<a.atk.startup||t>a.atk.startup+a.atk.active)return;
 if(att.def.specialType==='projectile'&&a.type==='special'){att.hitDone=true;return;}
 // interactables: strikes break/launch crates & barrels
 for(const pr of props){
   if(pr.dead||pr.thrown)continue;
   if(dist3(att,pr)<=a.atk.range+0.3&&inRange3D(att,pr,a.atk.range+0.6)){
     pr.hp-=a.atk.dmg*att.def.power;
     if(pr.hp<=0){pr.thrown=true;pr.owner=att;const sp=a.type==='light'?4.5:7;pr.vx=att.fx*sp;pr.vz=att.fz*sp;pr.vy=3.2;announce(pr.type.toUpperCase()+' LAUNCHED!',600);}
     else{pr.x+=att.fx*0.08;pr.z+=att.fz*0.08;pr.mesh.position.x=pr.x;pr.mesh.position.z=pr.z;if(pr.mesh.userData.trim){pr.mesh.userData.trim.position.x=pr.x;pr.mesh.userData.trim.position.z=pr.z;}}
     burst(pr.x,0.7,0xffb03c,10,pr.z);sfx('heavy');
   }
 }
 const dist=dist3(att,def);
 const _fv=facingVector(att,def),_dot=_fv.x*att.fx+_fv.z*att.fz,_arc=a.atk.arc?Math.cos(a.atk.arc*Math.PI/180):-0.2,_th=def.y+(def.blocking?0.38:0.98);if(dist<=a.atk.range&&_dot>=_arc&&Math.abs(_th-(a.atk.height!=null?a.atk.height:0.98))<=0.85){
   att.hitDone=true;
   // DOA-style counter hold: perfectly timed block catches the strike
   if(isCounterHold(def,simTime)&&a.type!=='special'){
     def.hp=Math.max(1,def.hp);att.hp=Math.max(0,att.hp-8*def.def.power);
     att.vx=-att.fx*0.34;att.vz=-att.fz*0.34;att.state='hit';att.stateT=520;att.hitDur=520;att.hitPower=1.2;att.hitHeight=1.2;att.hitSide=0;att.pendingAttack=null;att.attack=null;att.combo=0;
     def.energy=clamp(def.energy+18,0,100);crowdEnergy=clamp(crowdEnergy+22,0,100);
     burst(def.x,1.6,0xffd94d,26,def.z);announce('COUNTER HOLD!',800);sfx('combo');shake=Math.max(shake,0.14);
     att.hitDone=true;return;
   }
   if(def.exArmour>0&&a.type==='light'){burst(def.x,1.5,0x2ea6ff,8,def.z);att.hitDone=true;return;}
   const envSlam=radialDist(def)>5.4&&(a.type==='heavy'||a.type==='special'||a.type==='ex');
   const res=applyHit(att,def,a.atk,{dmgMul:(att===p2&&mode!=='2p'&&mode!=='training'?DIFF[save.difficulty].dmg:1)*(envSlam?1.45:1),comboBonus:!!att.pendingCombo});
   if(envSlam&&res.hit&&!res.blocked){announce('ENVIRONMENT SLAM!',750);burst(def.x,1.2,arena().neon,30,def.z);}
   if(res.hit){
     if(!res.blocked){def.hitDur=a.atk.stun;def.hitPower=clamp(a.atk.dmg/11,0.4,1.6);def.hitHeight=a.atk.height!=null?a.atk.height:0.98;def.hitSide=clamp(att.fx*def.fz-att.fz*def.fx,-1,1);def.pendingAttack=null;}
     burst(def.x,1.45+def.y,new THREE.Color(att.def.color).getHex(),res.blocked?6:20,def.z);if(!res.blocked&&(a.type==='heavy'||a.type==='special'||a.type==='throw'||a.type==='ex'))shockwave(def.x,1.45+def.y,new THREE.Color(att.def.color).getHex(),a.type==='special',def.z);if(!res.blocked){hitStop=Math.max(hitStop,clamp(38+a.atk.dmg*4.5,45,125));impactFlash=90;noiseBurst(0.12,a.type==='light'?0.08:0.16,800);if(res.juggle)announce('JUGGLE!',550);if(res.thrown)announce('THROW!',650);if(envSlam&&!transitioned){transitioned=true;setTimeout(()=>announce('STAGE TRANSITION → '+transitionName(arena()).toUpperCase(),1100),800);selArena=(selArena+1)%ARENAS.length;buildArena();setModels();}}
     shake=Math.max(shake,res.blocked?0.04:a.type==='heavy'||a.type==='special'?0.16:0.07);
     sfx(res.blocked?'block':a.type);
     if(att.pendingCombo&&!res.blocked){announce(att.pendingCombo.name.toUpperCase()+'!',750);sfx('combo');if(att===p1){const isNewTrial=!save.trialsDone[p1.def.id+':'+att.pendingCombo.seq];save.trialsDone[p1.def.id+':'+att.pendingCombo.seq]=true;persist();p1.comboXpCount=(p1.comboXpCount||0)+1;if(p1.comboXpCount<=6)awardFocusXp(p1.def,5,'combo landed');if(isNewTrial)awardFocusXp(p1.def,10,'new combo trial');}}
     att.pendingCombo=null;
     crowdEnergy=clamp(crowdEnergy+(res.blocked?2:4+att.combo*1.5),0,100);
     if(att.combo>save.bestCombo&&att===p1){save.bestCombo=att.combo;persist();}
   }
 }
}
function tryDimension(f,foe,who){
 if(activateDimension(f)){foe.dimT=0;announce('4D DIMENSION SHIFT!',950);sfx('special');beep(180,0.55,'sawtooth',0.09,900);
  burst(f.x,1.5,0x2ee6ff,34,f.z);shockwave(f.x,1.5,0xc44dff,true,f.z);shake=Math.max(shake,0.12);return true;}
 if(who===1&&phase==='fight')announce('4D NEEDS '+DIMENSION_COST+' ENERGY',650);
 return false;
}
function updateFighter(f,foe,inp,who,dt){
 const dts=dt/1000;
 f.flash=Math.max(0,f.flash-dt);
 f.comboT-=dt;if(f.comboT<=0)f.combo=0;
 f.seqT-=dt;if(f.seqT<=0)f.inputSeq='';
 f.down=Math.max(0,(f.down||0)-dt);f.launched=Math.max(0,(f.launched||0)-dt);if(f.state==='hit'){f.stateT-=dt;if(f.stateT<=0)f.state=f.down>0?'down':'idle';}
 const wasBlocking=f.blocking;
 f.blocking=!!inp.block&&!f.attack&&f.state!=='hit'&&phase==='fight';
 if(f.blocking&&!wasBlocking)f.blockStart=simTime;
 if(phase==='fight'&&f.state!=='hit'&&f.hp>0){
   const human=isHuman(who);
   const pLight=pressed(who,inp,'light'),pHeavy=pressed(who,inp,'heavy'),pThrow=pressed(who,inp,'throw');
   if(human){ // direction taps feed the combo buffer (keyboard + touch alike)
     for(const k of['left','right','in','out'])if(pressed(who,inp,k))pushDirInput(f,dirTokenFor(f,foe,k));
   }
   if(f.attack&&human&&(pLight||pHeavy||pThrow)){
     // buffer the next combo during recovery so chains flow (Godot v3.3)
     const a=f.attack;
     if(a.t>=a.atk.startup+a.atk.active){
       const btn=pLight?'L':pThrow?'T':'H';
       const entry=resolveMoveInput(f.def,btn,recentDirTokens(f),heldDirToken(f,foe,inp));
       f.dirBuffer=[];
       f.pendingAttack={type:pLight?'light':pThrow?'throw':'heavy',entry};
     }
   }
   if(!f.attack){
     if(pressed(who,inp,'dimension'))tryDimension(f,foe,who);
     const strafe=(inp.right?1:0)-(inp.left?1:0),depth=(inp.in?1:0)-(inp.out?1:0);
     let mx=0,mz=0;
     if(inp.world){mx=strafe;mz=-depth;}
     else{const rx=Math.cos(camAngle),rz=-Math.sin(camAngle),fx2=-Math.sin(camAngle),fz2=-Math.cos(camAngle);
       mx=rx*strafe+fx2*depth;mz=rz*strafe+fz2*depth;}
     const mlen=Math.hypot(mx,mz);
     if(mlen>0&&!f.blocking){mx/=Math.max(1,mlen);mz/=Math.max(1,mlen);
       const sidestepping=Math.abs(depth)>0&&Math.abs(strafe)===0;
       const sp=f.def.speed*(sidestepping?1.22:1)*(f.dimT>0?1.12:1);
       f.x+=mx*sp*dts;f.z+=mz*sp*dts;f.locoSpeed=sp;f.walkPhase+=dt*0.0115*sp;f.state=f.y>0?'air':'walk';
       f.sidestep=(mx*f.fz-mz*f.fx);f.moveX=mx;f.moveZ=mz;
       if(sidestepping&&Math.random()<0.35)trailGhost(f.x,1.0,new THREE.Color(f.def.color).getHex(),f.z,true);
     }else{f.sidestep=0;f.moveX=0;f.moveZ=0;f.locoSpeed=Math.max(0,(f.locoSpeed||0)-dt*0.02);if(f.y===0)f.state=f.blocking?'block':'idle';}
     if(pressed(who,inp,'jump')&&f.y===0&&!f.blocking){f.vy=0.17;f.y=0.01;sfx('jump');}
     if(f.state==='down'&&f.down<=250){
       if(pLight){f.down=0;f.state='idle';f.vx=-f.fx*0.28;f.vz=-f.fz*0.28;announce('WAKE-UP ROLL!',500);}
       else if(pHeavy){f.down=0;f.state='idle';startAttack(f,foe,'heavy',{human,held:heldDirToken(f,foe,inp)});announce('WAKE-UP REVERSAL!',550);}
       else if(pressed(who,inp,'block')){f.down=0;f.state='idle';announce('WAKE-UP GUARD!',500);}
     }
     else if(pThrow&&f.y===0)startAttack(f,foe,'throw',{human,held:heldDirToken(f,foe,inp)});
     else if(pLight)startAttack(f,foe,'light',{human,held:heldDirToken(f,foe,inp)});
     else if(pHeavy)startAttack(f,foe,'heavy',{human,held:heldDirToken(f,foe,inp)});
     else if(pressed(who,inp,'special'))startAttack(f,foe,'special');
   }
 }
 if(f.attack){
   f.attack.t+=dt;
   resolveAttack(f,foe);
   if(f.attack.t>=f.attack.atk.startup+f.attack.atk.active+f.attack.atk.recover){f.attack=null;if(f.state==='attack')f.state='idle';if(f.pendingAttack&&phase==='fight'&&f.hp>0){const pa=f.pendingAttack;f.pendingAttack=null;startAttack(f,foe,pa.type,{entry:pa.entry,human:true});}}
 }
 if(f.y>0||f.vy>0){f.y+=f.vy*(dt/16.7);f.vy-=0.011*(dt/16.7);if(f.y<=0){f.y=0;f.vy=0;if(f.def.specialType==='slam'&&f.attack&&f.attack.type==='special')shake=Math.max(shake,0.18);}}
 f.x+=f.vx*(dt/16.7);f.z+=(f.vz||0)*(dt/16.7);f.vx*=Math.pow(0.82,dt/16.7);f.vz=(f.vz||0)*Math.pow(0.82,dt/16.7);
 clampToArena(f);
 f.exArmour=Math.max(0,(f.exArmour||0)-dt);
 const hz=hazardDamage(f.x,f.z);
 if(hz&&phase==='fight'&&!f.hazardCd){f.hp=Math.max(0,f.hp-hz);const rd=radialDist(f)||1;f.vx=-f.x/rd*0.3;f.vz=-f.z/rd*0.3;f.hazardCd=900;announce('DANGER ZONE!',700);burst(f.x,1.2,arena().accent,24,f.z);sfx('heavy');shake=Math.max(shake,0.16);}
 f.hazardCd=Math.max(0,(f.hazardCd||0)-dt);
 f.facing=foe.x>=f.x?1:-1;
 const fv=facingVector(f,foe);f.fx=fv.x;f.fz=fv.z;f.yaw=fv.yaw;
 // body push in full 3D
 const bdx=foe.x-f.x,bdz=(foe.z||0)-(f.z||0),bdist=Math.hypot(bdx,bdz);
 if(bdist<0.85&&bdist>0.001&&Math.abs(foe.y-f.y)<1.2){const push=(0.85-bdist)*0.5;f.x-=bdx/bdist*push;f.z-=bdz/bdist*push;clampToArena(f);}
}
function updateProjectiles(dt){
 for(let i=projectiles.length-1;i>=0;i--){
  const pr=projectiles[i];pr.x+=pr.vx*dt/1000;pr.z+=(pr.vz||0)*dt/1000;pr.life-=dt;
  pr.mesh.position.set(pr.x,pr.y,pr.z);pr.mesh.rotation.y+=dt*0.02;if(pr.mesh.userData.ring)pr.mesh.userData.ring.rotation.x+=dt*0.03;trailGhost(pr.x,pr.y,0xffffff,pr.z);
  const target=pr.owner===p1?p2:p1;
  let dead=pr.life<=0||Math.hypot(pr.x,pr.z)>9;
  if(!dead&&dist3(pr,target)<0.6&&target.hp>0){
    const res=applyHit(pr.owner,target,ATTACKS.special,{dmgMul:pr.owner===p2&&mode!=='2p'?DIFF[save.difficulty].dmg:1});
    burst(target.x,1.45,new THREE.Color(pr.owner.def.color).getHex(),22,target.z);
    shake=Math.max(shake,0.15);sfx(res.blocked?'block':'special');dead=true;
  }
  if(dead){scene.remove(pr.mesh);projectiles.splice(i,1);projMeshes=projMeshes.filter(m=>m!==pr.mesh);}
 }
}
function updateProps(dt){
 for(const pr of props){
   if(pr.dead)continue;
   if(pr.thrown){
     pr.x+=pr.vx*dt/1000;pr.z+=(pr.vz||0)*dt/1000;pr.mesh.position.x=pr.x;pr.mesh.position.z=pr.z;
     pr.mesh.position.y+=pr.vy*dt/1000;pr.vy-=11*dt/1000;
     pr.mesh.rotation.z-=pr.vx*dt*0.004;pr.mesh.rotation.x+=(pr.vz||0)*dt*0.004;
     if(pr.mesh.userData.trim)pr.mesh.userData.trim.visible=false;
     const target=pr.owner===p1?p2:p1;
     if(dist3(pr,target)<0.65&&pr.mesh.position.y<1.9&&target.hp>0){
       const res=applyHit(pr.owner,target,{dmg:pr.type==='barrel'?13:10,knock:0.18,stun:420,energy:0});
       burst(pr.x,1.2,0xff7a00,30,pr.z);announce(pr.type.toUpperCase()+' IMPACT!',750);sfx('heavy');shake=Math.max(shake,0.18);
       pr.dead=true;scene.remove(pr.mesh);
     }else if(pr.mesh.position.y<=0.36||Math.hypot(pr.x,pr.z)>8.5){burst(pr.x,0.5,0xffb03c,18,pr.z);pr.dead=true;scene.remove(pr.mesh);}
   }
 }
 pickupTimer-=dt;
 if(pickupTimer<=0&&phase==='fight'){spawnPickup();pickupTimer=11000+Math.random()*6000;}
 for(let i=pickups.length-1;i>=0;i--){
   const pk=pickups[i];pk.t+=dt;pk.mesh.rotation.y+=dt*0.005;pk.mesh.position.y=1+Math.sin(pk.t*0.006)*0.14;
   const taker=dist3(p1,pk)<0.85?p1:dist3(p2,pk)<0.85?p2:null;
   if(taker){
     if(pk.kind==='health')taker.hp=clamp(taker.hp+12,0,taker.maxhp);
     else if(pk.kind==='energy')taker.energy=clamp(taker.energy+35,0,100);
     else{taker.energy=clamp(taker.energy+15,0,100);crowdEnergy=clamp(crowdEnergy+25,0,100);}
     announce(pk.kind.toUpperCase()+'!',600);burst(pk.x,1.2,0xffd94d,18,pk.z);sfx('combo');
     scene.remove(pk.mesh);pickups.splice(i,1);
   }else if(pk.t>9000){scene.remove(pk.mesh);pickups.splice(i,1);}
 }
 if(crowdEnergy>=100){crowdEnergy=0;p1.energy=clamp(p1.energy+25,0,100);p2.energy=clamp(p2.energy+25,0,100);announce('CROWD ENERGY!',900);sfx('combo');}
 crowd.forEach(c=>{c.g.position.y=0.4+Math.abs(Math.sin(simTime*0.008+c.phase))*(0.12+crowdEnergy*0.004);c.g.rotation.y=Math.sin(simTime*0.004+c.phase)*0.3;});
}
function endRound(winner){
 phase='roundEnd';phaseT=2100;
 if(winner==='p1')p1.wins++;else if(winner==='p2')p2.wins++;
 const matchPoint=(winner==='p1'&&p1.wins>=2)||(winner==='p2'&&p2.wins>=2);
 if(p2.hp<=0){p2.ko=true;announce(matchPoint?'NEON FINISHER!':'K.O.!');sfx('ko');burst(p2.x,1.4,0xffd94d,matchPoint?80:40,p2.z);shockwave(p2.x,1.4,0xffd94d,matchPoint,p2.z);if(matchPoint){finisher=true;phaseT=3200;}}
 else if(p1.hp<=0){p1.ko=true;announce(matchPoint?'NEON FINISHER!':'K.O.!');sfx('ko');burst(p1.x,1.4,0xffd94d,matchPoint?80:40,p1.z);shockwave(p1.x,1.4,0xffd94d,matchPoint,p1.z);if(matchPoint){finisher=true;phaseT=3200;}}
 else announce(winner==='draw'?'DRAW':(winner==='p1'?p1.def.name:p2.def.name)+' TAKES IT');
 shake=Math.max(shake,0.22);updateNames();
}
function endMatch(){
 phase='matchEnd';stopMusic();
 if(replayRec&&replayRec.events.length){save.lastReplay={fighter:replayRec.fighter,opp:replayRec.opp,arena:replayRec.arena,events:replayRec.events.slice(0,400),dur:Math.round(simTime-replayRec.t0)};persist();}
 if(challengeTarget){const beat=p1.wins>p2.wins&&save.bestCombo>=(challengeTarget.target||0);setTimeout(()=>announce(beat?'CHALLENGE CLEARED!':'CHALLENGE FAILED',1400),400);challengeTarget=null;}
 const playerWon=p1.wins>p2.wins;
 if(mode!=='training')awardFocusXp(p1.def,(playerWon?60:25)+(playerWon&&p2.hp<=0?20:0),playerWon?(p2.hp<=0?'win + KO':'win'):'match played');
 if(mode!=='training'&&mode!=='2p'){
   if(playerWon){save.wins++;if(p2.hp<=0)save.kos++;if(!save.beaten.includes(p2.def.id))save.beaten.push(p2.def.id);if(save.wins>=5)save.unlockedGold=true;}
   else save.losses++;
   persist();
 }
 if(mode==='ranked'){
   const delta=playerWon?25+Math.round(save.rankPoints*0.02):-15;save.rankPoints=Math.max(0,save.rankPoints+delta);persist();
   show('<div class="panel"><div class="result-banner">'+(playerWon?'VICTORY':'DEFEAT')+'</div><p class="story">Ranked '+(delta>=0?'+':'')+delta+' pts → <b>'+rankTier(save.rankPoints).name+'</b> ('+save.rankPoints+' pts)'+(rankTier(save.rankPoints).next?'<br>Next: '+rankTier(save.rankPoints).next[1]+' at '+rankTier(save.rankPoints).next[0]:'')+'<br>Async ladder vs AI personalities — real online ranked is next step, not faked.</p><div class="menu"><button class="btn primary" id="againBtn">Ranked Again</button><button class="btn" id="menuBtn">Main Menu</button></div></div>');
   $('againBtn').onclick=()=>{const R=roster();selP2=(selFighter+1+Math.floor(Math.random()*(R.length-1)))%R.length;startMatch();};$('menuBtn').onclick=menu;return;
 }
 if(mode==='survival'){
   if(playerWon){survivalWave++;survivalHp=p1.hp;save.survivalBest=Math.max(save.survivalBest,survivalWave);persist();
     show('<div class="panel"><h2>Wave '+survivalWave+' Cleared!</h2><p class="story">Survival continues. Next rival is stronger. Partial heal applied. Best: '+save.survivalBest+' waves.</p><div class="menu"><button class="btn primary" id="nextBtn">Next Wave</button><button class="btn" id="menuBtn">Main Menu</button></div></div>');
     $('nextBtn').onclick=()=>{const R=roster();selP2=(selFighter+1+Math.floor(Math.random()*(R.length-1)))%R.length;selArena=Math.floor(Math.random()*ARENAS.length);startMatch();};$('menuBtn').onclick=menu;return;
   }
   show('<div class="panel"><h2>Survival Over</h2><p class="story">You cleared <b>'+survivalWave+' waves</b>. Best: '+save.survivalBest+'.</p><div class="menu"><button class="btn primary" id="againBtn">Retry Survival</button><button class="btn" id="menuBtn">Main Menu</button></div></div>');
   $('againBtn').onclick=()=>{survivalWave=0;survivalHp=null;startMatch();};$('menuBtn').onclick=menu;return;
 }
 if(mode==='tournament'&&tourney){
   const R=roster();
   if(!playerWon){show('<div class="panel"><h2>Eliminated</h2><p class="story">'+p2.def.name+' ends your tournament run in the '+(tourney.round===0?'quarter-final':tourney.round===1?'semi-final':'final')+'.</p><div class="menu"><button class="btn primary" id="againBtn">New Tournament</button><button class="btn" id="menuBtn">Main Menu</button></div></div>');$('againBtn').onclick=()=>{tourney=makeTournament(selFighter);tournamentScreen();};$('menuBtn').onclick=menu;return;}
   tourney.results.push('✅ You beat '+p2.def.name+' ('+(tourney.round===0?'QF':tourney.round===1?'SF':'F')+')');
   let alive=[selFighter];const others=tourney.alive.filter(i=>i!==selFighter&&i!==selP2);
   for(let i=0;i+1<others.length;i+=2){const w=Math.random()<0.5?others[i]:others[i+1];alive.push(w);tourney.results.push(R[w].name+' beat '+R[w===others[i]?others[i+1]:others[i]].name);}
   tourney.alive=alive;tourney.round++;
   if(tourney.round>=3||alive.length<=1){save.tournamentWins++;save.bossUnlocked=true;persist();
     show('<div class="panel"><div class="result-banner">🏆 CHAMPION</div><p class="story">'+tourney.results.join('<br>')+'<br><br>👑 Boss fighter <b>Obsidian</b> unlocked in roster!</p><div class="menu"><button class="btn primary" id="againBtn">New Tournament</button><button class="btn" id="shareBtn">📸 Share score card</button><button class="btn" id="menuBtn">Main Menu</button></div></div>');
     $('againBtn').onclick=()=>{tourney=makeTournament(selFighter);tournamentScreen();};$('shareBtn').onclick=shareCard;$('menuBtn').onclick=menu;return;}
   tournamentScreen();return;
 }
 if((mode==='arcade'||mode==='story')&&playerWon){
   arcadeStep++;
   if(arcadeStep>=ladder.length){
     save.arcadeClears++;if(mode==='story')save.storyClears++;save.bossUnlocked=true;persist();
     show('<div class="panel"><div class="tag">Global Circuit</div><div class="result-banner">🏆 CHAMPION</div><p class="story">'+p1.def.name+' of '+p1.def.city+' conquered the Global Circuit with '+p1.def.style+'. Six cities down. The neon crown is yours. 👑 Boss Obsidian unlocked!</p><div class="menu"><button class="btn primary" id="againBtn">Play Again</button><button class="btn" id="shareBtn">📸 Share score card</button><button class="btn" id="menuBtn">Main Menu</button></div></div>');
   }else{
     show('<div class="panel"><h2>Victory!</h2><p class="story">'+p1.def.name+' advances. Next opponent waits under different neon.</p><div class="menu"><button class="btn primary" id="nextBtn">Next Fight</button><button class="btn" id="menuBtn">Main Menu</button></div></div>');
     $('nextBtn').onclick=storyCard;$('menuBtn').onclick=menu;return;
   }
 }else{
   const title=mode==='2p'?(playerWon?'Player 1 Wins':'Player 2 Wins'):playerWon?'VICTORY':'DEFEAT';
   fighterSay(playerWon?p1.def:p2.def,'win',playerWon?p2.def:p1.def);
   show('<div class="panel"><div class="result-banner">'+title+'</div><p class="quote">'+(playerWon?p1.def.name:p2.def.name)+': \u201c'+voiceLine(playerWon?p1.def:p2.def,'win',playerWon?p2.def:p1.def)+'\u201d</p><p class="story">'+p1.def.name+' ('+p1.def.style+') '+p1.wins+' — '+p2.wins+' '+p2.def.name+' ('+p2.def.style+')'+(lastXpNote?'<br>🥋 '+lastXpNote:'')+(save.unlockedGold&&save.wins===5?'<br>✨ Gold skin unlocked!':'')+'</p><div class="menu"><button class="btn primary" id="againBtn">Rematch</button><button class="btn" id="changeBtn">Change Fighter</button><button class="btn" id="shareBtn">📸 Share score card</button><button class="btn" id="menuBtn">Main Menu</button></div></div>');
 }
 const ab=$('againBtn');if(ab)ab.onclick=()=>{if(mode==='arcade'){arcadeStep=0;ladder=FIGHTERS.map((f,i)=>i).filter(i=>i!==selFighter).sort(()=>Math.random()-0.5).slice(0,6);storyCard();}else startMatch();};
 const cb=$('changeBtn');if(cb)cb.onclick=selectScreen;
 const sb=$('shareBtn');if(sb)sb.onclick=shareCard;
 $('menuBtn').onclick=menu;
}
function pauseScreen(){
 paused=true;
 show('<div class="panel"><h2>Paused</h2>'+(mode==='training'?'<h3>Move List — '+p1.def.name+' ('+movesetFor(p1.def).label+')</h3><p class="story">Every move is a different combination — no same-button cycling. Tap directions, then the button, within 0.9s (longest match wins; holding a direction counts). &rarr; = toward foe, &larr; = away (<kbd>A</kbd>/<kbd>D</kbd> or touch &#9664;&#9654;), &uarr; = depth-in (<kbd>Q</kbd> / touch IN), &darr; = depth-out (<kbd>E</kbd> / touch OUT). L = Light (<kbd>F</kbd>), H = Heavy (<kbd>G</kbd>), T = Throw (<kbd>T</kbd>). Neutral button = the plain L/H move, so release directions for it.</p><table class="moves"><tr><th>Input</th><th>Move</th><th>Type</th></tr>'+moveListFor(p1.def).map(m=>'<tr><td><b>'+m.input+'</b></td><td>'+m.name+'</td><td>'+m.type+'</td></tr>').join('')+'</table><h3>Frame Data</h3><table class="moves"><tr><th>Input</th><th>Move</th><th>Start</th><th>Active</th><th>Recover</th><th>Dmg</th><th>On Block</th></tr>'+frameData(p1.def).map(r=>'<tr><td><b>'+(r.input||'')+'</b></td><td>'+r.move+'</td><td>'+r.startup+'f</td><td>'+r.active+'f</td><td>'+r.recovery+'f</td><td>'+r.damage+'</td><td>'+r.onBlock+'</td></tr>').join('')+'</table><h3>Combo Trials ('+comboTrials(p1.def).length+') — '+p1.def.name+'</h3><p class="story">L=Light (F) &bull; H=Heavy (G) &bull; T=Throw (T, close). Land the full string for bonus damage (fusion combos are 5 inputs).</p><p class="story">'+comboTrials(p1.def).map(t=>(save.trialsDone[p1.def.id+':'+t.seq]?'✅ ':'🎯 ')+t.goal).join('<br>')+'<br>Throw: <kbd>T</kbd> (unblockable, close) &bull; Air/leaping move: its H input from the move list (hops in), or Heavy mid-jump; juggle airborne rivals &bull; Wake-up: on knockdown press Light=roll, Heavy=reversal, Block=guard.</p>':'')+(mode==='training'?'<table class="moves"><tr><th>Move</th><th>Input</th></tr><tr><td>Strafe / Sidestep depth / Jump / Block</td><td><kbd>A</kbd><kbd>D</kbd> / <kbd>Q</kbd><kbd>E</kbd> / <kbd>W</kbd> / <kbd>S</kbd></td></tr><tr><td>4D Dimension Shift (25 energy)</td><td><kbd>R</kbd></td></tr><tr><td>Camera orbit / zoom / reset</td><td>Drag / wheel / <kbd>C</kbd></td></tr><tr><td>Light / Heavy / Throw buttons (L/H/T in move list)</td><td><kbd>F</kbd> / <kbd>G</kbd> / <kbd>T</kbd> — tap directions first for combo moves</td></tr><tr><td>'+p1.def.special+' (50 energy)</td><td><kbd>H</kbd></td></tr>'+'</table>':'')+
 '<div class="row"><label>Graphics <select id="pauseQuality"><option value="auto"'+(save.quality==='auto'?' selected':'')+'>Auto ('+QUALITY[qualityTier()].label+')</option>'+Object.keys(QUALITY).map(k=>'<option value="'+k+'"'+(save.quality===k?' selected':'')+'>'+QUALITY[k].label+'</option>').join('')+'</select></label></div>'+
 '<div class="menu"><button class="btn primary" id="resumeBtn"><span>Resume</span></button><button class="btn" id="quitBtn"><span>Quit to Menu</span></button></div></div>');
 $('pauseQuality').onchange=e=>{save.quality=e.target.value;persist();applyQuality();buildArena();setModels();};
 $('resumeBtn').onclick=()=>{paused=false;hideScreen();};
 $('quitBtn').onclick=()=>{paused=false;menu();};
}
$('pauseBtn').onclick=()=>{if(phase==='fight'||phase==='intro')pauseScreen();};
addEventListener('keydown',e=>{
 keys[e.code]=true;
 if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space'].includes(e.code))e.preventDefault();
 if(e.code==='Escape'&&(phase==='fight'||phase==='intro')){paused?($('resumeBtn')&&$('resumeBtn').click()):pauseScreen();}
});
addEventListener('keyup',e=>keys[e.code]=false);
document.querySelectorAll('#touch button').forEach(b=>{
 const k=b.dataset.k;
 const on=e=>{e.preventDefault();touch[k]=true;b.classList.add('held');};
 const off=e=>{e.preventDefault();touch[k]=false;b.classList.remove('held');};
 b.addEventListener('pointerdown',on);b.addEventListener('pointerup',off);b.addEventListener('pointerleave',off);b.addEventListener('pointercancel',off);
});

function poseLerp(u,key,obj,prop,target,stiff,damp){
 // per-segment spring: hips/torso lead, forearms/shins/head lag and
 // overshoot — kinetic chain instead of one uniform mushy lerp.
 const id=key+prop;
 if(u.pose[id]===undefined){u.pose[id]=target;(u.poseVel=u.poseVel||{})[id]=0;}
 u.poseVel=u.poseVel||{};
 u.poseVel[id]=((u.poseVel[id]||0)+(target-u.pose[id])*(stiff||0.3))*(damp||0.58);
 u.pose[id]+=u.poseVel[id];obj[prop]=u.pose[id];
}

function applyMovePose(P,anim,ext,wind,pr,move){
 const e=ext,w=wind;const base=(move&&move.base)||anim;anim=base;
 switch(anim){
  case 'jab':P.aRx=-0.72+w*0.25-e*1.35;P.aRj=-1.08+e*1.0;P.torsoY=-e*0.55;P.torsoX=0.06+e*0.18;P.headX=e*0.1;break;
  case 'cross':P.aLx=-0.88+w*0.45-e*1.45;P.aLj=-0.95+e*0.9;P.torsoY=e*0.85;P.hipsZ=e*0.1;P.torsoX=0.06+e*0.24;break;
  case 'hook':P.aRx=-1.15;P.aRz=-0.42-e*0.9;P.aRj=-1.5+e*0.35;P.torsoY=-e*0.95;P.hipsZ=e*0.12;break;
  case 'uppercut':P.aLx=-0.5+w*0.5-e*1.9;P.aLj=-1.7+e*1.1;P.torsoX=0.3-e*0.35;P.torsoY=e*0.7;break;
  case 'overhand':P.aLx=-2.6*e-0.6;P.aLj=-0.5;P.torsoX=e*0.5;P.torsoY=e*0.8;P.headX=e*0.2;break;
  case 'bodyjab':P.aRx=-0.9-e*0.8;P.aRj=-0.6+e*0.4;P.torsoX=0.06+e*0.45;P.torsoY=-e*0.5;break;
  case 'elbow':P.aRx=-1.5;P.aRz=-1.2*e;P.aRj=-2.0;P.torsoY=-e*1.0;break;
  case 'spinelbow':P.torsoY=e*2.6;P.aRx=-1.5;P.aRj=-2.0;P.aLx=-1.2;break;
  case 'palm':P.aRx=-0.72-e*1.3;P.aRj=-0.15;P.torsoY=-e*0.6;P.aLx=-0.4;break;
  case 'chop':P.aRx=-2.7*e;P.aRz=-0.6*e;P.torsoX=e*0.35;break;
  case 'backfist':P.aRx=-1.4;P.aRz=1.1*e;P.torsoY=-e*1.1;break;
  case 'hammer':P.aLx=-2.9*e;P.aRx=-2.9*e;P.torsoX=e*0.55;P.headX=e*0.25;break;
  case 'claw':P.aRx=-0.7-e*1.2;P.aRz=-0.8*e;P.aLx=-0.9-e*0.9;P.torsoY=-e*0.7;break;
  case 'teep':P.lRx=-e*1.35;P.lRj=0.38-e*0.3;P.torsoX=-e*0.22;P.aLx=-0.85-e*0.5;break;
  case 'frontkick':P.lRx=w*0.35-e*1.7;P.lRj=0.9-e*0.85;P.torsoX=-e*0.18;P.aRx=-0.72+e*0.6;break;
  case 'roundhouse':P.lRx=-e*1.55;P.lRz=-e*0.85;P.lRj=0.25;P.torsoY=-e*1.0;P.torsoX=-e*0.28;P.aLx=-0.85-e*1.0;P.hipsZ=-e*0.14;break;
  case 'sidekick':P.lRx=-e*1.5;P.lRz=-e*0.5;P.torsoY=e*0.9;P.torsoX=-e*0.35;break;
  case 'backkick':P.torsoY=e*1.6;P.lRx=e*1.45;P.torsoX=e*0.4;break;
  case 'axekick':P.lRx=-e*2.5;P.lRj=0.1;P.torsoX=-e*0.4;P.aLx=-2.2*e;break;
  case 'spinkick':P.torsoY=e*2.8;P.lRx=-e*1.7;P.lRz=-e*0.7;P.aLx=-2.4*e;P.aRx=-0.4;break;
  case 'capkick':P.torsoX=e*0.55;P.aLx=-2.4*e;P.lRx=-e*1.8;P.lRz=-e*0.6;P.headX=e*0.3;break;
  case 'sweep':P.torsoX=e*0.5;P.lRx=-e*0.9;P.lRz=-e*1.1;P.aLx=-1.8*e;break;
  case 'knee':P.aLx=-1.6*e;P.aRx=-1.6*e;P.lRx=-e*1.45;P.lRj=1.5;P.torsoX=e*0.3;break;
  case 'clinch':P.aLx=-1.45*e-0.3;P.aRx=-1.45*e-0.3;P.aLj=-0.35;P.aRj=-0.35;P.torsoX=e*0.38;P.headX=e*0.2;break;
  case 'shoot':P.torsoX=e*0.75;P.aLx=-1.3*e;P.aRx=-1.3*e;P.lLx=0.7*e;P.lLj=0.9;break;
  case 'hipthrow':P.torsoY=e*1.5;P.torsoX=e*0.45;P.aLx=-1.6;P.aRx=-1.2;P.lLx=0.5*e;break;
  case 'suplex':P.torsoX=-e*0.75;P.aLx=-2.7*e;P.aRx=-2.7*e;P.headX=-e*0.4;P.lLj=0.8;break;
  case 'lock':P.aLx=-1.8*e;P.aRx=-1.4*e;P.torsoY=e*1.2;P.lRx=-e*1.1;P.lRj=1.2;break;
  case 'shoulder':P.torsoX=e*0.55;P.torsoY=e*0.7;P.aLx=0.4;P.aRx=0.4;P.headX=e*0.3;break;
  case 'stick':P.aRx=-2.5*e;P.aRz=-0.7*e;P.torsoY=-e*0.8;P.aLx=-0.6;break;
  case 'stickspin':P.torsoY=e*2.7;P.aRx=-1.8;P.aRz=-1.0;break;
  default:P.aRx=-0.72-e*1.3;P.aRj=-1.08+e;P.torsoY=-e*0.6;
 }
 // chamber the strike during anticipation, plant/load the support leg on extension
 const legMove=['teep','frontkick','roundhouse','sidekick','backkick','axekick','spinkick','capkick','sweep','knee'].includes(base);
 if(wind>0){if(legMove){P.lRj+=wind*0.85;P.lRx+=wind*0.25;}else{P.aLj-=wind*0.45;P.aRj-=wind*0.45;}P.torsoX+=wind*0.08;}
 if(ext>0){if(legMove){P.lLx-=0.18*ext;P.lLj+=0.4*ext;}else{P.lRx+=0.16*ext;P.lRj+=0.2*ext;P.lLx-=0.08*ext;P.lLj+=0.18*ext;}}
 if(move&&move.pose){const q=move.pose,sd=q.side||1;P.torsoY+=q.twist*e;P.torsoX+=q.crouch*e;P.headX+=(q.height>1.2?-0.12:q.height<0.6?0.22:0)*e;if(sd<0){P.aRx+=(P.aLx-P.aRx)*0.35*e;P.lRx+=(P.lLx-P.lRx)*0.3*e;}P.aRz-=q.arc*0.22*e;P.lRz-=q.arc*0.16*e;P.hipsZ+=sd*q.arc*0.08*e;if(q.spin)P.torsoY+=Math.sin(pr*Math.PI)*q.spin*0.012;}
}
function animateModel(model,f,t){
 if(!model)return;
 const u=model.userData; // per-segment spring blending (see poseLerp)
 model.position.x+=(f.x-model.position.x)*0.7;model.position.y=f.y;model.position.z+=((f.z||0)-model.position.z)*0.7;
 let targetYaw=f.yaw!=null?f.yaw:(f.facing>0?Math.PI/2:-Math.PI/2);
 let yawDiff=targetYaw-model.rotation.y;while(yawDiff>Math.PI)yawDiff-=Math.PI*2;while(yawDiff<-Math.PI)yawDiff+=Math.PI*2;
 model.rotation.y+=yawDiff*0.35;
 model.rotation.z+=(((f.sidestep||0)*-0.22)-model.rotation.z)*0.25; // sidestep lean into depth
 if(u.blob){u.blob.position.y=0.02-f.y;const bs=1-Math.min(0.45,f.y*0.22);u.blob.scale.set(bs,bs,1);u.blob.material.opacity=0.42-Math.min(0.25,f.y*0.14);}
 if(u.aura)u.aura.position.y=0.04-f.y*0.85;
 if(u.backEmblem)u.backEmblem.rotation.y=t*0.004;
 const breathe=Math.sin(t*0.005+f.walkPhase)*0.028;
 const fam=styleFamily(f.def);const stance=fam==='capoeira'?Math.sin(t*0.008)*0.09:fam==='grapple'?-0.12:fam==='boxing'?Math.abs(Math.sin(t*0.011))*0.05:0;
 u.hips.position.y=1.02+breathe+stance-(f.blocking?0.1:0)-(f.state==='down'?0.55:0);
 if(u.aura){u.aura.rotation.z=t*0.002;const pulse=1+Math.sin(t*0.008)*0.08+(f.energy>=50?0.22:0);u.aura.scale.set(pulse,pulse,1);u.aura.material.opacity=f.energy>=50?0.95:0.55;}
 if(u.emblem){u.emblem.rotation.y=t*0.004;u.emblem.position.y=0.52+Math.sin(t*0.006)*0.015;}
 // target pose (guard stance), then blend toward it
 const P={hipsZ:0,torsoX:0.06,torsoY:0,headX:0,headY:0,
  aLx:-0.88,aLz:0.42,aLj:-0.95,aRx:-0.72,aRz:-0.42,aRj:-1.08,
  lLx:0.3,lLz:0.12,lLj:0.28,lRx:-0.32,lRz:-0.12,lRj:0.38};
 const locoSpd=Math.max(f.locoSpeed||0,Math.hypot(f.vx||0,f.vz||0)*9);
 if(f.state==='walk'||locoSpd>0.5){
   // locomotion gait scaled by real speed: legs swing/lift, arms
   // counter-swing, hips roll+bob, lean into the movement direction
   const amp=clamp(locoSpd/3,0,1.15),sw=Math.sin(f.walkPhase),cw=Math.cos(f.walkPhase);
   const fwdN=f.state==='walk'?clamp((f.moveX||0)*f.fx+(f.moveZ||0)*f.fz,-1,1):0.35;
   const sideN=clamp(f.sidestep||0,-1,1),fwdF=Math.abs(fwdN)>0.15?fwdN:0.35;
   P.lLx=0.3+sw*0.78*amp*fwdF;P.lRx=-0.32-sw*0.78*amp*fwdF;
   P.lLz=0.12+sw*0.42*amp*sideN;P.lRz=-0.12-sw*0.42*amp*sideN;
   P.lLj=0.28+Math.max(0,-cw)*0.9*amp;P.lRj=0.38+Math.max(0,cw)*0.9*amp;
   P.aLx=-0.88-sw*0.36*amp;P.aRx=-0.72+sw*0.36*amp;
   P.aLj=-0.95-Math.max(0,sw)*0.25*amp;P.aRj=-1.08-Math.max(0,-sw)*0.25*amp;
   P.torsoX=0.06+0.12*amp*fwdN;P.torsoY=sw*0.17*amp;P.headY=-sw*0.1*amp;P.hipsZ=cw*0.1*amp;
   u.hips.position.y+=Math.abs(cw)*0.05*amp;
 }else if(f.state==='idle'&&phase==='fight'){
   // living guard: weight shift + guard bounce, never a frozen statue
   const bob=Math.sin(t*0.007+f.walkPhase);
   P.aLx+=bob*0.06;P.aRx-=bob*0.06;P.aLj+=bob*0.08;P.aRj-=bob*0.08;
   P.hipsZ=Math.sin(t*0.0035+f.walkPhase)*0.05;P.torsoY=Math.sin(t*0.0035+f.walkPhase)*0.06;
   u.hips.position.y+=Math.abs(Math.sin(t*0.007+f.walkPhase))*0.02;
 }
 if(f.y>0){P.lLx=-0.85;P.lLj=1.15;P.lRx=0.5;P.lRj=0.25;P.aLx=-2.3;P.aRx=-0.35;P.torsoX=-0.08;}
 if(f.blocking){P.aLx=-1.3;P.aRx=-1.3;P.aLz=0.12;P.aRz=-0.12;P.aLj=-0.22;P.aRj=-0.22;P.torsoX=0.2;P.headX=0.14;P.lLx-=0.15;P.lLj+=0.35;P.lRx+=0.1;P.lRj+=0.3;}
 if(f.state==='hit'){
   // directional reaction: snap recoil scaled by power, head snap on
   // high hits / torso fold on body hits, lateral roll, stagger legs,
   // overshoot recovery (hitReactionCurve)
   const ph=clamp(1-f.stateT/Math.max(f.hitDur||300,1),0,1);
   const k=hitReactionCurve(ph),powr=clamp(f.hitPower||1,0.4,1.6);
   const high=clamp(((f.hitHeight!=null?f.hitHeight:0.98)-0.3)/1.15,0,1),side=clamp(f.hitSide||0,-1,1);
   P.torsoX=(-0.52*high+0.3*(1-high))*k*powr;P.torsoY=-0.35*side*k;P.hipsZ=0.22*side*k*powr;
   P.headX=-(0.16+0.42*high)*k*powr;P.headY=-0.4*side*k;
   P.aLx=0.55*k*powr;P.aRx=0.55*k*powr;P.aLz=0.42+0.55*k;P.aRz=-0.42-0.55*k;
   P.aLj=-0.95+0.6*k;P.aRj=-1.08+0.6*k;
   P.lLx=0.3-0.3*k;P.lRx=-0.32+0.42*k;P.lLj=0.28+0.3*k;P.lRj=0.38+0.42*k;
   model.position.x+=-f.fx*0.07*k;model.position.z+=-f.fz*0.07*k;
   u.hips.position.y-=0.06*k*powr;
 }
 if(phase==='roundEnd'&&f.wins>0&&f.hp>0){ // victory pose
   P.aLx=-2.9;P.aRx=-2.9;P.aLj=-0.15;P.aRj=-0.15;P.torsoX=-0.12;P.headX=-0.2;u.hips.position.y+=Math.abs(Math.sin(t*0.01))*0.09;
 }
 if(phase==='intro'){const es=characterProfile(f.def).entranceStyle,et=Math.sin(t*0.012+f.walkPhase);
   if(es==='bounce'){u.hips.position.y+=Math.abs(et)*0.09;P.aLx=-1.1+et*0.5;P.aRx=-1.1-et*0.5;}
   else if(es==='spin'){model.rotation.y+=et*0.9;P.aLx=-2.4;P.aRx=-0.4;P.lRx=-0.9;}
   else if(es==='leap'){u.hips.position.y+=Math.abs(Math.sin(t*0.009))*0.22;P.aLx=-2.8;P.aRx=-2.8;P.lLx=-0.7;P.lRx=0.6;}
   else if(es==='salute'){P.aLx=-0.3;P.aRx=-2.6;P.torsoX=-0.05;P.headX=-0.15;}
   else if(es==='crouch'){u.hips.position.y-=0.18;P.torsoX=0.45;P.aLx=-1.5;P.aRx=-1.5;}
   else if(es==='stomp'){u.hips.position.y+=Math.abs(et)*0.05;P.aLx=0.3;P.aRx=0.3;P.aLz=0.9;P.aRz=-0.9;P.torsoX=0.22;}
   else if(es==='glide'){P.aLx=-0.5;P.aRx=-0.5;P.aLz=1.0;P.aRz=-1.0;P.torsoY=et*0.35;}
   else{P.aLx=-0.6+et*0.3;P.aRx=-0.6-et*0.3;P.torsoX=0.12;}
 }
 if(f.attack){
   const a=f.attack,total=a.atk.startup+a.atk.active+a.atk.recover;
   const pr=clamp(a.t/total,0,1);
   const curve=moveAnimCurve(pr,a.atk.startup/total,(a.atk.startup+a.atk.active)/total);
   const ext=curve.ext,wind=curve.wind; // anticipation -> snap -> follow-through -> settle
   model.position.x+=f.fx*ext*0.1;model.position.z+=f.fz*ext*0.1; // root lunge into the strike
   u.hips.position.y+=-wind*0.07+Math.max(0,ext)*0.025; // sink to load, rise through impact
   if(a.type==='special'&&f.def.specialType==='spin'){model.rotation.y+=(f.facing>0?1:-1)*pr*Math.PI*4;P.lRx=-1.6*ext;P.aLx=-2.5*ext;P.aRx=-2.5*ext;P.aLz=1.1*ext;P.aRz=-1.1*ext;}
   else if(a.type==='special'&&f.def.specialType==='slam'){P.aLx=-2.9*ext;P.aRx=-2.9*ext;P.torsoX=ext*0.55;P.headX=ext*0.3;}
   else applyMovePose(P,(a.move&&a.move.anim)||'jab',ext,wind,pr,a.move);
   // motion trails from striking limb
   u.trailT-=16;
   if(ext>0.45&&u.trailT<=0){u.trailT=42;trailGhost(f.x+f.fx*0.85,1.45+f.y,u.main,f.z+f.fz*0.85);}
 }
 poseLerp(u,'hips',u.hips.rotation,'z',P.hipsZ,0.32,0.56);
 poseLerp(u,'torso',u.torso.rotation,'x',P.torsoX,0.3,0.58);poseLerp(u,'torso',u.torso.rotation,'y',P.torsoY,0.3,0.58);
 poseLerp(u,'head',u.headG.rotation,'x',P.headX,0.2,0.55);poseLerp(u,'head',u.headG.rotation,'y',P.headY,0.2,0.55);
 poseLerp(u,'aL',u.armL.rotation,'x',P.aLx,0.26,0.55);poseLerp(u,'aL',u.armL.rotation,'z',P.aLz,0.26,0.55);poseLerp(u,'aLj',u.armL.userData.joint.rotation,'x',P.aLj,0.2,0.55);
 poseLerp(u,'aR',u.armR.rotation,'x',P.aRx,0.26,0.55);poseLerp(u,'aR',u.armR.rotation,'z',P.aRz,0.26,0.55);poseLerp(u,'aRj',u.armR.userData.joint.rotation,'x',P.aRj,0.2,0.55);
 poseLerp(u,'lL',u.legL.rotation,'x',P.lLx,0.28,0.55);poseLerp(u,'lL',u.legL.rotation,'z',P.lLz,0.28,0.55);poseLerp(u,'lLj',u.legL.userData.joint.rotation,'x',P.lLj,0.19,0.55);
 poseLerp(u,'lR',u.legR.rotation,'x',P.lRx,0.28,0.55);poseLerp(u,'lR',u.legR.rotation,'z',P.lRz,0.28,0.55);poseLerp(u,'lRj',u.legR.userData.joint.rotation,'x',P.lRj,0.19,0.55);
 // v6.1 live facial expression: blink, hit grimace, attack intensity, victory grin, KO
 if(u.faceParts){
   const fp=u.faceParts.profile;
   const blink=((t+((fp.jaw*997)|0))%3400)<110?0.12:1;
   const hit=f.state==='hit',win=phase==='roundEnd'&&f.wins>0&&f.hp>0,ko=f.ko||f.hp<=0;
   const browAng=hit?-0.85:ko?0.5:f.attack?-0.62:win?0.3:(fp.brow==='angled'?-0.5:fp.brow==='arched'?0.22:fp.expression==='scowl'?-0.55:-0.18);
   u.faceParts.brows.forEach((b,i)=>{b.rotation.z=(i?1:-1)*browAng;});
   u.faceParts.eyes.forEach(e=>{e.scale.y=(fp.eyes==='narrow'||fp.eyes==='hooded'?0.55:fp.eyes==='round'?1.05:0.85)*blink*(hit?0.45:ko?0.15:1);});
   if(u.faceParts.mouth){
     u.faceParts.mouth.scale.y=hit?2.1:win?1.7:f.attack?1.35:1;
     u.faceParts.mouth.rotation.z=hit?0.22:win?-0.1:fp.expression==='smirk'?0.16:0;
   }
 }
 // KO / knockdown fall, progressive
 const fallen=(f.state==='down'&&f.hp>0)||f.ko||f.hp<=0;
 u.koT=clamp(u.koT+(fallen?0.045:-0.09),0,1);
 const ease=u.koT*u.koT*(3-2*u.koT);
 model.rotation.x=-Math.PI/2*0.92*ease;
 if(fallen)model.position.y=0.24*ease+f.y;
 // hit flash (respect accessibility toggle)
 const flash=f.flash>0&&save.flash!==false;
 model.traverse(o=>{if(o.isMesh&&o.material.emissive&&o.userData._e===undefined)o.userData._e=o.material.emissive.getHex();});
 if(flash)model.traverse(o=>{if(o.isMesh&&o.material.emissive)o.material.emissive.setHex(0xffffff);});
 else model.traverse(o=>{if(o.isMesh&&o.userData._e!==undefined&&o.material.emissive)o.material.emissive.setHex(o.userData._e);});
}
let lastComboShown=0;
function updateHUD(){
 if(!p1||!p2)return;
 const hp1=clamp(p1.hp/p1.maxhp*100,0,100),hp2=clamp(p2.hp/p2.maxhp*100,0,100);
 $('p1hp').style.width=hp1+'%';$('p2hp').style.width=hp2+'%';
 $('p1ghost').style.width=hp1+'%';$('p2ghost').style.width=hp2+'%';
 $('p1en').style.width=p1.energy+'%';$('p2en').style.width=p2.energy+'%';
 $('p1en').classList.toggle('full',p1.energy>=50);$('p2en').classList.toggle('full',p2.energy>=50);
 const t=Math.max(0,Math.ceil(timeLeft));
 $('timer').textContent=t;$('timer').classList.toggle('danger',t<=10&&phase==='fight');
 $('roundLabel').textContent=mode==='survival'?('WAVE '+(survivalWave+1)):('ROUND '+round);
 const c=Math.max(p1.combo,p2.combo);
 const el=$('combo');
 if(c>=2&&phase==='fight'){
   el.innerHTML=c+' HIT<small>COMBO</small>';el.classList.remove('hidden');
   if(c!==lastComboShown){el.classList.remove('pop');void el.offsetWidth;el.classList.add('pop');lastComboShown=c;}
 }else{el.classList.add('hidden');lastComboShown=0;}
 const ib=$('inputBuffer');
 if(ib){
   const toks=recentDirTokens(p1).map(t=>DIR_ARROWS[t]).join(' ');
   const showMove=p1.lastMove&&simTime-(p1.lastMoveT||0)<1400;
   if(phase==='fight'&&(toks||showMove)){
     ib.innerHTML=(toks?('Input: '+toks):'')+(showMove?('<small>'+p1.lastInput+' — '+p1.lastMove.toUpperCase()+'</small>'):'');
     ib.classList.remove('hidden');
   }else ib.classList.add('hidden');
 }
}
function buildTesseract(){
 const g=new THREE.Group();
 const outer=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(2.5,2.5,2.5)),new THREE.LineBasicMaterial({color:0x2ee6ff,transparent:true,opacity:0.9,blending:THREE.AdditiveBlending}));
 const inner=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.35,1.35,1.35)),new THREE.LineBasicMaterial({color:0xff2e88,transparent:true,opacity:0.95,blending:THREE.AdditiveBlending}));
 const ring1=new THREE.Mesh(new THREE.TorusGeometry(1.75,0.035,8,64),new THREE.MeshBasicMaterial({color:0xc44dff,transparent:true,opacity:0.85,blending:THREE.AdditiveBlending,depthWrite:false}));
 const ring2=new THREE.Mesh(new THREE.TorusGeometry(2.05,0.028,8,64),new THREE.MeshBasicMaterial({color:0xffd94d,transparent:true,opacity:0.8,blending:THREE.AdditiveBlending,depthWrite:false}));
 ring1.rotation.x=Math.PI/2.4;ring2.rotation.y=Math.PI/2.6;
 g.add(outer,inner,ring1,ring2);g.userData={outer,inner,ring1,ring2};g.visible=false;scene.add(g);return g;
}
// camera orbit: drag to orbit, wheel/pinch buttons zoom, C resets
(()=>{const cv=$('game');let dragging=false,lx=0,ly=0;
 cv.addEventListener('pointerdown',e=>{dragging=true;lx=e.clientX;ly=e.clientY;});
 addEventListener('pointermove',e=>{if(!dragging)return;camManual+=(e.clientX-lx)*0.008;camPitch=clamp(camPitch+(e.clientY-ly)*0.004,0.12,0.85);lx=e.clientX;ly=e.clientY;});
 addEventListener('pointerup',()=>dragging=false);
 cv.addEventListener('wheel',e=>{e.preventDefault();camZoom=clamp(camZoom+(e.deltaY>0?0.08:-0.08),0.65,1.5);},{passive:false});
 addEventListener('keydown',e=>{if(e.code==='KeyC'){camManual=0;camZoom=1;camPitch=0.32;}});
})();
function loop(ts){
 requestAnimationFrame(loop);
 let dt=Math.min(50,ts-(lastTs||ts));lastTs=ts;if(hitStop>0){hitStop-=dt;dt*=0.08;}impactFlash=Math.max(0,impactFlash-dt);$('flashFx').style.opacity=(save.flash===false?0:clamp(impactFlash/160,0,0.55));document.body.classList.toggle('cinematic',finisher&&phase==='roundEnd');simTime+=dt;
 if(!paused){
  if(phase==='intro'){phaseT-=dt;if(phaseT<650&&phaseT+dt>=650)announce('FIGHT!',600);if(phaseT<=0){phase='fight';hideAnnounce();}}
  else if(phase==='fight'){
   if(p1.dimT>0)p1.dimT-=dt;if(p2.dimT>0)p2.dimT-=dt;
   const dimActive=p1.dimT>0||p2.dimT>0;
   if(mode!=='training')timeLeft-=dt/1000*(dimActive?0.55:1);
   aiTimer-=dt;
   if(aiTimer<=0){aiInput=aiThink(p2,p1,save.difficulty);aiTimer=110;
     // AI uses interactables: launch a nearby crate/barrel at range, avoid danger edge
     const nearProp=props.find(pr=>!pr.dead&&!pr.thrown&&dist3(pr,p2)<1.5);
     if(nearProp&&dist3(p1,p2)>3&&Math.random()<0.6)aiInput={light:true};
     if(radialDist(p2)>5.7)aiInput={left:p2.x>0.4,right:p2.x<-0.4,in:p2.z>0.4,out:p2.z<-0.4,world:true};
   }
   let in1=inputFor(1);const in2=inputFor(2);
   if(replayPlay){const ev=replayPlay.events.filter(e=>Math.abs(e.t-(simTime-replayPlay.start))<60);in1={};ev.forEach(e=>in1[e.k]=true);if(simTime-replayPlay.start>replayPlay.dur){replayPlay=null;announce('REPLAY END',800);}}
   else if(replayRec){['left','right','in','out','jump','block','light','heavy','special','throw','dimension'].forEach(k=>{if(in1[k]&&!replayRec._p?.[k])replayRec.events.push({t:Math.round(simTime-replayRec.t0),k});});replayRec._p=Object.assign({},in1);}
   updateFighter(p1,p2,in1,1,dt*timeScaleFor(p1,p2));
   updateFighter(p2,p1,in2,2,dt*timeScaleFor(p2,p1));
   const worldDt=dt*(dimActive?0.45:1);
   updateProjectiles(worldDt);updateProps(worldDt);
   if(mode==='training'){p1.hp=p1.maxhp;p2.hp=Math.max(1,p2.hp);if(p2.hp<=1)p2.hp=p2.maxhp;}
   const w=mode==='training'?null:roundWinner(p1,p2,timeLeft);
   if(w)endRound(w);
  }
  else if(phase==='roundEnd'){
   phaseT-=dt;
   updateFighter(p1,p2,{},1,dt);updateFighter(p2,p1,{},2,dt);updateProjectiles(dt);
   if(phaseT<=0){
     hideAnnounce();
     if(p1.wins>=2||p2.wins>=2)endMatch();
     else{round++;startRound();}
   }
  }
  // particles
  for(let i=particles.length-1;i>=0;i--){const pt=particles[i];pt.life-=dt;pt.mesh.position.x+=pt.vx*dt/1000;pt.mesh.position.y+=pt.vy*dt/1000;pt.mesh.position.z+=pt.vz*dt/1000;if(!pt.ring&&!pt.ghost)pt.vy-=7*dt/1000;pt.mesh.rotation.x+=dt*0.01;
   const lf=clamp(pt.life/(pt.maxLife||500),0,1);
   if(pt.ring){const sc=1+(1-lf)*(pt.big?9:5.5);pt.mesh.scale.set(sc,sc,1);pt.mesh.material.opacity=lf*0.9;}
   else if(pt.mesh.material.transparent)pt.mesh.material.opacity=lf*0.95;
   if(pt.life<=0){scene.remove(pt.mesh);if(pt.mesh.geometry)pt.mesh.geometry.dispose();particles.splice(i,1);}}
  ambientFx.forEach(fx=>{if(fx.kind==='lamp')fx.m.material.emissiveIntensity=0.7+Math.sin(simTime*0.01+fx.phase)*0.6;
   else if(fx.kind==='motes'){fx.m.rotation.y=simTime*0.00003;fx.m.position.y=Math.sin(simTime*0.0006)*0.35;}
   else if(fx.kind==='beam')fx.m.material.opacity=(Q().glow?0.15:0.07)+Math.sin(simTime*0.004+fx.phase)*0.045+((p1&&p1.dimT>0)||(p2&&p2.dimT>0)?0.12:0);
   else if(fx.kind==='jumbo'){fx.m.rotation.y=simTime*0.00045;fx.m.position.y=6.9+Math.sin(simTime*0.0012)*0.12;}
   else if(fx.kind==='holo'){fx.m.rotation.z=simTime*0.0006+fx.phase;fx.m.rotation.y=Math.sin(simTime*0.0008+fx.phase)*0.4;}});
  searchlights.forEach(sl=>{sl.m.rotation.z=Math.sin(simTime*0.00045+sl.phase)*0.55;sl.m.rotation.x=Math.cos(simTime*0.00035+sl.phase)*0.18;});
  spotL.target.position.set(p1?p1.x:0,1.2,p1?p1.z:0);spotR.target.position.set(p2?p2.x:0,1.2,p2?p2.z:0);
  shake=Math.max(0,shake-dt*0.00045);
 }
 if(p1&&p2){
   animateModel(model1,p1,simTime);animateModel(model2,p2,simTime+400);
   if(Q().props===2&&phase!=='menu'){
     if(!reflection1){reflection1=model1.clone();reflection2=model2.clone();[reflection1,reflection2].forEach(r=>{r.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.transparent=true;o.material.opacity=0.16;o.castShadow=false;o.receiveShadow=false;}});scene.add(r);});}
     [[reflection1,model1],[reflection2,model2]].forEach(([r,m])=>{r.position.set(m.position.x,-m.position.y-0.02,m.position.z);r.rotation.set(-m.rotation.x,m.rotation.y,m.rotation.z);r.scale.set(m.scale.x,-m.scale.y,m.scale.z);});
   }else if(reflection1){scene.remove(reflection1,reflection2);reflection1=reflection2=null;}
   // ---- v6 orbiting 3D camera: tracks perpendicular to the fight axis, drag to orbit ----
   const midX=(p1.x+p2.x)/2,midZ=((p1.z||0)+(p2.z||0))/2,dist=dist3(p1,p2);
   const dimOwner=p1.dimT>0?p1:(p2.dimT>0?p2:null);
   document.body.classList.toggle('dimension',!!dimOwner);
   if(!tesseract)tesseract=buildTesseract();
   if(dimOwner){tesseract.visible=true;tesseract.position.set(dimOwner.x,1.45+dimOwner.y,dimOwner.z);
     const u=tesseract.userData,tt=simTime*0.001;
     u.outer.rotation.set(tt*0.9,tt*1.25,tt*0.55);u.inner.rotation.set(-tt*1.6,tt*0.8,-tt*1.1);
     u.ring1.rotation.z=tt*2.1;u.ring2.rotation.x=tt*1.7;
     const pulse=1+Math.sin(simTime*0.012)*0.1;tesseract.scale.set(pulse,pulse,pulse);
     dimGhostT-=dt;if(dimGhostT<=0){dimGhostT=75;trailGhost(dimOwner.x,1.05,new THREE.Color(dimOwner.def.color).getHex(),dimOwner.z,true);
       const foe=dimOwner===p1?p2:p1;trailGhost(foe.x,1.05,0x8a93ff,foe.z,true);}
     rim.color.setHSL((simTime*0.00035)%1,0.95,0.6);rim2.color.setHSL((simTime*0.00035+0.5)%1,0.95,0.6);
   }else{tesseract.visible=false;rim.color.setHex(arena().neon);rim2.color.setHex(arena().accent);}
   let desiredAngle,radius,height,lookX=midX,lookZ=midZ;
   if(phase==='menu'||phase==='select'){camAngle+=dt*0.00011;desiredAngle=camAngle;radius=9.6;lookX=0;lookZ=0;}
   else if(finisher&&phase==='roundEnd'){const w=p1.wins>p2.wins?p1:p2;camAngle+=dt*0.00055;desiredAngle=camAngle;radius=5.8;lookX=w.x;lookZ=w.z;}
   else{const ax=p2.x-p1.x,az=(p2.z||0)-(p1.z||0);
     let cand=Math.atan2(-az,ax); // camera offset perpendicular to fight axis
     // choose the equivalent angle nearest current to avoid flips
     while(cand-camAngle>Math.PI)cand-=Math.PI*2;while(cand-camAngle<-Math.PI)cand+=Math.PI*2;
     if(Math.abs(cand+Math.PI-camAngle)<Math.abs(cand-camAngle))cand+=Math.PI;
     if(Math.abs(cand-Math.PI-camAngle)<Math.abs(cand-camAngle))cand-=Math.PI;
     desiredAngle=cand;
     const comboZoom=Math.max(p1.combo,p2.combo)>=3?1.3:0;
     radius=clamp(7.6+dist*0.72-comboZoom,7.4,12.6);
   }
   let angDiff=desiredAngle-camAngle;while(angDiff>Math.PI)angDiff-=Math.PI*2;while(angDiff<-Math.PI)angDiff+=Math.PI*2;
   camAngle+=angDiff*(phase==='menu'||phase==='select'||(finisher&&phase==='roundEnd')?1:0.028);
   camManual*=0.9985;
   const ang=camAngle+camManual+(dimOwner?Math.sin(simTime*0.0022)*0.16:0);
   const r=radius*camZoom;
   height=phase==='menu'||phase==='select'?3.5:clamp(r*Math.tan(camPitch),2.1,6.2);
   const tx=lookX+Math.sin(ang)*r,tz=lookZ+Math.cos(ang)*r;
   camera.position.x+=(tx-camera.position.x)*0.075;
   camera.position.z+=(tz-camera.position.z)*0.075;
   camera.position.y+=(height+Math.sin(simTime*0.0004)*0.1-camera.position.y)*0.075;
   if(shake&&save.shake!==false){camera.position.x+=(Math.random()-0.5)*shake;camera.position.y+=(Math.random()-0.5)*shake*0.7;}
   camera.lookAt(lookX,1.32,lookZ);
   const baseFov=innerWidth<innerHeight?62:46,targetFov=baseFov+(dimOwner?7:0);
   if(Math.abs(camera.fov-targetFov)>0.15){camera.fov+=(targetFov-camera.fov)*0.12;camera.updateProjectionMatrix();}
 }
 updateHUD();
 renderer.render(scene,camera);
}
const _demo=new URLSearchParams(location.search).get('demo');
if(_demo==='realistic')save.quality='ultra';
if(_demo==='fight'||_demo==='4d'||_demo==='realistic'){mode='versus';selArena=1;selFighter=0;selP2=4;buildArena();startMatch();phase='fight';hideAnnounce();
 p1.x=-1.7;p1.z=1.6;p2.x=1.7;p2.z=-1.6;p1.energy=80;p2.energy=40;camAngle=0.62;camManual=0;
 if(_demo==='realistic'){p1.x=-0.95;p1.z=0.55;p2.x=0.95;p2.z=-0.55;camZoom=0.58;camPitch=0.2;announce('ULTRA — HIGH-POLY REALISTIC',4000);}
 if(_demo==='4d'){activateDimension(p1);announce('4D DIMENSION SHIFT!',4000);}
 setModels();
}else menu();
requestAnimationFrame(loop);
if('serviceWorker' in navigator){navigator.serviceWorker.register('sw.js').catch(()=>{});}
