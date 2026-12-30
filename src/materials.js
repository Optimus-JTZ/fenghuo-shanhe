import * as T from '../vendor/three.module.js';
import {scans} from './props.js'

export function rng(seed){
  return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0; return seed / 4294967296}
}
export function texture(w,h,draw,repeat=true){
  const c=document.createElement('canvas'); c.width=w; c.height=h;
  draw(c.getContext('2d'),w,h);
  const map=new T.CanvasTexture(c);
  map.colorSpace=T.SRGBColorSpace;
  if(repeat) map.wrapS=map.wrapT=T.RepeatWrapping;
  map.anisotropy=4;
  return map;
}
export function gradient(stops){
  return texture(128,128,(p,w,h)=>{
    const f=p.createRadialGradient(64,64,0,64,64,64);
    for(const [n,c] of stops) f.addColorStop(n,c);
    p.fillStyle=f;p.fillRect(0,0,w,h)
  },false);
}
// Seamless value noise at several scales, with different grain in the warp and weft.
export function noiseField(n,seed,layers){
  const rand=rng(seed),a=new Float32Array(n*n);
  for(const [w,h,amt] of layers){
    const grid=Float32Array.from({length:w*h},()=>rand()-.5);
    for(let y=0,k=0;y<n;y++){
      const r=y*h/n,j=r|0,j1=(j+1)%h;let b=r-j;b=b*b*(3-2*b);
      for(let x=0;x<n;x++,k++){
        const t=x*w/n,i=t|0,i1=(i+1)%w;let f=t-i;f=f*f*(3-2*f);
        a[k]+=amt*((grid[j*w+i]*(1-f)+grid[j*w+i1]*f)*(1-b)+(grid[j1*w+i]*(1-f)+grid[j1*w+i1]*f)*b)
      }
    }
  }
  return a;
}
function surface(kind){
  const n=kind==='floor'||kind==='wall'?1024:512, rand=rng(97+kind.charCodeAt(0));
  const wood=kind==='wood', fabric=kind==='jute', brick=kind==='brick', floor=kind==='floor';
  const layers=wood?[[4,9,46],[3,51,55],[5,110,33],[8,238,46],[45,256,48]]:
    [[4,4,70],[9,9,49],[21,21,46],[53,53,30],[123,123,28],[252,252,26]];
  const noise=noiseField(n,243,layers);
  return texture(n,n,(p)=>{
    const f=p.createImageData(n,n);
    for(let y=0,k=0;y<n;y++)for(let x=0;x<n;x++,k++){
      const bend=wood?Math.floor(3*Math.sin(x*Math.PI/256)+2*Math.sin(.075*y+.0245*x)):0;
      let v=166+noise[(k+bend*n+n*n)%(n*n)]+(rand()-.5)*(fabric?63:35);
      if(fabric)v+=14*Math.sin(x*Math.PI/2)+17*Math.cos(y*Math.PI/2)+22*Math.cos((x+y)*Math.PI/4);
      if(brick){
        const r=y>>5,b=(x+48*(r%2))%128;
        v+=Math.sin(r*276+Math.floor((x+48*(r%2))/128)*178)*28;
        if((y%32)<2+rand()||b<3+rand())v=96+rand()*44;
        if(y%32===3||b===4) v+=28
      }
      if(rand()<.013)v*=.55;
      f.data[k*4]=v;f.data[k*4+1]=v;f.data[k*4+2]=v;f.data[k*4+3]=255
    }
    p.putImageData(f,0,0);
    if(wood||fabric||brick)return;
    if(floor){
      for(let i=0;i<4;i++){
        p.fillStyle='#201e1b47';p.fillRect(i*n/4,0,2,n);p.fillRect(0,i*n/4,n,2);
        p.fillStyle='#ffffff33';p.fillRect(i*n/4+2,0,1,n);p.fillRect(0,i*n/4+2,n,1);
      }
    }
    for(let i=0;i<190;i++){
      let x=rand()*n,y=rand()*n;
      p.fillStyle='rgba(24,20,14,'+(.04+rand()*.18)+')';
      if(!floor)p.fillRect(x,y,1+rand()*6,rand()*170);
      p.beginPath();p.moveTo(x,y);
      const a=rand()*Math.PI*2;
      for(let j=0;j<4+rand()*19;j++){
        x+=Math.cos(a)*6+rand()*15-8;y+=Math.sin(a)*6+rand()*15-8;
        p.lineTo(x,y)
      }
      p.lineWidth=.3+rand()*1.4;p.strokeStyle='rgba(30,21,15,'+(rand()*.42)+')';p.stroke()
    }
    for(let i=0;i<750;i++){
      const x=rand()*n,y=rand()*n;
      p.fillStyle='rgba(25,20,16,'+rand()*.32+')';
      for(let j=0;j<23;j++)p.fillRect(x+rand()*14,y+rand()*14,1+rand()*3,rand()*3)
    }
  })
}
export function palette(){
  const out={};
  for(const [k,c,b,r] of [
    ['floor',0x938d82,.068,.71],['wall',0xc5bfb0,.058,.89],['brick',0x965c41,.075,.88],['plaster',0xd8d3c4,.06,.93],
    ['wood',0xbf9465,.018,.76],['jute',0xd7b77f,.016,1]
  ]){
    const map=scans[k+'_Diffuse']?.clone()||surface(k);
    if(scans[k+'_Diffuse']){
      const normalMap=scans[k+'_nor_gl'].clone(),roughnessMap=scans[k+'_Rough'].clone();
      const repeat=({jute:.48,wall:1,floor:1,wood:1,brick:1,plaster:1})[k];
      for(const tx of [map,normalMap,roughnessMap])tx.repeat.set(repeat,repeat);
      const tint=({jute:0xd3e4f0,wall:0xd0dcdf,floor:0xd6d5d4,wood:0xfce9d5,brick:0xdecbbb,plaster:0xbebcb1})[k];
      out[k]=new T.MeshStandardMaterial({map,color:tint,normalMap,normalScale:new T.Vector2(.78,.78),roughnessMap,roughness:1});
    }else out[k]=new T.MeshStandardMaterial({map,color:c,bumpMap:map,bumpScale:b,roughness:r})
  }
  out.metal=new T.MeshStandardMaterial({color:0x393633,metalness:.53,roughness:.56});
  out.rust=new T.MeshStandardMaterial({color:0x66442c,metalness:.3,roughness:.7});
  out.green=out.wood.clone();out.green.color.set(0x95ae80);
  // Project masonry on its actual dimensions. UV coordinates from a unit cube stretched
  // brick courses over the whole window and repeated seams at every column.
  for (const [name,period] of Object.entries({wall:2.55,floor:4.1,brick:1.9,plaster:3.18})){
    const mat=out[name];
    mat.customProgramCacheKey=()=> 'masonry_'+name;
    mat.onBeforeCompile=shader=>{
      shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`
        #include <uv_vertex>
        vec4 wp=vec4(position,1.);
        vec3 wn=normal;
        #ifdef USE_INSTANCING
          wp=instanceMatrix*wp;
          wn=normalize(mat3(instanceMatrix)*wn);
        #endif
        vec3 axis=abs(wn);
        vec2 wallUV=axis.y>.7?wp.xz:axis.x>.7?wp.zy:wp.xy;
        wallUV/=${period.toFixed(3)};
        vMapUv=wallUV;
        vNormalMapUv=wallUV;
        vRoughnessMapUv=wallUV;
      `)
    }
  }
  out.gold=new T.MeshStandardMaterial({color:0xd39a48,metalness:.66,roughness:.35});
  out.ao=new T.MeshBasicMaterial({color:0x100d08,map:gradient([[0,'#fff'],[.45,'#ffffffa0'],[1,'#ffffff00']]),transparent:true,opacity:.84,depthWrite:false});
  return out
}

// Batch static props by material and primitive. Scale UVs in metres on each face.
export function batches(scene){
  const buckets=new Map(), tmp=new T.Object3D(), v=new T.Color();
  const geoBox=new T.BoxGeometry(),plane=new T.PlaneGeometry(),tube=new T.CylinderGeometry(1,1,1,12);
  function put(g,m,x,y,z,w,h,d,rx=0,ry=0,rz=0,color=0xffffff){
    tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.rotation.set(rx,ry,rz);tmp.updateMatrix();
    const partition=scene.userData.capture19
    if(partition&&partition(g,m,tmp,color))return
    let byGeo=buckets.get(m);if(!byGeo)buckets.set(m,byGeo=new Map());
    let arr=byGeo.get(g);if(!arr)byGeo.set(g,arr=[]);
    arr.push([tmp.matrix.clone(),v.set(color).clone(),scene.userData.tree21,scene.userData.owner22])
  }
  function finish(inspect){
    for(const [m,data] of buckets)for(const [g,arr] of data){
      inspect?.(g,m,arr)
      const mesh=new T.InstancedMesh(g,m,arr.length);
      mesh.userData.rigidBatch19=true;
      arr.forEach(([matrix,col,tree,owner],i)=>{
        if(owner)(mesh.userData.owners22??=[])[i]=owner
        mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,col)
        if(tree&&g.type==='CylinderGeometry')tree.stems.push({matrix,mesh,i})
      });
      mesh.castShadow=mesh.receiveShadow=!m.transparent&&!m.isMeshBasicMaterial;
      scene.add(mesh)
    }
    buckets.clear()
  }
  return {put,finish,box:(...p)=>put(geoBox,...p),tube:(...p)=>put(tube,...p),flat:(m,x,y,z,w,h,rx=0,ry=0,rz=0,color)=>put(plane,m,x,y,z,w,h,1,rx,ry,rz,color)}
}

