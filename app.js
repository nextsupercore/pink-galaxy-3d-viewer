import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { FBXLoader } from 'three/addons/loaders/FBXLoader.js';
const $ = id => document.getElementById(id);
const viewport = $('viewport');
let renderer;
try { renderer = new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true}); }
catch (error) { $('status').textContent = '3D 화면을 시작할 수 없습니다. 브라우저의 하드웨어 가속 설정을 확인해 주세요.'; throw error; }
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;
viewport.prepend(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(38,1,0.01,100);
const controls = new OrbitControls(camera,renderer.domElement);
controls.enableDamping = true;
controls.autoRotateSpeed = 1;
controls.minDistance = 0.4;
controls.maxDistance = 18;
scene.add(new THREE.HemisphereLight(0xeaddff,0x64576b,2.3));
const key = new THREE.DirectionalLight(0xfff3e9,3.1); key.position.set(3,5,4); scene.add(key);
const fill = new THREE.DirectionalLight(0xc1bcff,2); fill.position.set(-3,2,-3); scene.add(fill);
const grid = new THREE.GridHelper(12,30,0x786080,0x46334e); grid.material.transparent = true; grid.material.opacity = 0.35; scene.add(grid);
const stage = new THREE.Mesh(new THREE.CircleGeometry(2.3,96),new THREE.MeshBasicMaterial({color:0x30243c,transparent:true,opacity:0.35,depthWrite:false}));
stage.rotation.x = -Math.PI/2; stage.position.y = -0.012; scene.add(stage);
let model, mixer, action, skeleton, clips = [], playing = true, fitSize = new THREE.Vector3(2,3,2);
const homeTarget = new THREE.Vector3(0,1.5,0);
function fitCamera() {
  controls.target.copy(homeTarget);
  const vertical = fitSize.y / (2*Math.tan(THREE.MathUtils.degToRad(camera.fov/2)));
  const horizontal = Math.max(fitSize.x,fitSize.z) / (2*Math.tan(THREE.MathUtils.degToRad(camera.fov/2))*camera.aspect);
  const distance = Math.max(vertical,horizontal,2)*1.3 + fitSize.z/2;
  camera.position.copy(homeTarget).add(new THREE.Vector3(0,0.12,1).normalize().multiplyScalar(distance));
  controls.update();
}
new ResizeObserver(() => { const w=viewport.clientWidth,h=viewport.clientHeight; renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix(); }).observe(viewport);
$('reset').onclick = fitCamera;
$('rotate').onchange = e => { controls.autoRotate=e.target.checked; };
$('grid').onchange = e => { grid.visible=e.target.checked; };
$('wire').onchange = e => model?.traverse(node => { if(node.isMesh) for(const m of [].concat(node.material)) m.wireframe=e.target.checked; });
$('bones').onchange = e => { if(skeleton) skeleton.visible=e.target.checked; };
$('exposure').oninput = e => { renderer.toneMappingExposure=Number(e.target.value);$('exposure-label').value=Number(e.target.value).toFixed(2); };
$('speed').oninput = e => { $('speed-label').value=Number(e.target.value).toFixed(2)+'×'; };
function syncTime(){const time=action?.time??0; $('timeline').value=time; $('current').textContent=time.toFixed(2)+' s';}
$('play').onclick = () => { playing=!playing;$('play').textContent=playing?'일시정지':'재생'; };
$('restart').onclick = () => { if(action){action.reset().play();mixer.update(0);syncTime();} };
$('timeline').oninput = e => { if(action){action.time=Number(e.target.value);mixer.update(0);syncTime();} };
function selectClip(index){
  mixer.stopAllAction(); action=mixer.clipAction(clips[index]);action.reset().play();mixer.update(0);
  $('timeline').max=action.getClip().duration;$('duration').textContent=action.getClip().duration.toFixed(2)+' s';syncTime();
}
$('clip').onchange = e => selectClip(Number(e.target.value));
$('shot').onclick = () => { renderer.render(scene,camera);renderer.domElement.toBlob(blob=>{if(!blob)return;const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='pink-galaxy.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}); };
const manager = new THREE.LoadingManager();
manager.setURLModifier(url => /\.(png|jpg|jpeg|webp|tga|bmp)(?:[?#].*)?$/i.test(url) ? './assets/texture.png' : url);
async function load(){
  try {
    const [fbx,texture] = await Promise.all([new FBXLoader(manager).loadAsync('./assets/model.fbx'),new THREE.TextureLoader().loadAsync('./assets/texture.png')]);
    texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=renderer.capabilities.getMaxAnisotropy();
    model=fbx;
    let triangles=0,bones=0;
    model.traverse(node=>{
      if(node.isBone)bones++;
      if(node.isMesh){triangles+=(node.geometry.index?.count??node.geometry.attributes.position.count)/3;
        node.material=new THREE.MeshStandardMaterial({map:texture,roughness:0.72,metalness:0.02,side:THREE.DoubleSide});
        node.frustumCulled=false;
      }
    });
    clips=model.animations; mixer=new THREE.AnimationMixer(model);
    const bounds=new THREE.Box3();model.updateMatrixWorld(true);bounds.setFromObject(model,true);
    // Include animated poses so the jump remains inside the starting camera view.
    for(const clip of clips){const sample=mixer.clipAction(clip).play();for(let i=0;i<=16;i++){sample.time=clip.duration*i/16;mixer.update(0);model.updateMatrixWorld(true);bounds.union(new THREE.Box3().setFromObject(model,true));}sample.stop();}
    mixer.stopAllAction();
    const size=bounds.getSize(new THREE.Vector3());const factor=3/Math.max(size.x,size.y,size.z,0.001);
    const center=bounds.getCenter(new THREE.Vector3());
    const wrapper=new THREE.Group();wrapper.add(model);wrapper.scale.setScalar(factor);wrapper.position.set(-center.x*factor,-bounds.min.y*factor,-center.z*factor);scene.add(wrapper);
    fitSize.copy(size).multiplyScalar(factor);homeTarget.set(0,fitSize.y/2,0);fitCamera();
    skeleton=new THREE.SkeletonHelper(model);skeleton.visible=false;scene.add(skeleton);
    $('triangles').textContent=Math.round(triangles).toLocaleString();$('bone-count').textContent=bones;$('clip-count').textContent=clips.length;
    $('clip').replaceChildren();
    if(clips.length){clips.forEach((clip,i)=>{const option=document.createElement('option');option.value=i;option.textContent=clip.name||'애니메이션 '+(i+1);$('clip').append(option);});selectClip(0);for(const id of ['clip','play','restart','timeline'])$(id).disabled=false;}
    else {const option=document.createElement('option');option.textContent='애니메이션 없음';$('clip').append(option);$('play').textContent='정적 모델';}
    $('status').hidden=true;
  } catch(error){console.error(error);$('status').textContent='모델을 불러오지 못했습니다. 실행 파일로 뷰어를 다시 열어 주세요. '+error.message;}
}
let previous=performance.now();
renderer.setAnimationLoop(now=>{const delta=Math.min((now-previous)/1000,0.05);previous=now;if(mixer&&playing){mixer.update(delta*Number($('speed').value));syncTime();}controls.update();renderer.render(scene,camera);});
fitCamera();load();
