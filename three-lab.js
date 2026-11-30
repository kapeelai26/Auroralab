/* Aurora Lab V11 — interactive 3D science workbench (Three.js). */
import * as THREE from 'three';
import { OrbitControls } from '/vendor/three/examples/jsm/controls/OrbitControls.js';

(() => {
  const host = document.getElementById('labScene');
  if (!host) return;

  const state = { id: null, visual: null, title: '', values: {}, hasRun: false, connected: [], switchClosed: false, mode: 'series', reagents: {sample:false,indicator:false}, filterStages:{gravel:false,sand:false,charcoal:false,poured:false} };
  const colors = { navy: 0x172b45, board: 0x263c57, steel: 0x9fb4ca, cyan: 0x64d8f1, gold: 0xffd36d, red: 0xf07870, blue: 0x6c9fe8, green: 0x78d7a2, purple: 0xb58aff };
  const mats = {
    board: new THREE.MeshStandardMaterial({ color: colors.board, roughness: .76, metalness: .12 }),
    wood: new THREE.MeshStandardMaterial({ color: 0xb77a4c, roughness: .78 }),
    metal: new THREE.MeshStandardMaterial({ color: 0xa9bdce, roughness: .28, metalness: .78 }),
    darkMetal: new THREE.MeshStandardMaterial({ color: 0x3e5268, roughness: .34, metalness: .7 }),
    copper: new THREE.MeshStandardMaterial({ color: 0xc77a4a, roughness: .32, metalness: .76 }),
    gold: new THREE.MeshStandardMaterial({ color: colors.gold, emissive: 0x6b4510, emissiveIntensity: .25, roughness: .3 }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0x9bdcf4, transparent: true, opacity: .27, roughness: .1, metalness: .05, transmission: .35, thickness: .4 }),
    water: new THREE.MeshPhysicalMaterial({ color: 0x299bd1, transparent: true, opacity: .6, roughness: .18, metalness: .05 }),
    red: new THREE.MeshStandardMaterial({ color: colors.red, roughness: .38, metalness: .15 }),
    blue: new THREE.MeshStandardMaterial({ color: colors.blue, roughness: .38, metalness: .15 }),
    green: new THREE.MeshStandardMaterial({ color: colors.green, roughness: .4 }),
    purple: new THREE.MeshStandardMaterial({ color: colors.purple, roughness: .42 }),
    white: new THREE.MeshStandardMaterial({ color: 0xe8f0f8, roughness: .46 }),
    black: new THREE.MeshStandardMaterial({ color: 0x182333, roughness: .55 })
  };

  let renderer, scene, camera, orbit, mount, canvas, modelRoot, activeModel = {};
  let raycaster, pointer, dragPlane, movingPart = null, selectedPart = null, moveMode = true;
  let pickMeshes = [], cableRecords = [], electronMeshes = [], animationItems = [], partMap = new Map();
  let selectedInfo, objectSelect, moveButton, demoButton, runState, resizeObserver, lastFrame = 0, motionStart = 0;
  const savedPositions = new Map();
  let dragOffset = new THREE.Vector3();
  const baselinePositions = new Map();
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

  function init() {
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;
      scene = new THREE.Scene();
      scene.background = new THREE.Color(0x101c31);
      scene.fog = new THREE.Fog(0x101c31, 12, 23);
      camera = new THREE.PerspectiveCamera(42, 1, .1, 70);
      camera.position.set(6.5, 6.1, 7.8);
      orbit = new OrbitControls(camera, renderer.domElement);
      orbit.target.set(0, .7, 0);
      orbit.enableDamping = true;
      orbit.dampingFactor = .055;
      orbit.minDistance = 4.8;
      orbit.maxDistance = 15;
      orbit.maxPolarAngle = Math.PI * .48;
      orbit.update();
      raycaster = new THREE.Raycaster();
      pointer = new THREE.Vector2();
      dragPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -.18);
      addRoom();
      renderer.domElement.setAttribute('aria-label', 'Interactive 3D science laboratory. Drag an apparatus to move it; drag empty space to rotate the view; use the mouse wheel to zoom.');
      renderer.domElement.tabIndex = 0;
      renderer.domElement.className = 'three-lab-canvas'; renderer.domElement.style.touchAction='none';
      renderer.domElement.addEventListener('pointerdown', onPointerDown, true);
      renderer.domElement.addEventListener('pointermove', onPointerMove, true);
      renderer.domElement.addEventListener('pointerup', onPointerUp, true);
      renderer.domElement.addEventListener('pointercancel', onPointerUp, true);
      renderer.domElement.addEventListener('click', onCanvasClick);
      renderer.domElement.addEventListener('keydown', onCanvasKeyDown);
      document.addEventListener('aurora:scene-updated', onSceneUpdate);
      document.addEventListener('aurora:3d-auto-run', () => document.dispatchEvent(new CustomEvent('aurora:3d-request-circuit-demo')));
      window.addEventListener('resize', resize);
      animate(0);
    } catch (error) {
      console.warn('Aurora 3D workbench could not start:', error);
      host.insertAdjacentHTML('afterbegin', '<div class="three-fallback-note">3D mode is unavailable in this browser. The standard experiment view is still available below.</div>');
    }
  }

  function addRoom() {
    const hemi = new THREE.HemisphereLight(0xc9e8ff, 0x263347, 2.0); scene.add(hemi);
    const key = new THREE.DirectionalLight(0xffe8c2, 3.1); key.position.set(-4, 9, 6); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.camera.left = -8; key.shadow.camera.right = 8; key.shadow.camera.top = 8; key.shadow.camera.bottom = -8; scene.add(key);
    const rim = new THREE.PointLight(0x51c9f2, 35, 18); rim.position.set(4, 4, -4); scene.add(rim);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshStandardMaterial({ color: 0x111d30, roughness: .94 })); floor.rotation.x = -Math.PI / 2; floor.position.y = -.22; floor.receiveShadow = true; scene.add(floor);
    const board = new THREE.Mesh(new THREE.BoxGeometry(8.1, .24, 4.25), new THREE.MeshStandardMaterial({ color: 0x334b66, roughness: .45, metalness: .22 })); board.position.y = -.02; board.receiveShadow = true; board.castShadow = true; scene.add(board);
    const top = new THREE.Mesh(new THREE.BoxGeometry(7.95, .04, 4.1), new THREE.MeshStandardMaterial({ color: 0x1b2b42, roughness: .62 })); top.position.y = .12; top.receiveShadow = true; scene.add(top);
    const grid = new THREE.GridHelper(7.8, 26, 0x42617f, 0x30475f); grid.position.y = .145; grid.material.transparent = true; grid.material.opacity = .32; scene.add(grid);
    const edgeMat = new THREE.MeshStandardMaterial({ color: 0x5d7894, metalness: .5, roughness: .35 });
    for (const [x,z] of [[0,-2.12],[0,2.12],[-4.02,0],[4.02,0]]) { const rail = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(x) ? .08 : 8.12, .08, Math.abs(z) ? .08 : 4.28), edgeMat); rail.position.set(x,.04,z); scene.add(rail); }
    const feetMat = new THREE.MeshStandardMaterial({ color: 0x182638, metalness: .6, roughness: .4 });
    for (const x of [-3.35,3.35]) for (const z of [-1.7,1.7]) { const foot = new THREE.Mesh(new THREE.CylinderGeometry(.16,.2,.46,16), feetMat); foot.position.set(x,-.31,z); scene.add(foot); }
  }

  function ensureMount() {
    if (mount && mount.isConnected) return;
    mount = document.createElement('div'); mount.className = 'three-lab-mount';
    mount.innerHTML = `<div class="three-lab-toolbar"><div class="three-toolbar-title"><b>◈ 3D LAB WORKBENCH</b><small>Drag equipment to move · Drag empty bench to rotate · Scroll to zoom · Q/E rotate selected object</small></div><div class="three-toolbar-actions"><button type="button" data-action="move" aria-pressed="true">↔ Move objects: ON</button><button type="button" data-action="view">⟳ Reset view</button><button type="button" data-action="top">▦ Top view</button><button type="button" data-action="reset">↺ Reset layout</button></div></div><div class="three-circuit-controls hidden" data-circuit-controls aria-label="Circuit wiring controls"></div><div class="three-lab-bottom"><div class="three-selected-info" aria-live="polite"><b data-selected-title>Choose an apparatus</b><span data-selected-description>Rotate the bench and tap any part to inspect it.</span><button type="button" data-part-action hidden>Use selected equipment</button></div><div class="three-object-nudger"><label>Selected part<select data-object-select aria-label="Select a part to move"></select></label><div class="three-nudge-buttons"><button type="button" data-nudge="left" aria-label="Move left">←</button><button type="button" data-nudge="up" aria-label="Move forward">↑</button><button type="button" data-nudge="down" aria-label="Move backward">↓</button><button type="button" data-nudge="right" aria-label="Move right">→</button><button type="button" data-rotate="left" aria-label="Rotate selected object left">⟲</button><button type="button" data-rotate="right" aria-label="Rotate selected object right">⟳</button></div></div><div class="three-run-state" aria-live="polite">🧪 <span data-run-state>Ready to explore</span></div></div>`;
    host.appendChild(mount);
    canvas = renderer.domElement; mount.insertBefore(canvas, mount.children[1] || null);
    selectedInfo = mount.querySelector('.three-selected-info'); objectSelect = mount.querySelector('[data-object-select]'); moveButton = mount.querySelector('[data-action="move"]'); demoButton = null; runState = mount.querySelector('[data-run-state]');
    moveButton.setAttribute('aria-pressed',String(moveMode));moveButton.textContent=moveMode?'✓ Move objects: ON':'↔ Move objects: OFF';mount.classList.toggle('moving-mode',moveMode);orbit.enabled=true;
    mount.querySelectorAll('[data-action]').forEach(button => button.addEventListener('click', () => {
      const action = button.dataset.action;
      if (action === 'move') { moveMode = !moveMode; orbit.enabled = true; button.setAttribute('aria-pressed', String(moveMode)); button.textContent = moveMode ? '✓ Move objects: ON' : '↔ Move objects: OFF'; mount.classList.toggle('moving-mode', moveMode); }
      if (action === 'view') resetView();
      if (action === 'top') { camera.position.set(0, 11.5, .01); orbit.target.set(0,.35,0); orbit.update(); }
      if (action === 'reset') resetLayout();
    }));
    objectSelect.addEventListener('change', () => selectPart(partMap.get(objectSelect.value)));
    mount.querySelector('[data-circuit-controls]').addEventListener('click', event => { const wire=event.target.closest('[data-wire]'); if(wire)document.dispatchEvent(new CustomEvent('aurora:3d-wire-toggle',{detail:{wire:wire.dataset.wire}})); const sw=event.target.closest('[data-switch]'); if(sw)document.dispatchEvent(new CustomEvent('aurora:3d-switch-toggle',{detail:{closed:sw.dataset.switch==='close'}})); });
    mount.querySelectorAll('[data-nudge]').forEach(button => button.addEventListener('click', () => nudgeSelected(button.dataset.nudge)));
    mount.querySelectorAll('[data-rotate]').forEach(button => button.addEventListener('click', () => rotateSelected(button.dataset.rotate)));
    if(!resizeObserver){resizeObserver = new ResizeObserver(resize); resizeObserver.observe(host);} resize();
    host.classList.add('has-three-lab');
  }

  function resize() {
    if (!renderer || !camera) return;
    const width = Math.max(1, host.clientWidth || 700), height = Math.max(320, host.clientHeight || 470);
    renderer.setSize(width, height, false); camera.aspect = width / height; camera.updateProjectionMatrix();
  }

  function resetView() { camera.position.set(6.5,6.1,7.8); orbit.target.set(0,.7,0); orbit.update(); }
  function getSavedMap() { if (!savedPositions.has(state.id)) savedPositions.set(state.id,new Map()); return savedPositions.get(state.id); }
  function resetLayout() { const map = getSavedMap(); map.clear(); rebuildModel(); }

  function material(color, extra={}) { return new THREE.MeshStandardMaterial({ color, roughness: .45, metalness: .2, ...extra }); }
  function addMesh(parent, geometry, mat, position=[0,0,0], rotation=[0,0,0]) {
    const mesh = new THREE.Mesh(geometry, mat); mesh.position.set(...position); mesh.rotation.set(...rotation); mesh.castShadow = true; mesh.receiveShadow = true; parent.add(mesh); return mesh;
  }
  function box(parent, size, position, mat, radius=0) { const geo = new THREE.BoxGeometry(...size); return addMesh(parent, geo, mat, position); }
  function cylinder(parent, rTop, rBottom, height, position, mat, segments=24, rotation=[0,0,0]) { return addMesh(parent,new THREE.CylinderGeometry(rTop,rBottom,height,segments),mat,position,rotation); }
  function sphere(parent, radius, position, mat, segments=20) { return addMesh(parent,new THREE.SphereGeometry(radius,segments,Math.max(10,Math.floor(segments*.7))),mat,position); }
  function line(parent, points, color, width=2) { const geo = new THREE.BufferGeometry().setFromPoints(points.map(p=>p?.isVector3?p.clone():new THREE.Vector3(...p))); const obj = new THREE.Line(geo,new THREE.LineBasicMaterial({color,linewidth:width,transparent:true,opacity:.95})); parent.add(obj); return obj; }
  function addLabel(parent, text, y=1.35, color='#eff8ff') {
    const c=document.createElement('canvas'); c.width=512;c.height=128; const ctx=c.getContext('2d');
    ctx.fillStyle='rgba(13,27,45,.88)';ctx.beginPath();ctx.roundRect(10,12,492,104,28);ctx.fill();ctx.strokeStyle='rgba(160,210,238,.38)';ctx.lineWidth=4;ctx.stroke();
    ctx.font='bold 42px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=color;ctx.fillText(String(text).slice(0,24),256,65);
    const texture=new THREE.CanvasTexture(c);texture.colorSpace=THREE.SRGBColorSpace;const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:texture,transparent:true,depthWrite:false}));sprite.scale.set(1.35,.34,1);sprite.position.set(0,y,0);parent.add(sprite);return sprite;
  }
  function addPart(key,label,description,position,build) {
    const group=new THREE.Group(); group.name=key; group.userData={key,label,description,isPart:true};
    const saved=getSavedMap().get(key); const base=new THREE.Vector3(...position); if(saved?.position)base.copy(saved.position); else if(saved?.isVector3)base.copy(saved); group.position.copy(base); if(saved?.rotationY!==undefined)group.rotation.y=saved.rotationY; baselinePositions.set(`${state.id}:${key}`,new THREE.Vector3(...position));
    build(group); const ring=new THREE.Mesh(new THREE.TorusGeometry(.36,.025,8,48),new THREE.MeshBasicMaterial({color:colors.cyan,transparent:true,opacity:.95}));ring.rotation.x=Math.PI/2;ring.position.y=.17;ring.visible=false;group.add(ring);group.userData.ring=ring;
    group.traverse(child=>{if(child.isMesh){child.userData.partRoot=group;pickMeshes.push(child);}});
    modelRoot.add(group);partMap.set(key,group);return group;
  }
  function selectPart(group) {
    if(!group) return; if(selectedPart?.userData?.ring)selectedPart.userData.ring.visible=false; selectedPart=group; if(group.userData.ring)group.userData.ring.visible=true;
    if(selectedInfo){selectedInfo.querySelector('[data-selected-title]').textContent=group.userData.label;selectedInfo.querySelector('[data-selected-description]').textContent=group.userData.description;}
    if(objectSelect && objectSelect.value!==group.userData.key)objectSelect.value=group.userData.key;
    const action=mount?.querySelector('[data-part-action]');
    const actions={magnetic:{compass:'Test compass direction'},testtube:{'dropper':state.reagents.sample?'Add universal indicator':'Add selected sample','test-tube':state.reagents.sample?'Rinse test tube':'Inspect test tube'},filter:{'gravel-layer':'Add gravel layer','sand-layer':'Add sand layer','charcoal-layer':'Add charcoal layer','cloudy-water':'Pour cloudy water','filter-funnel':'Run filtration'}};
    const label=actions[state.visual]?.[group.userData.key];
    if(action){action.hidden=!label;action.textContent=label||'Use selected equipment';action.onclick=()=>{const key=group.userData.key;let type='';if(state.visual==='magnetic'&&key==='compass')type='compass-test';if(state.visual==='testtube'&&key==='dropper')type=state.reagents.sample?'indicator':'sample';if(state.visual==='testtube'&&key==='test-tube')type='rinse';if(state.visual==='filter')type=({'gravel-layer':'gravel','sand-layer':'sand','charcoal-layer':'charcoal','cloudy-water':'pour','filter-funnel':'filter-run'})[key]||'';if(type)document.dispatchEvent(new CustomEvent('aurora:3d-apparatus-action',{detail:{id:state.id,action:type}}));};}
  }
  function makeBulb(group,label,glowRef) {
    cylinder(group,.17,.19,.12,[0,.16,0],mats.darkMetal,24);
    cylinder(group,.12,.13,.16,[0,.28,0],mats.metal,20);
    const glassMat=new THREE.MeshPhysicalMaterial({color:0xffedb1,transparent:true,opacity:.72,roughness:.12,emissive:0xffb52e,emissiveIntensity:0});const glass=sphere(group,.25,[0,.58,0],glassMat);
    cylinder(group,.012,.012,.26,[0,.41,0],mats.gold,10);
    const light=new THREE.PointLight(0xffc247,0,4.2);light.position.set(0,.58,0);group.add(light);const halo=sphere(group,.34,[0,.58,0],new THREE.MeshBasicMaterial({color:0xffd36d,transparent:true,opacity:0,depthWrite:false}));glowRef.push({glass,light,halo}); addLabel(group,label,1.0);
  }
  function buildElectrical(kind) {
    const v=state.values, isOhm=kind==='circuit', mode=isOhm?'series':(v.mode||'series');
    const battery=addPart('battery','Battery / cell','Supplies the potential difference that drives charge around a closed circuit.',[-2.8,.16,0],g=>{
      box(g,[.82,.42,.58],[0,.25,0],mats.darkMetal);box(g,[.72,.28,.5],[0,.58,0],new THREE.MeshStandardMaterial({color:0x344b67,roughness:.42}));
      cylinder(g,.1,.1,.16,[-.23,.8,0],mats.red);cylinder(g,.1,.1,.16,[.23,.8,0],mats.blue);addLabel(g,`${v.voltage} V`,1.1);
    });
    const bulbs=[]; const connections=[];
    if(isOhm){
      const resistor=addPart('resistor','Resistor','Resistance opposes current. Increase resistance and the current becomes smaller for the same voltage.',[-.85,.16,-.2],g=>{
        cylinder(g,.11,.11,.85,[0,.35,0],mats.metal,20,[0,0,Math.PI/2]);
        for(let i=0;i<7;i++){const x=-.32+i*.105;cylinder(g,.035,.035,.13,[x,.36,0],i%2?mats.red:mats.gold,10,[0,0,Math.PI/2]);}
        addLabel(g,`${v.resistance} Ω`,.98);
      });
      const meter=addPart('ammeter','Ammeter','The ammeter is connected in series and measures the current flowing through the circuit.',[1.05,.16,-.2],g=>{
        cylinder(g,.43,.43,.15,[0,.25,0],mats.darkMetal,36);cylinder(g,.37,.37,.08,[0,.35,0],mats.white,36);
        const face=new THREE.Mesh(new THREE.CircleGeometry(.31,40),new THREE.MeshBasicMaterial({color:0xeaf2f8}));face.rotation.x=-Math.PI/2;face.position.set(0,.4,0);g.add(face);
        for(let i=0;i<=10;i++){const a=-Math.PI*.78+i*Math.PI*1.56/10;line(g,[[Math.cos(a)*.24,.415,Math.sin(a)*.24],[Math.cos(a)*.29,.415,Math.sin(a)*.29]],0x293c53,1);}
        const needle=new THREE.Group();needle.position.set(0,.43,0);line(needle,[[0,0,0],[0,0,-.27]],0xd94b4b,3);sphere(needle,.035,[0,.012,0],mats.red,12);g.add(needle);activeModel.needle=needle;addLabel(g,state.hasRun?`${(v.voltage/v.resistance).toFixed(2)} A`:'Ammeter',.95);
      });
      const sw=addPart('switch','Switch','A closed switch completes the path. An open switch creates a gap and stops current.',[2.75,.16,0],g=>{
        box(g,[.92,.15,.5],[0,.12,0],mats.wood);cylinder(g,.09,.09,.17,[-.3,.28,0],mats.metal);cylinder(g,.09,.09,.17,[.3,.28,0],mats.metal);
        const lever=new THREE.Group();lever.position.set(-.3,.36,0);cylinder(lever,.045,.055,.68,[0,.31,0],mats.copper,12);sphere(lever,.1,[0,.66,0],mats.red,16);lever.rotation.z=state.switchClosed?Math.PI/2.5:Math.PI/3.2;g.add(lever);activeModel.switchLever=lever;addLabel(g,state.switchClosed?'CLOSED':'OPEN',1.1,state.switchClosed?'#91f3c6':'#ffd0a0');
      });
      connections.push(['battery-resistor',battery,resistor],['resistor-ammeter',resistor,meter],['ammeter-switch',meter,sw],['switch-battery',sw,battery]);
    } else {
      const bulb1=addPart('bulb1','Bulb 1','A lamp converts electrical energy into light and heat when current flows through its filament.',[-.45,.16,mode==='series'?0:-.85],g=>makeBulb(g,'BULB 1',bulbs));
      const bulb2=addPart('bulb2','Bulb 2','In series both bulbs share one current path. In parallel each branch has the supply voltage.',[1.55,.16,mode==='series'?0:.85],g=>makeBulb(g,'BULB 2',bulbs));
      connections.push(['battery-bulb1',battery,bulb1]);
      if(mode==='series'){connections.push(['bulb1-bulb2',bulb1,bulb2],['bulb2-battery',bulb2,battery]);}
      else {const returnBus=addPart('return-bus','Common return rail','The two parallel branches reconnect at this common return terminal.',[3.05,.16,0],g=>{box(g,[.78,.18,.5],[0,.13,0],mats.darkMetal);cylinder(g,.09,.09,.15,[-.22,.27,0],mats.copper,16);cylinder(g,.09,.09,.15,[.22,.27,0],mats.copper,16);addLabel(g,'RETURN',.75);});connections.push(['bulb1-return',bulb1,returnBus],['battery-bulb2',battery,bulb2],['bulb2-return',bulb2,returnBus]);}
      activeModel.bulbs=bulbs;
    }
    activeModel.connections=connections;
    const required=connections.map(c=>c[0]); const complete=required.every(id=>state.connected.includes(id));
    const running=state.hasRun&&complete&&state.switchClosed;
    for(const [id,a,b] of connections){if(!state.connected.includes(id))continue;const p1=a.position.clone().add(new THREE.Vector3(0,.52,0));const p2=b.position.clone().add(new THREE.Vector3(0,.52,0));const mid=p1.clone().lerp(p2,.5);mid.y+=.5;mid.z+=(connections.indexOf(connections.find(c=>c[0]===id))%2===0?.22:-.22);const curve=new THREE.CatmullRomCurve3([p1,mid,p2]);const tube=new THREE.Mesh(new THREE.TubeGeometry(curve,32,.035,8,false),material(running?0xffd36d:0x9bafc3,{metalness:.55,roughness:.3}));tube.castShadow=true;scene.add(tube);cableRecords.push({id,curve,tube});if(running){for(let j=0;j<3;j++){const e=sphere(scene,.055,[0,0,0],new THREE.MeshBasicMaterial({color:0xfff1a2}));electronMeshes.push({mesh:e,curve,id,offset:j/3});}}}
    activeModel.electrical={complete,running,kind,mode};
    if(!isOhm){for(const bulb of bulbs){bulb.light.intensity=running?2.3:0;bulb.glass.material.emissiveIntensity=running?2.2:.0;bulb.halo.material.opacity=running?.24:0;}}
    if(isOhm&&activeModel.needle){const amps= v.voltage/v.resistance;activeModel.needle.rotation.y=clamp(amps/5,-1,1)*.9;}
    addSceneBadge(running?'CIRCUIT LIVE · CHARGES MOVING':complete?'PATH CONNECTED · CLOSE SWITCH':'CONNECT THE WIRES',running?'#9bf0c5':'#ffdda0');
  }

  function addSceneBadge(text,color='#eff8ff') {
    activeModel.badge={text,color};
  }
  function buildModel() {
    const id=state.id, v=state.values; activeModel={};
    switch(state.visual){
      case 'block': {
        addPart('test-track','Test surface','The surface texture changes the friction force acting against the moving block.',[0,.16,0],g=>{box(g,[6.8,.12,1.35],[0,.16,0],v.surface==='smooth'?mats.metal:v.surface==='wood'?mats.wood:material(0x69534c));for(let x=-3;x<3;x+=.35)box(g,[.025,.015,1.25],[x,.23,0],material(v.surface==='rough'?0x493d39:0xb6c8d8));addLabel(g,`${v.surface.toUpperCase()} SURFACE`,.55);});
        const mu={smooth:.12,wood:.35,rough:.7}[v.surface], friction=mu*v.mass*9.8;
        const block=addPart('block','Wooden block','Drag this block across the track. A rougher surface creates a larger friction force.',[-2.4,.18,0],g=>{box(g,[.8,.52,.72],[0,.28,0],mats.wood);box(g,[.65,.12,.58],[0,.6,0],material(0xd39b65));addLabel(g,`${v.mass} kg`,.97);});
        const arrow=new THREE.ArrowHelper(new THREE.Vector3(1,0,0),new THREE.Vector3(-1.6,.72,0),clamp(v.pull/20,0.2,1.9),colors.gold,.18,.11);modelRoot.add(arrow);activeModel.block={group:block,travel: v.pull>friction?clamp((v.pull-friction)/15,.1,1)*2.6:0};
        break;
      }
      case 'cart': {
        addPart('rail','Motion track','The cart travels along this straight track. Distance depends on speed multiplied by time.',[0,.16,0],g=>{box(g,[6.8,.12,.72],[0,.13,0],mats.darkMetal);for(let x=-3;x<=3;x+=.5)box(g,[.05,.06,1.05],[x,.18,0],mats.metal);});
        const cart=addPart('cart','Moving cart','Drag the cart to reposition it. Press Run to see the cart travel according to the selected speed and time.',[-2.7,.2,0],g=>{box(g,[.8,.22,.5],[0,.35,0],mats.red);box(g,[.43,.35,.43],[0,.61,0],mats.blue);for(const x of [-.27,.27]){const wheel=cylinder(g,.15,.15,.1,[x,.19,.3],mats.darkMetal,20,[Math.PI/2,0,0]);cylinder(g,.15,.15,.1,[x,.19,-.3],mats.darkMetal,20,[Math.PI/2,0,0]);}addLabel(g,`${v.speed} m/s`,1.05);});
        activeModel.cart={group:cart,distance:clamp(v.speed*v.time/20,0,1)*5.2};break;
      }
      case 'pendulum': {
        addPart('stand','Pendulum support','The support holds the pivot steady while the bob swings.',[-.7,.16,0],g=>{box(g,[.16,2.6,.16],[0,1.3,0],mats.metal);box(g,[2.3,.16,.18],[.8,2.55,0],mats.darkMetal);box(g,[.2,.2,.2],[1.9,2.52,0],mats.gold);box(g,[.4,.12,.5],[0,.12,0],mats.darkMetal);});
        const len=Number(v.length)/100*2.25;const anchor=new THREE.Vector3(1.2,2.55,0);const bob=addPart('bob','Pendulum bob','The bob swings under gravity. Increase string length and its time period becomes longer.',[1.2,2.55-len,0],g=>{sphere(g,.25,[0,0,0],mats.gold,28);addLabel(g,'BOB',.55);});
        const stringLine=line(modelRoot,[anchor.toArray(),bob.position.toArray()],0xe3edf7,2);activeModel.pendulum={anchor,length:len,bob,angle:Number(v.angle)*Math.PI/180,stringLine};break;
      }
      case 'tank': {
        addPart('tank','Water tank','The tank contains water. The object floats when its average density is lower than water.',[0,.16,0],g=>{box(g,[3.7,.08,2.1],[0,.05,0],mats.darkMetal);box(g,[3.5,1.55,.08],[0,.82,-1],mats.glass);box(g,[3.5,1.55,.08],[0,.82,1],mats.glass);box(g,[.08,1.55,2],[1.75,.82,0],mats.glass);box(g,[.08,1.55,2],[-1.75,.82,0],mats.glass);box(g,[3.4,.9,1.9],[0,.52,0],mats.water);});
        const density=v.mass/v.volume;const object=addPart('object','Test object','Move the object into the water. Density below 1 g/cm³ floats; density above 1 g/cm³ sinks.',[0,.9,0],g=>{box(g,[.55,.55,.55],[0,.25,0],mats.blue);addLabel(g,`${density.toFixed(2)} g/cm³`,.75);});object.position.y=density<1?1.25:.45;activeModel.floatObject={group:object,targetY:density<1?1.25:.45};break;
      }
      case 'mirror': case 'ray': {
        const a=Number(v.angle)*Math.PI/180;
        if(state.visual==='mirror'){
          addPart('mirror','Plane mirror','The incoming ray reflects from the mirror. The angle of incidence equals the angle of reflection.',[0,.16,0],g=>{box(g,[.12,2.2,1.55],[0,1.15,0],new THREE.MeshPhysicalMaterial({color:0xa3d9f5,metalness:.85,roughness:.12,transparent:true,opacity:.85}));addLabel(g,'PLANE MIRROR',2.45);});
          const hit=new THREE.Vector3(0,1.15,0);const incident=new THREE.Vector3(-2.1*Math.cos(a),1.15,2.1*Math.sin(a));const reflected=new THREE.Vector3(-2.1*Math.cos(a),1.15,-2.1*Math.sin(a));line(modelRoot,[incident,hit],colors.gold,3);line(modelRoot,[hit,reflected],colors.cyan,3);line(modelRoot,[[0,.3,0],[0,2.1,0]],0xd8e6f4,1);
        } else {
          addPart('glass-block','Glass block','Light changes speed and bends when it enters glass. A higher refractive index creates a stronger bend.',[.35,.16,0],g=>{box(g,[1.25,.85,1.6],[0,.65,0],mats.glass);addLabel(g,`n = ${v.index}`,1.3);});
          const refractedAngle=Math.asin(Math.sin(a)/Number(v.index));const hitX=-.28;const exitX=.98;const hitPoint=new THREE.Vector3(hitX,1.15,0);const source=new THREE.Vector3(hitX-2.3*Math.cos(a),1.15,2.3*Math.sin(a));const insideEnd=new THREE.Vector3(exitX,1.15,Math.tan(refractedAngle)*(exitX-hitX));line(modelRoot,[source,hitPoint],colors.gold,3);line(modelRoot,[hitPoint,insideEnd],colors.cyan,3);
        }
        addPart('ray-source','Ray source','The ray source sends a narrow beam of light towards the optical surface.',[-2.7,.16,0],g=>{box(g,[.7,.5,.65],[0,.4,0],mats.darkMetal);sphere(g,.14,[.39,.42,0],mats.gold,20);addLabel(g,'LIGHT',.9);});
        break;
      }
      case 'circuit': case 'bulbs': buildElectrical(state.visual); break;
      case 'magnetic': {
        addPart('wire','Current-carrying wire','Electric current in a straight conductor creates circular magnetic field lines around the wire.',[0,.16,0],g=>{cylinder(g,.09,.09,2.1,[0,1.05,0],mats.copper,24);cylinder(g,.2,.2,.12,[0,2.15,0],mats.red);cylinder(g,.2,.2,.12,[0,-.02,0],mats.blue);addLabel(g,`${v.current} A · ${v.direction.toUpperCase()}`,2.55);});
        for(let i=0;i<4;i++){const ring=new THREE.Mesh(new THREE.TorusGeometry(.52+i*.36,.018,8,80),new THREE.MeshStandardMaterial({color:colors.cyan,emissive:0x0a5975,emissiveIntensity:.45,transparent:true,opacity:.8-i*.12}));ring.rotation.x=Math.PI/2;ring.position.set(0,.9,0);modelRoot.add(ring);ring.material.opacity=clamp(Number(v.current)/10,.15,1);ring.material.emissiveIntensity=.12+Number(v.current)/12;animationItems.push({type:'ring',object:ring,dir:v.direction==='up'?1:-1});}
        addPart('compass','Compass','The compass needle aligns with the magnetic field. Reversing the current reverses the field direction.',[2.2,.16,0],g=>{cylinder(g,.48,.48,.12,[0,.17,0],mats.white,40);cylinder(g,.4,.4,.035,[0,.25,0],material(0x243a50),40);const needle=new THREE.Group();needle.position.set(0,.29,0);const north=box(needle,[.07,.45,.025],[0,.22,0],mats.red);const south=box(needle,[.07,.45,.025],[0,-.22,0],mats.white);g.add(needle);needle.rotation.y=v.direction==='up'?0:Math.PI;activeModel.compassNeedle=needle;activeModel.compassTarget=v.direction==='up'?0:Math.PI;addLabel(g,'FIELD DIRECTION',.95);});break;
      }
      case 'testtube': {
        const pH={lemon:2.5,vinegar:3,water:7,soap:10,baking:8.3}[v.sample]??7;
        const tint=!state.reagents.sample?0x9bdcf4:!state.reagents.indicator?0x8bbbd0:pH<4?0xef5146:pH<7?0xf49b3e:pH===7?0x5abf65:pH<9?0x3d9ed5:0x8051bd;
        addPart('test-tube','Test tube','Click Use selected equipment to rinse or inspect the tube. Add sample, then indicator with the dropper.',[-.75,.16,0],g=>{cylinder(g,.25,.25,1.45,[0,.9,0],mats.glass,32);cylinder(g,.21,.21,state.reagents.sample?.7:.08,[0,state.reagents.sample?.55:.22,0],material(tint,{transparent:true,opacity:.86}),32);addLabel(g,state.reagents.indicator?`pH ${pH}`:state.reagents.sample?'SAMPLE':'EMPTY',1.8);});
        addPart('dropper','Dropper','Select this dropper and use it to add the chosen sample first, then universal indicator.',[1.1,.16,0],g=>{cylinder(g,.1,.16,.72,[0,.64,0],mats.white,20);sphere(g,.16,[0,1.08,0],mats.red);cylinder(g,.025,.05,.35,[0,.1,0],mats.metal,12);addLabel(g,state.reagents.sample?'INDICATOR':'SAMPLE',1.4);});break;
      }
      case 'beaker': {
        addPart('beaker','Copper sulphate beaker','The blue solution contains copper ions. Iron is more reactive than copper and can displace it from solution.',[-.55,.16,0],g=>{cylinder(g,.62,.52,1.1,[0,.63,0],mats.glass,36);cylinder(g,.5,.5,.45,[0,.4,0],material(state.hasRun?0x80b58c:0x3a91bd,{transparent:true,opacity:.8}),36);addLabel(g,state.hasRun?'FeSO₄ + Cu':'CuSO₄',1.4);});
        addPart('iron-nail','Iron nail','Place the iron nail in copper sulphate solution. A reddish-brown copper coating forms on the nail.',[1.15,.16,0],g=>{cylinder(g,.045,.045,1.25,[0,.75,0],state.hasRun?mats.copper:mats.metal,12,[0,0,-.2]);cylinder(g,.11,.11,.13,[-.12,1.28,0],mats.metal,12);addLabel(g,'IRON',1.55);});break;
      }
      case 'chromatography': {
        addPart('paper','Chromatography paper','The solvent rises through the paper. Different dyes travel at different rates and separate into bands.',[0,.16,0],g=>{box(g,[.12,2.2,1.4],[0,1.15,0],material(0xf2eddc));const dyeColors=[0xc65d91,0xe5b84c,0x4e9d8f,0x6579c5];activeModel.chromatographyBands=[];for(let i=0;i<4;i++){const band=box(g,[.15,.09,.7],[.08,.48,0],material(dyeColors[i]));activeModel.chromatographyBands.push({mesh:band,targetY:.58+i*.38,offset:i*.1});}addLabel(g,`SOLVENT ${v.time} MIN`,2.55);});
        addPart('solvent-jar','Solvent jar','The solvent starts below the sample spot and moves up the paper by capillary action.',[1.4,.16,0],g=>{cylinder(g,.62,.53,.68,[0,.43,0],mats.glass,32);cylinder(g,.52,.52,.22,[0,.25,0],mats.water,32);addLabel(g,'SOLVENT',1.05);});break;
      }
      case 'particles': {
        addPart('particle-chamber','Particle chamber','Heating increases the average kinetic energy of particles. They move faster and spread farther apart in a gas.',[0,.16,0],g=>{box(g,[3.2,1.9,1.8],[0,1,0],new THREE.MeshPhysicalMaterial({color:0x86c9ee,transparent:true,opacity:.12,roughness:.1}));});
        const dots=[];for(let i=0;i<24;i++){const p=new THREE.Vector3((Math.random()-.5)*2.7,.45+Math.random()*1.25,(Math.random()-.5)*1.4);const dot=sphere(modelRoot,.075,p.toArray(),i%3===0?mats.gold:i%3===1?mats.cyan:mats.red,12);dots.push({mesh:dot,vel:new THREE.Vector3((Math.random()-.5)*.7,(Math.random()-.5)*.5,(Math.random()-.5)*.7)});}activeModel.particles=dots;break;
      }
      case 'flask': {
        addPart('flask','Reaction flask','Acid reacts with baking soda to release carbon dioxide. Gas bubbles rise through the liquid.',[0,.16,0],g=>{const pts=[new THREE.Vector2(.22,0),new THREE.Vector2(.45,.18),new THREE.Vector2(.6,.65),new THREE.Vector2(.5,1.05),new THREE.Vector2(.17,1.25),new THREE.Vector2(.15,1.55),new THREE.Vector2(.22,1.62)];const geo=new THREE.LatheGeometry(pts,40);addMesh(g,geo,mats.glass,[0,.15,0]);cylinder(g,.42,.42,.38,[0,.45,0],material(0x48a2cc,{transparent:true,opacity:.8}),32);activeModel.gasBubbles=[];for(let i=0;i<22;i++){const bubble=sphere(g,.025+Math.random()*.035,[Math.sin(i*1.7)*.25,.42+Math.random()*.65,Math.cos(i*1.7)*.25],mats.white,10);activeModel.gasBubbles.push({mesh:bubble,phase:Math.random(),speed:.35+Math.random()*.55});}addLabel(g,'CO₂ GAS BUBBLES',2.25);});break;
      }
      case 'watercycle': {
        addPart('ocean','Ocean & land','Sunlight warms surface water, evaporation forms vapour, cooling forms clouds and rain returns water.',[0,.16,0],g=>{box(g,[3.3,.2,1.55],[-1.3,.15,.2],mats.water);const hill=sphere(g,1,[1.35,.25,0],material(0x578d68));hill.scale.set(1.55,.42,1.0);addLabel(g,'WATER CYCLE',1.05);});
        addPart('sun','Sun','Sunlight supplies energy that warms surface water and drives evaporation.',[-2.55,.16,-1.2],g=>{sphere(g,.48,[0,1.9,0],new THREE.MeshStandardMaterial({color:0xffc84d,emissive:0xff9d16,emissiveIntensity:1.4}),32);const light=new THREE.PointLight(0xffc766,Number(v.sun||6)*.65,8);light.position.set(0,2,0);g.add(light);for(let i=0;i<8;i++){const ray=line(g,[[Math.cos(i*Math.PI/4)*.62,1.9+Math.sin(i*Math.PI/4)*.62,0],[Math.cos(i*Math.PI/4)*.92,1.9+Math.sin(i*Math.PI/4)*.92,0]],0xffd36d,2);animationItems.push({type:'sunray',object:ray});}});
        activeModel.vapour=[];for(let i=0;i<14;i++){const m=sphere(modelRoot,.045,[-1.9+Math.random()*1.1,.35+Math.random()*.7,(Math.random()-.5)*.8],mats.cyan,10);activeModel.vapour.push(m);}
        addPart('cloud','Clouds','Water vapour cools and condenses into tiny liquid droplets that form clouds.',[1.2,.16,-1.25],g=>{for(let i=0;i<5;i++)sphere(g,.25,[i*.28-.55,1.9+Math.sin(i)*.08,0],mats.white,16);});
        activeModel.waterCycle=true;break;
      }
      case 'erosion': {
        addPart('hillside','Hillside soil','Rain and runoff can carry soil downhill. Plant roots help hold soil particles together.',[0,.16,0],g=>{const geo=new THREE.ConeGeometry(2.05,1.55,4);geo.rotateY(Math.PI/4);addMesh(g,geo,material(0x9c7651),[0,.72,0],[0,0,0]);box(g,[4,.12,2.7],[0,.12,0],mats.wood);for(let i=0;i<5;i++){const x=-1.3+i*.62; cylinder(g,.055,.075,.55,[x,1.28,0],mats.wood,10);sphere(g,.32,[x,1.65,0],mats.green,14);}addLabel(g,`PLANT COVER ${v.cover}%`,2.1);});
        const drops=[];for(let i=0;i<12;i++)drops.push(sphere(modelRoot,.035,[(Math.random()-.5)*3,2.3+Math.random(),(Math.random()-.5)*1.3],mats.cyan,10));activeModel.rainDrops=drops;break;
      }
      case 'greenhouse': {
        addPart('earth','Earth surface','Incoming shortwave sunlight warms the surface. Earth then emits infrared energy upward.',[0,.16,0],g=>{sphere(g,1.05,[0,1.15,0],new THREE.MeshStandardMaterial({color:0x358ec3,roughness:.5}));sphere(g,1.06,[0,1.15,0],new THREE.MeshStandardMaterial({color:0x3b9868,roughness:.7,wireframe:true,transparent:true,opacity:.5}));addLabel(g,'EARTH · WARM SURFACE',2.45);});
        addPart('atmosphere','Atmosphere layer','Greenhouse gases absorb and re-emit some outgoing infrared radiation. Some energy returns toward the surface; some escapes to space.',[0,.16,0],g=>{sphere(g,1.5,[0,1.2,0],new THREE.MeshPhysicalMaterial({color:0x66d8ee,transparent:true,opacity:.1+Number(v.gas)/700,side:THREE.DoubleSide,wireframe:true}));addLabel(g,`GREENHOUSE GASES ${v.gas}%`,2.9);});
        addPart('sun','Sunlight source','Yellow arrows represent incoming shortwave solar radiation. Sunlight is shown entering the atmosphere and reaching the surface.',[-2.75,.16,-.1],g=>{sphere(g,.42,[0,2.25,0],new THREE.MeshStandardMaterial({color:0xffca4f,emissive:0xff9b20,emissiveIntensity:1.5}),28);const lamp=new THREE.PointLight(0xffc45b,Number(v.sun||6)*.55,9);lamp.position.set(0,2.25,0);g.add(lamp);});
        activeModel.energyRays=[];const gasLevel=Number(v.gas||0)/100;for(let i=0;i<5;i++){const x=-1.65+i*.65;const ray=line(modelRoot,[[x,2.45,-.15],[x*.42,1.5,-.15],[x*.08,.55,-.15]],0xffd36d,2);activeModel.energyRays.push({line:ray,kind:'sun',phase:i*.18});}
        activeModel.infraredRays=[];for(let i=0;i<7;i++){const x=-1.1+i*.36;const returning=i<Math.round(gasLevel*7);const points=returning?[[x,.72,.2],[x+.16,1.5,.2],[x-.08,2.35,.2]]:[[x,.72,.2],[x+.05,1.65,.2],[x+.12,2.8,.2]];const ray=line(modelRoot,points,0xff725e,2);activeModel.infraredRays.push({line:ray,returning,phase:i*.21});}
        activeModel.heatDots=[];for(let i=0;i<Math.max(3,Math.round(gasLevel*24));i++){const dot=sphere(modelRoot,.045,[(Math.random()-.5)*2.2,1.4+Math.random()*.9,(Math.random()-.5)*.5],mats.purple,10);activeModel.heatDots.push(dot);}
        break;
      }
      case 'filter': {
        const f=state.filterStages;
        addPart('filter-funnel','Filter funnel','Build the filter by selecting and adding the gravel, sand and charcoal layers. Then pour cloudy water and run filtration.',[-.45,.16,0],g=>{cylinder(g,.9,.22,1.05,[0,.75,0],mats.glass,36);if(f.gravel)cylinder(g,.72,.72,.14,[0,.48,0],material(0xb7bec4),32);if(f.sand)cylinder(g,.58,.58,.18,[0,f.gravel?.33:.42,0],material(0xc2a16f),32);if(f.charcoal)cylinder(g,.48,.48,.12,[0,.2,0],material(0x30343c),32);addLabel(g,f.poured?'FILTER RUNNING':'BUILD FILTER',1.55);});
        addPart('gravel-layer','Gravel layer','Coarse gravel catches larger suspended debris. Select and add this layer.',[-2.35,.16,-.7],g=>{for(let i=0;i<12;i++)sphere(g,.07+Math.random()*.05,[(Math.random()-.5)*.5,.28,(Math.random()-.5)*.5],mats.steel,10);addLabel(g,f.gravel?'ADDED':'GRAVEL',.75);});
        addPart('sand-layer','Sand layer','Sand traps smaller suspended particles as water moves through the filter.',[-2.35,.16,.55],g=>{cylinder(g,.32,.32,.22,[0,.25,0],material(0xc2a16f),24);addLabel(g,f.sand?'ADDED':'SAND',.75);});
        addPart('charcoal-layer','Charcoal layer','Charcoal can adsorb some substances on its surface; it does not reliably remove all dissolved contaminants.',[2.0,.16,-.7],g=>{cylinder(g,.3,.3,.22,[0,.25,0],material(0x30343c),24);addLabel(g,f.charcoal?'ADDED':'CHARCOAL',.75);});
        addPart('cloudy-water','Cloudy water beaker','Pour this cloudy model water into the filter after building the layers.',[2.0,.16,.65],g=>{cylinder(g,.32,.32,.55,[0,.4,0],mats.glass,24);cylinder(g,.27,.27,.28,[0,.28,0],material(f.poured?0x83c9e8:0x887c69,{transparent:true,opacity:.8}),24);addLabel(g,f.poured?'POURED':'CLOUDY',.85);});
        addPart('water-glass','Filtered water','Water becomes clearer in this model after passing through the selected layers. Filtration does not disinfect water.',[.95,.16,1.05],g=>{cylinder(g,.38,.3,.85,[0,.58,0],mats.glass,28);cylinder(g,.3,.3,.52,[0,.42,0],material(f.poured?0x9bdcf4:0x887c69,{transparent:true,opacity:.55}),28);addLabel(g,f.poured?'CLEARER':'OUTPUT',1.15);});break;
      }
    }
  }

  const sharedMaterials = new Set(Object.values(mats));
  function disposeGroup(group) { group.traverse(child => { if (child.geometry) child.geometry.dispose(); if (child.material) { const materials = Array.isArray(child.material) ? child.material : [child.material]; materials.forEach(m => { if (m.map) m.map.dispose(); if (!sharedMaterials.has(m)) m.dispose(); }); } }); }

  function rebuildModel() {
    if(!renderer) return; ensureMount();
    if(modelRoot){scene.remove(modelRoot);disposeGroup(modelRoot);} cableRecords.forEach(c=>{scene.remove(c.tube);c.tube.geometry.dispose();c.tube.material.dispose();});
    electronMeshes.forEach(e=>{scene.remove(e.mesh);e.mesh.geometry.dispose();e.mesh.material.dispose();});
    modelRoot=new THREE.Group();modelRoot.name='experiment-model';scene.add(modelRoot);
    pickMeshes=[];cableRecords=[];electronMeshes=[];animationItems=[];partMap=new Map();selectedPart=null;activeModel={};
    buildModel();
    if(selectedInfo){selectedInfo.querySelector('[data-selected-title]').textContent=state.title||'Experiment equipment';selectedInfo.querySelector('[data-selected-description]').textContent='Drag to rotate the lab. Turn on Move objects to reposition a component.';}
    if(objectSelect){objectSelect.innerHTML='<option value="">Choose equipment…</option>'+Array.from(partMap.values()).map(p=>`<option value="${p.userData.key}">${p.userData.label}</option>`).join('');}
    if(runState){runState.textContent=activeModel.electrical?.running?'Circuit live — charges are moving':state.hasRun?'Experiment executed — inspect the model':'Ready · move any part';}
    const circuitPanel=mount.querySelector('[data-circuit-controls]');
    if(activeModel.electrical){const names={'battery-resistor':'Cell → Resistor','resistor-ammeter':'Resistor → Ammeter','ammeter-switch':'Ammeter → Switch','switch-battery':'Switch → Cell','battery-bulb1':'Cell → Bulb 1','bulb1-bulb2':'Bulb 1 → Bulb 2','bulb2-battery':'Bulb 2 → Cell','bulb1-return':'Bulb 1 → Return','battery-bulb2':'Cell → Bulb 2','bulb2-return':'Bulb 2 → Return'};circuitPanel.classList.remove('hidden');circuitPanel.innerHTML=`<div class="three-circuit-head"><b>⚡ Build the real current path</b><span>${activeModel.electrical.complete?'All wires connected':'Connect each wire'}</span></div><div class="three-wire-grid">${activeModel.connections.map(c=>`<button type="button" data-wire="${c[0]}" aria-pressed="${state.connected.includes(c[0])}">${state.connected.includes(c[0])?'✓':'＋'} ${names[c[0]]||c[0]}</button>`).join('')}</div><button type="button" class="three-switch-control" data-switch="${state.switchClosed?'open':'close'}">${state.switchClosed?'⏻ Switch CLOSED — click to open':'⏻ Switch OPEN — click to close'}</button>`;}else{circuitPanel.classList.add('hidden');circuitPanel.innerHTML='';}
    if(demoButton)demoButton.remove();
    if((state.visual==='circuit'||state.visual==='bulbs')&&mount){demoButton=document.createElement('button');demoButton.type='button';demoButton.className='three-demo-button';demoButton.textContent='⚡ Auto-build & run demo';demoButton.addEventListener('click',()=>document.dispatchEvent(new CustomEvent('aurora:3d-auto-run')));const actions=mount.querySelector('.three-toolbar-actions');if(actions)actions.appendChild(demoButton);}
    resize();
  }

  function onSceneUpdate(event) {
    const d=event.detail||{}; const wasRunning=state.hasRun; Object.assign(state,{id:d.id,visual:d.visual,title:d.title||'',values:d.values||{},hasRun:!!d.hasRun,connected:d.connected||[],switchClosed:!!d.switchClosed,mode:d.values?.mode||'series',reagents:d.reagents||{sample:false,indicator:false},filterStages:d.filterStages||{gravel:false,sand:false,charcoal:false,poured:false}}); if(state.hasRun&&!wasRunning)motionStart=performance.now()/1000;
    if(!state.id)return;
    rebuildModel();
  }

  function setPointer(event) { const rect=renderer.domElement.getBoundingClientRect();pointer.x=((event.clientX-rect.left)/rect.width)*2-1;pointer.y=-((event.clientY-rect.top)/rect.height)*2+1;raycaster.setFromCamera(pointer,camera); }
  function hitPart(event) { setPointer(event);const hits=raycaster.intersectObjects(pickMeshes,false);return hits.map(h=>h.object.userData.partRoot).find(Boolean)||null; }
  function onPointerDown(event) {
    if(event.button!==0)return;const hit=hitPart(event);if(!moveMode||!hit)return;
    movingPart=hit;selectPart(hit);orbit.enabled=false;setPointer(event);const hitPoint=new THREE.Vector3();if(raycaster.ray.intersectPlane(dragPlane,hitPoint))dragOffset.copy(hit.position).sub(hitPoint);renderer.domElement.setPointerCapture?.(event.pointerId);event.stopImmediatePropagation();event.preventDefault();
  }
  function onPointerMove(event) {
    if(!movingPart)return;setPointer(event);const point=new THREE.Vector3();if(raycaster.ray.intersectPlane(dragPlane,point)){movingPart.position.x=clamp(point.x+dragOffset.x,-3.55,3.55);movingPart.position.z=clamp(point.z+dragOffset.z,-1.68,1.68);savePartTransform(movingPart);updateCables();}event.stopImmediatePropagation();event.preventDefault();
  }
  function onPointerUp(event) { if(!movingPart)return;movingPart=null;orbit.enabled=true;event.stopImmediatePropagation(); }
  function onCanvasClick(event) { const part=hitPart(event);if(part)selectPart(part); }
  function nudgeSelected(direction) { if(!selectedPart)return;const amount=.28; if(direction==='left')selectedPart.position.x-=amount;if(direction==='right')selectedPart.position.x+=amount;if(direction==='up')selectedPart.position.z-=amount;if(direction==='down')selectedPart.position.z+=amount;selectedPart.position.x=clamp(selectedPart.position.x,-3.55,3.55);selectedPart.position.z=clamp(selectedPart.position.z,-1.68,1.68);savePartTransform(selectedPart);updateCables(); }
  function rotateSelected(direction){if(!selectedPart)return;selectedPart.rotation.y+=(direction==='left'?-1:1)*Math.PI/12;savePartTransform(selectedPart);}
  function savePartTransform(part){getSavedMap().set(part.userData.key,{position:part.position.clone(),rotationY:part.rotation.y});}
  function onCanvasKeyDown(event) { if(!selectedPart)return;const map={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down'};if(map[event.key]){event.preventDefault();nudgeSelected(map[event.key]);}if(event.key.toLowerCase()==='q'){event.preventDefault();rotateSelected('left');}if(event.key.toLowerCase()==='e'){event.preventDefault();rotateSelected('right');} }

  function updateCables() {
    if(!activeModel.connections)return;
    cableRecords.forEach(c=>{scene.remove(c.tube);c.tube.geometry.dispose();c.tube.material.dispose();});cableRecords=[];
    for(const [id,a,b] of activeModel.connections){if(!state.connected.includes(id))continue;const p1=a.position.clone().add(new THREE.Vector3(0,.52,0));const p2=b.position.clone().add(new THREE.Vector3(0,.52,0));const mid=p1.clone().lerp(p2,.5);mid.y+=.5;mid.z+=.2;const curve=new THREE.CatmullRomCurve3([p1,mid,p2]);const running=state.hasRun&&state.switchClosed&&activeModel.electrical?.complete;const tube=new THREE.Mesh(new THREE.TubeGeometry(curve,32,.035,8,false),material(running?0xffd36d:0x9bafc3,{metalness:.55,roughness:.3}));scene.add(tube);cableRecords.push({id,curve,tube});}
    electronMeshes.forEach(e=>{const record=cableRecords.find(c=>c.id===e.id);if(record)e.curve=record.curve;});
  }

  function animate(now) {
    requestAnimationFrame(animate);const dt=Math.min(.05,(now-lastFrame)/1000||0);lastFrame=now;orbit?.update();const t=now/1000;
    if(activeModel.compassNeedle){const target=activeModel.compassTarget+(state.compassTested?Math.sin(t*2.2)*.08:0);activeModel.compassNeedle.rotation.y+=(target-activeModel.compassNeedle.rotation.y)*Math.min(1,dt*4);}
    if(activeModel.pendulum){const p=activeModel.pendulum;const a=state.hasRun?Math.sin(t*2.8)*p.angle*.75:p.angle*.45;p.bob.position.set(p.anchor.x+p.length*Math.sin(a),p.anchor.y-p.length*Math.cos(a),0);p.stringLine.geometry.setFromPoints([p.anchor,p.bob.position]);}
    if(activeModel.chromatographyBands){const progress=state.hasRun?clamp((t-motionStart)/2,0,1):0;activeModel.chromatographyBands.forEach(b=>{b.mesh.position.y=.48+(b.targetY-.48)*progress;});}
    if(activeModel.cart&&state.hasRun){const progress=(t-motionStart)%2.2/2.2;activeModel.cart.group.position.x=-2.7+activeModel.cart.distance*(progress<.85?progress/.85:1);}
    if(activeModel.block&&state.hasRun){const p=(t-motionStart)%2.4/2.4;activeModel.block.group.position.x=-2.4+activeModel.block.travel*(p<.8?p/.8:1);}
    if(activeModel.particles){const speed=.35+Number(state.values.temp||20)/150;for(const p of activeModel.particles){p.mesh.position.addScaledVector(p.vel,dt*speed);if(Math.abs(p.mesh.position.x)>1.5)p.vel.x*=-1;if(p.mesh.position.y<.3||p.mesh.position.y>1.75)p.vel.y*=-1;if(Math.abs(p.mesh.position.z)>.8)p.vel.z*=-1;}}
    if(activeModel.rainDrops&&state.hasRun)activeModel.rainDrops.forEach(d=>{d.position.y-=dt*(.7+Number(state.values.rain||5)*.13);if(d.position.y<.25)d.position.y=2.8;});
    if(activeModel.gasBubbles){const amount=clamp((Number(state.values.vinegar||50)/100)*(Number(state.values.soda||4)/10),.05,1);activeModel.gasBubbles.forEach((b,i)=>{b.mesh.visible=state.hasRun&&i<Math.ceil(amount*activeModel.gasBubbles.length);if(b.mesh.visible){b.mesh.position.y+=dt*b.speed*(.6+amount);if(b.mesh.position.y>1.8){b.mesh.position.y=.42;b.mesh.position.x=(Math.random()-.5)*.48;}}});}
    if(activeModel.vapour&&state.hasRun){const speed=.25+Number(state.values.sun||6)*.045;activeModel.vapour.forEach((m,i)=>{m.position.y+=dt*speed;if(m.position.y>2.1){m.position.y=.35;m.position.x=-1.9+Math.random()*1.1;}});}
    if(activeModel.heatDots){activeModel.heatDots.forEach((m,i)=>{m.position.y+=dt*(.18+(Number(state.values.gas||0)/100)*.24);if(m.position.y>2.75)m.position.y=.72;});}
    if(activeModel.energyRays){activeModel.energyRays.forEach(r=>{r.line.material.opacity=.55+.4*Math.sin(t*2+r.phase);});}
    if(activeModel.infraredRays){activeModel.infraredRays.forEach(r=>{r.line.material.opacity=.45+.5*Math.sin(t*2+r.phase);});}
    animationItems.forEach(item=>{if(item.type==='ring')item.object.rotation.z+=dt*.25*item.dir;if(item.type==='sunray')item.object.material.opacity=.5+.35*Math.sin(t*2);});
    if(activeModel.waterCycle&&state.hasRun){const cloud=partMap.get('cloud');if(cloud)cloud.position.x=.9+Math.sin(t*.35)*.55;}
    electronMeshes.forEach((e,i)=>{const position=e.curve.getPointAt((t*.42+e.offset)%1);e.mesh.position.copy(position);});
    if(activeModel.electrical?.running&&activeModel.bulbs){activeModel.bulbs.forEach(b=>{b.light.intensity=3.8+Math.sin(t*8)*.45;b.glass.material.emissiveIntensity=2.1+Math.sin(t*8)*.18;b.halo.material.opacity=.22+Math.sin(t*8)*.035;});}
    renderer.render(scene,camera);
  }

  // Keep the old HTML apparatus as an automatic compatibility fallback, but use the 3D workbench when WebGL is available.
  init();
})();
