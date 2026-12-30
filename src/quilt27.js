import * as T from '../vendor/three.module.js'
import {scans} from './props.js'
const {cos,sin,min,max,exp,abs,pow,sqrt}=Math
const steps=36,rows=42,n=(steps+1)*(rows+1),V=T.Vector3
const plate=new T.Color(),warp=new T.Color()
const colours=[0x918378,0x745b4e,0x646b58,0x6d7f85]
const hems=[0x514543,0x997759,0xa4a78d,0x495764]
function cloth27(){
  const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,map:scans.twill_Diffuse,
    normalMap:scans.twill_nor_gl,roughness:.949,metalness:0})
  mat.normalScale.set(.316,.316)
  mat.color.multiplyScalar(2.164)
  return mat
}
// Two blanket cuts over actual, articulated hips, knees and shins.
// The sleeve and wrist bandage stay outside the moving cloth.
export function quilt27(site,slot,cot){
  if(slot!==364&&slot!==366&&slot!==227)return
  const seed=slot%4
  const geo=new T.BufferGeometry(),position=new T.BufferAttribute(new Float32Array(n*3),3)
  const uv=new T.BufferAttribute(new Float32Array(n*2),2),colour=new T.BufferAttribute(new Float32Array(n*3),3),faces=[]
  const P=steps+1
  plate.set(colours[seed]);warp.set(hems[seed])
  for(let j=0,i=0;j<=rows;j++){
    const z=j/rows*2-1
    for(let k=0;k<=steps;k++,i++){
      const x=k/steps
      const C=k===1||k===3||k===31||k===34||j===1||j===41?warp:plate
      const shade=(.903+.091*cos(33*x+4*z)+.092*sin(22*x-6*z))*(1-.198*z*z)
      colour.setXYZ(i,C.r*shade,C.g*shade,C.b*shade)
      uv.setXY(i,x*2,z*1.33)
      if(k<steps&&j<rows)faces.push(i,i+P,i+1,i+1,i+P,i+P+1)
    }
  }
  geo.name='伤员 · 膝毯'
  geo.setAttribute('position',position);geo.setAttribute('uv',uv);geo.setAttribute('color',colour)
  position.setUsage(T.DynamicDrawUsage)
  geo.setIndex(faces)
  const lengths=Array.from({length:2},()=>[new V(),new V(),new V()])
  let last=-1
  function update(legs,scale,t){
    if(legs){
      if(t===last)return
      last=t
      for(let j=0;j<2;j++)for(let k=0;k<3;k++){
        const p=legs[j][k+1].position
        lengths[j][k].set(p.z*scale.z,p.y*scale.y,-p.x*scale.x)
      }
    }else for(let j=0;j<2;j++){
      const q=lengths[j],z=j?.102:-.102
      q[0].set(-.092,.915,z);q[1].set(.341,1.109,z);q[2].set(.789,.964,z)
    }
    let best=-1
    for(let k=0;k<=steps;k++){
      const x=k/steps,U=-.089+x*(seed?.654:.59)
      const A=lengths[0],B=lengths[1]
      let left=.997,right=.997
      for(let side=0;side<2;side++){
        const column=side?B:A,a=U>column[1].x?1:0
        const p=column[a],q=column[a+1]
        const f=min(1,max(0,(U-p.x)/max(.01,q.x-p.x)))
        const y=p.y+(q.y-p.y)*f
        let y0=y+.153-.016*a-.021*f
        if(!a)y0=max(y0,1.116-.13*x)
        if(side)right=y0;else left=y0
      }
      for(let j=0;j<=rows;j++){
        const z=j/rows*2-1,w=abs(z)
        const X=U+.016*sin(z*4.87+.37*seed)+.012*sin(z*7-3*x)
        const Z=.392*z+.013*sin(13.2*x+.57*seed)*w
        const T=.5+.5*max(-1,min(1,z*2.65))
        const Y=left*(1-T)+right*T
        const edge=.652+.037*sin(x*11.914)+.029*cos(z*8)
        const crease=.015*cos(37*x-4*z)+.011*sin(54*x+4.45*z+.37*seed)+.009*sin(17*z+6.571*x)
        const border=pow(1.-x,8.)*.024+pow(x,8.)*.018
        const F=Y+.012+crease+border+.041*exp(-w*w*10.)-(Y-edge)*pow(w,5.3)
        position.setXYZ(j*P+k,X,F,Z)
        best=max(best,F)
      }
    }
    position.needsUpdate=true
    geo.computeVertexNormals()
    return best
  }
  update(null)
  geo.boundingBox=new T.Box3(new V(-.142,.468,-.46),new V(.681,1.444,.46))
  geo.boundingSphere=geo.boundingBox.getBoundingSphere(new T.Sphere())
  const rec=site.fabric.add(geo,cloth27(),cot.rec.matrix,0xffffff,cot.q)
  return {update,rec}
}
