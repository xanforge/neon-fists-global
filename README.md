# Neon Fists: Global

Original 3D arena fighting game by Blxkhearted Xvn. No copied characters, moves, names or assets — genre mechanics only.

**Play:** https://neon-fists-global.vercel.app

## v7.0.0 High-Poly Realistic Characters
Ultra LOD: 64-segment subdivided sculpted meshes, 1024px procedural PBR skin/cloth/denim/tattoo textures with bump maps, muscle anatomy (pecs/abs/obliques/lats/biceps/triceps/forearms/quads/calves), face contour/pore overlay, eyelids/lip volume, 140 strand-hair tubes, fingers, veins, tattoo sleeve/chest ink, cloth wrinkle rings/seam stitching, shoe tread. LOD quality: Low 12-seg/256px, Medium 24/512, High 40/1024/72 strands, Ultra 64/1024/140 strands (Auto picks by device). Visual proof: https://neon-fists-global.vercel.app/?demo=realistic and `preview/preview-realistic.png` (labelled preview render; headless WebGL screenshot blocked in sandbox). Honest limit: procedural Three.js, not mocap/hand-sculpted Def Jam assets.

## v6.1.0 Character Depth
All 30 fighters + Obsidian: backstory, personality, motivation, weakness, 15 mutual rivalries, detailed 9-stat profiles, spoken voice lines (intro/taunt/win/lose/special/rival) with per-fighter pitch/rate, and signature entrances animated in the intro. Story/VS/select screens surface the lore.

## v6.0.0 True 3D + 4D
Free sidestep depth movement (Q/E, touch IN/OUT) around the full circular arena, orbiting drag camera, volumetric light beams, tiered arena depth with barrier/speakers/truss/jumbotron, baggier streetwear meshes, and 4D Dimension Shift (R, 25 energy) that slows the rival/world while you speed up inside a rotating tesseract. See CHANGELOG.

## v2.0.0 highlights
- Hit-stop, impact frames, announcer + per-city synth stage music, combo camera zoom, finisher cinematic
- Throws, air combos/juggles, wake-up options, AI personalities, frame data + combo trials
- Story mode (rivalries), Tournament bracket, Survival endless, boss Obsidian, 10 arenas with stage transitions
- Async multiplayer: challenge codes, ghost replay codes, custom fighter creator/share codes, ranked ladder. Real-time online is next step (needs server/accounts) — not faked
- 6 skins unlock by wins; supporter pack honest placeholder

## Features
- Three.js WebGL 3D arenas (6 neon global stages), procedurally built high-poly realistic fighters (LOD-scaled) with distinct colours, builds, accessories and silhouettes, procedural punch/kick/block/special/KO animation, dynamic camera, shadows, neon rim lighting, hit particles and screen shake
- **30 fighters, 30 martial-arts styles** (boxing, muay thai, karate, taekwondo, capoeira, wrestling, judo, kung fu, krav maga, savate, dambe, silambam, kalaripayattu, pankration and more) across global cities, each with distinct stats, special move and **28 named combo strings**
- Combo-string system: 28 combos per fighter, 4-input strings over Light/Heavy/Throw-finisher (L/H/T), each with a real style-move breakdown; full list in Training trials
- Meter: EX dash strike at 25 energy, full special at 50 (projectile / dash / spin / slam by fighter)
- Counter-hold: perfectly timed block catches a strike and throws the attacker
- Interactables: breakable/launchable crates and barrels (AI uses them too), danger-zone arena edges, environment slams, health/energy/bling pickups, animated crowd with crowd-energy meter
- Non-graphic neon finisher presentation on match-winning KO
- Modes: Arcade ladder (6 fights, story cards, champion ending), Versus AI, Training (move list), Local 2P same keyboard; Easy/Normal/Hard
- Best-of-3 rounds, health/energy bars, combo counter, synthesized WebAudio SFX (no audio assets)
- Progression in localStorage: wins/KOs/best combo/arcade clears/fighters beaten, Gold skin unlock at 5 wins, shareable score card
- Touch controls + keyboard, responsive portrait/landscape, installable offline PWA
- Supporter pack is an honest waitlist placeholder — no checkout

## Controls
- P1: A/D strafe, Q/E sidestep in/out of depth, W jump, S block, F light, G heavy, H EX/special, T throw, R 4D Dimension Shift (25 energy). Drag orbit camera, wheel zoom, C reset. Wake-up: F roll / G reversal / S guard. Air: F/G mid-jump
- P2 (local): Arrow keys strafe/jump/block, [ ] sidestep, , light, . heavy, / EX/special, Shift throw, Enter 4D
- Touch: strafe + IN/OUT sidestep pad and LIGHT/HEAVY/BLK/SPECIAL/THROW/4D buttons

## Depth note (honest)
Fighters share a procedural humanoid rig with per-fighter build (slim/stocky/heavy/tall), colours, skin/hair, accessory (cap, mask, hood, headband, mohawk, ponytail, bun, beard, chain, armband, beads, braid) and style-flavoured heavy attacks (kick styles kick, others power-punch), plus fully distinct style/combo/special/stat data. They are not 30 hand-modelled unique meshes.

## Size
Web payload ~97 KB inline deploy + Three.js from CDN (655 KB, cached by service worker; local copy bundled in itch zip/APK for offline). itch zip ~195 KB compressed. APK ~206 KB.

## Develop
- `node tests/game.test.js` — combat/AI/combo/counter/hazard/EX tests
- Deploy: Vercel project `neon-fists-global` (inline files; Three.js via CDN with local fallback in itch/APK builds)
- itch.io package: `itch/neon-fists-global-web.zip` (index.html at root, playable in browser; suggested embed 960x540 landscape, fullscreen on)
- Android: `bash android/build-manual.sh` → `dist/neon-fists-global-2.0.0.apk` (dev signing; Play needs private upload key + $25 dev account)

## Integration point
Add to link page (alien-season repo, not edited here): "Neon Fists: Global — 3D arena fighter" → https://neon-fists-global.vercel.app

## v3.0.0 Graphics & UI Overhaul
Detailed procedural fighters (faces, hair, clothing layers, gloves/shoes, muscle proportions), blended articulated animation, ACES tone mapping + rim/spot lighting, reflective arena floors with mirrored reflections on High, city-specific arena props, tiered crowd, searchlights, particles/shockwaves/trails, finisher letterbox. AAA menus: title screen, character select with large preview, stage select, VS screen, portrait HUD with ghost bars, results banners, polished touch controls. Graphics quality Low/Medium/High/Auto in Settings (also title/pause) with screen-shake/flash accessibility toggles. Preview renders in `preview/` (stylised renders, not live screenshots).

## v4.0.0 Def Jam-style overhaul
Proportioned rigged fighters (tapered limbs, smaller heads, jacket/zipper/collar, abs, tattoo, watch, pants stripes/cuffs, detailed face/hair/accessories), style stances (boxing bounce, capoeira ginga, grappler crouch), real named moves per style family (jab/cross/hook/uppercut, teep/roundhouse/elbow/clinch knee, kizami/gyaku/mawashi, seoi-nage/suplex/double-leg, armada/queixada, palm/chop, stick strikes...) each with its own animation pose (wind-up → strike → recover, torso/hip twist), 4 combos per fighter with move-by-move breakdown in character select (expanded to 28 in v4.1.0), move name callouts on heavy/throw. Honest limit: still procedural Three.js, not mocap/hand-modelled Def Jam assets.

## v5.0.0 Custom Creator + Style Dojo
Create custom fighters in any of 30 styles with appearance options and live preview, then learn other styles in the Dojo: XP from fighting levels each style 1-5, unlocking its real moves and hybrid combos. Progress saved per fighter.

## v5.1.0 Hybrid Style Fusion
Combined learnt styles (Level 2+) fuse into a unique named hybrid style with blended stance, signature fused moves, and 5-input fusion combos alternating moves from each family. Custom hybrid name in the Creator.
