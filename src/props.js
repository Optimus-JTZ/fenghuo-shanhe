import * as T from '../vendor/three.module.js'
import {scalarImage14} from './scalars14.js'
export const scans={}
const meshGroups={}
export async function preload(){
  const loader=new T.TextureLoader()
  await Promise.all(Object.entries(window.SCANS).map(async([name,src])=>{
    if(name==='spalls'){
      scans.spalls=new Float32Array(await (await fetch(src)).arrayBuffer())
    }else if(name==='transport'||name==='transport12'){
      scans[name]=new Uint8Array(await (await fetch(src)).arrayBuffer())
    }else if(name==='cast'||name==='recruits'||name==='ranks'||name==='interiors19'||/^districtLight\d+$/.test(name)||name==='grove20'||name==='arcadeLight20'||name==='furnish20'||name==='districtLight21'||name==='districtLight22'||name==='keeps22'||name==='districtLight24'||name==='fieldwork24'||name==='support26'||name==='support27'||/^(forms|districtLight|goods|market|indoor|rear|boats|civic|industry|orchard)27$/.test(name)||/^(looms|foundry|depot|yards|barges|artisan|civil|hill|shop|hall|forms|districtLight)28$/.test(name)||/^(nen|railway|post|carter|mill|alley|passage|stove|tools|field|mason|caravan|shaft|forms|districtLight)29$/.test(name)||/^(skiff|hold|quay|net|porch|rafts|shore|firebox|mortar|trades|hall|gate|towpath|wooden|forms)30$/.test(name)||/^(luo|xiang|village|bund|peer|forms)31$/.test(name)||/^(heng|han|fort|radio|camp|forms)32$/.test(name)||/^(ping|liao|bridge|street|rhythm|forms)33$/.test(name)){
      const raw=await(await fetch(src)).arrayBuffer()
      const size=new DataView(raw).getUint32(0,true)
      const metadata=JSON.parse(new TextDecoder().decode(raw.slice(4,4+size)))
      scans[name]={raw,metadata,start:size+4}
    }else if(name==='props'){
      const raw=await(await fetch(src)).arrayBuffer()
      const size=new DataView(raw).getUint32(0,true)
      const manifest=JSON.parse(new TextDecoder().decode(raw.slice(4,4+size)))
      for(const [group,meshes] of Object.entries(manifest)){
        meshGroups[group]={}
        for(const [mat,[[a,n],[b,count]]] of Object.entries(meshes)){
          const g=new T.BufferGeometry()
          const attr=new T.InterleavedBuffer(new Float32Array(raw,a+size+4,n),8)
          for(let [key,num,offset] of [['position',3,0],['normal',3,3],['uv',2,6]])g.setAttribute(key,new T.InterleavedBufferAttribute(attr,num,offset))
          g.setIndex(new T.BufferAttribute(new Uint32Array(raw,b+size+4,count),1))
          if(group.startsWith('sack')){
            const pos=g.attributes.position,col=[]
            for(let i=0;i<pos.count;i++){
              const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
              const noise=.08*Math.sin(33*x+14*y+7*z)+.045*Math.sin(86*z-19*x+91*y)+.09*Math.cos(17*z-12*x)
              const shade=Math.min(1,.54+.25*Math.cos(7*x)+.33*y+noise)
              col.push(shade*.75,shade*.88,shade)
            }
            g.setAttribute('color',new T.Float32BufferAttribute(col,3))
          }
          meshGroups[group][mat]=g
        }
      }
    }else{
      const map=await loader.loadAsync(src)
      map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=6
      if(name.startsWith('ridge27_')||name.startsWith('portrait13_')||name.startsWith('portrait26_')||name.startsWith('portrait27_')){map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.ClampToEdgeWrapping;map.anisotropy=4}
      if(name.startsWith('recruits_')||name.endsWith('_Diffuse')||['sky','nightsky','ledgers','weapon_walnut','zhouface','manface','castface','flames'].includes(name))map.colorSpace=T.SRGBColorSpace
      if(name.endsWith('sky')||name.endsWith('face')||name==='flames'||name==='ledgers')map.wrapS=map.wrapT=T.ClampToEdgeWrapping
      scans[name]=name.endsWith('_Rough')?scalarImage14(map):map
    }
  }))
}
export const bags15=new WeakMap()
export function details(scene,base,put){
  const cloth=base.jute.clone();cloth.vertexColors=true
  // Use the sack's local three-dimensional position instead of the pinched UV pole.
  cloth.normalScale.set(.21,.21)
  cloth.roughness=1.28
  cloth.customProgramCacheKey=()=> 'warp-weft-6'
  cloth.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 sackP;varying vec3 sackN;varying float bale;\n'+shader.vertexShader.replace('#include <uv_vertex>',`
      #include <uv_vertex>
      sackP=position;sackN=normal;
      bale=fract(sin(dot(instanceMatrix[3].xz,vec2(3.75,2.92)))*125.08);
      vNormalMapUv=(position.xz+position.y*vec2(.034,.66))*2.51;
      vRoughnessMapUv=vNormalMapUv;
    `)
    shader.fragmentShader='varying vec3 sackP;varying vec3 sackN;varying float bale;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      vec3 warp=pow(abs(normalize(sackN)),vec3(5.));
      warp/=max(.00001,dot(warp,vec3(1.)));
      vec3 q=sackP*2.68+bale;
      vec3 weave=texture2D(map,q.zy).rgb*warp.x+texture2D(map,q.xz).rgb*warp.y+texture2D(map,q.xy).rgb*warp.z;
      float dust=texture2D(map,sackP.xz*.51+bale).r;
      float stains=texture2D(map,q.xz*.042+vec2(bale,.28)).r;
      float band=abs(abs(sackP.x+.011*sin(sackP.z*29.+bale))-.297);
      float printInk=(1.-smoothstep(.007,.009,band)+1.-smoothstep(.002,.003,abs(band-.017)))*step(.48,bale);
      diffuseColor.rgb*=weave*(.65+.22*bale+.16*dust+.46*stains)*mix(vec3(1.),vec3(.28,.33,.36),clamp(printInk*(.9-dust*.7),0.,1.));
    `)
  }
  const pbr=(color,metalness,roughness)=>new T.MeshStandardMaterial({color,metalness,roughness})
  const tones={jute:base.jute,iron:pbr(0x68564a,.55,.34),brass:pbr(0xf6c070,.6,.24),copper:pbr(0xe28b42,.62,.24),
    green:base.green,wood:base.wood,black:pbr(0x27221a,.24,.81),ivory:pbr(0xb79f7b,.05,.85),
    flame:new T.MeshBasicMaterial({color:0xfff5bd,toneMapped:false}),
    glass:new T.MeshPhysicalMaterial({color:0xffbf6c,emissive:0xe17619,emissiveIntensity:.84,metalness:.1,roughness:.2,transparent:true,opacity:.47,depthWrite:false,side:T.DoubleSide})}
  function place(name,x,y,z,scale=1){
    for(const [key,g] of Object.entries(meshGroups[name]))put(g,tones[key],x,y,z,scale,scale,scale)
  }
  const bags=[],dummy=new T.Object3D()
  let movedBags=false
  bags15.set(scene,{bags,dirty(){movedBags=true}})
  function sack(x,y,z,w,h,rx,ry,rz,color){
    dummy.position.set(x,y,z);dummy.rotation.set(rx,ry,rz);dummy.scale.set(w,h/.24,1);dummy.updateMatrix()
    const bag={variant:bags.length%2,matrix:dummy.matrix.clone(),x,z,tint:new T.Color(color)}
    bags.push(bag)
    const original=bag.matrix.clone()
    return delta=>{
      bag.matrix.multiplyMatrices(delta,original)
      bag.x=bag.matrix.elements[12];bag.z=bag.matrix.elements[14]
      movedBags=true
    }
  }
  const groups=[]
  let prevX=-100,prevZ=-100,prevQuality='',prevFov=0
  const q=new T.Quaternion(),vp=new T.Matrix4(),frustum=new T.Frustum(),bound=new T.Sphere(new T.Vector3(),.88)
  function update(cam,quality,view){
    if(!groups.length){
      for(const key of ['sack00','sack01','sack02','sack10','sack11','sack12']){
        const instanced=new T.InstancedMesh(meshGroups[key].jute,cloth,bags.length)
        instanced.castShadow=instanced.receiveShadow=true
        instanced.frustumCulled=false;groups.push(instanced);scene.add(instanced)
      }
    }
    if(!movedBags&&Math.hypot(cam.x-prevX,cam.z-prevZ)<.114&&quality===prevQuality&&(!view||(q.angleTo(view.quaternion)<.015&&Math.abs(prevFov-view.fov)<.33)))return
    if(view){
      prevFov=view.fov;q.copy(view.quaternion)
      frustum.setFromProjectionMatrix(vp.multiplyMatrices(view.projectionMatrix,view.matrixWorldInverse))
    }
    movedBags=false
    prevX=cam.x;prevZ=cam.z;prevQuality=quality
    groups.forEach(m=>m.count=0)
    for(const b of bags){
      if(b.detached15)continue
      // One old draw submitted every bag on the storey at once. Cull by
      // each sack's current transform, including ones released by a blast.
      if(view){
        bound.center.setFromMatrixPosition(b.matrix)
        if(!frustum.intersectsSphere(bound))continue
      }
      const d=Math.hypot(cam.x-b.x,cam.z-b.z)*(quality==='low'?2.3:quality==='high'?.88:1)
      let dst=groups[b.variant*3+(d<3.9?0:d<9?1:2)]
      dst.setMatrixAt(dst.count,b.matrix);dst.setColorAt(dst.count,b.tint);dst.count++
    }
    for(const g of groups){
      g.instanceMatrix.needsUpdate=true
      if(g.instanceColor)g.instanceColor.needsUpdate=true
      g.visible=g.count>0
    }
  }
  return {sack,place,update}
}
