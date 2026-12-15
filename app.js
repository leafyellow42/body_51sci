import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
const $=id=>document.getElementById(id), stage=$('stage'), info=$('info');
const entry=(name,en,match,desc,color)=>({name,en,match,desc,color});
const systems=[
{name:'운동기관',en:'MUSCULOSKELETAL SYSTEM',files:['skeletal','muscular'],items:[entry('뼈','Bones',(n,f)=>f==='skeletal','뼈는 몸을 지탱하고 몸속의 중요한 기관을 보호합니다. 뼈와 뼈가 만나는 곳에서는 몸을 움직일 수 있습니다.',0xe5d6b7),entry('근육','Muscles',(n,f)=>f==='muscular','근육은 수축하면서 뼈를 당깁니다. 여러 근육이 함께 작용하여 몸을 움직일 수 있습니다.',0xb66b59)]},
{name:'소화기관',en:'DIGESTIVE SYSTEM',files:['organs'],items:[entry('입','Mouth',n=>['tongue','soft-palate'].includes(n)||/^(teeth|palatine-bone)(\.|$)/.test(n),'입에서는 이가 음식물을 잘게 부수고 혀가 음식물을 침과 섞어 줍니다. 모형에서 이와 혀, 입천장의 일부를 돌려 보면 각 부분이 어디에 있는지 살펴볼 수 있습니다.',0xb87969),entry('식도','Esophagus',n=>n==='oesophagus','식도는 입에서 삼킨 음식물이 위로 이동하는 통로입니다. 식도의 근육이 움직여 음식물을 아래로 보냅니다.',0xc68c79),entry('위','Stomach',n=>n==='stomach','식도를 지나온 음식물은 주머니처럼 생긴 위에 도착합니다. 위는 음식물이 들어오면 늘어나 음식물을 잠시 저장할 수 있습니다.\n위에서는 소화액이 나오고 근육이 움직여 음식물과 소화액을 섞어 줍니다. 음식물은 조금씩 작은창자로 이동합니다.',0xc77d65),entry('작은창자','Small intestine',n=>['small-intestine','duodenum'].includes(n),'작은창자에서는 음식물의 소화가 계속 이루어지고 영양소가 흡수됩니다. 남은 찌꺼기는 큰창자로 이동합니다.',0xd3a17c),entry('큰창자','Large intestine',n=>n==='colon','큰창자에서는 남은 음식물 찌꺼기에서 물을 흡수합니다. 남은 찌꺼기는 대변이 됩니다.',0xb57d65),entry('항문','Anus',()=>false,'대변이 몸 밖으로 나가는 곳입니다. 제공된 모델에는 항문이 별도 객체로 분리되어 있지 않아 큰창자 끝부분의 위치만 표시합니다.',0xb57d65)]},
{name:'순환기관',en:'CIRCULATORY SYSTEM',files:['vascular'],items:[entry('심장','Heart',n=>n==='heart','심장은 근육으로 이루어져 있으며 수축과 이완을 반복하여 혈액을 온몸으로 보냅니다.',0xb84c48),entry('혈관','Blood vessels',(n,f)=>f==='vascular'&&!['heart','heart-valves'].includes(n),'혈관은 혈액이 이동하는 통로입니다. 혈액은 산소와 영양소 등을 온몸에 전달합니다.',0xb46c67)]},
{name:'호흡기관',en:'RESPIRATORY SYSTEM',files:['organs'],items:[entry('코','Nose',n=>/^(nasal-bone|nasal-cartilages|inferior-nasal-concha-bone)(\.|$)/.test(n)||n==='vomer','코는 공기가 몸 안으로 들어오는 통로입니다. 모형은 겉 피부 대신 코뼈와 코의 연골, 콧속의 뼈 일부를 보여 줍니다.',0xc98d80),entry('숨관','Trachea',n=>n==='trachea','숨관은 공기가 폐 쪽으로 이동하는 통로입니다.',0xc7a18b),entry('숨관가지','Bronchi',n=>n==='bronchi','숨관가지는 숨관에서 갈라져 양쪽 폐로 이어집니다.',0xb68c79),entry('폐','Lungs',n=>n==='lungs','폐에서는 공기 속 산소가 혈액으로 이동하고 혈액 속 이산화 탄소가 공기로 이동합니다.',0xc98d80)]},
{name:'배설기관',en:'URINARY SYSTEM',files:['organs'],items:[entry('콩팥','Kidneys',n=>n.startsWith('kidney.'),'콩팥은 혈액 속 노폐물과 여분의 물 등을 걸러 오줌을 만듭니다.',0xa96b57),entry('오줌관','Ureters',n=>n.startsWith('ureter.'),'오줌관은 콩팥에서 만들어진 오줌을 방광으로 보내는 통로입니다.',0xd0ae8b),entry('방광','Bladder',n=>n==='urinary-bladder','방광은 오줌을 몸 밖으로 내보내기 전까지 잠시 저장합니다.',0xc5a18b)]}];
let renderer;try{renderer=new T.WebGLRenderer({antialias:true,alpha:true})}catch(e){$('status').textContent='이 브라우저에서 WebGL을 사용할 수 없습니다.';throw e}renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.18;stage.prepend(renderer.domElement);const scene=new T.Scene(),camera=new T.PerspectiveCamera(34,1,.01,20), controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.enablePan=false;controls.minDistance=.06;controls.maxDistance=5;scene.add(new T.HemisphereLight(0xfff6ed,0x8392a1,1.2));for(const [x,y,z,i] of [[2,3,4,2.6],[-3,1,2,.65],[-2,3,-4,1.4]]){let l=new T.DirectionalLight(0xffffff,i);l.position.set(x,y,z);scene.add(l)}
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), cache=new Map(), root=new T.Group();scene.add(root);let sys=-1, selected=-1, selectedMesh=null, version=0, meshes=[],anchors=[],goal=null;const v=(x,y,z)=>new T.Vector3(x,y,z);
/* Neutral reference outline only. No scanned skin or reproductive geometry.
   It is separate from the selectable meshes and never changes the camera fit. */
function makeOutline(){
 const group=new T.Group();
 const shade=new T.MeshBasicMaterial({color:0xa39a90,transparent:true,opacity:.125,depthWrite:false,side:T.FrontSide});
 const sphere=new T.SphereGeometry(1,32,18);
 function oval(x,y,z,sx,sy,sz,tilt=0){
  const m=new T.Mesh(sphere,shade);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.rotation.z=tilt;m.renderOrder=5;
  m.raycast=()=>{};group.add(m);
 }
 // Body outline in the same standing, metre-scale coordinate system as the organs.
 oval(0,1.64,.012,.087,.116,.106);
 oval(0,1.515,-.003,.048,.087,.063);
 oval(0,1.34,-.012,.208,.204,.125);
 oval(0,1.145,-.002,.151,.199,.108);
 oval(0,.945,-.006,.164,.152,.113);
 for(const sign of [-1,1]){
  oval(sign*.211,1.316,-.014,.063,.183,.067,sign*.16);
  oval(sign*.256,1.076,-.007,.044,.158,.051,sign*.16);
  oval(sign*.282,.909,.005,.039,.081,.039,sign*.14);
  oval(sign*.087,.749,-.013,.080,.238,.082,sign*.025);
  oval(sign*.093,.358,-.009,.056,.225,.06,-sign*.022);
  oval(sign*.096,.099,.038,.054,.061,.114);
 }
 group.name='neutral-body-outline';
 return group;
}
const outline=makeOutline();
scene.add(outline);

const hiFiles={"muscular":["muscular-abdomen.hi.28948cc1bf.glb","muscular-back.hi.df78db29dd.glb","muscular-head.hi.5835d87e5e.glb","muscular-lower-limb.hi.1288a81579.glb","muscular-neck.hi.1dc80a11c8.glb","muscular-pelvis.hi.0aa32a6d7e.glb","muscular-thorax.hi.2de3c52360.glb","muscular-upper-limb.hi.051bd58a72.glb"],"organs":["organs-abdomen.hi.13933a38d3.glb","organs-head.hi.ca227f66a7.glb","organs-pelvis.hi.2735371e6c.glb","organs-thorax.hi.ee0a0563ef.glb"],"skeletal":["skeletal-back.hi.9e4ce5ef8c.glb","skeletal-head.hi.65093c6f6b.glb","skeletal-lower-limb.hi.90e938b12c.glb","skeletal-neck.hi.83adc1c20a.glb","skeletal-pelvis.hi.1e6cc681d0.glb","skeletal-thorax.hi.ecb69defd8.glb","skeletal-upper-limb.hi.99056f6f8f.glb"],"vascular":["vascular-abdomen.hi.28b01abb46.glb","vascular-back.hi.17a77211d0.glb","vascular-head.hi.7a36386d6b.glb","vascular-lower-limb.hi.d676adb87c.glb","vascular-neck.hi.dbe0736497.glb","vascular-pelvis.hi.9c82e0c792.glb","vascular-thorax.hi.7c2bc8f922.glb","vascular-upper-limb.hi.0b6db565e7.glb"]};
const modelName=m=>m.userData?.name||m.name;
function load(url){if(!cache.has(url))cache.set(url,loader.loadAsync(url).then(g=>g.scene).catch(e=>{cache.delete(url);throw e}));return cache.get(url)}
async function loadSystem(i){
 const files=i<0?['skeletal']:systems[i].files;
 const extraHead=i===1||i===3;
 const basic=()=>Promise.all([...files,...(extraHead?['skeletal']:[])].map(async f=>({model:await load('models/'+f+'.glb'),f,hi:false})));
 if(i<0)return basic();
 try{
  const detailed=files.flatMap(f=>hiFiles[f].filter(n=>f!=='organs'||(i===1)||(i===3&&n.includes('thorax'))||(i===4&&/abdomen|pelvis/.test(n))).map(async n=>({model:await load((f==='organs'?'models/hd/':'https://marrow.akhan.me/assets/models/')+n),f,hi:true})));
  if(extraHead)detailed.push(load('models/hd/skeletal-head.hi.65093c6f6b.glb').then(model=>({model,f:'skeletal',hi:true})));
  return await Promise.all(detailed);
 }catch(e){console.warn('Detailed model unavailable',e);return basic()}
}
function cameraTo(target,d,instant=false){let p=target.clone().add(v(0,0,d));if(instant){camera.position.copy(p);controls.target.copy(target);controls.update()}else goal={p,target};}
function fit(box,labelsOn=false,tight=false){
 if(box.isEmpty())return;
 const c=box.getCenter(v(0,0,0)),size=box.getSize(v(0,0,0));
 const aspect=Math.max(.25,stage.clientWidth/Math.max(1,stage.clientHeight)), th=Math.tan(T.MathUtils.degToRad(camera.fov*.5));
 const w=labelsOn?.63:.84, h=tight?.85:.77;
 // Keep nearby structures in frame when a small bone or muscle is picked.
 const minDistance=sys===0&&tight?1.38:.10;
 const d=Math.max(minDistance,size.y/(2*th*h),size.x/(2*th*aspect*w))+size.z*.58;
 if(labelsOn)c.x+=d*th*aspect*.25;
 cameraTo(c,d);
}
function overview(){const box=new T.Box3();meshes.forEach(m=>box.expandByObject(m));fit(box,sys>=0)}
function boxFor(i){let b=new T.Box3();meshes.filter(m=>m.userData.item===i).forEach(m=>b.expandByObject(m));return b}
function focus(i,hit=null){
 if(!anchors[i])return;
 selected=i;selectedMesh=hit;
 let b=hit?new T.Box3().setFromObject(hit):boxFor(i);
 if(sys===2&&i===1&&!hit){const vessel=meshes.find(m=>m.userData.item===i&&modelName(m)==='aorta');if(vessel)b=new T.Box3().setFromObject(vessel);}
 if(sys===0&&!hit){
  const names=i===0?['skull','cranium','mandible']:['biceps-brachii.l','biceps-brachii.r','pectoralis-major.l','pectoralis-major.r'];
  const chosen=meshes.filter(m=>m.userData.item===i&&names.some(n=>modelName(m).toLowerCase()===n));
  if(chosen.length){b=new T.Box3();chosen.forEach(m=>b.expandByObject(m))}
 }
 if(b.isEmpty())cameraTo(anchors[i],.44);else fit(b,false,true);
 paint();panel();labels();
}
function paint(){for(const m of meshes){let i=m.userData.item, skin=i===-1;let color=skin?0xcdbba8:systems[sys]?.items[i]?.color||0xcdbba8;const n=modelName(m); if(sys===1&&i===0&&/^(teeth|palatine-bone)/.test(n))color=/^teeth/.test(n)?0xffedcb:0xe8c9a4;if(sys===3&&i===0)color=/^nasal-cartilages/.test(n)?0x6b9fab:0xe7c6a4;let op=selected<0||selected===i?1:sys===0?0:.14;m.visible=op>0;m.material.color.setHex(color);m.material.opacity=op;m.material.transparent=op<1;m.material.depthWrite=op===1;m.renderOrder=skin?3:op<1?2:0;}}
const credits='<footer>3D 모델: Marrow · Z-Anatomy · BodyParts3D (Database Center for Life Science). <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>. <a href="https://marrow.akhan.me/downloads/">모델 출처</a><br>고해상도 지역 모형을 수업용으로 선별 · 코뼈·코 연골 표시 · 항문은 위치 참고</footer>';
function panel(){if(sys<0){info.innerHTML='<small>EXPLORE THE HUMAN BODY</small><h2>우리 몸 탐구실</h2><p>탐구할 기관계를 선택하세요. 입체 모형을 움직이며 우리 몸의 구조와 기능을 알아봅시다.</p>'+systems.map((s,i)=>`<button class="entry" data-system="${i}">${s.name}<span>›</span></button>`).join('')+credits;info.querySelectorAll('[data-system]').forEach(b=>b.onclick=()=>switchSystem(+b.dataset.system));return}let s=systems[sys];if(selected<0){info.innerHTML=`<small>${s.en}</small><h2>${s.name}</h2><p>모형 또는 오른쪽 기관 이름을 눌러 조사하세요.</p>`+credits}else{let o=s.items[selected];info.innerHTML=`<button id="back">← 전체 보기</button><p><small>${s.en} / ${String(selected+1).padStart(2,'0')}</small></p><h2>${o.name}</h2><small>${o.en}</small>${o.desc.split('\n').map(p=>`<p>${p}</p>`).join('')}`+credits;$('back').onclick=()=>{selected=-1;overview();paint();panel();labels()}}info.scrollTop=0}
function labels(){$('labels').replaceChildren();$('lines').replaceChildren();if(sys<0||selected>=0)return;systems[sys].items.forEach((o,i)=>{let b=document.createElement('button');b.innerHTML=`${String(i+1).padStart(2,'0')}　${o.name}<span>›</span>`;b.style.top=`${(i+1)/(systems[sys].items.length+1)*100}%`;b.onclick=()=>focus(i);$('labels').append(b);let l=document.createElementNS('http://www.w3.org/2000/svg','line');l.setAttribute('stroke','#9a8170');l.setAttribute('stroke-width','1');$('lines').append(l);let c=document.createElementNS('http://www.w3.org/2000/svg','circle');c.setAttribute('r','3');c.setAttribute('fill','#843e35');$('lines').append(c)})}
async function switchSystem(i){let token=++version;sys=i;selected=-1;goal=null;panel();$('labels').replaceChildren();$('lines').replaceChildren();$('status').textContent='3D 모형을 불러오는 중…';document.querySelectorAll('nav button').forEach((b,j)=>b.classList.toggle('active',j===i+1));try{root.visible=false;let models=await loadSystem(i);if(token!==version)return;for(const m of meshes)m.material.dispose();root.clear();meshes=[];models.forEach(({model,f})=>{let clone=model.clone(true);clone.traverse(m=>{if(!m.isMesh)return;const excluded=/penis|scrot|testis|testic|genital|reproduct|prostat|urethr|pudend|perine|vagin|vulv|clitor|ischiocav|bulbosp|seminal|epidid|deferens/i;const name=modelName(m);if(excluded.test(name)){m.visible=false;return}let item=i<0?-1:systems[i].items.findIndex(o=>o.match(name,f));if(item<0&&i>=0){m.visible=false;return}m.userData.item=item;const source=Array.isArray(m.material)?m.material[0]:m.material;m.material=new T.MeshStandardMaterial({map:source?.map??null,vertexColors:!!m.geometry.getAttribute('color'),roughness:source?.roughness??.65,metalness:0,side:T.FrontSide});meshes.push(m)});root.add(clone)});root.visible=true;root.updateMatrixWorld(true);anchors=i<0?[]:systems[i].items.map((o,j)=>{let b=boxFor(j);if(!b.isEmpty())return b.getCenter(v(0,0,0));if(i===1&&j===5){let c=boxFor(4);return v(c.getCenter(v(0,0,0)).x,c.min.y,c.max.z)}return v(0,1.55,.08)});paint();if(i<0)meshes.filter(m=>m.parent&&m.userData.item===-1).forEach(m=>{m.material.opacity=.8;m.material.depthWrite=true});overview();labels();$('status').textContent=(i>=0?(models[0]?.hi?'고해상도 모형 · ':'기본 모형 · '):'')+'드래그: 회전 · 휠 또는 두 손가락: 확대';window.atlasReady=true}catch(e){if(token===version)$('status').textContent='모델 로딩 실패: '+e.message;console.error(e)}}
$('nav').innerHTML=['홈',...systems.map(s=>s.name)].map((n,i)=>`<button data-i="${i-1}">${n}</button>`).join('');$('nav').querySelectorAll('button').forEach(b=>b.onclick=()=>switchSystem(+b.dataset.i));$('reset').onclick=()=>selected<0?overview():focus(selected,selectedMesh);controls.addEventListener('start',()=>goal=null);
let down;renderer.domElement.addEventListener('pointerdown',e=>down=[e.clientX,e.clientY]);renderer.domElement.addEventListener('pointerup',e=>{if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>7||sys<0)return;let r=renderer.domElement.getBoundingClientRect(),ray=new T.Raycaster();ray.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),camera);let hit=ray.intersectObjects(meshes.filter(m=>m.visible&&m.userData.item>=0),false)[0];if(hit&&root.visible)focus(hit.object.userData.item,sys===0||sys===2?hit.object:null)});
new ResizeObserver(()=>{let w=stage.clientWidth,h=stage.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}).observe(stage);cameraTo(v(0,.86,0),3.4,true);function frame(){requestAnimationFrame(frame);if(goal){camera.position.lerp(goal.p,.085);controls.target.lerp(goal.target,.085);if(camera.position.distanceTo(goal.p)<.001&&controls.target.distanceTo(goal.target)<.001)goal=null}controls.update();renderer.render(scene,camera);if(sys>=0&&selected<0){let w=stage.clientWidth,h=stage.clientHeight;anchors.forEach((a,i)=>{let l=$('lines').children[i*2],c=$('lines').children[i*2+1];if(!l)return;let p=a.clone().project(camera),x=(p.x+1)*w/2,y=(1-p.y)*h/2,ey=(i+1)/(anchors.length+1)*h;l.setAttribute('x1',x);l.setAttribute('y1',y);l.setAttribute('x2',w*.72);l.setAttribute('y2',ey);c.setAttribute('cx',x);c.setAttribute('cy',y)})}}frame();switchSystem(-1);
