import * as T from '../vendor/three.module.js'
import {palette,batches,gradient,texture,rng} from './materials.js'
import {scans,details} from './props.js'

// Common art direction and metre-scaled geometry. Texture reuse keeps the
// outdoor block and the receiving room in the same palette as the first act.
const PI=Math.PI,V=T.Vector3
export function art(group,block){
  const rand=rng(311037),R=(a,b)=>a+(b-a)*rand(),pick=a=>a[Math.floor(rand()*a.length)]
  const m=palette(),b=batches(group),{put,flat,tube,box,finish}=b
  m.steel=new T.MeshStandardMaterial({color:0x4e4744,roughness:.54,metalness:.63,normalMap:scans.patina_nor_gl,roughnessMap:scans.patina_Rough})
  m.paint=new T.MeshStandardMaterial({color:0xffffff,roughness:.74,metalness:.09})
  m.dark=new T.MeshStandardMaterial({color:0x171410,roughness:.67})
  m.glass=new T.MeshStandardMaterial({color:0x203340,roughness:.26,metalness:.28})
  m.glow=new T.MeshBasicMaterial({color:new T.Color(2.8,2.14,1.45),toneMapped:false})
  m.ledgers=new T.MeshStandardMaterial({map:scans.ledgers,roughness:.97})
  m.ash=new T.MeshStandardMaterial({map:scans.rubble_Diffuse,normalMap:scans.rubble_nor_gl,roughness:.87})
  m.shadow=new T.MeshBasicMaterial({map:gradient([[0,'#ffffff'],[.3,'#ffffffab'],[1,'#ffffff00']]),transparent:true,color:0x090a0c,depthWrite:false,opacity:.87})
  const shadow=(x,z,w,d,y=.009)=>flat(m.shadow,x,y,z,w,d,-PI/2)
  const sphere=new T.SphereGeometry(1,12,8),ring=new T.TorusGeometry(1,.078,5,28),stone=new T.DodecahedronGeometry(1,0)
  const vec=new V(),up=new V(0,1,0),q=new T.Quaternion(),rot=new T.Euler()
  const line=[]
  function beam(mat,a,b,r,c=0xffffff){
    vec.set(b[0]-a[0],b[1]-a[1],b[2]-a[2])
    const len=vec.length()
    rot.setFromQuaternion(q.setFromUnitVectors(up,vec.normalize()))
    tube(mat,(a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5,r,len,r,rot.x,rot.y,rot.z,c)
  }
  function cable(a,b,d=.31,s=0){
    let prev=a
    for(let i=1;i<=20;i++){
      const f=i/20
      const p=a.map((v,k)=>v+(b[k]-v)*f)
      p[1]-=d*4*f*(1-f)
      line.push(...prev,...p)
      if(s>0)beam(m.dark,prev,p,s)
      prev=p
    }
  }
  const props=details(group,m,put)
  function sandbags(x,z,n,rows,side=0,hit=true){
    let top=0
    for(let l=0;l<rows;l++)for(let k=0;k<n;k++){
      const t=(k+.5-n/2)*.87+((l%2)-.5)*.24
      const w=R(.94,1.02)
      props.sack(x+(side?R(-.065,.065):t),.102+l*.201,z+(side?t:R(-.063,.063)),w,R(.225,.26),R(-.045,.045),side*PI/2+R(-.076,.076),R(-.031,.031),pick([0xd3bf98,0xe4cc9d,0xcbb99d,0xbcb395]))
      top=(l+1)*.201
    }
    shadow(x,z,side?1.48:n*1.41,side?n*1.41:1.48)
    if(hit)block(x,z,side?.53:n*.88,side?n*.88:.53,top)
  }
  const crates=[0x96816b,0xc4aa85,0xecd7b0,0xb79876]
  function crate(x,z,w=.86,h=.69,d=.78,base=0,hit=true){
    const y=base+h*.5,c=pick(crates)
    box(m.wood,x,y,z,w-.009,h-.012,d-.013,0,0,0,c)
    for(let a of [-1,1]){
      for(let k=0;k<5;k++){
        box(m.wood,x,base+(k+.5)*h/5,z+a*d*.5,w-.05,h/5-.006,.024,0,0,0,pick(crates))
        box(m.wood,x+a*w*.5,base+(k+.5)*h/5,z,.023,h/5-.006,d-.04,0,0,0,pick(crates))
      }
      for(let k of [-1,1]){
        box(m.wood,x+k*(w*.5-.058),y,z+a*(d*.5+.026),.092,h,.056,0,0,0,c)
        box(m.wood,x+a*(w*.5+.028),base+h*.5+k*(h*.5-.048),z,.059,.091,d,0,0,0,c)
        for(let i of [-1,1])box(m.steel,x+k*(w*.5-.057),y+i*(h*.5-.074),z+a*(d*.5+.055),.018,.018,.009)
      }
      box(m.wood,x,y,z+a*(d*.5+.023),Math.hypot(w-.2,h-.15),.072,.043,0,0,a*Math.atan2(h-.15,w-.2),c)
      box(m.wood,x+a*(w*.5+.023),y,z,.053,.082,Math.hypot(d-.12,h-.2),a*Math.atan2(h-.2,d-.12),0,0,c)
    }
    if(!base)shadow(x,z,w*1.93,d*1.94)
    if(hit)block(x,z,w+.08,d+.08,h+base)
  }
  const tags=[]
  function sign(s,x,y,z,w,h,ry,bg='#2d302d',color='#e4cc9d',small='',reverse=true){
    const val=[s,bg,color,small,reverse],id=tags.findIndex(k=>k[0]===s&&k[1]===bg)
    if(id<0)tags.push(val)
    const cell=(id<0?tags.length-1:id)
    const normal=new V(Math.sin(ry),0,Math.cos(ry))
    box(m.wood,x,y,z,w+.048,h+.048,.078,0,ry)
    tags[cell][5]??=[]
    tags[cell][5].push([x+normal.x*.042,y,z+normal.z*.042,w,h,ry])
  }
  function labels(){
    const tw=768,th=183,rows=Math.ceil(tags.length/2)
    const map=texture(tw*2,rows*th,(g,w,h)=>{
      g.textAlign='center';g.textBaseline='middle'
      tags.forEach(([s,bg,c,small,reverse],i)=>{
        g.save();g.translate((i%2)*tw,Math.floor(i/2)*th)
        g.fillStyle=bg;g.fillRect(0,0,tw,th)
        g.strokeStyle=c;g.lineWidth=2.6;g.strokeRect(11,11,tw-22,th-22)
        g.fillStyle=c;g.font='bold '+(small?97:125)+'px KaiTi, FangSong, SimSun, serif'
        const letters=reverse?[...s].reverse():[...s]
        const dx=Math.min((tw-63)/letters.length,148)
        for(let j=0;j<letters.length;j++)g.fillText(letters[j],tw*.5+(j-(letters.length-1)*.5)*dx,small?65:96,dx*.94)
        if(small){g.font='bold 35px Georgia, serif';g.fillText(small,tw/2,141,tw*.88)}
        for(let k=0;k<1100;k++){
          g.fillStyle=rand()<.38?'#201b166a':'#f5e4c52a'
          g.fillRect(R(6,tw-6),R(7,th-7),R(.3,7),R(.6,4))
        }
        g.restore()
      })
    },false)
    const positions=[],uv=[],idx=[]
    tags.forEach(([,bg,,,,list],i)=>{
      const u0=i%2*.5+.001,v0=1-(Math.floor(i/2)+1)/rows+.001
      for(const [x,y,z,w,h,a] of list){
        const k=positions.length/3
        for(const [s,t] of [[0,0],[1,0],[1,1],[0,1]]){
          positions.push(x+(s-.5)*Math.cos(a)*w,y+(t-.5)*h,z-(s-.5)*Math.sin(a)*w)
          uv.push(u0+s*.498,v0+t*(1/rows-.002))
        }
        idx.push(k,k+1,k+2,k,k+2,k+3)
      }
    })
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    geo.setIndex(idx);geo.computeVertexNormals()
    const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0xf2dfba,emissiveIntensity:.127,roughness:.76}))
    mesh.receiveShadow=true;group.add(mesh)
  }
  const pools=[]
  const halo=gradient([[0,'#fff9dbcc'],[.18,'#fac48349'],[.48,'#ff975b1f'],[1,'#ffa65700']])
  const beamMap=gradient([[0,'#fff4dfb0'],[.46,'#fbba6c51'],[1,'#ffe19300']])
  const pool=new T.MeshBasicMaterial({map:beamMap,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.51})
  const flareMaterial=new T.SpriteMaterial({map:halo,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.65})
  function lamp(x,y,z,intensity=0,warm=0xffb967,rad=9,scale=1){
    put(sphere,m.glow,x,y,z,.078*scale,.105*scale,.078*scale,0,0,0,warm)
    const sprite=new T.Sprite(flareMaterial)
    sprite.position.set(x,y,z);sprite.scale.setScalar(1.65*scale);group.add(sprite)
    if(intensity){
      const light=new T.PointLight(warm,intensity,rad,1.69)
      light.position.set(x,y,z)
      group.add(light);pools.push([light,intensity])
    }else flat(pool,x,.014,z,5.1,4.7,-PI/2,0,0,warm)
  }
  function lantern(x,y,z,intensity=12){
    props.place('lantern',x,y,z,1.23)
    lamp(x,y+.244,z,intensity,0xffb66b,6,.72)
  }
  function finishArt(){
    labels()
    finish()
    for(const mesh of group.children)if(mesh.isInstancedMesh&&mesh.material?.customProgramCacheKey?.()==='qufu-paving09')mesh.receiveShadow=false
    if(line.length){
      const geo=new T.BufferGeometry()
      geo.setAttribute('position',new T.Float32BufferAttribute(line,3))
      group.add(new T.LineSegments(geo,new T.LineBasicMaterial({color:0x120e0d})))
    }
    props.update(new V(-200,0,0),'low')
  }
  function updateArt(t){
    for(let i=0;i<pools.length;i++){
      const [light,base]=pools[i]
      light.intensity=base*(1+.041*Math.sin(t*13.62+i*5.57)+.019*Math.cos(t*19.21+i*8.3))
    }
  }
  return {m,group,block,b,finishArt,updateArt,props,R,pick,rand,cable,beam,shadow,crate,sign,lantern,lamp,sandbags,ring,sphere,stone}
}
