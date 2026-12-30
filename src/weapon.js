// Procedural view model for the Sihang chapter. All local dimensions in mm.
// Forward is -Z. The sight line lies on the local Z axis.
import * as T from '../vendor/three.module.js'
import {scans} from './props.js'
import {scalarMap14} from './scalars14.js'
import {hands,articulate,inkGeometry23,stem24} from './hand.js'
import {gestures} from './gesture.js'
import {fieldKnife11} from './bayonet11.js'
import {sidearm11} from './sidearm11.js'

const V = (x, y, z) => new T.Vector3(x, y, z)
const { sin, cos, abs, PI, pow, sign, min, max } = Math
const mix = (a, b, t) => a + (b - a) * t
const smooth = (t, a, b) => T.MathUtils.smoothstep(t, a, b)
const pulse = (t, a, b, c, d) => smooth(t, a, b) - smooth(t, c, d)

function surfaceLibrary() {
  let seed = 19371027
  function rng() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  const lattice = Float32Array.from({ length: 65536 }, () => rng() * 2 - 1)
  // Continuous, tileable value noise. s and t are powers of two.
  function noise(x, y, s, t) {
    x *= s; y *= t
    const i = Math.floor(x), j = Math.floor(y)
    x -= i; y -= j
    const x0 = i & (s - 1), x1 = (i + 1) & (s - 1)
    const y0 = (j & (t - 1)) << 8, y1 = ((j + 1) & (t - 1)) << 8
    return mix(mix(lattice[y0 | x0], lattice[y0 | x1], x),
      mix(lattice[y1 | x0], lattice[y1 | x1], x), y)
  }
  function canvasMap(w, h, draw, repeat = true) {
    const c = document.createElement('canvas')
    c.width = w; c.height = h
    draw(c.getContext('2d'), w, h)
    const map = new T.CanvasTexture(c)
    if (repeat) map.wrapS = map.wrapT = T.RepeatWrapping
    map.anisotropy = 8
    map.colorSpace = T.SRGBColorSpace
    return map
  }
  function patina(kind) {
    const wood = kind === 'stock', fabric = kind === 'cloth'
    return canvasMap(wood ? 2048 : 1024, fabric ? 1024 : 768, (ctx, w, h) => {
      const img = ctx.createImageData(w, h)
      const data = img.data
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        const u = i / w, v = j / h
        const a = noise(u, v, 8, 4), b = noise(u, v, 32, 16)
        const c = noise(u, v, 128, 64), d = rng() * 2 - 1
        let r, g, blue
        if (wood) {
          const swirl = sin(2*PI*(u*3+v))*.014 + cos(2*PI*(u-v*3))*.019
          const grain = v + a * .035 + b * .004 + c * .0016 + swirl
          const ring = sin(PI * 2 * 22 * grain + 2 * cos(4 * PI * u))
          const fiber = noise(u, grain, 16, 256)
          const faded = smooth(c*.48+b*.25+a,.42,.94)
          const pores = max(0, .31 - abs(fiber+.45)) * max(0,c+.3)
          const f = a * 16 + b * 10 + c * 8 + d * 12 + ring * 9
            + noise(u, grain, 4, 64) * 18 + fiber * 22 - pow(abs(ring), 12) * 16 - 53*pores
          r = 115 + f + faded*21; g = 60 + f * .82 + faded*26; blue = 31 + f * .58 + faded*23
        } else if (kind === 'metal') {
          const filing = noise(u,v,16,256)
          const pits = smooth(a*.21+b*.49-c*.31+d*.48,.65,1)
          const oxide = smooth(a*.42+b*.28+c*.51+d*.22,.48,.78)
          const f = 184 + a * 25 + b * 16 + c * 23 + d * 18 + filing * 16 - 79*pits
          r = f + 12*a + oxide*45; g = f - oxide*9; blue = f - oxide*39
        } else if (kind === 'skin') {
          const dust = smooth(.6*b-.84*a+.6*c+.33*d,.29,1.17)
          const dirt = smooth(b+.63*a+.56*c+.3*d,.52,1.24)
          const pore = smooth(d+.22*c,.85,1.22)
          const crease = smooth(.033-abs(noise(u+.021*a,v+.017*b,32,64)),.002,.031)
          const f = a * 10 + b * 7 + c * 6 + d * 10 - pore*25 - 23*crease
          r = 193 + f - dirt*49 - dust*18; g = 159 + f * 1.12 - dirt*43 - b*4-dust*14; blue = 138 + f * 1.1 - dirt*36-dust*8
        } else {
          const un=i+2.3*b+1.9*a, vn=j+2.1*c+1.57*a
          const twill = sin((un+vn)*PI/6)>.24
          const warp = (twill?cos(un*PI/2):sin(vn*PI/2))*26 + sin((un+vn)*PI/6)*11
          const dust = smooth(.7*a+.61*b+c*.38+d*.26,.24,.84)
          const f = 192 + warp + a * 21 + b * 19 + c * 22 + d * 19
          r = f + 5 * b + dust*39; g = f + dust*4; blue = f - 9 * b - dust*36
        }
        const k = (j * w + i) * 4
        data[k] = r; data[k + 1] = g; data[k + 2] = blue; data[k + 3] = 255
      }
      ctx.putImageData(img, 0, 0)
      const density = { stock: 6400, metal: 2600, cloth: 2000, skin: 2200 }[kind]
      for (let i = 0; i < density; i++) {
        const x = w * rng(), y = h * rng()
        ctx.strokeStyle = rng() > .55 ? kind === 'metal' ? '#fff8ee' : '#ffdfaf' : '#281611'
        ctx.globalAlpha = rng() * (kind === 'skin' ? .14 : fabric ? .21 : .56)
        ctx.lineWidth = .35 + 1.3 * rng()
        ctx.beginPath(); ctx.moveTo(x, y)
        ctx.lineTo(x + 1 + (kind === 'skin' ? 14 : 58) * pow(rng(), 3),
          y + (rng() - .5) * (i % 7 && kind !== 'skin' ? 3 : 24))
        ctx.stroke()
      }
      if (kind==='skin'||kind==='cloth') {
        for(let i=0;i<253;i++){
          const x = w*rng(), y=h*rng()
          const a = rng()*PI*2, length = rng()**4*8
          ctx.globalAlpha = (kind==='skin'?.08:.115) + (kind==='skin'?.14:.27)*rng()
          ctx.fillStyle = kind==='skin'?'#35291d':'#1b2026'
          for(let j=0;j<14;j++){
            const f=rng()*length
            ctx.fillRect(x+f*cos(a)+rng()*4,y+f*sin(a)+rng()*4,.6+rng()*1.8,.6+rng()*1.8)
          }
        }
      }
      if (wood || kind === 'metal') {
        // Short chips in the lacquer and old scratches on the metalwork.
        for (let i=0; i<(wood?148:249); i++) {
          const x = w*rng(), y = h*rng()
          const dx = (rng()-.48)*43, dy = (rng()-.5)*34
          ctx.globalAlpha = .16 + (wood ? .26 : .46)*rng()
          for (const edge of [0,1]) {
            ctx.strokeStyle = edge ? (wood ? '#dba06e' : '#f4f3e9') : '#35221a'
            ctx.lineWidth = edge ? .93 : 2.38
            ctx.beginPath(); ctx.moveTo(x,y+edge)
            ctx.quadraticCurveTo(x+dx*.47,y+dy*.53+edge,x+dx,y+dy+edge)
            ctx.stroke()
          }
        }
      }
    })
  }
  const steel = patina('metal'), skin = patina('skin'), cloth = patina('cloth')
  const front = scans.weapon_walnut || patina('stock')
  // Surface relief, gloss and pigment are independent. The receiving scene
  // supplies the reflections (no fixed camera-facing highlights).
  function microsurface(map,strength,gloss) {
    const surface=map.image, w=surface.width,h=surface.height
    const raw=document.createElement('canvas')
    raw.width=w;raw.height=h
    const pen=raw.getContext('2d',{willReadFrequently:true})
    pen.drawImage(surface,0,0)
    const rgba=pen.getImageData(0,0,w,h).data
    const n=new Uint8Array(rgba.length),r=new Uint8Array(w*h)
    for(let j=0;j<h;j++){
      const up=((j+h-1)%h-j)*w*4,down=((j+1)%h-j)*w*4
      for(let i=0;i<w;i++){
        const k=4*(w*j+i),red=rgba[k],green=rgba[k+1]
        const dx=(rgba[k+(i===0?w-1:-1)*4+1]-rgba[k+(i===w-1?1-w:1)*4+1])*strength
        const dy=(rgba[k+down+1]-rgba[k+up+1])*strength
        const unit=127/Math.sqrt(1+dx*dx+dy*dy)
        const out=4*((h-j-1)*w+i)
        n[out]=128+unit*dx;n[out+1]=128+unit*dy;n[out+2]=128+unit;n[out+3]=255
        const amount=smooth((red+green)/510,.23,.98)
        r[out/4]=min(255,255-gloss*amount+(red-green)*.25)
      }
    }
    function upload(bytes){
      const tex=new T.DataTexture(bytes,w,h,T.RGBAFormat)
      tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.generateMipmaps=true
      tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter
      tex.anisotropy=4;tex.needsUpdate=true
      return tex
    }
    return {normalMap:upload(n),roughnessMap:scalarMap14(r,w,h)}
  }
  const micro=new Map([[front,microsurface(front,.0037,100)],[steel,microsurface(steel,.00137,132)],
    [skin,microsurface(skin,.0034,59)],[cloth,microsurface(cloth,.0037,51)]])
  function mat(color, map, roughness, metalness = 0) {
    return new T.MeshStandardMaterial({ color, map, roughness, metalness, vertexColors: true,...micro.get(map) })
  }
  const stamp = canvasMap(384, 256, (ctx, w, h) => {
    ctx.textAlign = 'center'
    ctx.lineWidth = 5
    ctx.strokeStyle = ctx.fillStyle = '#ccbfa9'
    ctx.strokeRect(17, 14, w - 34, 126)
    ctx.font = 'bold 104px SimSun,serif'
    ctx.fillText('式正中', w / 2, 114)
    ctx.font = 'bold 77px Georgia,serif'
    ctx.fillText('26 - 4', w / 2, 226)
    ctx.globalCompositeOperation='destination-out'
    ctx.globalAlpha=.47
    for(let i=0;i<2200;i++)ctx.fillRect(rng()*w,rng()*h,1+rng()*6,1+rng()*3)
  }, false)
  const scale = canvasMap(128, 512, ctx => {
    ctx.textAlign = 'center'
    ctx.fillStyle = '#d0caba'
    ctx.font = 'bold 35px Georgia,serif'
    for (let k = 0; k < 10; k++) {
      ctx.fillText(10 - k, k % 2 ? 36 : 91, 44 + k * 48)
      ctx.fillRect(k % 2 ? 67 : 12, 31 + k * 48, 52, 4)
      ctx.fillRect(42, 55 + k * 48, 44, 2)
    }
  }, false)
  const serial = canvasMap(384, 80, ctx => {
    ctx.font = 'bold 76px Consolas,monospace'
    ctx.fillStyle = '#16161a'
    ctx.fillText('C  2847', 15, 64)
    ctx.fillStyle = '#e8e2ce'
    ctx.fillText('C  2847', 14, 61)
  }, false)
  // Directional grain is in object space so the machining marks turn with
  // the bolt and never turn into a pattern on the camera lens.
  function finish(base,timber,polish) {
    base.customProgramCacheKey=()=> 'sihang-wear10-'+timber+'-'+polish
    base.onBeforeCompile=shader=>{
      shader.vertexShader='varying vec3 finishPos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfinishPos=position;')
      shader.fragmentShader='varying vec3 finishPos;\n'+shader.fragmentShader
        .replace('#include <map_fragment>',`#include <map_fragment>
          vec2 crossGrain=vec2(finishPos.z,finishPos.x-.68*finishPos.y);
          vec3 wear=texture2D(map,crossGrain*vec2(.0019,.0041)+.347).rgb;
          vec3 fibres=texture2D(map,crossGrain*vec2(.013,.045)+vec2(.27,.14)).rgb;
          float rubbing=smoothstep(.48,1.2,max(vColor.r,max(vColor.g,vColor.b)));
          ${timber?`
          float chalk=smoothstep(.13,.32,wear.r+fibres.g*.38);
          float handling=exp(-pow(abs(finishPos.z-68.)*.017,2.))+.6*exp(-pow(abs(finishPos.z+340.)*.021,2.));
          diffuseColor.rgb*=vec3(.83,.875,.86)+fibres*vec3(.83,1.24,1.99);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.34,.179,.082),(.04+.31*rubbing)*chalk);
          float abrasion=.31*chalk-.111*handling-.062*rubbing;
          `:`
          float scoring=smoothstep(.34,.61,fibres.g)*smoothstep(.19,.56,wear.r);
          float oxide=smoothstep(.035,.22,wear.r-wear.b)*smoothstep(.29,.67,fibres.b);
          diffuseColor.rgb*=vec3(.68,.73,.81)+.53*fibres;
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.19,.078,.028),oxide*.59);
          diffuseColor.rgb+=vec3(.041,.038,.032)*rubbing*scoring;
          float abrasion=.108*oxide-.095*scoring-.037*rubbing;
          `}
        `)
        .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
           roughnessFactor=clamp(roughnessFactor+abrasion*.68,${timber?'0.387':polish?'0.213':'0.29'},.86);
        `)
    }
    return base
  }
  return {
    wood: finish(mat(0xfff8ea, front, .53, .025),true,false),
    stock: finish(mat(0xf1d8ba, front, .58, .025),true,false),
    steel: finish(mat(0x747b7d, steel, .63, .74),false,false),
    burnish: finish(mat(0xbbbab5, steel, .51, .84),false,true),
    iron: finish(mat(0x56585b, steel, .71, .64),false,false),
    black: mat(0x1a1a1c, steel, .82),
    brass: mat(0xf5c771, steel, .47, .64),
    copper: mat(0xd87949, steel, .48, .59),
    sling: mat(0x704b36, cloth, .77),
    jacket: mat(0x758589, cloth, .86),
    seam: mat(0x58696e, cloth, .85),
    button: mat(0x807059, steel, .58, .52),
    tape: mat(0xb3a790, cloth, .94),
    skin: mat(0xe0bca8, skin, .77),
    nail: mat(0xffded5, skin, .6),
    stamp: new T.MeshStandardMaterial({ map: stamp, transparent: true, opacity: .67, roughness:.55,metalness:.55,depthWrite:false }),
    serial: new T.MeshStandardMaterial({ map: serial, transparent: true, opacity:.78,roughness:.51,metalness:.58,depthWrite:false }),
    scale: new T.MeshStandardMaterial({ map: scale, transparent: true, opacity:.72,roughness:.45,metalness:.53,depthWrite:false })
  }
}

// Bake every rigid assembly once, retaining independent animation pivots.
function bake(group) {
  const batches = new Map()
  for (const part of group.children.slice()) {
    if (!part.isMesh) continue
    const { geometry, material } = part
    if (!batches.has(material)) batches.set(material, [])
    group.remove(part)
    part.updateMatrix()
    geometry.applyMatrix4(part.matrix)
    batches.get(material).push(geometry)
  }
  for (const [mat, geos] of batches) {
    const g = new T.BufferGeometry(), indices = []
    let n = 0
    for (const geo of geos) {
      const count = geo.attributes.position.count
      if (geo.index) for (const ix of geo.index.array) indices.push(n + ix)
      else for (let i = 0; i < count; i++) indices.push(n + i)
      n += count
    }
    for (const name of ['position', 'normal', 'uv', 'color']) {
      const size = name === 'uv' ? 2 : 3, attr = new Float32Array(n * size)
      let offset = 0
      for (const geo of geos) {
        const count = geo.attributes.position.count * size
        if (geo.attributes[name]) attr.set(geo.attributes[name].array, offset)
        else attr.fill(1, offset, offset + count)
        offset += count
      }
      g.setAttribute(name, new T.BufferAttribute(attr, size))
    }
    g.setIndex(indices)
    group.add(new T.Mesh(g, mat))
  }
}

// Sample short-range visibility in rifle space once, before any animation.
// The occluder grid contains the static receiver, wrist, fore-end and their
// fasteners. Keep the hand manipulating the bolt independent of this bake.
function contactShade(gun,bolt,m) {
  const cell=1.58, pitch=144, plane=pitch*pitch, depth=608
  const size=plane*depth, occupied=new Uint8Array(size)
  const point=V(), normal=V(), tangent=V(), second=V()
  const parts=[]
  const scratch=new T.Matrix4()
  const fix=gun.scale.x
  gun.scale.setScalar(1)
  bolt.position.y=-34
  gun.updateMatrixWorld(true)
  gun.traverse(child=>{
    if(!child.isMesh||child.material.transparent)return
    if(child.parent.name==='hand'||child.parent.name==='forearm'||child.parent.name==='clip'||child.parent.parent?.name==='clip')return
    const {position,normal,color}=child.geometry.attributes
    const idx=child.geometry.index.array,xyz=new Float32Array(position.array.length)
    scratch.copy(child.matrixWorld)
    for(let n=0;n<position.count;n++){
      point.fromBufferAttribute(position,n).applyMatrix4(scratch)
      xyz[n*3]=point.x/cell+72;xyz[n*3+1]=point.y/cell+95
      xyz[n*3+2]=point.z/cell+490
    }
    parts.push({xyz,idx,normal,color,pose:scratch.clone(),cloth:child.material===m.jacket||child.material===m.seam})
    for(let i=0;i<idx.length;i+=3){
      const a=idx[i]*3,b=idx[i+1]*3,c=idx[i+2]*3
      const x=xyz[a],y=xyz[a+1],z=xyz[a+2]
      if(x<1||x>=pitch-1||y<1||y>=pitch-1||z<1||z>depth-1) continue
      const dx=xyz[b]-x,dy=xyz[b+1]-y,dz=xyz[b+2]-z
      const ex=xyz[c]-x,ey=xyz[c+1]-y,ez=xyz[c+2]-z
      const detail=min(51,1+Math.floor(max(abs(dx),abs(dy),abs(dz),abs(ex),abs(ey),abs(ez))))
      for(let j=0;j<=detail;j++)for(let k=0;k<=detail-j;k++){
        const u=j/detail,v=k/detail
        const xx=(x+dx*u+ex*v)|0,yy=(y+dy*u+ey*v)|0,zz=(z+dz*u+ez*v)|0
        if(xx>=0&&xx<pitch&&yy>=0&&yy<pitch&&zz>=0&&zz<depth)occupied[xx+yy*pitch+zz*plane]=1
      }
    }
  })
  const rays = Array.from({length:10},(_,i)=>{
    const a=i*2*PI/10, c=i%2?.79:.44,r=Math.sqrt(1-c*c)
    return [r*cos(a),r*sin(a),c]
  })
  const steps=[2.6,3.55,4.75,6.5,8.9,12.1,16.2,21.3]
  for(const {xyz,idx,normal:attr,color,pose,cloth} of parts){
    let weights=new Float32Array(attr.count)
    for(let i=0;i<attr.count;i++){
      const x=xyz[3*i],y=xyz[3*i+1],z=xyz[3*i+2]
      if(x<1||x>=pitch-1||y<1||y>=pitch-1||z<1||z>depth-1)continue
      normal.fromBufferAttribute(attr,i).transformDirection(pose)
      if(abs(normal.y)<.86)tangent.set(normal.z,0,-normal.x).normalize()
      else tangent.set(0,normal.z,-normal.y).normalize()
      second.crossVectors(normal,tangent)
      let sum=0
      for(let j=0;j<rays.length;j++){
        const ray=rays[j],a=ray[0],b=ray[1],c=ray[2]
        const dx=a*tangent.x+b*second.x+c*normal.x
        const dy=a*tangent.y+b*second.y+c*normal.y
        const dz=a*tangent.z+b*second.z+c*normal.z
        for(let k=0;k<steps.length;k++){
          const s=steps[k],xx=(x+s*dx)|0,yy=(y+s*dy)|0,zz=(z+s*dz)|0
          if(xx<0||xx>=pitch||yy<0||yy>=pitch||zz<0||zz>=depth)break
          if(occupied[xx+yy*pitch+zz*plane]) {sum+=1-(s-2.6)/24;break}
        }
      }
      weights[i]=sum/rays.length
    }
    const avg=new Float32Array(weights.length),count=new Uint8Array(weights.length)
    for(let i=0;i<idx.length;i+=3)for(let j=0;j<3;j++){
      const a=idx[i+j],b=idx[i+(j+1)%3]
      count[a]++;avg[a]+=weights[b]
    }
    for(let i=0;i<weights.length;i++){
      const w=count[i]?mix(weights[i],avg[i]/count[i],.65):weights[i]
      const shade=.13+.87*pow(1-w,cloth?1.28:1.65)
      color.setXYZ(i,color.getX(i)*shade,color.getY(i)*shade,color.getZ(i)*shade)
    }
  }
  gun.scale.setScalar(fix)
}

function group(parent, x = 0, y = 0, z = 0) {
  const g = new T.Group()
  g.position.set(x, y, z)
  if (parent) parent.add(g)
  return g
}
function part(parent, mat, geometry, x = 0, y = 0, z = 0) {
  const mesh = new T.Mesh(geometry, mat)
  mesh.position.set(x, y, z)
  parent.add(mesh)
  return mesh
}
function oval(p, m, x, y, z, rx, ry, rz) {
  const detail = rx>9 ? 48 : 20
  return part(p, m, new T.SphereGeometry(1,detail,detail*.7).scale(rx, ry, rz), x, y, z)
}
function box(p, m, x, y, z, w, h, l, bevel = 0) {
  if (!bevel) return part(p, m, new T.BoxGeometry(w, h, l), x, y, z)
  const divisions = max(w,h,l)>14 ? 5 : 3
  const g = new T.BoxGeometry(1,1,1,divisions,divisions,divisions)
  const {position,normal,uv}=g.attributes, colors=[]
  const r = min(w*.48,h*.48,l*.48,bevel)
  const curved = v => sign(v)*max(0,abs(v)*2-1/divisions)
  const ideal = V(), dir = V()
  for(let i=0;i<position.count;i++){
    ideal.fromBufferAttribute(position,i)
    dir.set(curved(ideal.x),curved(ideal.y),curved(ideal.z)).normalize()
    const a = sign(ideal.x)*(w*.5-r)+dir.x*r
    const b = sign(ideal.y)*(h*.5-r)+dir.y*r
    const c = sign(ideal.z)*(l*.5-r)+dir.z*r
    const edge = (abs(dir.x)+abs(dir.y)+abs(dir.z)-1) * .75
    const mult = .9 + edge*(2.21+1.72*sin(a*.61+b*.7-c*.38))
    colors.push(mult,mult,mult)
    position.setXYZ(i,a,b,c)
    normal.setXYZ(i,dir.x,dir.y,dir.z)
    uv.setXY(i,(c+a*.75)/78,(b-a*.42)/46)
  }
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  return part(p, m, g, x, y, z)
}
function rod(p, m, a, b, r1, r2 = r1, n = 20) {
  const A = V(...a), B = V(...b)
  const length = A.distanceTo(B)
  if (n>=20 && length>.58 && min(r1,r2)>2.9) {
    // Lathed cylinders with rounded and worn shoulders instead of sharp
    // silhouette edges. Colour breaks provide metal-on-metal contact lines.
    const rim=min(.63,length*.19,r1*.125,r2*.125)
    const rings = [[0,.001,.68],[0,r1-rim,.83],[rim*.23,r1-rim*.29,1.42],
      [rim,r1,.89],[length-rim,r2,.95],[length-rim*.23,r2-rim*.29,2.45],
      [length,r2-rim,.84],[length,.001,.7]]
    const obj=loft(p,m,rings.map(([d,r,shade])=>({
      o:V(0,0,-d),a:V(r,0,0),b:V(0,r,0),u:d/99+.011*a[2],shade
    })),max(n,32))
    obj.position.copy(A)
    obj.quaternion.setFromUnitVectors(V(0,0,-1),B.sub(A).normalize())
    return obj
  }
  const geom = new T.CylinderGeometry(r2, r1, length, n)
  const obj = part(p, m, geom)
  obj.position.lerpVectors(A, B, .5)
  obj.quaternion.setFromUnitVectors(V(0, 1, 0), B.sub(A).normalize())
  return obj
}
function wire(p, m, points, r, closed = false) {
  const path = new T.CatmullRomCurve3(points.map(a => V(...a)), closed)
  return part(p, m, new T.TubeGeometry(path, points.length * 4, r, 8, closed))
}

// Generalized elliptical cross sections with optional baked crease shadows.
// Each row supplies a centre, local radial axes and U coordinate.
function loft(p, m, rows, n = 28, power = 1) {
  const pos = [], uv = [], color = [], index = []
  const shaped = x => sign(x) * pow(abs(x), power)
  rows.forEach(({ o, a, b, u, shade = 1, wobble = 0 }, j) => {
    for (let k = 0; k <= n; k++) {
      const angle = k * PI * 2 / n
      const wrinkle = 1 + wobble * (sin(4 * angle + u * 3) + .5 * cos(9 * angle - 2 * u))
      const pt = o.clone().addScaledVector(a, shaped(cos(angle)) * wrinkle)
        .addScaledVector(b, shaped(sin(angle)) * wrinkle)
      pos.push(pt.x, pt.y, pt.z)
      uv.push(u, k / n)
      color.push(shade, shade, shade)
      if (k < n && j > 0) {
        const i = j * (n + 1) + k
        index.push(i - n - 1, i, i + 1, i - n - 1, i + 1, i - n)
      }
    }
  })
  const g = new T.BufferGeometry()
  for (const [name, attr, size] of [['position', pos, 3], ['uv', uv, 2], ['color', color, 3]]) {
    g.setAttribute(name, new T.Float32BufferAttribute(attr, size))
  }
  g.setIndex(index)
  g.computeVertexNormals()
  const normal = g.attributes.normal
  for (let i = 0; i < normal.count; i += n + 1) {
    const v = V().fromBufferAttribute(normal, i)
      .add(V().fromBufferAttribute(normal, i + n)).normalize()
    normal.setXYZ(i, v.x, v.y, v.z)
    normal.setXYZ(i + n, v.x, v.y, v.z)
  }
  return part(p, m, g)
}
function stock(p, m, sections, power = .82, length = 540) {
  const wood=length===540
  const profiles=[]
  if(wood){
    // Hermite interpolation avoids a faceted silhouette at the wrist of the stock.
    for(let i=0;i<sections.length-1;i++){
      const a=sections[i],b=sections[i+1],d=b[0]-a[0]
      const before=sections[max(0,i-1)],after=sections[min(sections.length-1,i+2)]
      const segments=Math.ceil(d/3.1)
      for(let j=0;j<segments;j++){
        const t=j/segments
        const row=[a[0]+t*d]
        for(let k=1;k<=3;k++){
          const slope=(b[k]-a[k])/d
          const t0=i===0?slope:(a[k]-before[k])/(a[0]-before[0])
          const t1=after===b?slope:(after[k]-b[k])/(after[0]-b[0])
          const m0=slope*t0<=0?0:2*slope*t0/(slope+t0)
          const m1=slope*t1<=0?0:2*slope*t1/(slope+t1)
          row.push(mix(a[k],b[k],t*t*(3-2*t))+t*(1-t)*d*((1-t)*m0-t*m1))
        }
        profiles.push(row)
      }
    }
    profiles.push(sections.at(-1))
  }
  const obj = loft(p, m, (wood?profiles:sections).map(([d, w, top, bottom, shade]) => ({
    o: V(0, (top + bottom) * .5, -d),
    a: V(w, 0, 0), b: V(0, (top - bottom) * .5, 0), u: d / length, shade
  })), wood?84:36, power)
  if(!wood) return obj
  const {position,color,uv}=obj.geometry.attributes
  for(let i=0;i<position.count;i++){
    let x=position.getX(i),y=position.getY(i),d=-position.getZ(i)
    const contact = smooth(d,-80,-25)*(1-smooth(d,149,200))*smooth(y,-49,-33)
    const thumb = Math.exp(-pow((d-335)/43,2))*smooth(-x,4,18)
    const channel = smooth(d,145,194)*(1-smooth(d,277,319))*Math.exp(-pow((y+50)/4.2,2))
    const edge = smooth(y,-50,-38)*smooth(abs(x),12,20)
    const ring1 = Math.exp(-((d-124)**2+(y+54)**2)/54)
    const ring2 = Math.exp(-((d-13)**2+(y+54)**2)/53)
    const hand = smooth(y,-92,-61)*Math.exp(-pow((d+72-.57*x)/33,2))*smooth(x,5,18)
    const inlet = smooth(y,-55,-36)*Math.exp(-pow((d+39)/42,2))*(1-smooth(abs(x),6.7,12))
    const shade=1-.39*contact-.41*thumb-.26*channel-.45*(ring1+ring2)-.43*hand-.65*inlet
    const buff = edge*(.65+.35*sin(d*.33))
    const rubbed = smooth(sin(2.3*x+1.2*y-.72*d)+cos(.24*x+.43*y+.16*d),.82,1.94)
    const abrasion = rubbed * (.12+.4*smooth(y,-54,-32))
    const toe=1.12+.1*cos(x*.24+y*.21)
    color.setXYZ(i,(shade+.23*buff+abrasion)*toe,(shade+.28*buff+1.35*abrasion)*toe,(shade+.39*buff+2.23*abrasion)*toe)
    // Keep the repeated UV seam on the underside of the wrist, away from
    // the camera. Together with the Hermite sections this avoids stretching.
    const rear=smooth(-d,-39,94)
    uv.setXY(i,.41+d/588-.113*rear,(uv.getY(i)+.22)*.68+(uv.getY(i)-.25)*.45*rear)
    x-=sign(x)*(1.62*channel+.11*sin(d*.42+x*3.1))
    // Dents flatten the lacquer where rivets and hands have worn it through.
    const dent=smooth(sin(.48*x+.24*d)*cos(.89*y-.31*d),.55,1)
    x-=sign(x)*dent*(.27*buff+.19*channel+.08)
    position.setX(i,x)
  }
  obj.geometry.computeVertexNormals()
  return obj
}

function rifle(p, bolt, carrier, m) {
  // Walnut stock, slightly raised comb, grip and separate handguard.
  stock(p, m.wood, [
    [-388, .01, -114, -114], [-386, 19, -48, -170], [-379, 21, -45, -169],
    [-336, 23, -44, -160], [-247, 22, -43, -136], [-186, 21, -45, -116],
    [-159, 20, -48, -106], [-144, 19, -52, -104], [-130, 17.8, -57, -105],
    [-119, 17.5, -58, -107], [-107, 17.5, -56, -108], [-95, 17, -53, -106],
    [-80, 16, -50, -100], [-51, 16, -40, -87], [-38, 17, -39, -83],
    [-23, 20, -37, -83], [-18, 21, -34, -82], [-3, 21.5, -34, -82],
    [26, 22, -32, -82], [93, 23, -32, -80], [128, 23, -32, -79],
    [154, 22, -33, -76], [175, 20.5, -33, -73], [196, 20, -35, -71],
    [230, 20, -35, -66], [291, 19, -35, -62], [445, 17, -35, -58],
    [531, 16.5, -35, -57], [633, 15, -35, -56], [635, .01, -45, -45]
  ], .72)
  stock(p, m.stock, [
    [264, .01, -35, -35], [265, 17, -22, -42], [268, 18, -20, -42],
    [288, 18, -19, -42], [405, 16.5, -19.5, -41], [480, 16, -21, -41],
    [483, .01, -35, -35]
  ])
  for (const s of [-1, 1]) {
    wire(p, m.iron, [[18.5*s,-39,-267],[17*s,-39,-400],[16*s,-39,-479]], .7)
    for (const z of [-124, -13]) {
      rod(p, m.iron, [20*s,-54,z], [23*s,-54,z], 6)
      rod(p, m.burnish, [23*s,-54,z], [23.4*s,-54,z], 4.3)
      box(p, m.black, 23.7*s,-54,z, .55, 7, 1.1).rotation.x = .63
      const rim=part(p,m.steel,new T.TorusGeometry(4.99,.34,7,30),23.04*s,-54,z)
      rim.rotation.y=PI/2
      for(const k of [-1,1]){
        box(p,m.burnish,23.92*s,-54+.34*k,z+.49*k,.15,6.45,.19).rotation.x=.63
      }
    }
  }
  rod(p,m.steel,[0,-34,-136],[0,-34,-746],14,9.2,32)
  rod(p,m.iron,[0,-34,-746],[0,-34,-746.5],6.9)
  rod(p,m.black,[0,-34,-746.5],[0,-34,-747],4.4)
  rod(p,m.burnish,[0,-54,-460],[0,-54,-710],2.3)
  rod(p,m.iron,[0,-54,-690],[0,-54,-712],3.8)
  box(p,m.iron,0,-55,-645,12,11,64,1)
  for (const [d, w, l, top] of [[459,19,20,-16.5],[593,17.8,13,-22],[626,17.5,16,-22]]) {
    stock(p,m.steel,[
      [d-1,.01,-41,-41],[d,w-1,top+1,-58],[d+1,w,top,-59],
      [d+l-1,w,top,-59],[d+l,w-1,top+1,-58],[d+l+1,.01,-41,-41]
    ], .72, 90)
    stock(p,m.burnish,[[d+1,w+.1,top+.1,-59.1],[d+1.7,w+.1,top+.1,-59.1]],.72,80)
    oval(p,m.iron,-w,-43,-d-l*.5,2,3,3)
  }
  for (const s of [-1,1]) box(p,m.steel,s*16.2,-42,-615,3,10,30,.8)
  wire(p,m.steel,[[-12,-56,-469],[-14,-67,-469],[0,-69,-469],[14,-67,-469],[12,-56,-469]],2)
  const leather=new T.CatmullRomCurve3([[0,-69,-464],[-1,-79,-439],[-3,-91,-390],
    [-4,-111,-240],[-3,-136,-30],[0,-163,180],[0,-164,327]].map(v=>V(...v)))
  const rows=[]
  for(let i=0;i<=43;i++){
    const u=i/43, center=leather.getPointAt(u), tangent=leather.getTangentAt(u)
    const across=V(1,0,0).applyAxisAngle(tangent,.24*sin(u*6)+.12)
    const below=V().crossVectors(across,tangent).normalize()
    rows.push({o:center,a:across.multiplyScalar(11),b:below.multiplyScalar(1.95),
      u:u*2.4,shade:.72+.19*sin(11*u)})
  }
  loft(p,m.sling,rows,16,.37)
  for (const s of [-1,1]) {
    const edge=rows.filter((_,i)=>i%3===0 || i===rows.length-1)
      .map(r=>r.o.clone().addScaledVector(r.a,s*.985).toArray())
    wire(p,m.sling,edge,.56)
  }
  box(p,m.sling,0,-86,-414,23,3,59,.9).rotation.x=.19
  // An old field repair on the handguard. The wraps are actual overlapping
  // turns with a frayed tuck, riding the changing cross section of the wood.
  const binding=[]
  for(let j=0;j<=9;j++){
    const d=393+j*2.8,w=17.47-.037*j
    binding.push([d,w+.9,-18.94+.055*j,-61.28+.153*j,.6+.07*sin(j)])
  }
  stock(p,m.sling,binding,.87,65)
  for(let i=0;i<9;i++){
    const points=[]
    for(let j=0;j<=25;j++){
      const a=j/25*2*PI-.63
      const d=393.3+(i+j/25)*2.73
      const v=x=>sign(x)*pow(abs(x),.87)
      points.push([(18.4-.034*i)*v(cos(a)),-40.12+.12*i+(21.22-.045*i)*v(sin(a)),-d-.44*sin(a*2+.34*i)])
    }
    wire(p,i===0||i===8?m.sling:m.tape,points,1.35)
  }
  wire(p,m.sling,[[-15.2,-25.3,-391],[-18.2,-31,-393],[-18.3,-33,-407],[-18.9,-33,-420],[-17.29,-29.7,-427]],1.82)
  for(let i=0;i<6;i++){
    const x=-17.66+i*.27
    wire(p,m.tape,[[x,-29.7,-423],[x-1.41,-29.16,-429],[x-1.9,-30+sin(i*2)*2.2,-432+2*cos(i)]],.26)
  }
  // Paired whip seams and a slightly oxidised keeper at the front loop.
  for(const s of [-1,1]){
    for(let k=0;k<15;k++){
      const row=rows[k+2],next=rows[k+3]
      const a=row.o.clone().addScaledVector(row.a,s*.79).addScaledVector(row.b,.98)
      const b=next.o.clone().addScaledVector(next.a,s*.79).addScaledVector(next.b,.98)
      const pt=t=>a.clone().lerp(b,t).toArray()
      for(let j=0;j<4;j++)rod(p,m.button,pt(j*.25),pt(j*.25+.142),.29,.29,4)
    }
  }
  wire(p,m.button,[[-13,-91,-393],[-14,-87,-393],[-10,-86,-393],[10,-86,-393],[13,-87,-393],
    [12,-96,-393],[9,-97,-393],[-11,-97,-393],[-14,-96,-393]],1.4,true)
  for(let j=0;j<4;j++) {
    const row=rows[j+12],o=row.o.clone().addScaledVector(row.b,.985)
    const mark=oval(p,m.black,...o.toArray(),1.45,.33,2.2)
    mark.rotation.x=.126
  }
  for(const d of [406,427])rod(p,m.button,[0,-92,-d],[0,-80,-d],2.7)
  // Front blade, left and right beveled shoulders.
  rod(p,m.iron,[0,-34,-693],[0,-34,-721],11.5)
  box(p,m.steel,0,-22,-707,11,10,29,1.5)
  box(p,m.burnish,0,-16,-710,11,3,12,.45)
  const blade = new T.Shape()
  blade.moveTo(-3.5,-15); blade.lineTo(-3.5,-6)
  blade.lineTo(-2.13,0); blade.lineTo(2.13,0)
  blade.lineTo(3.5,-6); blade.lineTo(3.5,-15)
  blade.closePath()
  part(p,m.black,new T.ExtrudeGeometry(blade,{depth:8,bevelEnabled:true,bevelSize:.11,bevelThickness:.105,bevelSegments:2}),0,-.11,-714)
  box(p,m.burnish,0,-.43,-705.76,4.01,.56,.21,.041)
  for(const s of [-1,1]){
    box(p,m.burnish,2.63*s,-3.41,-705.76,.22,5.96,.17,.043).rotation.z=s*.214
  }

  // Magazine, trigger bow, receiver walls and ejection port.
  box(p,m.iron,0,-79,-73,27,8,149,2)
  box(p,m.steel,0,-83,-83,22,3,82,1)
  wire(p,m.iron,[[0,-78,24],[0,-105,23],[0,-109,-19],[0,-96,-32],[0,-81,-33]],3)
  wire(p,m.burnish,[[0,-76,-8],[0,-91,-8],[0,-101,-15]],2.6)
  box(p,m.black,0,-41,-68,30,7,138,1)
  box(p,m.iron,0,-36.9,-78,18.6,1.72,73.5,.65)
  for(const side of [-1,1]){
    box(p,m.black,side*9.68,-33.87,-78,2.9,4.81,76.6,.53)
    box(p,m.burnish,side*10.22,-30.97,-78,1.13,1.23,76.2,.43)
  }
  for (const s of [-1,1]) {
    box(p,m.steel,s*14,-32,-68,6,14,133,1)
    box(p,m.burnish,s*14,-25,-77,5,1.2,87,.37)
    box(p,m.iron,s*16.94,-29.5,-77,.58,.65,83,.11)
    box(p,m.steel,s*17.09,-28.93,-77,.21,.34,85,.074)
  }
  box(p,m.iron,-15.5,-27,-13,10,19,58,2)
  box(p,m.steel,-20.7,-23,-13,.81,6.6,52,.31)
  box(p,m.iron,-21.04,-23,-13,.79,3.41,50,.29)
  box(p,m.burnish,-21.41,-23,-13,.42,.49,49,.15)
  // Bluing is worn off where the latch slides against the locking bridge.
  for (const s of [-1,1]) {
    box(p,m.burnish,s*15.98,-24.61,-83,1.04,.56,67.6,.26)
    box(p,m.iron,s*16.93,-30.15,-83,.73,1.67,67.9,.25)
    box(p,m.steel,s*16.93,-30.03,-83,.88,.95,66.1,.31)
    for(let i=0;i<4;i++){
      const z=-89-i*4.1
      box(p,m.burnish,s*17.09,-27.62,z,.3,1.3,.46,.09).rotation.x=.24
    }
  }
  box(p,m.steel,-17,-20,-19,9,7,31,1.6)
  for (const z of [-29,-8]) {
    rod(p,m.burnish,[-17,-19,z],[-17,-15.9,z],3.2)
    box(p,m.black,-17,-15.7,z,1,.4,5).rotation.y = .6
  }
  for (let z = -14; z <= -2; z += 2.4) box(p,m.iron,-21.6,-21,z,1.3,5,1)
  function sleeveRing(mat,start,end,r,opening){
    const rings=[[start,opening,.43],[start,r-.41,1.15],[start-.28,r,1.55],[end+.28,r,.94],
      [end,r-.41,1.18],[end,opening,.61],[start,opening,.43]]
    loft(p,mat,rings.map(([z,rad,shade])=>({o:V(0,-34,z),a:V(rad,0,0),b:V(0,rad,0),u:z/135,shade})),52)
  }
  sleeveRing(m.steel,-5,-34,17,11.97)
  sleeveRing(m.iron,-32,-35,17.5,11.89)
  sleeveRing(m.burnish,-35,-35.7,17.3,11.66)
  sleeveRing(m.steel,-118,-164,18.8,8.08)
  sleeveRing(m.burnish,-118,-119,18.9,8.01)
  rod(p,m.iron,[0,-34,-162],[0,-34,-166],18.9)
  rod(p,m.burnish,[0,-34,-165],[0,-34,-166],18.7)
  const mark = new T.PlaneGeometry(25,26,28,2)
  const positions = mark.attributes.position
  for (let i=0; i<positions.count; i++) {
    const x = positions.getX(i) / 19.1
    positions.setXYZ(i,18.92*sin(x),positions.getY(i),18.92*cos(x))
  }
  mark.computeVertexNormals()
  const proof=part(p,m.stamp,mark,0,-34,-141)
  proof.rotation.set(-PI/2,0,.15,'ZXY')
  part(p,m.serial,new T.PlaneGeometry(28,4.65),-17.47,-32.26,-80).rotation.y = -PI/2
  // Rear tang inlet, a recessed slotted screw and the sliding bolt catch.
  stock(p,m.iron,[[-74,.1,-43,-43],[-73,4,-42,-48],[-69,7.1,-41,-49],
    [-59,7.5,-38,-48],[-36,7.8,-34,-43],[-17,8.5,-32,-42],[-7,8.5,-30,-42]],.83,81)
  stock(p,m.steel,[[-73.5,.1,-43,-43],[-72,3.5,-41,-45],[-69,6,-40,-47],
    [-59,6.4,-37.6,-46],[-36,6.4,-33,-41],[-19,7.1,-30,-39],[-8,8,-29,-38]],.67,81)
  rod(p,m.iron,[0,-42,60],[0,-37.8,60],5.6)
  rod(p,m.burnish,[0,-39.2,60],[0,-37.02,60],4.72)
  box(p,m.black,0,-36.91,60,1.36,.43,8.6,.16).rotation.y=-.52
  const screw=part(p,m.steel,new T.TorusGeometry(4.93,.26,8,36),0,-37.32,60)
  screw.rotation.x=PI/2
  for(const s of [-1,1]){
    box(p,m.burnish,.68*s,-36.897,60.39*s,.155,.093,7.94,.04).rotation.y=-.52
    wire(p,m.burnish,[[s*5.1,-40.08,70],[s*6,-39.49,64],[s*6.52,-36.6,53],
      [s*6.92,-34.65,41],[s*7.21,-32.08,30]],.139)
  }
  for(let i=0;i<6;i++){
    const z=-24+3.4*i
    box(p,m.burnish,-19.2,-16.45,z,4.1,.71,.9,.25).rotation.x=.09
  }
  rod(p,m.iron,[-21.92,-24,-33],[-19,-24,-33],3.9)
  rod(p,m.burnish,[-22.2,-24,-33],[-21.9,-24,-33],2.45)
  box(p,m.black,-22.32,-24,-33,.4,.89,4.4,.16).rotation.x=-.68

  // Tangent rear sight. Open notch and the tip of the front blade straddle
  // screen centre; the moving bolt has a separate axis below both.
  box(p,m.iron,0,-24,-218,26,19,106,1.6)
  for (const s of [-1,1]) {
    box(p,m.steel,11*s,-16,-218,5.5,9,92,1).rotation.x = .07
    box(p,m.burnish,11*s,-9,-226,6,13,16,1)
    for (let z = -232; z < -218; z += 2) box(p,m.iron,13.9*s,-8,z,1,8,.72)
  }
  box(p,m.steel,0,-10,-216,17.5,5,94,.9)
  part(p,m.scale,new T.PlaneGeometry(15,83),0,-7.42,-217).rotation.x = -PI/2
  box(p,m.burnish,0,-6,-227,24,4,9,.7)
  for (const s of [-1,1]){
    for(let i=0;i<8;i++){
      const z=-185-4.2*i
      box(p,m.iron,s*9.85,-9.2,z,1.45,2.3,1.56,.3)
    }
    rod(p,m.iron,[s*11,-12,-254],[s*15,-12,-254],3.35)
    rod(p,m.burnish,[s*14.8,-12,-254],[s*15.1,-12,-254],1.8)
  }
  box(p,m.iron,0,-8,-173,26,5,8,.8)
  for (const s of [-1,1]) {
    const cheek = new T.Shape()
    cheek.moveTo(1.5*s,-6.5); cheek.lineTo(3.7*s,-.2)
    cheek.lineTo(11.7*s,-.2); cheek.lineTo(13*s,-1.8)
    cheek.lineTo(13*s,-7); cheek.closePath()
    part(p,m.iron,new T.ExtrudeGeometry(cheek,{depth:6.6,bevelThickness:.14,bevelSize:.135,bevelSegments:3}),0,0,-176.5)
    box(p,m.burnish,s*7.7,-.22,-173,7.8,.36,5,.11)
    for(let j=0;j<5;j++)box(p,m.black,s*(4.45+1.48*j),-3.46,-169.7,.42,5.3,.36,.11)
    box(p,m.burnish,s*7.8,-.41,-169.66,7.52,.48,.4,.12)
    box(p,m.burnish,s*2.63,-3.53,-169.77,.17,6.45,.23,.063).rotation.z=-s*.318
    box(p,m.steel,s*9.29,-6.51,-169.64,6.91,.37,.37,.07)
  }

  rod(bolt,m.burnish,[0,0,7],[0,0,-119],11.3,11.3,56)
  box(bolt,m.steel,7.8,6,-61,5.9,4.1,111,.84).rotation.z=-.65
  box(bolt,m.iron,8,8.27,-66,2.8,.9,92,.35).rotation.z=-.7
  rod(bolt,m.iron,[0,0,-115],[0,0,-119],11.64)
  rod(bolt,m.steel,[0,0,-119],[0,0,-120],10.73)
  rod(bolt,m.steel,[0,0,12],[0,0,-3],14.5,14.5,32)
  rod(bolt,m.iron,[0,0,15],[0,0,11],15.2)
  rod(bolt,m.burnish,[0,0,16],[0,0,15],14)
  // The striker shroud travels backwards with the handle but doesn't roll
  // with it. Its tiny axial take-up is animated at the end of each lift.
  const handle=bolt
  bolt=carrier
  rod(bolt,m.steel,[0,0,16],[0,0,38],14,12,48)
  for(const [z,r] of [[18,13.95],[20,13.7],[36,12.28]]){
    part(bolt,m.burnish,new T.TorusGeometry(r,.27,7,36),0,0,z)
  }
  rod(bolt,m.iron,[0,0,38],[0,0,40],11.6)
  rod(bolt,m.burnish,[0,0,39],[0,0,41],9)
  rod(bolt,m.iron,[0,0,41],[0,0,44],7.3)
  box(bolt,m.steel,0,-6.4,47,10.7,16.8,12.4,2.2)
  box(bolt,m.iron,0,-6,53,8.8,13.8,1.4,.54)
  for (let k = 0; k < 6; k++) box(bolt,m.steel,0,-11.4+k*2.24,53.98,8.12,1.07,1.04,.37)
  for(const s of [-1,1]){
    box(bolt,m.iron,s*9.9,-4.2,31,4.5,8,15.5,1.1)
    rod(bolt,m.burnish,[s*11.7,-4.2,34],[s*12.4,-4.2,34],2.3)
  }
  box(bolt,m.iron,0,9,29,13,12,19,2)
  box(bolt,m.steel,-12,10,33,25,6,14,1.7).rotation.z = .18
  for (let x = -22; x < -6; x += 2) box(bolt,m.burnish,x,13+(x+12)*.18,33,1,1,11)
  box(bolt,m.burnish,-14.35,11.26,40.14,16.09,.35,.42,.12).rotation.z=.18
  for(let x=-21;x<-6;x+=2.03){
    box(bolt,m.iron,x,10.18+(x+12)*.18,40.01,.66,2.51,.41,.12).rotation.z=.16
  }
  rod(bolt,m.iron,[-1,8.2,37],[-1,8.2,41],4.26)
  rod(bolt,m.steel,[-1,8.2,40],[-1,8.2,41.5],3.36)
  rod(bolt,m.black,[-1,8.2,41.5],[-1,8.2,41.7],1.3)
  part(bolt,m.burnish,new T.TorusGeometry(2.9,.24,7,23),-1,8.2,41.44)
  // Circular witness marks and edge wear around the cocking piece.
  for(const [z,r,thick] of [[38.24,11.63,.26],[40.86,8.91,.18],[44.08,7.18,.12]]){
    part(bolt,m.burnish,new T.TorusGeometry(r,thick,8,54),0,0,z)
  }
  for(const s of [-1,1]){
    box(bolt,m.burnish,s*4.04,-6.03,53.81,.22,12.46,.23,.071)
    box(bolt,m.burnish,s*6.87,-2.04,42.05,.3,2.12,.24,.035)
  }
  for(let i=0;i<17;i++){
    const a=i*2*PI/17,rx=11.56*cos(a),ry=11.56*sin(a)
    rod(bolt,m.iron,[rx,ry,37.51],[rx,ry,38.36],.196,.245,6)
  }
  bolt=handle
  rod(bolt,m.steel,[10,0,4],[21,0,4],10,7.5)
  rod(bolt,m.iron,[19,0,4],[22.4,0,4],8.1,7.8)
  rod(bolt,m.burnish,[20,0,4],[62,0,4],7.5,4.8)
  rod(bolt,m.steel,[56,0,4],[67,0,4],5,8)
  for(const x of [22.4,23.16,57.5,59.03]){
    const r=x<40?7.34:5.42
    part(bolt,m.burnish,new T.TorusGeometry(r,.21,7,32),x,0,4).rotation.y=PI/2
  }
  const knob=oval(bolt,m.steel,71,0,4,12.5,12,12)
  const attr=knob.geometry.attributes.position, colours=[]
  for(let i=0;i<attr.count;i++){
    const x=attr.getX(i), y=attr.getY(i), z=attr.getZ(i)
    const rub=smooth(x+z,2,14)*(.67+.33*sin(y*.68-x*.45))
    colours.push(.92+rub*.86,.91+rub*.82,.88+rub*.78)
  }
  knob.geometry.setAttribute('color',new T.Float32BufferAttribute(colours,3))
}

// Cloth is cut as separate nested layers: folded twill, a stitched cuff and
// darkened bandage edges. Wraps overlap in one direction like a strip of gauze.
function sleeve(p,m,tape,right=false) {
  const gaussian = v => Math.exp(-v*v)
  const twill = (z,a) => {
    // Draped cloth pinched at an oblique seam. Fold ridges converge on the
    // inside of the elbow; the outer silhouette stays much less regular.
    const u = min(1.34,max(0,(z-65)/255))
    const start = smooth(z,67,101)
    const seam = .22+u*.29+.05*sin(u*6)
    const near = 1-cos(a-seam)
    const warp = z+12*sin(2*a+z*.017)+7*cos(3*a-z*.031)+2.7*cos(4*a+z*.023)+5.1*sin(a+z*.034)
    const crease = (center,width) => gaussian((warp-center)/width)
    const shadeFold = crease(98,5.4)+crease(167,5.7)+crease(211,7.4)+crease(281,6.3)
    const ridges = 6.5*crease(89,10)+5*crease(109,12)+6.8*crease(157,16)
      + 5.9*crease(199,11)+5*crease(230,14)+8*crease(264,15)+7*crease(304,20)
    const w = 1.6*sin(5*a+u*5)+1.24*cos(9*a-u*4.3)+.7*sin(14*a+u*3.6)
    const pinch = gaussian((z-92+12*sin(a*3))/10)*pow(max(0,cos(6*a+u*7)),3)
    const fold = ridges-5.3*shadeFold+w-6*pinch+3.61*crease(178,4.6)-3.1*crease(153,2.6)
    const seamEdge = gaussian(near/.0011)
    const ditch = gaussian(near/.006)
    const r = 34+14*start+u*13.5+start*fold-1.8*ditch+2.7*seamEdge
    const water=gaussian((z+12*cos(a*2)+4*sin(a*6)-135)/17)*gaussian((a+.57)/.57)
    const shade = (.28+.72*smooth(z,74,98))*(1-.58*shadeFold-.42*pinch-.47*ditch+.32*seamEdge-.31*water)
    return {x:-sin(a)*(r+4.5),y:cos(a)*r-2.5,z,shade}
  }
  const cuff = (z,a) => {
    const edge = min(z-35,79-z)
    const rim = max(0,edge)
    const dz = 1.7*sin(a*2)+.8*cos(4*a+.07*z)
    const ridge = 1.2*gaussian((rim-2.1)/1.3)-.56*gaussian((rim-4.9)/1.3)
    const outer = 36.7+(z-35)*.069+sin(a*3-.05*z)+.47*sin(8*a+.04*z)+ridge
      -pow(max(0,1.7-rim),2)*.9
    const r = mix(z<35?(tape?16:8):26,outer,smooth(edge,-3,0))
    const shade = (.64+.36*smooth(edge,0,3.5))*(1+.11*ridge)
    return {x:-sin(a)*(r+5.8),y:cos(a)*r-1.8,z:z+dz,shade:shade*(.37+.63*smooth(edge,-3,0))}
  }
  function cloth(material, profile, z0,z1,rings,segments) {
    const rows=[]
    for(let j=0;j<=rings;j++){
      const z=mix(z0,z1,j/rings)
      rows.push({o:V(0,0,z),a:V(0,1,0),b:V(-1,0,0),u:z/241})
    }
    const cloth = loft(p,material,rows,segments)
    const g=cloth.geometry, attr=g.attributes
    for(let j=0;j<=rings;j++) for(let i=0;i<=segments;i++){
      const t=j*(segments+1)+i
      const {x,y,z,shade}=profile(mix(z0,z1,j/rings),-2*PI*i/segments)
      attr.position.setXYZ(t,x,y,z)
      attr.color.setXYZ(t,shade,shade,shade)
    }
    g.computeVertexNormals()
    for(let i=0;i<attr.normal.count;i+=segments+1){
      const v=V().fromBufferAttribute(attr.normal,i).add(V().fromBufferAttribute(attr.normal,i+segments)).normalize()
      attr.normal.setXYZ(i,v.x,v.y,v.z)
      attr.normal.setXYZ(i+segments,v.x,v.y,v.z)
    }
  }
  if (tape) {
    for(let turn=0;turn<3;turn++){
      const band=(z,a)=>{
        const width=20, t=z/width
        const curve = .42*sin(6*a+t)+.35*cos(9*a-t*1.2)+.18*sin(14*a+t*.85)
        const lip = .78*gaussian((z-2)/1.25)-.6*gaussian((z-4)/1.25)
        const rim=turn===0 ? smooth(z,-3,1):1
        const outer = (right?27.7:25)+turn*(right?2.05:2.6)+1.15*t+curve+lip
        const r = mix(11,outer,rim)
        return {x:-sin(a)*(r+2),y:cos(a)*r-1,
          z:1+10.8*turn+z+3.4*sin(a+turn*1.2)+.55*cos(4*a)+.41*sin(9*a+.48*z),
          shade:(.32+.59*smooth(z,.3,2.6))*(1+.12*lip-.16*t)*(.41+.59*rim)}
      }
      cloth(m.tape,band,turn===0?-3:0,turn===2?16:20,13,52)
      for(let j=0;j<7;j++){
        const a=-1.26+j*.39+.16*turn
        const tip=band(.9,a)
        wire(p,m.tape,[[tip.x,tip.y,tip.z],[tip.x-.35,tip.y+.32,tip.z-.6],
          [tip.x-.19,tip.y+.91,tip.z-1.8-.7*sin(3*a)]],.16)
      }
    }
  }
  cloth(m.jacket,twill,63,478,167,72)
  cloth(m.seam,cuff,32,82,32,64)
  const at = (f,z,a,h) => {
    const point=f(z,a)
    return [point.x-h*sin(a),point.y+h*cos(a),point.z]
  }
  // Tangible stitches following the two edge rows of the cuff.
  for (const z of [40.5,73.5]) {
    for(let i=0;i<43;i++){
      const a=-2.49+i*.102
      rod(p,m.tape,at(cuff,z,a,.22),at(cuff,z+.12,a+.065,.27),.235,.235,5)
    }
  }
  for(let i=0;i<44;i++){
    const z=85+i*5.4,u=(z-65)/255, a=.13+u*.29+.05*sin(u*6)
    for(const da of [0,.177]){
      rod(p,m.seam,at(twill,z,a+da,.15),at(twill,z+3.8,a+.005+da,.22),.39,.39,5)
    }
  }
  if (!right) {
    // An individually fitted field repair. Follow the deep folds of the actual
    // sleeve instead of relying on a flat alpha decal across moving ridges.
    const v=[],uv=[],color=[],ind=[],w=24,h=28
    const patch=(u,t,height=0)=>{
      const z=99+48*t-2.4*u+.84*sin(8*u+2.1*t)
      const a=-.73+.715*u+.075*t+.023*cos(11*t-u*4)
      const edge=min(min(u,t),min(1-u,1-t))
      const hem=.63*gaussian((edge-.043)/.025)-.35*gaussian((edge-.09)/.036)
      const lift=.98+.41*edge+.25*sin(6*u+9*t)+hem
      return [...at(twill,z,a,height+lift),z,a,edge,hem]
    }
    for(let i=0;i<=h;i++)for(let j=0;j<=w;j++){
      const [x,y,z,zz,a,edge,hem]=patch(j/w,i/h)
      v.push(x,y,z);uv.push(zz/211,.45-a/6.2)
      const base=twill(zz,a).shade
      const dye=(1+.14*sin(3*z+x*.172)+hem*.4)*(.39+.61*smooth(edge,0,.043))
      const f=base*dye
      color.push(.84*f,.87*f,.75*f)
      if(i&&j){
        const k=i*(w+1)+j
        ind.push(k-w-2,k,k-1,k-w-2,k-w-1,k)
      }
    }
    const geom=new T.BufferGeometry()
    geom.setAttribute('position',new T.Float32BufferAttribute(v,3))
    geom.setAttribute('color',new T.Float32BufferAttribute(color,3))
    geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    geom.setIndex(ind);geom.computeVertexNormals()
    part(p,m.seam,geom)
    const edge=(u,t,fluff=.36)=>patch(u,t,fluff).slice(0,3)
    for(let i=0;i<12;i++){
      const t=.06+i*.073,nudge=.012*sin(i*8.1)
      for(const q of [.06,.94]){
        rod(p,m.tape,edge(q+nudge,t),edge(q-.01,t+.045),.33,.33,5)
        rod(p,m.tape,edge(t,q),edge(t+.048,q+nudge),.34,.34,5)
      }
      if(i%2){
        const p1=edge(.013,t),p2=edge(-.027,t+.03,.69)
        wire(p,m.tape,[p1,p2,edge(-.018,t+.05,.43)],.146)
      }
    }
    for(let i=0;i<7;i++){
      const t=.18+i*.074
      const u=.37+.18*t
      rod(p,m.seam,edge(u,t,.28),edge(u+.03,t+.099,.29),.68,.59,6)
      rod(p,m.tape,edge(u-.05,t,.44),edge(u+.065,t+.021,.42),.31,.32,5)
    }
  }
  // Folded tab follows the cuff rather than intersecting it as a rigid plate.
  // The welt lifts and puckers where the two layers meet at the button.
  {
    const verts=[],coords=[],idx=[],tints=[]
    const w=20,h=34
    for(let i=0;i<=h;i++)for(let j=0;j<=w;j++){
      const s=j/w*2-1,u=i/h
      const z=57+s*(12.2+2.5*u)
      const a=.08+.134*s*s+u*(1.74-.134*s*s)
      const ridge=Math.exp(-((a-.34)**2)*13-(s*s)*3)
      const lip=min(1-abs(s),u*8)
      const layer=.72+.65*smooth(lip,0,.18)+.39*sin(7.23*a+.3*s)-.43*ridge
      verts.push(...at(cuff,z,a,layer))
      coords.push(z/210,a/6.2)
      const f=.67+.3*smooth(lip,0,.19)-.36*ridge
      tints.push(f,f,f)
      if(i&&j){
        const k=i*(w+1)+j
        idx.push(k-w-2,k,k-1,k-w-2,k-w-1,k)
      }
    }
    const tab=new T.BufferGeometry()
    tab.setAttribute('position',new T.Float32BufferAttribute(verts,3))
    tab.setAttribute('uv',new T.Float32BufferAttribute(coords,2))
    tab.setAttribute('color',new T.Float32BufferAttribute(tints,3))
    tab.setIndex(idx)
    tab.computeVertexNormals()
    part(p,m.jacket,tab)
    for(const s of [-1,1])for(let i=0;i<16;i++){
      const z=57+s*(9.45+.133*i),a=.263+i*.086
      rod(p,m.seam,at(cuff,z,a,1.85),at(cuff,z+.1*s,a+.063,1.85),.24,.24,6)
    }
  }
  // Bound buttonhole, pressed lip, recessed face and crossed sewing thread.
  const a=.36, z=57, axis=V(-sin(a),cos(a),0)
  const centre=V(...at(cuff,z,a,1.52))
  const local = (h,x=0,d=0) => centre.clone().addScaledVector(axis,h)
    .add(V(cos(a)*x,sin(a)*x,d)).toArray()
  wire(p,m.seam,[local(0,-1,-10),local(1,-1,0),local(0,-1,10),local(0,1,10),
    local(.5,1,0),local(0,1,-10)],.65,true)
  rod(p,m.iron,local(-.8),local(1.5),7.7,7.8,34)
  rod(p,m.button,local(1.4),local(2.9),7.55,7.2,36)
  const ring = part(p,m.button,new T.TorusGeometry(6.53,.76,8,36),...local(3))
  ring.quaternion.setFromUnitVectors(V(0,0,1),axis)
  for(const s of [-1,1]){
    for(const t of [-1,1]) rod(p,m.black,local(2.88,s*1.95,t*1.95),local(3.13,s*1.95,t*1.95),1.19,1.19,12)
    wire(p,m.seam,[local(3,s*1.95,-1.95),local(3.82,0,0),local(3,-s*1.95,1.95)],.41)
  }
}
function leftArm(p,m) {
  const coat = group(p,-43,-84,-287)
  sleeve(coat,m,true)
  coat.quaternion.setFromUnitVectors(V(0,0,1),V(-226,-161,177).normalize())
  bake(coat)
}
function clipModel(p,m) {
  box(p,m.steel,0,28,1.5,15,62,3,1)
  for (const s of [-1,1]) box(p,m.burnish,6.9*s,28,-2,2,61,6,.45)
  for (const y of [10,28,46]) oval(p,m.black,0,y,3.1,2.1,4,.36)
  bake(p)
  const round = group()
  const shell = (material,sections) => loft(round,material,sections.map(([d,r,shade=1])=>({
    o:V(0,0,-d),a:V(r,0,0),b:V(0,r,0),u:d/64,shade
  })),19)
  shell(m.brass,[[0,.01,.5],[0,5.6],[.43,5.94],[1.4,5.94],[1.59,5.3,.76],
    [2.62,5.27,.7],[3.3,5.94],[44.5,5.6],[46.2,5.2],[49.8,4.28],[50.2,4.13],[56.8,4.13],[57,3.83,.73]])
  shell(m.copper,[[56,3.86,.69],[57,3.96],[62,3.82],[66,3.44],[71,2.59],[76,1.24],[79,.13]])
  part(round,m.iron,new T.TorusGeometry(2.86,.16,5,24),0,0,.12)
  rod(round,m.brass,[0,0,.14],[0,0,.29],2.6,2.6,16)
  bake(round)
  for(let i=0;i<5;i++){
    const copy=round.clone()
    copy.position.y=i*12
    p.add(copy)
  }
}

function chamber(gun,clip,m){
  const port=group(gun)
  port.name='ejectPort'
  const casing=group(port)
  casing.name='extracted'
  const profile=[[0,.05,.65],[0,5.61,.8],[.5,5.94,1.25],[1.44,5.94],[1.78,5.19,.47],
    [2.48,5.28,.57],[3.17,5.92,.82],[40,5.55],[44.2,5.47,.91],[47.7,4.3,.72],
    [48.1,4.22,.62],[55.72,4.07,.59],[56.41,4.06,.46],[56.42,3.66,.18],[48.5,3.76,.12],[47.56,.03,.15]]
  loft(casing,m.brass,profile.map(([d,r,shade=1])=>({
    o:V(0,0,28.2-d),a:V(r,0,0),b:V(0,r,0),u:d/55,shade
  })),32)
  part(casing,m.iron,new T.TorusGeometry(2.71,.19,6,32),0,0,28.31)
  rod(casing,m.copper,[0,0,28.3],[0,0,28.52],2.49,2.49,12)
  oval(casing,m.black,.11,0,28.52,.94,.91,.15)
  bake(casing)
  const live=clip.children.find(o=>o.isGroup).clone()
  live.name='followerRound'
  casing.visible=live.visible=false
  gun.add(live)
}

function weaponTemplate() {
  const m = surfaceLibrary()
  library=m
  const gun = group()
  gun.scale.setScalar(.001)
  const bolt = group(gun), hand = group(gun), forearm = group(gun),carrier=group(gun,0,-34,0)
  carrier.name='shroud'
  const clip = group(gun), muzzle = group(gun,0,-34,-749)
  forearm.scale.set(.918,.918,1)
  bolt.name='bolt'; hand.name='hand'; forearm.name='forearm'; clip.name='clip'; muzzle.name='muzzle'
  rifle(gun,bolt,carrier,m)
  leftArm(gun,m)
  sleeve(forearm,m,true,true)
  clipModel(clip,m)
  for (const part of [gun,bolt,carrier,forearm]) bake(part)
  hands(gun,hand,m)
  contactShade(gun,bolt,m)
  chamber(gun,clip,m)
  return gun
}

// Independent animation transforms, shared immutable geometry and textures.
let template,library
export function createWeapon() {
  const layer=group(),root=group(layer)
  template ??= weaponTemplate()
  const gun=template.clone()
  root.add(gun)
  const bolt=gun.getObjectByName('bolt'), hand=gun.getObjectByName('hand')
  const clip=gun.getObjectByName('clip'), forearm=gun.getObjectByName('forearm')
  const muzzle=gun.getObjectByName('muzzle')
  const carrier=gun.getObjectByName('shroud'),ejectPort=gun.getObjectByName('ejectPort')
  const casing=gun.getObjectByName('extracted'),live=gun.getObjectByName('followerRound')
  const interaction=gestures(hand,forearm)
  const draw={group,part,box,rod,wire,bake,m:library,loft,V}
  const short=sidearm11(draw,hand,forearm),knifeRig=fieldKnife11(draw,hand,forearm)
  layer.add(short.root,knifeRig.root)
  let pistol=false
  const cartridges=clip.children.filter(child=>child.isGroup)
  const elbow = V(295,-151,200), wrist = V(), axis = V(0,0,1)
  const handTarget = V(), clipTarget = V()
  let clock = 0, prevTime = 0, side=0,settle=0, air=0, jump=0, touchdown=0
  const damp=(v,to,rate,t)=>mix(v,to,1-Math.exp(-t*rate))
  const thump=(t,start,span)=>sin(PI*T.MathUtils.clamp((t-start)/span,0,1))
  function pose({ time = 0, move = 0, run = 0, crouch = 0, ads = 0,
    shot = 99, reload = -1, swayX = 0, swayY = 0, lower = 0, rounds = reload>=0?0:5,
    toss=0,aid=0,stride,strafe=0,airborne=0,vertical=0,land=0,
    loadCount=5-rounds,emptyReload=false,sidearm=false,swap=1,knife=-1,guard=0,parry=-1 } = {}) {
    interaction.pose(toss,aid)
    const switchAt=T.MathUtils.clamp(swap,0,1)
    pistol=switchAt<.5?!sidearm:!!sidearm
    const holster=pulse(switchAt,0,.472,.532,1)
    const blade=knifeRig.pose({time,knife,guard,parry,lower:Math.max(lower,holster),run,airborne,land})
    lower=Math.max(lower,holster,smooth(blade,0,.94))
    root.visible=!pistol&&lower<.998
    short.root.visible=pistol&&lower<.998
    const loading = reload >= 0
    const dry=emptyReload||(!rounds&&shot<1.19)
    const count=T.MathUtils.clamp(Math.floor(loadCount),0,5)
    const work = loading ? pulse(reload,0,.16,.87,1) : 0
    const cycle = loading ? (dry?1-work:0) : smooth(shot,.114,.334)*(dry?1:1-smooth(shot,.97,1.158))
    const aim = ads * (1 - work) * (1 - .43 * cycle)
    const sprint = run * (1-aim) * (1-work) * (1-.73*cycle)
    const free = (1-aim) * (1-work)
    // A hard impulse into the shoulder, then a softer dip and spring return.
    const recoil=shot<0||shot>.42?0:(1-.31*crouch)*(
      (1-Math.exp(-shot*107))*Math.exp(-shot*16.2)*1.67
      -.225*thump(shot,.084,.117)+.043*thump(shot,.198,.11))
    const reach = loading ? (dry?1:smooth(reload,.006,.072))*(1-smooth(reload,.914,.993))
      : smooth(shot,.091,.229)*(dry?1:1-smooth(shot,.965,1.153))
    const lift = loading ? (dry?1:smooth(reload,.078,.127))*(1-smooth(reload,.837,.909))
      : smooth(shot,.255,.375)*(dry?1:1-smooth(shot,.838,.964))
    const pull = loading ? (dry?1:smooth(reload,.133,.201))*(1-smooth(reload,.749,.826))
      : smooth(shot,.383,.531)*(dry?1:1-smooth(shot,.64,.818))
    const angle = lift*1.503
    const grab = loading ? pulse(reload,.203,.297,.701,.765) : 0
    const insert = loading ? smooth(reload,.311,.489) : 0
    const push = loading ? smooth(reload,.527,.672) : 0
    // Each round visibly resists the thumb as the charge descends.
    const press = count>0?push-sin(PI*2*count*push)*.071/count:0
    // Ballistic departure continues beyond the screen edge, never parking
    // the empty clip in midair. The hand detaches while it starts to turn.
    const release = loading ? max(0,(reload-.72)/.155) : 0
    const snap=loading?(dry?0:thump(reload,.199,.034))-thump(reload,.823,.044)
      :thump(shot,.518,.066)-(dry?0:thump(shot,.802,.055))
    const rack=loading?(dry?0:thump(reload,.129,.075))-thump(reload,.749,.088)
      :thump(shot,.372,.165)-(dry?0:thump(shot,.629,.19))
    const lock=loading?thump(reload,.883,.043):(dry?0:thump(shot,.932,.068))
    const flex=loading?thump(reload,.525,.161):0
    if(time<=prevTime||time-prevTime>.25){side=0;settle=0;air=0;jump=0;touchdown=0}
    const elapsed=T.MathUtils.clamp(time-prevTime,0,.08)
    side=damp(side,strafe,10,elapsed)
    settle=damp(settle,move,6,elapsed)
    air=damp(air,airborne,16,elapsed)
    jump=damp(jump,T.MathUtils.clamp(vertical*.19,-1,1),13,elapsed)
    touchdown=damp(touchdown,land,land>touchdown?43:12,elapsed)
    clock=stride??clock+elapsed*mix(8.3,12.3,sprint)*(1-crouch*.35)
    prevTime = time
    const bob = move * (1-.47*crouch)*(1-.86*air)
    const walkX=(sin(clock-.32)+.13*sin(clock*3+.34))*bob
    const walkY=(sin(clock*2-.76)+.23*sin(clock*4-.63))*bob
    if(pistol){
      short.pose({time,shot,ads,move,run,lower,walkX,walkY,air,jump,touchdown,side,swayX,swayY,reload,rounds,emptyReload})
      return
    }
    const breath = sin(time * 1.67) * (1-.4*crouch)
    const dragX = (walkX*(.011+.011*sprint)+.0022*cos(time*1.71)-swayX*.014-.017*side+.018*air) * free
    const dragY = (walkY*(.006+.008*sprint)+.0028*breath+.012*swayY-.023*(move-settle)
      -.026*jump-.037*touchdown-.007*air) * free
    root.position.set(
      mix(.128,.153,sprint)*free + .104*work + dragX + .009*pull + .005*recoil-.002*lock,
      -.093*free - .086*work + dragY - .035*sprint - .55*lower + .011*recoil-.006*flex+.0045*rack-.0031*lock,
      -.311 + .086*aim + .055*recoil + .012*pull - .037*work - .08*lower+.009*rack+.004*snap
        +(.018*jump+.019*touchdown+.018*sprint)*free)
    root.rotation.set(
      .018*free + .004*breath*free + .012*walkY*free - .057*sprint + .098*recoil
        +.024*pull-.159*work-.63*lower+.013*swayY*free+.011*snap-.013*flex-.01*lock
        -(.041*jump+.069*touchdown)*free,
      .183*free+.315*sprint+.011*walkX*free+.013*recoil+.345*work+.024*swayX*free
        +.046*cycle+.009*rack+.033*air*free,
      -.165*free-.29*sprint-.024*walkX*free-.195*cycle-.434*work
        +.041*pull-.026*recoil+.019*rack-.03*lock+(.029*swayX-.077*side-.102*air+.063*touchdown)*free,'YXZ')

    const travel=89*pull+1.57*lift+1.08*snap
    bolt.position.set(0,-34,travel)
    bolt.rotation.z = angle
    carrier.position.z=travel+1.41*lift-2.8*(1-smooth(shot,.255,.373))
    // Draw the spent casing all the way to the handoff point. The effects
    // pool owns the tumbling shell after .505 s and samples this same pivot.
    const extract=smooth(shot,.448,.505)
    ejectPort.position.set(13.6*extract,-34+16.6*extract,-148.5+travel-6.84*extract)
    ejectPort.rotation.set(.319*extract,-.372*extract,0,'YXZ')
    casing.visible=!loading&&shot>=.39&&shot<.505
    const feeding=loading?reload>.7:shot>=.505
    live.visible=feeding&&pull>.022&&(loading?count>0:rounds>0)
    const rise=loading?smooth(reload,.712,.747):smooth(shot,.505,.584)
    live.position.set(2.6*pull,-34+2.15*pull-7*(1-rise),-119+79*pull)
    live.rotation.x=-.011*pull
    clip.visible = loading && count>0 && reload > .285 && reload < .922
    if (clip.visible) {
      clip.position.set(190*(1-insert) + 447*release,
        -18 + 90*sin(PI*insert) - 180*(1-insert) + 299*release-274*release*release,
        -39 + 118*(1-insert) + 147*release)
      clip.rotation.set(.33*(1-insert)+release*3,release*2,-.5*(1-insert)-release*5)
      cartridges.forEach((c,i) => {
        c.position.y = 12*(i-press*count)
        c.visible = i < count && c.position.y > -13.6 && release===0
      })
    }
    handTarget.set(71*cos(angle),-34 + 71*sin(angle),bolt.position.z+4)
    if (grab > 0) {
      const stay = smooth(reload,.665,.74)
      clipTarget.set(190*(1-insert)+16+stay*37-7*flex,
        -18+90*sin(PI*insert)-180*(1-insert)+max(0,(1-press)*count*12)-15+stay*54,
        118*(1-insert)-61+stay*94+6*flex)
      handTarget.lerp(clipTarget,grab)
      handTarget.x += sin(PI*grab)*67
    }
    const leave=sin(PI*reach)
    hand.position.set(2,-83,71).lerp(handTarget,reach)
    hand.position.x += 52*leave
    hand.position.y -= 35*leave
    hand.position.z += 26*leave
    hand.rotation.set(-.01*reach + .32*grab-.085*flex+.026*rack,.04*reach-.35*grab+.136*leave,
      .64*lift*(1-grab) - .1*grab+.16*leave, 'YXZ')
    articulate(hand,{reach,lift,grab,press,trigger:1-smooth(shot,.034,.118)})
    wrist.set(49,-28,55).applyQuaternion(hand.quaternion).add(hand.position)
    forearm.position.copy(wrist)
    elbow.set(282 + 120*grab,-142 - 112*grab - 40*aim,239).sub(wrist)
    forearm.quaternion.setFromUnitVectors(axis,elbow.normalize())
    forearm.position.addScaledVector(elbow,-7.5)
  }
  pose()
  // The rifle, sidearm, knife and interaction rigs all share these same
  // materials. Tint the sleeves once without rebuilding an animated hand.
  function setYear17(year=1937){
    layer.userData.year17=year
    library.jacket.color.set(year===1948?0x968461:year===1949?0x9e8956:year===1931?0x576978:year===1940?0x808482:0x758589)
    library.seam.color.set(year===1948?0x6a6048:year===1949?0x77653b:year===1931?0x3e4f59:year===1940?0x535d58:0x58696e)
    library.stamp.opacity=year===1931?0:.67
    library.serial.opacity=year===1931?0:.78
  }
  return {root:layer,pose,interaction,setYear17,
    stem24:()=>stem24(library),
    hand23:()=>({model:inkGeometry23(library),cuff:forearm.clone()}),
    get muzzle(){return pistol?short.muzzle:muzzle},
    get ejectPort(){return pistol?short.port:ejectPort},
    knifeTip:knifeRig.tip,get sidearm(){return pistol}}
}
