'use strict';
const {T,GLTFLoader}=Engine;
const canvas=document.querySelector('canvas'), buttons=[...document.querySelectorAll('button')], message=document.querySelector('#message');
const quality=new URLSearchParams(location.search).get('quality');
const gameDetail=quality==='game'||(!quality&&navigator.connection?.saveData);
let renderer,camera,scene,models,show=0,mode=gameDetail?1:0,angle=0,zoom=1,queued=false;
const pointers=new Map();
let span=0;
function frame(){
  queued=false;
  if(!models)return;
  const {clientWidth:w,clientHeight:h}=canvas.parentElement, aspect=w/h;
  if(w*h===0)return;

  const portrait=mode===0;
  canvas.classList.toggle("portrait",portrait);
  const height=Math.max([.392,1.87,.98][mode],(show?[.31,.83,.84]:[.68,1.69,1.69])[mode]/aspect)/zoom;
  buttons.slice(0,6).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===show||i===mode+3)));
  if(stills){stills(w,h,height);return}
  renderer.setSize(w,h,false);
  const center=[1.534,.865,1.01][mode];
  Object.assign(camera,{left:-height*aspect/2,right:height*aspect/2,top:height/2,bottom:-height/2});
  camera.updateProjectionMatrix();
  camera.position.set(0,center+(portrait?0:.13),7);
  camera.lookAt(0,center,0);
  models.forEach((m,i)=>{
    m.visible=!show||i+1===show;
    m.position.x=show?0:(i?1:-1)*(portrait?.161:.399);
    m.position.y=portrait?(i?0:-.039):(i?-.001:.006);
    m.rotation.y=angle+(i?-1:1)*(portrait?0:.215);
  });
  renderer.render(scene,camera);
}
function redraw(){if(!queued){queued=true;requestAnimationFrame(frame)}}
function choose(i){
  if(i<3)show=i;
  else if(i<6)mode=i-3;
  else{angle=0;mode=gameDetail?1:0;show=0}
  zoom=1;redraw();
}
buttons.forEach((b,i)=>b.onclick=()=>choose(i));
function magnify(f){zoom=T.MathUtils.clamp(zoom*f,.68,2.4);redraw()}
canvas.onwheel=e=>{e.preventDefault();magnify(Math.exp(-e.deltaY*.001))};
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);span=0};
canvas.onpointermove=e=>{
  if(!pointers.has(e.pointerId))return;
  const prev=pointers.get(e.pointerId);
  pointers.set(e.pointerId,[e.clientX,e.clientY]);
  if(pointers.size===1){angle+=(e.clientX-prev[0])*.010;redraw()}
  else{
    const [a,b]=pointers.values(),d=Math.hypot(a[0]-b[0],a[1]-b[1]);
    if(span&&d)magnify(d/span);
    span=d;
  }
};
canvas.onpointercancel=canvas.onpointerup=canvas.onlostpointercapture=e=>{pointers.delete(e.pointerId);span=0};
window.onkeydown=e=>{
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){angle+=(e.key==='ArrowLeft'?-1:1)*(stills?Math.PI/4:.17);redraw()}
  if(['+','=','-'].includes(e.key))magnify(e.key==='-'?.91:1.1);
  if(e.key==='Escape')choose(6);
};
window.onresize=redraw;
function finish(o){
  if(!o.isMesh)return;
  const m=o.material;
  o.castShadow=o.receiveShadow=!gameDetail;
  if(m.name==='Hair')m.color.multiplyScalar(.74);
  if(m.name==='Eyes'||m.name==='Lashes')o.castShadow=false;
  if(m.name==='Eyes'||m.name==='Hair'||m.name==='Skin'||m.name==='Face'){
    m.customProgramCacheKey=()=>m.name;
    m.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <lights_physical_fragment>',`#include <lights_physical_fragment>
      material.specularColor*=${m.name==='Eyes'?'.06':m.name==='Hair'?'.18':'.31'};`);
    };
  }
  if(!gameDetail&&m.name==='Hair'){
    const reduceGlare=m.onBeforeCompile;
    m.defines={...m.defines,USE_UV:''};
    m.onBeforeCompile=shader=>{
      reduceGlare(shader);
      shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      float strand=vUv.x*900.0+1.3*sin(vUv.y*6.28);
      float grain=.5*sin(strand)+.3*sin(strand*1.73)+.2*cos(strand*2.47);
      diffuseColor.rgb*=1.0+.72*grain;
      diffuseColor.a*=1.0+.33*grain;`);
    };
  }
}
async function start(){
 const context=canvas.getContext('webgl2',{alpha:true,antialias:true});
 if(!context)throw Error('WebGL 2 unavailable');
 renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio,gameDetail?1.5:2));
 scene=new T.Scene();camera=new T.OrthographicCamera(-1,1,1,-1,.01,16);
 renderer.shadowMap.enabled=!gameDetail;renderer.shadowMap.type=T.PCFSoftShadowMap;
 scene.add(new T.HemisphereLight(0xf3f4ff,0xffdfcb,1.77));
 const target=new T.Object3D();target.position.y=1;scene.add(target);
 for(const [x,y,z,c,p] of [[-1.65,3.4,4.4,0xfff4ed,1.96],[3,1.9,3.5,0xdceafa,.74],[2,3,-3,0xb3e0ff,2.35],[-3,2,-3,0xffe1c6,1.2]]){
   const l=new T.DirectionalLight(c,p);l.position.set(x,y,z);l.target=target;scene.add(l);
   if(!gameDetail&&p===1.96){
    l.castShadow=true;l.shadow.intensity=.13;l.shadow.mapSize.set(2048,2048);
    Object.assign(l.shadow.camera,{left:-1.05,right:1.05,top:1.1,bottom:-1.1,near:.1,far:12});
    l.shadow.camera.updateProjectionMatrix();l.shadow.bias=-.00014;l.shadow.normalBias=.0013;
   }
 }
 const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
 models=await Promise.all(['Male','Female'].map(async name=>{
   const root=(await loader.loadAsync('assets/'+name.toLowerCase()+(gameDetail?'-game':'')+'.glb?v=4')).scene;
   const person=root.getObjectByName(name);
   person.traverse(finish);scene.add(person);return person;
 }));
 frame();message.hidden=true;
}
// Browsers without WebGL use eight pre-rendered angles from the same meshes.
let stills;
async function fallback(){
 const response=await fetch('assets/angles.json?v=4');
 if(!response.ok)throw Error('Missing turntable');
 const bank=await response.json();
 const views=[0,1].map(i=>{
  const img=new Image();
  img.alt=i?'Female model':'Male model';
  img.style.cssText='position:absolute;pointer-events:none;transform:translate(-50%,-50%)';
  canvas.before(img);return img;
 });
 canvas.parentElement.style.overflow='hidden';
 canvas.style.visibility='visible';
 canvas.style.opacity='0';
 canvas.style.zIndex='1';
 document.querySelector('footer p').textContent='8 views · Drag to turn · Scroll or pinch to zoom';
 stills=(w,h,height)=>{
   const k=h/height, portrait=mode===0, step=(Math.round(angle*4/Math.PI)%8+8)%8;
   views.forEach((img,i)=>{
    img.hidden=!!show&&show!==i+1;
    if(img.hidden)return;
    const key=(portrait?'p':'f')+i+step;
    if(img.dataset.angle!==key){
      img.src='data:image/webp;base64,'+bank[key];img.dataset.angle=key;
    }
    img.style.width=k*(portrait?.435:.88)+'px';
    img.style.left=w/2+(show?0:k*(i?1:-1)*(portrait?.17:.399))+'px';
    img.style.top=h/2+(mode===2?k*.145:0)+'px';
    img.style.maskImage=portrait?'radial-gradient(ellipse 56% 57% at 50% 46%,#000 80%,transparent 100%)':'none';
   });
 };
 models=[];frame();message.hidden=true;
}
start().catch(()=>fallback()).catch(()=>{
 message.textContent='Could not load the models. Check your connection and reload.';
});
