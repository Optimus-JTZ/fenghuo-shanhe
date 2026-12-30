// Static prop kit. Geometry is batched spatially, so a camera against a window
// doesn't submit the entire room. Prop metadata is local to the cargo renderer.
import * as T from '../vendor/three.module.js'
import {texture,gradient,rng} from './materials.js'
import {scans} from './props.js'
export const M=Math.PI,H=M*.5,Q=M*2, {sin,cos,abs,sqrt,pow}=Math
export const v=(...c)=>new T.Vector3(...c)
const yaxis=v(0,1,0)
const material=(x={})=>new T.MeshStandardMaterial({vertexColors:true,roughness:.76,...x})

function labels(){
  const grain=rng(9231)
  const data=texture(2048,2048,c=>{
    const h=512
    for(let i=0;i<16;i++){
      c.save()
      c.translate((i%4)*h,(i>>2)*h)
      c.beginPath();c.rect(0,0,h,h);c.clip()
      const cloth=i===1||i===3, dark=[4,6,7,10].includes(i),board=[1,4,5,6,7,8,9,10,12,13,14,15].includes(i)
      const pigment=dark?'#ead2a1':cloth?'#9a2620':'#3a271a'
      if(board){
        c.fillStyle=cloth?'#d7caa6':dark?'#27312d':'#d8ba83'
        c.fillRect(0,0,h,h)
        for(let k=0;k<17;k++){
          const x=grain()*h,y=grain()*h,d=grain()*131+38
          const g=c.createRadialGradient(x,y,0,x,y,d)
          g.addColorStop(0,'#71411f33');g.addColorStop(1,'#4b2b1900')
          c.fillStyle=g;c.fillRect(x-d,y-d,2*d,2*d)
        }
        c.lineWidth=4;c.strokeStyle=pigment;c.strokeRect(17,18,478,476)
        c.lineWidth=1.7;c.strokeRect(24,26,463,462)
      }
      const type=(t,x,y,size,w=420,col=pigment,fam='STSong, SimSun, serif')=>{
        c.fillStyle=col;c.font='800 '+size+'px '+fam
        c.textAlign='center';c.textBaseline='middle';c.fillText(t,x,y,w)
      }
      function cross(x,y,s){
        c.fillStyle='#9d2117';c.fillRect(x-.5*s,y-s/6,s,s/3);c.fillRect(x-s/6,y-s*.5,s/3,s)
      }
      function stroke(ax,ay,bx,by,w,col=pigment){
        c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(ax,ay);c.lineTo(bx,by);c.stroke()
      }
      switch(i){
        case 0:case 2:
          c.beginPath();c.arc(256,241,200,0,Q);c.strokeStyle='#29271b';c.lineWidth=14;c.stroke()
          c.beginPath();c.arc(256,241,182,0,Q);c.lineWidth=3;c.stroke()
          type(i===0?'棉':'糧',256,201,219)
          stroke(124,316,388,316,5);type(i===0?'滬  三  七':'粳   米',256,367,56,279)
          break
        case 1:
          cross(256,206,255);type('護  救',256,402,85,352);break
        case 3:cross(256,256,397);break
        case 4:type('房  棉',256,175,165);type('乙 部',256,373,92);break
        case 5:
          type('單  收  驗  物  貨',256,78,59)
          for(let x=54;x<480;x+=50)stroke(x,119,x,432,2,'#9f6441')
          for(let y=118;y<455;y+=45)stroke(54,y,453,y,2,'#9f6441')
          for(let k=0;k<36;k++){
            const x=70+(k%8)*50,y=134+(k>>3)*45
            type('貨交清百米棉倉安布裕月裝日二年拾吉十玖八記亮信'[k%24]||'倉',x+4,y,29,34,'#413525','KaiTi,serif')
          }
          c.fillStyle='#991d19aa';c.fillRect(71,363,82,87);type('收',113,412,61,75,'#e8d6ba')
          break
        case 6:
          type('簿  收  驗',260,79,65);stroke(32,124,481,124,3)
          for(let j=0;j<4;j++){
            const y=176+j*81
            type(['棉包','米袋','桐油','木箱'][j],132,y,52,173,'#dfd7b9','KaiTi,serif')
            type(['廿六','十五','十二','卅二'][j],315,y,51,128,'#e8dbb8','KaiTi,serif')
            stroke(38,y+39,470,y+39,2,'#918972')
            type(j<3?'✓':'',416,y,49,52,'#bf6c45','Arial')
          }
          break
        case 7:type('處   護   救',255,245,235,432);break
        case 8:type('碘',256,151,159);type('酊',256,340,137);break
        case 9:type('紗',256,146,156);type('布',256,346,161);break
        case 10:type('處  秤  過',255,250,235,442);break
        case 11:type('四  行  倉  庫',256,133,105,473);stroke(12,242,496,242,13);type('滬   乙   四   二',256,364,94,431);break
        case 12:case 13:
          type(i===12?'甲':'乙',256,152,129);stroke(49,239,468,239,5);type(i===12?'零 參':'壹 伍',256,343,114,411);break
        case 14:type('斤',256,244,269);break
        case 15:type('防   火',256,248,179,429,'#962313');break
      }
      for(let j=0;j<9400;j++){
        if(!board)c.globalCompositeOperation='destination-out'
        c.fillStyle=board?(grain()>.49?'#1c080520':'#d6bd8e30'):'#ffffff88'
        c.fillRect(grain()*h,grain()*h,1+grain()*4,1+grain()*3)
      }
      c.restore()
    }
  },false)
  return new T.MeshStandardMaterial({map:data,alphaTest:.35,side:T.DoubleSide,roughness:.77,vertexColors:true})
}

export function shop(root,m){
  const r=rng(2710)
  const plain=material({roughness:.86}),metal=material({metalness:.66,roughness:.49,normalMap:scans.patina_nor_gl||null,normalScale:new T.Vector2(.91,.91)}),
    glass=material({metalness:.35,roughness:.22}),wood=material({map:m.wood.map,normalMap:m.wood.normalMap,normalScale:new T.Vector2(.37,.37),roughness:.77}),
    canvas=material({map:m.jute.map,normalMap:m.jute.normalMap,normalScale:new T.Vector2(.57,.57),roughness:.94,side:T.DoubleSide}),
    linen=material({normalMap:scans.twill_nor_gl||null,normalScale:new T.Vector2(.68,.68),roughness:.84,side:T.DoubleSide}),
    paper=labels(),ao=new T.MeshBasicMaterial({transparent:true,map:gradient([[0,'#090606e6'],[.31,'#100a09b3'],[.67,'#110b074f'],[1,'#160d0800']]),depthWrite:false,vertexColors:true})
  const patina=texture(256,256,c=>{
    c.fillStyle='#f7f6f2';c.fillRect(0,0,256,256)
    for(let i=0;i<4500;i++){
      const x=r()*256,y=r()*256
      c.fillStyle=i%2?'#3423171d':'#fffcf4bb'
      c.fillRect(x,y,r()*4+.5,r()*2+.6)
      if(i%60===0){c.fillStyle='#241e1019';c.fillRect(x,y,.71,r()*68)}
    }
  })
  linen.map=plain.map=metal.map=patina
  const geometry=new Map(), buckets=new Map(),tmp=new T.Object3D()
  const unit=()=>new T.Matrix4().identity()
  let base=unit(),section='仓场',detail=false
  // Keep the existing spatial batches. A released package rewrites only
  // its own contiguous vertex spans, with ropes, seams and labels attached.
  function capture(piece,fn){
    const starts=new Map()
    for(const b of buckets.values())starts.set(b,b.p.length)
    fn()
    const ranges=[]
    for(const b of buckets.values()){
      const start=starts.get(b)||0,end=b.p.length
      if(start===end)continue
      const span={b,start,end}
      ranges.push(span)
      ;(b.spans??=[]).push(span)
    }
    piece.draw=(delta,broken)=>{
      const a=delta.elements
      for(const {b,start,end,p,n} of ranges){
        if(!b.mesh)continue
        const {position,normal}=b.mesh.geometry.attributes
        if(b.mat===ao&&broken)position.array.fill(0,start,end)
        else for(let i=start,j=0;i<end;i+=3,j+=3){
          const x=p[j],y=p[j+1],z=p[j+2],u=n[j],v=n[j+1],w=n[j+2]
          position.setXYZ(i/3,a[0]*x+a[4]*y+a[8]*z+a[12],a[1]*x+a[5]*y+a[9]*z+a[13],a[2]*x+a[6]*y+a[10]*z+a[14])
          normal.setXYZ(i/3,a[0]*u+a[4]*v+a[8]*w,a[1]*u+a[5]*v+a[9]*w,a[2]*u+a[6]*v+a[10]*w)
        }
        position.needsUpdate=normal.needsUpdate=true
      }
    }
  }
  function mount(x,y,z,ry,fn){
    const backup=base
    base=backup.clone().multiply(new T.Matrix4().makeRotationY(ry).setPosition(x,y,z))
    fn();base=backup
  }
  let cache=(key,fill)=>{if(!geometry.has(key))geometry.set(key,fill());return geometry.get(key)}
  function submit(g,mat,col,x,y,z,w=1,h=1,d=1,rx=0,ry=0,rz=0,modifier=null){
    tmp.position.set(x,y,z);tmp.scale.set(w,h,d)
    if(rx.isQuaternion)tmp.quaternion.copy(rx);else tmp.rotation.set(rx,ry,rz)
    tmp.updateMatrix()
    const matrix=tmp.matrix.clone().premultiply(base),normal=new T.Matrix3().getNormalMatrix(matrix)
    const key=section+'|'+mat.id+'|'+(detail?1:0)
    let b=buckets.get(key)
    if(!b)buckets.set(key,b={mat,section,detail,p:[],n:[],col:[],uv:[],idx:[]})
    const P=v(),N=v(),tint=new T.Color(col)
    const offset=b.p.length/3
    const pos=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv,colors=g.attributes.color
    for(let i=0;i<pos.count;i++){
      P.fromBufferAttribute(pos,i).applyMatrix4(matrix)
      N.fromBufferAttribute(n,i).applyMatrix3(normal).normalize()
      b.p.push(P.x,P.y,P.z);b.n.push(N.x,N.y,N.z)
      const shadow=mat===ao?1:(.94+N.y*.067)*(.77+.23*Math.min(P.y*1.74,1))
      b.col.push(shadow*tint.r*(colors?colors.getX(i):1),shadow*tint.g*(colors?colors.getY(i):1),shadow*tint.b*(colors?colors.getZ(i):1))
      if(modifier)modifier(b.uv,uv.getX(i),uv.getY(i),n,i)
      else b.uv.push(uv.getX(i),uv.getY(i))
    }
    if(g.index)for(const i of g.index.array)b.idx.push(offset+i)
    else for(let i=0;i<pos.count;i++)b.idx.push(offset+i)
  }
  const cube=new T.BoxGeometry(),plane=new T.PlaneGeometry()
  function box(mat,col,x,y,z,w,h,d,rx=0,ry=0,rz=0){
    if(mat!==wood&&mat!==canvas){submit(cube,mat,col,x,y,z,w,h,d,rx,ry,rz);return}
    const u0=r(),v0=r(),span=mat===wood?1.25:.57
    submit(cube,mat,col,x,y,z,w,h,d,rx,ry,rz,(vs,u,v,n,i)=>{
      const a=abs(n.getX(i))>.7?d:w,b=abs(n.getY(i))>.7?d:h
      if(a>b)vs.push(u0+a*u/span,v0+b*v/span)
      else vs.push(u0+b*v/span,v0+a*u/span)
    })
  }
  function tag(i,x,y,z,w,h,angle=0,rx=0,rz=0,col=0xffffff){
    submit(plane,paper,col,x,y,z,w,h,1,rx,angle,rz,(vs,u,v)=>vs.push((i%4+.004+.992*u)/4,(3-(i>>2)+.004+.992*v)/4))
  }
  const shadow=(x,z,w,d,y=.008)=>submit(plane,ao,0xffffff,x,y,z,w,d,1,-H)
  function rod(mat,col,a,b,radius,edges=9,endRadius=radius){
    const vec=v(...b).sub(v(...a)),len=vec.length(),c=v(...a).lerp(v(...b),.5)
    const rot=new T.Quaternion().setFromUnitVectors(yaxis,vec.normalize())
    const g=cache('rod'+edges+'_'+(endRadius/radius),()=>new T.CylinderGeometry(endRadius/radius,1,1,edges))
    submit(g,mat,col,c.x,c.y,c.z,radius,len,radius,rot)
  }
  function ring(mat,col,x,y,z,radius,r,rx=0,ry=0,n=29){
    const g=cache('ring'+n+'_'+(r/radius),()=>new T.TorusGeometry(1,r/radius,6,n))
    submit(g,mat,col,x,y,z,radius,radius,radius,rx,ry)
  }
  function sphere(mat,col,x,y,z,w,h,d,rx=0,ry=0,rz=0){
    const g=Math.max(w,h,d)<.02?cache('seed',()=>new T.IcosahedronGeometry(1,0)):cache('oval',()=>new T.SphereGeometry(1,9,7))
    submit(g,mat,col,x,y,z,w,h,d,rx,ry,rz)
  }
  function profile(mat,col,x,y,z,rows,n=20,rx=0,ry=0,rz=0){
    const g=cache('lathe'+rows.join(':')+'_'+n,()=>new T.LatheGeometry(rows.map(x=>new T.Vector2(...x)),n))
    submit(g,mat,col,x,y,z,1,1,1,rx,ry,rz)
  }
  function wire(mat,col,pts,radius,n=6,k=2,loop=false){
    const c=new T.CatmullRomCurve3(pts.map(p=>v(...p)),loop)
    const g=new T.TubeGeometry(c,pts.length*k,radius,n,loop)
    submit(g,mat,col,0,0,0)
  }
  function patch(mat,col,n,k,fn){
    const p=[],uv=[],c=[],ix=[]
    for(let i=0;i<=k;i++)for(let j=0;j<=n;j++){
      const u=j/n,v=i/k, [x,y,z,s=1,S=u,T=v]=fn(u,v,i,j)
      p.push(x,y,z);uv.push(S,T);c.push(s,s,s)
      if(i&&j){const a=p.length/3-1;ix.push(a-n-2,a-n-1,a-1,a-n-1,a,a-1)}
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(p,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setAttribute('color',new T.Float32BufferAttribute(c,3))
    g.setIndex(ix);g.computeVertexNormals()
    submit(g,mat,col,0,0,0)
  }
  function finish(){
    const fine=[]
    for(const b of buckets.values()){
      const geo=new T.BufferGeometry()
      for(const [key,values,n] of [['position',b.p,3],['normal',b.n,3],['color',b.col,3],['uv',b.uv,2]])geo.setAttribute(key,new T.Float32BufferAttribute(values,n))
      geo.setIndex(b.idx);geo.computeBoundingSphere()
      const mesh=new T.Mesh(geo,b.mat)
      if(b.spans){
        b.mesh=mesh
        for(const r of b.spans){
          r.p=geo.attributes.position.array.slice(r.start,r.end)
          r.n=geo.attributes.normal.array.slice(r.start,r.end)
        }
        geo.attributes.position.setUsage(T.DynamicDrawUsage)
        geo.attributes.normal.setUsage(T.DynamicDrawUsage)
        geo.boundingSphere.radius+=6
        b.p=b.n=b.col=b.idx=b.uv=null
      }
      mesh.name='货仓 · '+b.section+(b.detail?' · 近景':'')
      mesh.castShadow=b.mat!==ao&&b.mat!==paper&&!b.detail
      mesh.receiveShadow=b.mat!==ao
      root.add(mesh)
      if(b.detail)fine.push(mesh)
    }
    return (t,night,cam,quality)=>{
      const d=quality==='low'?4:quality==='high'?13:8
      for(const mesh of fine){
        const bound=mesh.geometry.boundingSphere
        mesh.visible=bound.center.distanceTo(cam)<bound.radius+d
      }
    }
  }
  function group(name){section=name}
  function filigree(fn){const saved=detail;detail=true;fn();detail=saved}
  return {r,plain,metal,glass,wood,canvas,linen,paper,mount,submit,box,tag,shadow,rod,ring,sphere,profile,wire,patch,finish,group,filigree,capture}
}

