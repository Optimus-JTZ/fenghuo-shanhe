import * as T from '../vendor/three.module.js'
import {scans} from './props.js'
import {rng,texture,gradient} from './materials.js'

// Segments follow Blender's exported order (skin, rolled piping, saddle
// stitches). Tint vertices of the original moving mesh rather than attaching
// another static strip in space. This also works on the falling sack LODs.
function burlap(hall){
  let bags=0
  const materials=new Set(),geometries=new Set()
  for(const item of hall.children){
    if(!item.isInstancedMesh||!item.material.customProgramCacheKey().startsWith('warp-weft-6'))continue
    const g=item.geometry,m=item.material
    if(!geometries.has(g)){
      geometries.add(g)
      const n=g.index.count/3
      if(n===21120||n===3808){
        // The index and attributes of each component are contiguous. The
        // bag geometry is also used in other locations; keep its source intact.
        const local=g.clone()
        const colours=local.attributes.color,indices=local.index.array
        const rolled=indices[(n===21120?14336:2912)*3]
        const stitched=n===21120?indices[17920*3]:colours.count
        for(let i=rolled;i<colours.count;i++){
          const t=i<stitched?.43:2.54
          colours.setXYZ(i,colours.getX(i)*t,colours.getY(i)*t*.93,colours.getZ(i)*t*.81)
        }
        item.geometry=local
      }
    }
    bags+=item.count
    if(materials.has(m))continue
    materials.add(m)
    const before=m.onBeforeCompile,key=m.customProgramCacheKey()
    m.onBeforeCompile=function(shader,renderer){
      before.call(this,shader,renderer)
      shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
        #include <roughnessmap_fragment>
        vec2 fibre=sackP.xz+vec2(sackP.y*.139,sackP.y*.81);
        float micro=texture2D(map,fibre*5.+bale).g;
        float coarse=texture2D(map,fibre*1.01+bale*.38).r;
        float age=smoothstep(.012,.29,coarse+.045*bale);
        float fadeClose=1.-smoothstep(1.8,4.7,length(vViewPosition));
        // A thread's shadow, lighter rub along the folds, isolated grains of grit.
        float relief=clamp(.72+1.52*micro+.27*age,.68,1.64);
        diffuseColor.rgb*=mix(1.,relief,fadeClose*.75)*mix(vec3(.70,.63,.56),vec3(1.1,1.05,.97),.42+.58*age);
        roughnessFactor=mix(roughnessFactor,.92+.08*age,fadeClose);
      `)
    }
    m.customProgramCacheKey=()=>key+'-saddle10'
    m.needsUpdate=true
  }
  return bags
}

const PI=Math.PI,TAU=PI*2
const V=(...q)=>new T.Vector3(...q)

// Merge different shapes sharing one scanned material at build time. All
// dimensions and UV repeat lengths refer to metres in warehouse coordinates.
function layer(root,name,mat,period=1){
  const xyz=[],uv=[],col=[],idx=[]
  const pt=V(),direction=V(),nMat=new T.Matrix3(),hue=new T.Color()
  function stamp(g,matrix,tint=0xffffff){
    const a=g.attributes,base=xyz.length/3
    nMat.getNormalMatrix(matrix);hue.set(tint)
    for(let i=0;i<a.position.count;i++){
      pt.fromBufferAttribute(a.position,i).applyMatrix4(matrix)
      direction.fromBufferAttribute(a.normal,i).applyMatrix3(nMat)
      xyz.push(pt.x,pt.y,pt.z)
      const w=Math.abs(direction.y),u=Math.abs(direction.x),d=Math.abs(direction.z)
      uv.push((u>Math.max(w,d)?pt.z:pt.x)/period,(w>Math.max(u,d)?pt.z:pt.y)/period)
      const f=a.color?a.color.getX(i):1
      col.push(hue.r*f,hue.g*f,hue.b*f)
    }
    if(g.index)for(const i of g.index.array)idx.push(i+base)
    else for(let i=0;i<a.position.count;i++)idx.push(base+i)
  }
  // Independent polygon runs maintain hard boundaries at flaked plaster.
  function face(c,points){
    const h=xyz.length/3
    hue.set(c)
    for(const p of points){
      xyz.push(p.x,p.y,p.z)
      uv.push((p.x+.23*p.z)/period,(p.y-.622*p.z)/period)
      col.push(hue.r,hue.g,hue.b)
    }
    for(let i=2;i<points.length;i++)idx.push(h,h+i-1,h+i)
  }
  function finish(){
    const g=new T.BufferGeometry()
    for(const [key,buffer,size] of [['position',xyz,3],['uv',uv,2],['color',col,3]])g.setAttribute(key,new T.Float32BufferAttribute(buffer,size))
    g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere()
    const piece=new T.Mesh(g,mat)
    piece.name=name;piece.receiveShadow=true;root.add(piece)
  }
  return {stamp,face,finish}
}

export function relief10(hall){
  const root=new T.Group()
  root.name='二楼 · 风化近景'
  root.userData.sacks=burlap(hall)
  hall.add(root)
  const r=rng(379224),pick=a=>a[Math.floor(r()*a.length)],span=(a,b)=>a+(b-a)*r()
  function material(name,metalness,roughness,normal,colour=true){
    return new T.MeshStandardMaterial({
      vertexColors:true,metalness,roughness,side:T.DoubleSide,
      map:colour?scans[name+'_Diffuse']:null,normalMap:scans[name+'_nor_gl'],
      normalScale:new T.Vector2(normal,normal),roughnessMap:scans[name+'_Rough']
    })
  }
  const concrete=layer(root,'砂浆与剥离面',material('wall',0,.96,1.16),1.12)
  const chips=layer(root,'碎砖与砂石',material('rubble',0,1,.92),.8)
  const iron=layer(root,'窗楣铁件与露筋',material('patina',.39,.8,1.15,false),.54)
  const oak=layer(root,'开裂的压条',material('wood',0,.82,1.14),.89)
  const brass=layer(root,'黄铜空壳',material('patina',.71,.53,.36,false),.24)
  const boxG=new T.BoxGeometry(),tubeG=new T.CylinderGeometry(1,1,1,8),pitted=new T.DodecahedronGeometry(1)
  const unit=new T.Object3D(),axis=V(0,1,0),vec=V(),ends=[]
  function block(group,p,s,tint,rx=0,ry=0,rz=0,g=boxG){
    unit.position.copy(p);unit.scale.copy(s);unit.rotation.set(rx,ry,rz);unit.updateMatrix()
    group.stamp(g,unit.matrix,tint)
  }
  function pin(group,a,b,radius,tint){
    vec.subVectors(b,a)
    unit.position.lerpVectors(a,b,.5)
    unit.scale.set(radius,vec.length(),radius)
    unit.quaternion.setFromUnitVectors(axis,vec.normalize());unit.updateMatrix()
    group.stamp(tubeG,unit.matrix,tint)
  }
  function shadow(x,y,z,w,d,angle){
    unit.position.set(x,y,z);unit.scale.set(w,d,1)
    unit.rotation.set(-PI*.5,0,angle);unit.updateMatrix();ends.push(unit.matrix.clone())
  }
  // Build broken sections in a surface-local basis. The inner plate is
  // dark and rough, the undercut is faceted and the outer plaster tapers.
  function pocket(origin,scaleX,scaleY,angle,ceiling,rodCount){
    const cs=Math.cos(angle),sn=Math.sin(angle)
    const P=(x,y,z)=>ceiling
      ?V(origin.x+x*cs-y*sn,origin.y-z,origin.z+x*sn+y*cs)
      :V(origin.x+x*cs-y*sn,origin.y+x*sn+y*cs,origin.z+z)
    const edges=[]
    const shift=span(0,Math.PI)
    for(let i=0;i<32;i++){
      const t=TAU*i/32
      const v=span(.83,1.11)+.075*Math.sin(3*t+shift)+.05*Math.cos(11*t+shift)
      const x=Math.cos(t)*v*scaleX,y=Math.sin(t)*v*scaleY
      edges.push([P(.76*x,.76*y,.004),P(.831*x,.831*y,span(.027,.047)),
        P(x,y,span(.006,.017)),P(x*1.075,y*1.075,-.004)])
      if(i%5===1){
        const d=span(.93,1.01)
        block(chips,P(x*d,y*d,.009),V(span(.021,.046),span(.017,.034),.016),0xb0a899,span(-1,1),r(),r(),pitted)
      }
      if(i%6===1){
        const k=Math.sin(i*4.4)*.071
        const a=P(x*.95,y*.95,.010),b=P(x*1.24,y*1.24+k,.006)
        const c=P(x*1.52,y*1.49+k*.8,.005)
        const n=P(x*1.24+.004,y*1.24+k+.004,.005)
        concrete.face(0x44362e,[a,b,n,P(x*.95+.008,y*.95+.009,.009)])
        concrete.face(0x514638,[b,c,n])
      }
    }
    for(let j=0;j<32;j++){
      const a=edges[j],b=edges[(j+1)%32]
      chips.face(pick([0x4c4138,0x463b31,0x493e35]),[P(0,0,.006),a[0],b[0]])
      concrete.face(pick([0x584c40,0x61554b,0x726257]),[a[0],a[1],b[1],b[0]])
      concrete.face(pick([0xc7b6a0,0xd5cabc,0xb3a798]),[a[1],a[2],b[2],b[1]])
      concrete.face(0xb2a190,[a[2],a[3],b[3],b[2]])
    }
    for(let i=0;i<11;i++){
      const y=span(-.56,.56)*scaleY
      const n=span(.012,.038)
      block(chips,P(span(-.55,.55)*scaleX,y,.008),V(n,n*.71,n*.69),pick([0x978679,0x646058,0x554b3f]),r(),r(),r(),pitted)
    }
    for(let i=0;i<rodCount;i++){
      const v=(i-(rodCount-1)*.5)*scaleY*.59
      let prev=P(-scaleX*.97,v,-.019)
      const tone=pick([0x8f5734,0x70412b,0x603725])
      for(let j=1;j<=12;j++){
        const u=j/6-1
        const next=P(u*scaleX,v+.011*Math.sin(5*u),.028+.028*Math.cos(u*3.28)-.018*u*u)
        pin(iron,prev,next,.011,tone)
        prev=next
      }
    }
    for(let i=0;i<rodCount;i++){
      const u=(i-.52)*.68*scaleX
      const n=P(u,scaleY*.91,-.015),c=P(u,.016,.076),v=P(u+.015,-scaleY*.98,-.01)
      pin(iron,n,c,.0065,0x75412a);pin(iron,c,v,.0065,0x74452f)
    }
  }
  // Recessed steel insert and chipped wooden sill. All additions are
  // attached to fixed lintels or the masonry below 0.70 m, never to glass.
  for(const x of [-16,-8,0,8,16]){
    const tone=pick([0xc49f7c,0xddba92,0xb79570])
    const y=2.947,z=.373
    block(oak,V(x,y,z),V(5.44,.104,.076),tone)
    block(iron,V(x,y-.059,z+.002),V(5.5,.017,.113),0x40352a)
    block(iron,V(x,y-.038,z+.038),V(5.47,.042,.012),0x483d2e)
    // Broken grain forms raised slivers along the timber, with triangular voids.
    for(let i=0;i<24;i++){
      const a=span(-2.63,2.53)+x,w=span(.04,.21)
      oak.face(pick([0x625545,0xeccaa2,0x302219]),[V(a,y+.042,z+.04),V(a+w,y+.036,z+.039),
        V(a+span(0,w),y+span(.004,.027),z+.043)])
    }
    for(let i=-3;i<=3;i++){
      const a=x+i*.836
      block(iron,V(a,y+.01,z+.046),V(.067,.128,.009),0x5a5146)
      pin(iron,V(a,y+.032,.423),V(a,y+.032,.44),.014,0x857364)
    }
    // The fixed jamb has an angle cleat under the lintel. The shelf sits
    // within the masonry edge, above the removable wooden braces.
    for(const s of [-1,1]){
      const a=x+s*2.741
      block(iron,V(a,2.86,.014),V(.401,.072,.508),0x413930)
      block(iron,V(a,2.827,.034),V(.437,.025,.545),0x735745)
      block(iron,V(a+s*.12,2.715,.279),V(.131,.362,.027),0x635347)
      block(iron,V(a+s*.12,2.637,.218),V(.099,.031,.193),0x40352d)
      for(const h of [2.592,2.784])pin(iron,V(a+s*.12,h,.285),V(a+s*.12,h,.31),.014,0x886650)
      iron.face(0x564638,[V(a+s*.087,2.83,.292),V(a-s*.181,2.83,.295),V(a+s*.087,2.656,.292)])
    }
    block(iron,V(x,.576,.391),V(5.59,.034,.017),0x55493d)
    for(let k=0;k<2;k++){
      let a=-2.8
      while(a<2.77){
        const w=Math.min(2.8-a,span(.41,.95))
        block(concrete,V(x+a+w*.5,.603+k*.063,.394),V(w-.005,.061,.02),pick([0xb9aa98,0xb9b09f,0xa99b87]),0,0,span(-.004,.004))
        a+=w
      }
    }
    for(let k=0;k<7;k++){
      const a=x-2.35+.8*k
      pin(iron,V(a,.576,.395),V(a,.576,.413),.011,0x827369)
    }
    // Thin mortar joints traced over the lower brickwork. Their thickness
    // keeps new impact marks on the exposed brick faces visible.
    for(let j=0;j<6;j++){
      const y=.091*(j+1)
      block(concrete,V(x,y,.265),V(5.64,.006,.002),0x978c77)
      for(let t=0;t<19;t++){
        const a=x-2.78+.282*t+j%2*.137
        block(concrete,V(a,y-.046,.265),V(.007,.09,.002),0x857c6b)
      }
    }
    const where=x+(x===0?.92:pick([-1,1])*span(.43,1.75))
    pocket(V(where,3.567,.265),span(.44,.83),span(.177,.279),span(-.16,.16),false,x===0?2:1)
  }
  for(const [x,z,w,h,t] of [[-1.07,3.15,.95,.38,.34],[7.35,6.47,1.2,.44,-.18],[-14.24,1.35,.71,.32,.31],[1.81,12.66,.81,.38,-.17],[-8.6,16.3,.67,.32,.5]]){
    pocket(V(x,4.229,z),w,h,t,true,2)
  }
  for(const [x,z,w] of [[-1.68,5,.98],[2.12,11,.75],[9.55,17,.54],[-10.15,5,.77],[-16.5,11,.83]]){
    pocket(V(x,3.978,z+.25),w,.165,span(-.035,.035),false,1)
  }
  // Open rims, extractor groove, recessed primer and blackened case mouths.
  const casing=new T.LatheGeometry([[0,-.0282],[.0027,-.0282],[.00295,-.02865],[.00566,-.02865],
    [.00593,-.02838],[.00593,-.02705],[.00504,-.02663],[.00504,-.02539],[.00584,-.02455],
    [.00564,.0138],[.00454,.0189],[.00447,.02814],[.00423,.02831],[.00386,.02814],
    [.00386,.0218],[.00378,.0198],[0,.0198]].map(a=>new T.Vector2(...a)),12)
  const shades=[]
  for(let i=0;i<casing.attributes.position.count;i++){
    const t=[.09,.59,.48,.95,1.2,.99,.42,.55,1,.87,.58,.77,1.2,.49,.06,.03,.04][i%17]
    shades.push(t,t,t)
  }
  casing.setAttribute('color',new T.Float32BufferAttribute(shades,3))
  // A loose charger and a few discarded cases at the fixed resupply box.
  // They stay on the timber ledge and do not ride the high-detail sacks.
  for(let j=0;j<3;j++){
    block(brass,V(1.35+j*.132,.7259,6.256),V(1,1,1),0xcb9d60,1.593,0,j*1.36+.26,casing)
  }
  const copper=new T.LatheGeometry([[0,.00396],[.004,.0052],[.004,.0098],[.0031,.015],[.00095,.022],[0,.023]].map(q=>new T.Vector2(...q)),12)
  for(let j=0;j<5;j++){
    const x=1.01+j*.013
    block(brass,V(x,.728,6.234),V(1,1,1),0xd4a050,PI/2,0,0,casing)
    block(brass,V(x,.728,6.259),V(1,1,1),0xc77240,PI/2,0,0,copper)
  }
  block(iron,V(1.036,.7218,6.208),V(.071,.002,.015),0x4d473e)
  block(iron,V(1.036,.732,6.205),V(.071,.004,.006),0x514b42)
  // The slab top is at -3 mm in the warehouse source. Each case rests on
  // its rim and bottle shoulder instead of hovering above the ground.
  for(const x of [-16,-8,0,8,16]){
    const nx=x+span(.62,1.09),nz=span(1.15,1.66)
    for(let k=0;k<13;k++){
      const a=span(0,TAU),d=.06+.8*r()**1.34
      const xx=nx+d*Math.cos(a),zz=Math.max(.64,nz+d*Math.sin(a)),yaw=span(-1.95,1.9)
      block(brass,V(xx,.00277,zz),V(1,1,1),pick([0xa47d40,0xcc984c,0xd2aa63,0xb99056]),PI*.5+.018,0,yaw,casing)
      shadow(xx,-.0018,zz,.031,.098,yaw)
    }
    // A pair of empty pressed-steel cartridge clips, one with a curled lip.
    for(let k=0;k<2;k++){
      const xx=x+span(-.7,.38),zz=span(.71,1.78),angle=r()*PI
      const at=(u,h,v)=>V(xx+u*Math.cos(angle)+v*Math.sin(angle),h,zz-u*Math.sin(angle)+v*Math.cos(angle))
      block(iron,at(0,-.0006,0),V(.068,.003,.014),0x655b4a,0,angle)
      for(const s of [-1,1]){
        block(iron,at(0,.0027,s*.0068),V(.067,.007,.0017),0x94846c,0,angle)
        block(iron,at(0,.0064,s*.0054),V(.066,.0013,.0034),0x776955,0,angle)
      }
      for(let j=-2;j<=2;j++)block(iron,at(j*.0118,.0013,0),V(.004,.0017,.009),0x26231c,0,angle)
      shadow(xx,-.0018,zz,.112,.046,angle)
    }
    // Wind and passing boots bank the chips under the corners of each bay.
    for(const s of [-1,1])for(let i=0;i<28;i++){
      const xx=x+s*(2.48+span(-.58,.5)),zz=.39+r()**2*.94
      const d=.008+.068*r()**2.3,hh=d*span(.28,.62)
      block(chips,V(xx,hh*.45-.002,zz),V(d,hh,d*span(.34,.86)),
        pick([0xb6a086,0xd5c6b7,0x904f37,0xa68367,0xffede3]),.13,r()*TAU,.13,pitted)
      if(d>.022)shadow(xx,-.00175,zz,d*2.8,d*2.12,r())
    }
  }
  // Numbered tie-on stock cards are fictional inventory codes only. Each
  // card is kept on a fixed support, never on a removable crate or gate.
  const tags=texture(1024,512,(ctx,w,h)=>{
    ctx.fillStyle='#d6ba82';ctx.fillRect(0,0,w,h)
    for(let i=0;i<7200;i++){
      ctx.fillStyle=pick(['#352c1617','#7e4e2b1e','#ffffff24'])
      ctx.fillRect(r()*w,r()*h,r()**4*28+1,r()*6)
    }
    for(let j=0;j<4;j++){
      const x=j%2*512,y=(j>>1)*256
      ctx.save();ctx.translate(x,y)
      ctx.strokeStyle='#654823';ctx.lineWidth=5;ctx.strokeRect(19,18,475,218)
      ctx.lineWidth=2;ctx.strokeRect(25,24,463,206)
      ctx.fillStyle='#352e1f';ctx.font='bold 133px Georgia,serif'
      ctx.textAlign='center';ctx.fillText(['II  04','II  09','II  16','II  18'][j],273,171)
      ctx.beginPath();ctx.arc(72,128,19,0,TAU);ctx.fill()
      ctx.translate(406,166);ctx.rotate(-.21);ctx.strokeStyle='#8c3218b8';ctx.lineWidth=6
      ctx.strokeRect(-34,-34,68,68);ctx.strokeRect(-20,-20,40,40);ctx.restore()
    }
    for(let i=0;i<540;i++){
      ctx.fillStyle='#d6bb8790';ctx.fillRect(r()*w,r()*h,span(3,9),span(.5,3))
    }
  },false)
  const cards=new T.BufferGeometry(),cardP=[],cardI=[],uv=[]
  for(const [j,[x,y,z]] of [[-9.28,1.57,8.665],[6.65,1.53,12.665],[1.214,.426,6.331],[-9.29,.554,8.665]].entries()){
    const angle=span(-.175,.175),cx=x-.071,cy=y-.071*angle
    const pos=(u,v)=>V(x+u-v*angle,y+v+u*angle,z+.011+.003*Math.cos(v*27))
    block(oak,pos(0,0),V(.225,.125,.007),0x976d49,0,0,angle)
    const base=cardP.length/3
    for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
      const p=pos(u*.104,v*.051)
      cardP.push(p.x,p.y,p.z+.006)
      uv.push((j%2+.5+.493*u)/2,(1-(j>>1)+.5+.489*v)/2)
    }
    cardI.push(base,base+1,base+2,base,base+2,base+3)
    pin(iron,V(cx,cy,z-.011),V(cx,cy,z+.026),.0056,0x4f382a)
  }
  cards.setAttribute('position',new T.Float32BufferAttribute(cardP,3))
  cards.setAttribute('uv',new T.Float32BufferAttribute(uv,2));cards.setIndex(cardI);cards.computeVertexNormals()
  const tickets=new T.Mesh(cards,new T.MeshStandardMaterial({map:tags,roughness:.96}))
  tickets.name='固定货箱 · 编号牌';tickets.receiveShadow=true;root.add(tickets)
  const tint=gradient([[0,'#ffffff'],[.4,'#ffffffad'],[1,'#ffffff00']])
  const ao=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({
    color:0x150e0a,map:tint,transparent:true,depthWrite:false,opacity:.79,
    polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1
  }),ends.length)
  ao.name='碎屑落地阴影';root.add(ao)
  ends.forEach((m,i)=>ao.setMatrixAt(i,m))
  for(const g of [concrete,chips,iron,oak,brass])g.finish()
  hall.parent?.userData.indirect?.bind(root)
  return root
}
