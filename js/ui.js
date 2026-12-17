// Neon Fists Global v6.1.0 — character depth: backstory/personality/rivalries/voice/entrances + true 3D + 4D — browser/UI/rendering (loaded after game.js logic)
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
const renderer=new THREE.WebGLRenderer({canvas:$('game'),antialias:true,powerPreference:'high-performance'});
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
function mat(color,rough,metal,emissive){return new THREE.MeshStandardMaterial({color,roughness:rough==null?0.65:rough,metalness:metal||0.05,emissive:emissive||0x000000,emissiveIntensity:emissive?0.9:0});}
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
 const upper=new THREE.Mesh(new THREE.CylinderGeometry(rad*0.82,rad*1.02,len*0.5,14),mat(upperColor,0.62));
 upper.position.y=-len*0.25;upper.castShadow=true;g.add(upper);
 const delt=new THREE.Mesh(new THREE.SphereGeometry(rad*1.02,16,12),mat(upperColor,0.6));
 delt.position.y=-len*0.05;delt.scale.set(1,1.25,1);delt.castShadow=true;g.add(delt);
 const joint=new THREE.Group();joint.position.y=-len*0.5;g.add(joint);
 const elbow=new THREE.Mesh(new THREE.SphereGeometry(rad*0.78,14,10),mat(skin||lowerColor,0.6));
 elbow.castShadow=true;joint.add(elbow);
 const lower=new THREE.Mesh(new THREE.CylinderGeometry(rad*0.52,rad*0.78,len*0.5,14),mat(lowerColor,0.62));
 lower.position.y=-len*0.25;lower.castShadow=true;joint.add(lower);
 const calf=new THREE.Mesh(new THREE.SphereGeometry(rad*0.82,14,10),mat(lowerColor,0.6));
 calf.position.set(0,-len*0.16,-rad*0.35);calf.scale.set(0.9,1.4,0.9);joint.add(calf);
 g.userData.joint=joint;return g;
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
 const cloth=new THREE.MeshStandardMaterial({map:clothTexture(mainCss,'#101024',def.name[0]),roughness:0.68,metalness:0.06});
 const hips=new THREE.Group();hips.position.y=1.04;g.add(hips);
 // shorts / pelvis with side stripes
 const pelvis=new THREE.Mesh(new THREE.CapsuleGeometry(0.225*bulk,0.18,6,16),mat(dark,0.7));
 pelvis.scale.set(1.15,0.82,0.85);pelvis.castShadow=true;hips.add(pelvis);
 [-1,1].forEach(side=>{const stripe=box(0.07,0.3,0.3,main,side*0.3*bulk,-0.05,0,main);hips.add(stripe);});
 const torso=new THREE.Group();torso.position.y=0.13;hips.add(torso);
 // tapered torso: abdomen + chest + pecs + open jacket panels
 const abdomen=new THREE.Mesh(new THREE.CylinderGeometry(0.2*bulk,0.155*bulk,0.42,16),mat(skin,0.58));
 abdomen.position.y=0.24;abdomen.scale.set(1.12,1,0.74);abdomen.castShadow=true;torso.add(abdomen);
 const chest=new THREE.Mesh(new THREE.CylinderGeometry(0.265*bulk,0.19*bulk,0.52,18),cloth);
 chest.position.y=0.56;chest.scale.set(1.28,1,0.76);chest.castShadow=true;torso.add(chest);
 [-1,1].forEach(side=>{
   const pec=new THREE.Mesh(new THREE.SphereGeometry(0.125*bulk,16,12),mat(skin,0.55));
   pec.position.set(side*0.13*bulk,0.6,0.17);pec.scale.set(1.2,0.8,0.5);torso.add(pec);
   const panel=box(0.2*bulk,0.62,0.07,darker,side*0.27*bulk,0.42,0.19);
   panel.rotation.z=side*-0.16;panel.rotation.y=side*0.35;torso.add(panel);
   const shoulder=new THREE.Mesh(new THREE.SphereGeometry(0.135*bulk,16,12),mat(main,0.5,0.12,main));
   shoulder.position.set(side*0.37*bulk,0.76,0);shoulder.castShadow=true;torso.add(shoulder);
 });
 const emblem=new THREE.Mesh(new THREE.OctahedronGeometry(0.11),mat(0xffffff,0.25,0.2,main));
 emblem.position.set(0,0.52,0.3);torso.add(emblem);
 const belt=box(0.52*bulk,0.12,0.38,gold?0xfff2b0:0x101024,0,0.05,0,gold?0xffd94d:0);torso.add(belt);
 const buckle=box(0.16,0.1,0.05,0xffd94d,0,0.05,0.2,0xffd94d);torso.add(buckle);
 // neck + detailed head/face
 const neck=new THREE.Mesh(new THREE.CylinderGeometry(0.1,0.13,0.22,12),mat(skin,0.6));
 neck.position.y=0.9;torso.add(neck);
 const headG=new THREE.Group();headG.position.y=1.08;torso.add(headG);
 const head=new THREE.Mesh(new THREE.SphereGeometry(0.195,28,22),mat(skin,0.5));
 head.scale.set(0.9,1.12,0.96);head.castShadow=true;headG.add(head);
 const jaw=new THREE.Mesh(new THREE.SphereGeometry(0.135,18,14),mat(skin,0.55));
 jaw.position.set(0,-0.12,0.04);jaw.scale.set(0.95,0.75,0.9);headG.add(jaw);
 [-1,1].forEach(side=>{
   const ear=new THREE.Mesh(new THREE.SphereGeometry(0.055,10,8),mat(skin,0.6));
   ear.position.set(side*0.175,0,0);headG.add(ear);
   const eye=new THREE.Mesh(new THREE.SphereGeometry(0.032,10,8),mat(0xffffff,0.25,0,main));
   eye.position.set(side*0.07,0.03,0.172);headG.add(eye);
   const pupil=new THREE.Mesh(new THREE.SphereGeometry(0.016,8,8),mat(0x05050d,0.3));
   pupil.position.set(side*0.07,0.03,0.198);headG.add(pupil);
   const brow=box(0.085,0.022,0.03,0x140d08,side*0.075,0.09,0.18);
   brow.rotation.z=side*-0.28;headG.add(brow);
 });
 const nose=new THREE.Mesh(new THREE.ConeGeometry(0.045,0.11,10),mat(skin,0.55));
 nose.position.set(0,-0.03,0.19);nose.rotation.x=Math.PI/2.3;headG.add(nose);
 const mouth=box(0.09,0.024,0.03,0x5e2430,0,-0.125,0.165);headG.add(mouth);
 const hair=new THREE.Mesh(new THREE.SphereGeometry(0.208,24,16,0,Math.PI*2,0,Math.PI*0.58),mat(hairC,0.82));
 hair.position.set(0,0.045,-0.015);hair.scale.set(0.96,1,1);headG.add(hair);
 const acc=def.accessory;
 if(acc==='cap'){const c=new THREE.Mesh(new THREE.SphereGeometry(0.26,20,12,0,Math.PI*2,0,Math.PI*0.5),mat(main,0.6));c.position.y=0.07;headG.add(c);const brim=box(0.4,0.045,0.32,main,0,0.1,0.34,main);brim.rotation.x=0.12;headG.add(brim);}
 else if(acc==='headband'||acc==='beads'){const b=new THREE.Mesh(new THREE.TorusGeometry(0.245,0.05,10,28),mat(main,0.4,0.05,main));b.rotation.x=Math.PI/2;b.position.y=0.11;headG.add(b);[-0.1,0.1].forEach(x=>{const tail=box(0.07,0.34,0.03,main,x,-0.08,-0.25,main);tail.rotation.x=0.3;headG.add(tail);});}
 else if(acc==='mask'){const m=new THREE.Mesh(new THREE.SphereGeometry(0.255,24,18,0,Math.PI*2,0,Math.PI*0.92),mat(main,0.45,0.15,main));m.scale.set(0.94,1.06,0.98);headG.add(m);[-1,1].forEach(side=>{const e=new THREE.Mesh(new THREE.SphereGeometry(0.04,10,8),mat(0xffffff,0.2,0,0xffffff));e.position.set(side*0.09,0.04,0.235);headG.add(e);});}
 else if(acc==='hood'){const h=new THREE.Mesh(new THREE.ConeGeometry(0.38,0.68,20,1,true),new THREE.MeshStandardMaterial({color:darker,roughness:0.85,side:THREE.DoubleSide}));h.position.y=0.17;headG.add(h);}
 else if(acc==='mohawk'){for(let i=0;i<5;i++){const spike=new THREE.Mesh(new THREE.ConeGeometry(0.07,0.34-i*0.03,8),mat(main,0.6,0,main));spike.position.set(0,0.36,-0.18+i*0.1);spike.rotation.x=-0.25+i*0.12;headG.add(spike);}}
 else if(acc==='ponytail'||acc==='braid'){const p=new THREE.Mesh(new THREE.CapsuleGeometry(0.075,0.48,5,10),mat(hairC,0.82));p.position.set(0,-0.16,-0.28);p.rotation.x=0.32;headG.add(p);const tie=new THREE.Mesh(new THREE.TorusGeometry(0.07,0.025,8,16),mat(main,0.4,0,main));tie.position.set(0,0.12,-0.24);headG.add(tie);}
 else if(acc==='bun'){const b=new THREE.Mesh(new THREE.SphereGeometry(0.14,16,12),mat(hairC,0.82));b.position.set(0,0.32,-0.09);headG.add(b);}
 else if(acc==='beard'){const bd=new THREE.Mesh(new THREE.CapsuleGeometry(0.16,0.2,5,14),mat(0x1a1208,0.9));bd.position.set(0,-0.2,0.13);bd.scale.set(1.05,1,0.7);headG.add(bd);}
 if(acc==='chain'||acc==='gloves'||acc==='armband'){const ch=new THREE.Mesh(new THREE.TorusGeometry(0.21,0.035,10,28),mat(0xffd94d,0.22,0.85,0xffd94d));ch.position.y=0.72;ch.rotation.x=1.25;torso.add(ch);const pendant=new THREE.Mesh(new THREE.OctahedronGeometry(0.07),mat(0xffd94d,0.2,0.8,0xffd94d));pendant.position.set(0,0.55,0.3);torso.add(pendant);}
 // arms: sleeved upper, skin forearm, detailed gloves with cuff + thumb
 const armL=limb(main,skin,armLen,0.11*bulk,skin),armR=limb(main,skin,armLen,0.11*bulk,skin);
 armL.position.set(-0.38*bulk,0.74,0);armR.position.set(0.38*bulk,0.74,0);torso.add(armL,armR);
 [armL,armR].forEach((a,idx)=>{
   const glove=new THREE.Group();glove.position.y=-0.44;
   const fist=new THREE.Mesh(new THREE.SphereGeometry(0.125,18,14),mat(main,0.42,0.12,main));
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
 const blob=new THREE.Mesh(new THREE.CircleGeometry(0.55,28),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:0.42,depthWrite:false}));
 blob.rotation.x=-Math.PI/2;blob.position.y=0.02;g.add(blob);
 // aura ring + soft blob shadow catcher accent
 const aura=new THREE.Mesh(new THREE.TorusGeometry(0.62,0.035,8,48),new THREE.MeshBasicMaterial({color:main,transparent:true,opacity:0.65,blending:THREE.AdditiveBlending,depthWrite:false}));
 aura.rotation.x=Math.PI/2;aura.position.y=0.04;g.add(aura);
 g.scale.setScalar(scale);
 g.userData={hips,torso,headG,armL,armR,legL,legR,main,def,aura,emblem,blob,backEmblem,pose:{},koT:0,trailT:0};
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
 stopMusic();show('<div class="panel title-panel"><div class="logo">NEON FISTS<span class="global">GLOBAL</span></div><div class="tag">v6.0 &bull; TRUE 3D + 4D Dimension Shift &bull; Def Jam-style Arena Fighter &bull; 28+ combos &bull; Custom Creator + Style Dojo &bull; 30 Fighters + Boss</div>'+
 '<div class="menu"><button class="btn primary" id="mArcade"><span>🏆 Arcade Ladder</span></button><button class="btn" id="mStory"><span>🎬 Story Mode</span></button><button class="btn" id="mTourney"><span>🏟️ Tournament (8)</span></button><button class="btn" id="mSurvival"><span>🌊 Survival Endless</span></button><button class="btn" id="mRanked"><span>📈 Ranked (Async Ladder)</span></button><button class="btn" id="mVersus"><span>⚔️ Versus AI</span></button><button class="btn" id="mTrain"><span>🥋 Training + Trials</span></button><button class="btn" id="mCreator"><span>⭐ Custom Fighter Creator</span></button><button class="btn" id="mDojo"><span>🥋 Style Dojo — Learn Other Styles</span></button><button class="btn" id="mCodes"><span>🔑 Challenge / Replay Codes</span></button><button class="btn" id="m2p"><span>👥 Local 2P (keyboard)</span></button></div>'+
 '<div class="row"><label>Difficulty <select id="diffSel">'+Object.keys(DIFF).map(k=>'<option value="'+k+'"'+(save.difficulty===k?' selected':'')+'>'+DIFF[k].label+'</option>').join('')+'</select></label>'+
 '<label>Graphics <select id="qualitySel"><option value="auto"'+(save.quality==='auto'?' selected':'')+'>Auto ('+QUALITY[qualityTier()].label+')</option>'+Object.keys(QUALITY).map(k=>'<option value="'+k+'"'+(save.quality===k?' selected':'')+'>'+QUALITY[k].label+'</option>').join('')+'</select></label>'+
 '<button class="btn small" id="mSettings"><span>⚙️ Settings</span></button><button class="btn small" id="mStats"><span>Stats &amp; Unlocks</span></button><button class="btn small" id="mSupport"><span>💛 Support the Dev</span></button></div>'+
 '<p class="small-note">30 fighters, 30 styles, unique combo strings. Best of 3 rounds.<br>P1: <kbd>A</kbd><kbd>D</kbd> strafe <kbd>Q</kbd>/<kbd>E</kbd> sidestep in/out of depth <kbd>W</kbd> jump <kbd>S</kbd> block <kbd>F</kbd> light <kbd>G</kbd> heavy <kbd>H</kbd> special <kbd>T</kbd> throw <kbd>R</kbd> 4D Dimension Shift (25 energy, slows rival). Drag to orbit camera, wheel zoom, <kbd>C</kbd> reset. Touch on mobile.<br>Chain Light/Heavy in your fighter\'s combo sequence for bonus damage. Special at 25 energy = EX dash strike, 50 = full special. Perfectly timed block = counter hold. Watch danger zones, break crates/barrels into opponents, grab pickups, feed the crowd.<br>Wins '+save.wins+' &bull; KOs '+save.kos+' &bull; Best combo '+save.bestCombo+(save.unlockedGold?' &bull; ✨ Gold skin unlocked':'')+'<br>A Blxkhearted Xvn game.</p></div>');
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
 '<p class="story"><b>Graphics quality</b> — Auto detects your device. High adds reflections, denser crowd, glow and particles; Low keeps 60fps on weaker phones.</p>'+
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
 const emojiOpts=['⭐','🔥','⚡','👑','🐉','🦁','💀','🌙','☀️','🎭'].map(e=>'<option'+(ed&&ed.emoji===e?' selected':'')+'>'+e+'</option>').join('');
 show('<div class="panel"><h2>⭐ Custom Fighter Creator</h2><p class="story">'+(ed?'Editing <b>'+ed.name+'</b>. ':'Build your own fighter, choose any of 30 fighting styles, save them to the roster, then take them to the <b>Style Dojo</b> to learn other styles and unlock hybrid moves/combos. ')+'Live preview behind this panel. Stats clamped for balance.</p>'+
 '<div class="row"><label>Name <input id="cfName" maxlength="18" value="'+(ed?ed.name:'Nova')+'"></label><label>City <input id="cfCity" maxlength="20" value="'+(ed?ed.city:'Warri')+'"></label><label>Emoji <select id="cfEmoji">'+emojiOpts+'</select></label></div>'+
 '<div class="row"><label>Fighting Style <select id="cfStyle">'+styleOpts+'</select></label>'+
 '<label>Special <input id="cfSpecial" maxlength="24" value="'+(ed?ed.special:'Nova Burst')+'"></label><label>Type <select id="cfType">'+['dash','projectile','spin','slam'].map(t=>'<option'+(ed&&ed.specialType===t?' selected':'')+'>'+t+'</option>').join('')+'</select></label></div>'+
 '<div class="row"><label>Hybrid style name (optional, once styles fuse at Lv2+) <input id="cfHybrid" maxlength="32" placeholder="auto-generated" value="'+(ed&&ed.hybridName?ed.hybridName:'')+'"></label></div>'+
 '<p class="small-note" id="cfStyleInfo"></p>'+
 '<div class="row"><label>Outfit <input type="color" id="cfColor" value="'+(ed?ed.color:'#ff2e88')+'"></label><label>Hair <input type="color" id="cfHair" value="'+(ed?ed.hair:'#ff2e88')+'"></label><label>Skin tone <select id="cfSkin">'+skinOpts+'</select></label><label>Build <select id="cfBuild">'+['slim','stocky','heavy','tall'].map(b=>'<option'+((ed?ed.build:'stocky')===b?' selected':'')+'>'+b+'</option>').join('')+'</select></label>'+
 '<label>Accessory <select id="cfAcc">'+accOpts+'</select></label></div>'+
 '<div class="row"><label>HP <input type="range" id="cfHp" min="80" max="135" value="'+(ed?ed.hp:105)+'"></label><label>Speed <input type="range" id="cfSpeed" min="24" max="42" value="'+(ed?Math.round(ed.speed*10):32)+'"></label><label>Power <input type="range" id="cfPower" min="80" max="135" value="'+(ed?Math.round(ed.power*100):105)+'"></label></div>'+
 '<div class="row"><button class="btn primary" id="cfSave">'+(ed?'Save Changes':'Save to Roster')+'</button><button class="btn" id="cfShare">Copy Share Code</button><button class="btn" id="cfDojo">🥋 Style Dojo</button>'+(ed?'<button class="btn small" id="cfDelete">🗑 Delete</button>':'')+'<button class="btn small" id="backBtn">Back</button></div>'+
 '<p class="small-note" id="cfMsg"></p>'+
 (customs.length?'<p class="story"><b>Saved custom fighters ('+customs.length+'):</b><br>'+customs.map((c,i)=>{const pr=progressFor(c.id);const learned=Object.keys(STYLE_MOVES).filter(k=>styleLevel((withProgress(c).learned||{})[k]||0)>0&&k!==styleFamily(c)).map(k=>STYLE_MOVES[k].label.split(' ')[0]+' Lv'+styleLevel(withProgress(c).learned[k])).join(', ');return c.emoji+' <b>'+c.name+'</b> — '+c.style+(learned?' + '+learned:'')+(pr.focus?' (learning '+STYLE_MOVES[pr.focus].label+')':'')+' <button class="btn small" data-edit="'+i+'">Edit</button>';}).join('<br>')+'</p>':'<p class="small-note">No custom fighters yet. Import codes in Challenge / Replay Codes.</p>')+
 '</div>');
 const build=()=>validateCustomFighter({name:$('cfName').value,city:$('cfCity').value,style:$('cfStyle').value,special:$('cfSpecial').value,specialType:$('cfType').value,color:$('cfColor').value,hair:$('cfHair').value,skin:$('cfSkin').value,emoji:$('cfEmoji').value,build:$('cfBuild').value,accessory:$('cfAcc').value,hp:+$('cfHp').value,speed:+$('cfSpeed').value/10,power:+$('cfPower').value/100,learned:ed?ed.learned:{},hybridName:$('cfHybrid')?$('cfHybrid').value:''});
 const refresh=()=>{const f=build();if(!f)return;const ms=movesetFor(withProgress(f));$('cfStyleInfo').innerHTML='<b>'+f.style+'</b> ('+ms.label+')'+(ms.hybrid?' 🧬 <b>FUSED STYLE: '+ms.hybrid.name+'</b> = '+ms.hybrid.labels.join(' + ')+' — +'+ms.fusionCombos+' fusion combos (5 inputs), signature fused moves in rotation.':'')+' — stance: <i>'+ms.stance+'</i><br>Moves: '+ms.light.map(m=>m[0]).join(', ')+' / '+ms.heavy.map(m=>m[0]).join(', ')+'<br>'+ms.combos.length+' combos. Learn other styles in the Dojo to add hybrid moves + combos.';
  p1=makeFighter(f,-2.2,1,1.35);if(!p2)p2=makeFighter(FIGHTERS[4],2.2,-1,-1.35);setModels();};
 ['cfName','cfCity','cfStyle','cfHybrid','cfSpecial','cfType','cfColor','cfHair','cfSkin','cfBuild','cfAcc','cfEmoji','cfHp','cfSpeed','cfPower'].forEach(id=>{$(id).addEventListener('input',refresh);$(id).addEventListener('change',refresh);});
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
 return '<button class="card'+(selected?' sel':'')+'" data-fighter="'+i+'" style="--pc:'+f.color+'" aria-label="'+f.name+', '+f.style+'"><div class="face">'+f.emoji+'</div><h3>'+f.name+'</h3><p><b>'+f.city+'</b></p><p style="color:'+f.color+';font-weight:800">'+f.style+'</p></button>';
}
function fighterPreview(f){
 return '<div class="preview" style="--pc:'+f.color+'" data-initial="'+f.name[0]+'"><div class="face">'+f.emoji+'</div><h3>'+f.name+'</h3><div class="sub">'+f.city+' &bull; '+f.style+'</div>'+
 (()=>{const d=detailedStats(f);return statBar('Power '+d.power,d.power,100)+statBar('Speed '+d.speed,d.speed,100)+statBar('Health '+d.health,d.health,100)+statBar('Technique '+d.technique,d.technique,100)+statBar('Defense '+d.defense,d.defense,100)+statBar('Stamina '+d.stamina,d.stamina,100)+statBar('Reach '+d.reach,d.reach,100)+statBar('Aggression '+d.aggression,d.aggression,100)+statBar('Heart '+d.heart,d.heart,100);})()+
 (()=>{const ms=movesetFor(f);return '<p>AI personality: <b>'+PERSONALITIES[personalityFor(f)].label+'</b> &bull; Stance: <i>'+ms.stance+'</i><br>Special: <b>'+f.special+'</b> ('+f.specialType+')<br><b>Real moves:</b> '+ms.light.map(m=>m[0]).join(', ')+' / '+ms.heavy.map(m=>m[0]).join(', ')+'<br>Throw: '+ms.throw[0][0]+(ms.hybrid?'<br>🧬 <b>Fused style: '+ms.hybrid.name+'</b> ('+ms.hybrid.labels.join(' + ')+') &bull; +'+ms.fusionCombos+' fusion combos':'')+(ms.learnedCombos?'<br>🥋 Learned hybrid combos: <b>+'+ms.learnedCombos+'</b>':'')+(f.focusStyle?'<br>🎯 Learning: <b>'+STYLE_MOVES[f.focusStyle].label+'</b> (XP from fights)':'')+'<br><b>Combos ('+ms.combos.length+'):</b> L=Light H=Heavy T=Throw<br>'+ms.combos.slice(0,6).map(c=>'<b>'+c.seq+'</b> '+c.name+(c.moves?'<br><small>'+c.moves+'</small>':'')).join('<br>')+'<br><small>+ '+(ms.combos.length-6)+' more — full list in Training (pause)</small>'+'</p>'+(()=>{const pr=characterProfile(f);const rv=pr.rival?FIGHTERS.find(x=>x.id===pr.rival):null;return '<div class="lore"><p class="quote">\u201c'+voiceLine(f,'intro')+'\u201d</p><p><b>'+pr.epithet+'</b> &bull; Age '+pr.age+' &bull; '+pr.height+' &bull; Record '+pr.record+'<br><b>Personality:</b> '+pr.traits+'<br>'+pr.backstory+'<br><b>Motivation:</b> '+pr.motivation+'<br><b>Weakness:</b> '+pr.weakness+(rv?'<br><b>Rival:</b> '+rv.name+' ('+rv.city+', '+rv.style+') — '+pr.rivalry:'')+'<br><b>Entrance:</b> '+pr.entrance+'<br><b>Voice lines:</b> Taunt \u201c'+pr.voice.taunt+'\u201d &bull; Win \u201c'+pr.voice.win+'\u201d &bull; Special \u201c'+pr.voice.special+'\u201d</p></div>';})()+'</div>';})();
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
 '<div class="vs-layout"><div class="vs-card" style="--pc:'+a.color+'"><div class="face">'+a.emoji+'</div><h3>'+a.name+'</h3><p><i>'+pa.epithet+'</i></p><p>'+a.city+' &bull; '+a.style+' &bull; '+pa.record+'</p><p>Special: <b>'+a.special+'</b></p><p class="quote">\u201c'+voiceLine(a,'intro',b)+'\u201d</p><p><small>Entrance: '+pa.entrance+'</small></p></div>'+
 '<div class="vs-badge">VS</div>'+
 '<div class="vs-card right" style="--pc:'+b.color+'"><div class="face">'+b.emoji+'</div><h3>'+b.name+'</h3><p><i>'+pb.epithet+'</i></p><p>'+b.city+' &bull; '+b.style+' &bull; '+pb.record+'</p><p>Special: <b>'+b.special+'</b></p><p class="quote">\u201c'+voiceLine(b,'intro',a)+'\u201d</p><p><small>Entrance: '+pb.entrance+'</small></p></div></div>'+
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
 '<div class="vs-layout"><div class="vs-card" style="--pc:'+me.color+'"><div class="face">'+me.emoji+'</div><h3>'+me.name+'</h3><p>'+me.city+' &bull; '+me.style+'</p></div>'+
 '<div class="vs-badge">VS</div>'+
 '<div class="vs-card right" style="--pc:'+opp.color+'"><div class="face">'+opp.emoji+'</div><h3>'+opp.name+'</h3><p>'+opp.city+' &bull; '+opp.style+'</p><p>Special: <b>'+opp.special+'</b> &bull; Combos: '+movesetFor(opp).combos.length+' strings'+'</p></div></div>'+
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
 pp1.style.setProperty('--pc',p1.def.color);pp1.querySelector('span').textContent=p1.def.name[0];
 pp2.style.setProperty('--pc',p2.def.color);pp2.querySelector('span').textContent=p2.def.name[0];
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
function startAttack(f,foe,type){
 const inputType=type;
 if(f.y>0.15&&(type==='light'||type==='heavy'))type='air';
 const atk=ATTACKS[type];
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
 f.moveIdx=(f.moveIdx||0)+1;f.attack={type,t:0,atk,move:moveFor(f.def,type==='ex'?'heavy':type,f.moveIdx)};f.hitDone=false;f.state='attack';if(type==='heavy'||type==='throw')announce(f.attack.move.name.toUpperCase(),520);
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
 if(inRange3D(att,def,a.atk.range)&&Math.abs(def.y-att.y)<1.4){
   att.hitDone=true;
   // DOA-style counter hold: perfectly timed block catches the strike
   if(isCounterHold(def,simTime)&&a.type!=='special'){
     def.hp=Math.max(1,def.hp);att.hp=Math.max(0,att.hp-8*def.def.power);
     att.vx=-att.fx*0.34;att.vz=-att.fz*0.34;att.state='hit';att.stateT=520;att.attack=null;att.combo=0;
     def.energy=clamp(def.energy+18,0,100);crowdEnergy=clamp(crowdEnergy+22,0,100);
     burst(def.x,1.6,0xffd94d,26,def.z);announce('COUNTER HOLD!',800);sfx('combo');shake=Math.max(shake,0.14);
     att.hitDone=true;return;
   }
   if(def.exArmour>0&&a.type==='light'){burst(def.x,1.5,0x2ea6ff,8,def.z);att.hitDone=true;return;}
   const envSlam=radialDist(def)>5.4&&(a.type==='heavy'||a.type==='special'||a.type==='ex');
   const res=applyHit(att,def,a.atk,{dmgMul:(att===p2&&mode!=='2p'&&mode!=='training'?DIFF[save.difficulty].dmg:1)*(envSlam?1.45:1),comboBonus:!!att.pendingCombo});
   if(envSlam&&res.hit&&!res.blocked){announce('ENVIRONMENT SLAM!',750);burst(def.x,1.2,arena().neon,30,def.z);}
   if(res.hit){
     burst(def.x,1.45+def.y,new THREE.Color(att.def.color).getHex(),res.blocked?6:20,def.z);if(!res.blocked&&(a.type==='heavy'||a.type==='special'||a.type==='throw'||a.type==='ex'))shockwave(def.x,1.45+def.y,new THREE.Color(att.def.color).getHex(),a.type==='special',def.z);if(!res.blocked){hitStop=Math.max(hitStop,a.type==='heavy'||a.type==='special'||a.type==='throw'?95:45);impactFlash=90;noiseBurst(0.12,a.type==='light'?0.08:0.16,800);if(res.juggle)announce('JUGGLE!',550);if(res.thrown)announce('THROW!',650);if(envSlam&&!transitioned){transitioned=true;setTimeout(()=>announce('STAGE TRANSITION → '+transitionName(arena()).toUpperCase(),1100),800);selArena=(selArena+1)%ARENAS.length;buildArena();setModels();}}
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
       f.x+=mx*sp*dts;f.z+=mz*sp*dts;f.walkPhase+=dt*0.02;f.state=f.y>0?'air':'walk';
       f.sidestep=(mx*f.fz-mz*f.fx);f.moveX=mx;f.moveZ=mz;
       if(sidestepping&&Math.random()<0.35)trailGhost(f.x,1.0,new THREE.Color(f.def.color).getHex(),f.z,true);
     }else{f.sidestep=0;f.moveX=0;f.moveZ=0;if(f.y===0)f.state=f.blocking?'block':'idle';}
     if(pressed(who,inp,'jump')&&f.y===0&&!f.blocking){f.vy=0.17;f.y=0.01;sfx('jump');}
     if(f.state==='down'&&f.down<=250){
       if(pressed(who,inp,'light')){f.down=0;f.state='idle';f.vx=-f.fx*0.28;f.vz=-f.fz*0.28;announce('WAKE-UP ROLL!',500);}
       else if(pressed(who,inp,'heavy')){f.down=0;f.state='idle';startAttack(f,foe,'heavy');announce('WAKE-UP REVERSAL!',550);}
       else if(pressed(who,inp,'block')){f.down=0;f.state='idle';announce('WAKE-UP GUARD!',500);}
     }
     else if(pressed(who,inp,'throw')&&f.y===0)startAttack(f,foe,'throw');
     else if(pressed(who,inp,'light'))startAttack(f,foe,'light');
     else if(pressed(who,inp,'heavy'))startAttack(f,foe,'heavy');
     else if(pressed(who,inp,'special'))startAttack(f,foe,'special');
   }
 }
 if(f.attack){
   f.attack.t+=dt;
   resolveAttack(f,foe);
   if(f.attack.t>=f.attack.atk.startup+f.attack.atk.active+f.attack.atk.recover){f.attack=null;if(f.state==='attack')f.state='idle';}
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
 show('<div class="panel"><h2>Paused</h2>'+(mode==='training'?'<h3>Frame Data</h3><table class="moves"><tr><th>Move</th><th>Start</th><th>Active</th><th>Recover</th><th>Dmg</th><th>On Block</th></tr>'+frameData().map(r=>'<tr><td>'+r.move+'</td><td>'+r.startup+'f</td><td>'+r.active+'f</td><td>'+r.recovery+'f</td><td>'+r.damage+'</td><td>'+r.onBlock+'</td></tr>').join('')+'</table><h3>Combo Trials ('+comboTrials(p1.def).length+') — '+p1.def.name+'</h3><p class="story">L=Light (F) &bull; H=Heavy (G) &bull; T=Throw (T, close). Land the full string for bonus damage (fusion combos are 5 inputs).</p><p class="story">'+comboTrials(p1.def).map(t=>(save.trialsDone[p1.def.id+':'+t.seq]?'✅ ':'🎯 ')+t.goal).join('<br>')+'<br>Throw: <kbd>T</kbd> (unblockable, close) &bull; Air attack: Light/Heavy mid-jump, juggle airborne rivals &bull; Wake-up: on knockdown press Light=roll, Heavy=reversal, Block=guard.</p>':'')+(mode==='training'?'<table class="moves"><tr><th>Move</th><th>Input</th></tr><tr><td>Strafe / Sidestep depth / Jump / Block</td><td><kbd>A</kbd><kbd>D</kbd> / <kbd>Q</kbd><kbd>E</kbd> / <kbd>W</kbd> / <kbd>S</kbd></td></tr><tr><td>4D Dimension Shift (25 energy)</td><td><kbd>R</kbd></td></tr><tr><td>Camera orbit / zoom / reset</td><td>Drag / wheel / <kbd>C</kbd></td></tr><tr><td>Light / Heavy</td><td><kbd>F</kbd> / <kbd>G</kbd></td></tr><tr><td>'+p1.def.special+' (50 energy)</td><td><kbd>H</kbd></td></tr>'+'</table>':'')+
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

function poseLerp(u,key,obj,prop,target,k){const id=key+prop;if(u.pose[id]===undefined)u.pose[id]=target;u.pose[id]+=(target-u.pose[id])*k;obj[prop]=u.pose[id];}

function applyMovePose(P,anim,ext,wind,pr){
 const e=ext,w=wind;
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
}
function animateModel(model,f,t){
 if(!model)return;
 const u=model.userData,k=0.42; // pose smoothing / animation blending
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
 if(f.state==='walk'){
   const sw=Math.sin(f.walkPhase*2.3);
   P.lLx=sw*0.8;P.lRx=-sw*0.8;P.lLj=0.3+Math.max(0,-sw)*0.7;P.lRj=0.3+Math.max(0,sw)*0.7;
   P.aLx=-0.85-sw*0.38;P.aRx=-0.85+sw*0.38;P.torsoX=0.14;P.torsoY=sw*0.14;P.headY=sw*0.08;
 }
 if(f.y>0){P.lLx=-0.85;P.lLj=1.15;P.lRx=0.5;P.lRj=0.25;P.aLx=-2.3;P.aRx=-0.35;P.torsoX=-0.08;}
 if(f.blocking){P.aLx=-1.3;P.aRx=-1.3;P.aLz=0.12;P.aRz=-0.12;P.aLj=-0.22;P.aRj=-0.22;P.torsoX=0.2;P.headX=0.14;}
 if(f.state==='hit'){P.torsoX=-0.46;P.headX=-0.44;P.aLx=0.55;P.aRx=0.55;P.aLz=0.8;P.aRz=-0.8;model.position.x+=-f.fx*0.05;model.position.z+=-f.fz*0.05;}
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
   const pr=clamp(a.t/total,0,1),ext=Math.sin(Math.min(1,pr*1.65)*Math.PI);
   const wind=pr<0.28?Math.sin(pr/0.28*Math.PI*0.5):0; // anticipation wind-up
   if(a.type==='special'&&f.def.specialType==='spin'){model.rotation.y+=(f.facing>0?1:-1)*pr*Math.PI*4;P.lRx=-1.6*ext;P.aLx=-2.5*ext;P.aRx=-2.5*ext;P.aLz=1.1*ext;P.aRz=-1.1*ext;}
   else if(a.type==='special'&&f.def.specialType==='slam'){P.aLx=-2.9*ext;P.aRx=-2.9*ext;P.torsoX=ext*0.55;P.headX=ext*0.3;}
   else applyMovePose(P,(a.move&&a.move.anim)||'jab',ext,wind,pr);
   // motion trails from striking limb
   u.trailT-=16;
   if(ext>0.45&&u.trailT<=0){u.trailT=42;trailGhost(f.x+f.fx*0.85,1.45+f.y,u.main,f.z+f.fz*0.85);}
 }
 poseLerp(u,'hips',u.hips.rotation,'z',P.hipsZ,k);
 poseLerp(u,'torso',u.torso.rotation,'x',P.torsoX,k);poseLerp(u,'torso',u.torso.rotation,'y',P.torsoY,k);
 poseLerp(u,'head',u.headG.rotation,'x',P.headX,k);poseLerp(u,'head',u.headG.rotation,'y',P.headY,k);
 poseLerp(u,'aL',u.armL.rotation,'x',P.aLx,k);poseLerp(u,'aL',u.armL.rotation,'z',P.aLz,k);poseLerp(u,'aLj',u.armL.userData.joint.rotation,'x',P.aLj,k);
 poseLerp(u,'aR',u.armR.rotation,'x',P.aRx,k);poseLerp(u,'aR',u.armR.rotation,'z',P.aRz,k);poseLerp(u,'aRj',u.armR.userData.joint.rotation,'x',P.aRj,k);
 poseLerp(u,'lL',u.legL.rotation,'x',P.lLx,k);poseLerp(u,'lL',u.legL.rotation,'z',P.lLz,k);poseLerp(u,'lLj',u.legL.userData.joint.rotation,'x',P.lLj,k);
 poseLerp(u,'lR',u.legR.rotation,'x',P.lRx,k);poseLerp(u,'lR',u.legR.rotation,'z',P.lRz,k);poseLerp(u,'lRj',u.legR.userData.joint.rotation,'x',P.lRj,k);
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
if(_demo==='fight'||_demo==='4d'){mode='versus';selArena=1;selFighter=0;selP2=4;buildArena();startMatch();phase='fight';hideAnnounce();
 p1.x=-1.7;p1.z=1.6;p2.x=1.7;p2.z=-1.6;p1.energy=80;p2.energy=40;camAngle=0.62;camManual=0;
 if(_demo==='4d'){activateDimension(p1);announce('4D DIMENSION SHIFT!',4000);}
 setModels();
}else menu();
requestAnimationFrame(loop);
if('serviceWorker' in navigator){navigator.serviceWorker.register('sw.js').catch(()=>{});}
