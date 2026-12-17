## 7.0.0 — High-Poly Realistic Characters
- New Ultra quality/LOD tier: 64-segment subdivided sculpted character meshes, 1024px PBR canvas textures (skin pores/contour, cloth weave/folds/stitching, denim, tattoo ink) with bump maps, MeshPhysicalMaterial clearcoat/sheen
- Sculpted anatomy: brow ridge/masseter, traps/lats/obliques/serratus/abs blocks, biceps/triceps/forearm flexors+extensors, quads/vastus/calves/soleus, neck tendons, veins
- Face detail overlay (pores, cheek contour, stubble/freckle/scar fields), eyelids, eye shine, lip volume; 140 strand-hair tubes on Ultra (72 High, 24 Medium, 0 Low)
- Fingers over gloves, tattoo sleeve + chest ink, sleeve/pants wrinkle rings, seam stitching, shoe tread blocks
- LOD presets Low/Medium/High/Ultra scale segments (12/24/40/64), texture size (256/512/1024/1024) and hair strands; Auto tier can select Ultra on strong devices; settings show character LOD
- `?demo=realistic` close-up Ultra demo for visual proof; preview render in `preview/preview-realistic.png`
- Honest limit: procedural Three.js — closer to Def Jam clarity, not mocap/hand-modelled assets

## 6.1.0 — Character Depth + Distinct Faces
- Distinguishable drawn faces (Def Jam direction): every fighter + boss has a hand-authored face profile — face shape, jaw/cheek width, brow style, eye shape/colour, nose, lips, hairstyle (braids/locs/afro/mohawk/bun/ponytail/headwrap/bald/...), facial hair (full beard/goatee/mustache/chinstrap/stubble/...), resting expression and a distinguishing mark (scar, freckles, mole, tattoo, gold tooth, earring, nose ring...); no two profiles match
- Illustrated SVG face portraits on select cards, preview, VS/story cards and HUD portraits (replacing emoji/initials); 3D models build the same features as geometry (cheekbones, chin, irises, nostrils, teeth, marks, hairstyles, facial hair)
- Live facial expressions in fight: blinking, hit grimace, attack intensity brows, victory grin, KO eyes
- Creator gains Face controls (shape/hairstyle/facial hair/expression/brows/eyes/nose/lips/mark), saved + share-coded with the fighter
- Honest limit: stylised procedural/drawn faces, not hand-modelled likenesses
- Every one of the 30 fighters + boss Obsidian now has authored detail: epithet, age/height/record, personality traits, backstory, motivation, weakness
- 15 mutual rivalries with written feud history (Warri vs Lagos, savate purist vs flamenco, judo vs glima, dambe vs Zulu stick...); story mode cards use the lore; VS screen flags RIVALRY MATCH
- Detailed 0-100 stats in character select: Power/Speed/Health/Technique/Defense/Stamina/Reach/Aggression/Heart
- Voice lines per fighter (intro/taunt/win/lose/special/rival-specific), spoken via speech synthesis with per-fighter pitch/rate; special-move and win lines announced in fight
- Signature entrances described on VS/story cards and animated in the round intro (bounce/spin/leap/salute/crouch/stomp/glide/stride by fighter)
- Custom fighters get a complete fallback profile
- Honest limit: voice is device speech synthesis, not recorded voice acting

## 6.0.0 — True 3D + 4D Dimension Shift
- Free 3D movement: fighters roam the full circular arena (x+z), Q/E or touch IN/OUT sidestep into/out of depth with lean + afterimage trails; attacks, throws, projectiles, props, pickups, body-push, hazards and environment slams all resolve in 3D distance/facing, so sidestepping genuinely evades linear attacks
- Orbiting camera: auto-tracks perpendicular to the fight axis (no flips), drag to orbit, wheel zoom, C resets; menu/select slow orbit, finisher orbit, combo zoom kept
- Arena depth: tiered steps, crowd barrier ring, closer ring-side crowd, speaker stacks, graffiti panels, overhead lighting truss + jumbotron, floating holo rings, outer ground plane
- Volumetric lighting: gradient light-beam cones from the truss with floor light pools, pulsing with the fight; shadows/ACES/rim/spotlights retained
- Detailed meshes: baggier streetwear proportions (Def Jam direction), hood/pocket/drawstrings, elbow/knee pads, shin guards, knuckles, wristbands, back emblem, chunky sneakers with laces, contact blob shadows that track jump height
- 4D Dimension Shift (R / touch 4D / P2 Enter, 25 energy, 3.2s): rival + projectiles + props + timer slow to ~1/3 while you speed up; rotating tesseract wireframe, chromatic arena hue shift, FOV warp, dimension overlay, ghost afterimages for both fighters. AI uses it and sidestep-evades
- Honest limit: still procedural Three.js meshes, not mocap/hand-modelled Def Jam assets; "4D" is a time/dimension gameplay effect, not literal 4D geometry

## 5.1.0
- Hybrid style fusion: when a learnt style reaches Level 2+, it fuses with the base style into a unique named style (e.g. Peek-a-Boo-Ginga Fusion; three families = Trinity, four+ = Circuit), renameable in the Creator
- Fused identity everywhere: blended stance, signature fused moves in the light/heavy/throw/air rotation (e.g. Jab into Ginga Step Kick), shown in character select, Creator and Dojo
- 4-6 five-input fusion combos whose move breakdown alternates between the fused families; prefixes never trigger early, so every fusion string is reachable

## 5.0.0
- Custom Fighter Creator expanded: choose any of 30 fighting styles (+Custom), skin tone, hair/outfit colours, emoji, 14 accessories, live 3D preview, edit/delete saved fighters, style move/combo preview
- Style Dojo: pick any fighter (custom or roster) and a style to learn; XP from wins (+60), losses (+25), KOs (+20), combos landed (+5), new trials (+10)
- 5 levels per learned style unlock that family's real moves into your rotation (light → heavy → throw/air → all) plus 2/4/6/9/12 hybrid combos on throw-opener strings; multiple styles can be learned (28 base + up to 12 per style)
- Progress persists per fighter, shown in character select, creator list and Dojo; learned moves/combos work in every mode and Training trials

## 4.1.0
- 28 combos per fighter (was 4): all 4-input strings over L=Light / H=Heavy / T=Throw-finisher, prefix-free so every string is reachable; signature combos kept first
- Expanded real move pools per style family (5 light / 5 heavy / 2 throws), per-fighter combo names + move-by-move breakdowns
- Character select shows combo count + first 6; full 28 in Training combo trials

## 4.0.0
- Def Jam-style graphics overhaul: proportioned tapered-limb rig, clothing/face detail, style stances
- Real fight moves per style family, distinct animation per move, 4 combos/fighter

# Changelog

## v2.0.0 — 2026-12-17
- Feel: hit-stop, impact flash frames, animation/position blending, synthesized impact/crowd sounds, announcer voice (speech synthesis, toggleable), original WebAudio stage music per city (toggleable), combo camera zoom, finisher cinematic orbit.
- Depth: throws/grapples (T / THROW, unblockable, knockdown), air attacks + juggle bonus, wake-up options (roll/reversal/guard), AI personalities per fighter (rushdown/turtle/counter/grappler/zoner/trickster/balanced), frame-data table + combo trials in Training (pause).
- Content: Story mode with per-fighter rival + cutscene cards, 8-fighter Tournament bracket, Survival endless with scaling + partial heal, boss fighter Obsidian (unlock: clear Arcade/Story, win Tournament, or 10 wins), 10 arenas (added Paris, Seoul, Mumbai, Cairo) with stage transitions on environment slams.
- Multiplayer/viral (async, honest): challenge codes (NFCH-), ghost replay codes (NFRP-, recorded P1 inputs), custom fighter creator + share codes (NFCF-, clamped/validated, checksum tamper-reject), async ranked ladder (Bronze→Neon Legend). Real-time online versus is NOT in this build — it needs a server/accounts; it is the next step, not faked.
- Money: 6 cosmetic skins unlock free by wins; supporter pack remains an honest placeholder, no checkout. Play still needs $25 dev account + private upload key.
- Tests: 15/15. APK/AAB 2.0.0 (dev-signed), itch zip refreshed.

## v1.0.0 — 2026-12-17
- Launch: 30 fighters/30 styles, 6 arenas, arcade/versus/training/local 2P, interactables, counter-hold, EX/special meter, finisher, PWA + APK + itch zip.

## v3.0.0 — Graphics & UI Overhaul (2026-12-17)
- Fighters: detailed procedural bodies — faces (eyes/brows/nose/mouth/ears), hair + accessories, open-jacket clothing layers with cloth texture, chest/pecs, belt+buckle, muscle proportions per build/style (grapplers bulkier, kickers longer legs), sleeved arms, detailed gloves with cuffs/thumbs, knee pads, detailed shoes, pulsing aura rings.
- Animation: pose blending/smoothing, idle breathing bounce, walk cycles with arm swing, anticipation wind-up, block/hit reactions, progressive KO fall, victory pose, motion trails from striking limbs.
- Lighting/materials: ACES tone mapping, sRGB, rim lights, tracking spotlights, floor glow, fog, reflective floor texture + mirrored fighter reflections (High), neon emissive accents.
- Arenas: textured reflective floor with centre logo, neon rings/halos, danger posts, textured skyline with lit windows, light pillars/beams, main sign + billboards, city-specific props (torii, Cristo, tuk-tuks, taxi, Eiffel, pyramids, hanok, rickshaw, danfo), sweeping searchlights, tiered animated crowd, dust motes.
- Effects: shaped impact sparks, shockwave rings, projectile core/halo/ring + trails, impact flash overlay, finisher cinematic letterbox.
- UI: AAA title screen with slanted neon menu, character select with large preview/stats/style/combos + hover preview, stage select cards, VS screen, HUD portraits + ghost damage bars + segmented meter + round label/pips + danger timer + pop combo counter, results banners, polished touch controls with labels/held state, transitions, focus-visible + reduced-motion support.
- Settings: graphics quality Low/Medium/High/Auto (auto-detects device), sound/music/announcer, accessibility screen-shake + impact-flash toggles. Quality also switchable from title and pause.
- All v2 systems kept: story, tournament, survival, boss, ranked, trials, codes, creator, skins, interactables, pickups, crowd meter.
- Tests: 16/16.
