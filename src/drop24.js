import * as T from '../vendor/three.module.js'
import {scans} from './props.js'
import {safeStop22} from './stations22.js'
const V=T.Vector3
const {sin,cos,PI,abs,min,max,pow,exp}=Math
const clamp=u=>min(1,max(0,u))
export const stock24=[
 ['药棉','藥',0x933529,'红方','医护班'],
 ['白布','布',0x244459,'蓝杠','担架队'],
 ['干粮','糧',0x65421a,'褐圈','伙房']
]
const obj=new T.Object3D(),A=new V(),B=new V(),axis=new V(),up=new V(0,1,0)
const mask24=new Map()
export function paper24(letter,ink,shape=-1){
 const id=letter+':'+ink+':'+shape
 if(mask24.has(id))return mask24.get(id)
 const c=document.createElement('canvas')
 c.width=c.height=384
 const m=c.getContext('2d')
 m.fillStyle='#cec2a1';m.fillRect(0,0,384,384)
 m.strokeStyle=m.fillStyle='#'+ink.toString(16).padStart(6,'0')
 m.lineWidth=9;m.strokeRect(12,12,360,360)
 m.font='bold '+(letter.length>1?133:214)+'px "KaiTi","Microsoft YaHei",sans-serif'
 m.textAlign='center';m.textBaseline='middle';m.fillText(letter,192,shape<0?201:173)
 if(shape===1){m.fillRect(94,297,196,23)}
 if(shape===0){m.fillRect(172,285,40,40)}
 if(shape===2){m.beginPath();m.arc(192,306,23,0,PI*2);m.stroke()}
 let rand=71
 for(let i=0;i<36082;i++){
   const r=()=>((rand=Math.imul(1664525,rand)+1013904223>>>0)/4294967296)
   m.globalAlpha=r()*.32;m.fillStyle=i%2?'#4e371e':'#ede5c8';m.fillRect(r()*384,r()*384,r()*4,.91)
 }
 const mat=new T.MeshStandardMaterial({map:new T.CanvasTexture(c),roughness:.918})
 mat.map.colorSpace=T.SRGBColorSpace;mat.map.anisotropy=4
 mask24.set(id,mat);return mat
}
const stockMat=new Map()
export function shape24(parent,g,mat,x,y,z,w=1,h=1,d=1,rx=0,ry=0,rz=0){
 const mesh=new T.Mesh(g,mat)
 mesh.position.set(x,y,z);mesh.scale.set(w,h,d);mesh.rotation.set(rx,ry,rz)
 mesh.castShadow=mesh.receiveShadow=true
 parent.add(mesh);return mesh
}
const box=new T.BoxGeometry(),plane=new T.PlaneGeometry()
function material(key,col,rough,metal,cloth=null){
 if(!stockMat.has(key)){
   const opt={color:col,roughness:rough,metalness:metal}
   if(cloth)opt.map=cloth
   stockMat.set(key,new T.MeshStandardMaterial(opt))
 }
 return stockMat.get(key)
}
// Bounding radii are per parcel. The player may approach and pick up a
// different item than the one requested by the people in the courtyard.
function parcel(id){
 const [name,letter,tint]=stock24[id]
 const wood=material('boards',0xcca575,.83,.04,scans.wood_Diffuse)
 const canvas=material('canvas',0xccc0a0,.887,.026,scans.twill_Diffuse)
 const metal=material('brass',0xb79360,.4,.68)
 const strap=material('strap'+id,tint,.792,.047)
 const tag=paper24(letter,tint,id)
 const group=new T.Group()
 group.name='接济 · '+name
 shape24(group,box,wood,0,.193,0,.811,.354,.539)
 for(let k=-2;k<=2;k++)shape24(group,box,wood,k*.165,.355,0,.162,.084,.558)
 shape24(group,box,canvas,0,.442,0,.741,.094,.511)
 for(const k of [-1,1]){
   const x=.292*k
   shape24(group,box,strap,x,.252,0,.069,.512,.577)
   shape24(group,box,metal,x,.281,.293,.09,.096,.012)
   shape24(group,box,strap,x,.282,.301,.056,.06,.012)
   shape24(group,box,metal,x,.28,.315,.069,.01,.014)
   shape24(group,box,metal,x,.529,-.175,.036,.079,.028)
   shape24(group,box,metal,x,.529,.175,.036,.079,.028)
   shape24(group,plane,tag,0,.227,k*.271,.29,.281,1,0,k<0?PI:0)
 }
 shape24(group,plane,tag,0,.493,0,.342,.342,1,-PI*.5)
 return group
}
const seams=20,slices=seams*8,rows=23
// A sewn panel loft. Keep one base topology, inflate the cloth between
// the suspension lines, leave a vent and a doubled seam at the hem.
function chute(){
 const g=new T.BufferGeometry(),xyz=[],colors=[],uv=[],idx=[]
 for(let v=0;v<=rows;v++)for(let u=0;u<=slices;u++){
    const h=v/rows,angle=u*PI*2/slices
    const a=.083+h*1.444
    const lobe=abs(sin(PI*u/8))
    const r=1.926*sin(a)*(.945+lobe*.055)
    const y=1.529*cos(a)+.071*lobe*sin(a*1.37)-.038*(1-lobe)
    const line=(u%8===0?.68:.911+.089*lobe)*(v===rows||v===0?.617:.875+.125*cos(angle*3)**2)
    colors.push(line,.974*line,.886*line)
    xyz.push(cos(angle)*r,y,sin(angle)*r);uv.push(u/slices*10,h*4)
    const i=u+(slices+1)*v
    if(u<slices&&v<rows)idx.push(i,i+1,i+slices+1,i+1,i+slices+2,i+slices+1)
 }
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(idx);g.computeVertexNormals()
 const cloth=new T.MeshStandardMaterial({color:0xf4edd4,vertexColors:true,roughness:.935,side:T.DoubleSide})
 // Vary the weave on either face but preserve highlights on dark days.
 cloth.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec2 seam24;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nseam24=uv;')
    shader.fragmentShader='varying vec2 seam24;\n'+shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nvec2 w24=seam24*vec2(311.,181.);vec2 band24=1.-smoothstep(.11,.85,min(fwidth(w24),vec2(1.)));diffuseColor.rgb*=.977+.023*dot(cos(w24),band24);')
 }
 cloth.customProgramCacheKey=()=> 'silk24'
 return new T.Mesh(g,cloth)
}

// Safe clearings in reproducible wind order. Anchor selection tests
// occupancy and a walkable connection, including restored destruction.
export function landing24(site,seed,i){
 const lane=((seed%3)+i*(seed&8?2:1))%3
 const x=(lane-1)*8,z=-17.6+((seed>>>(i*4))%6)*1.45
 const origin=new V(0,0,10),p=new V()
 for(let j=0;j<84;j++){
   const t=(j%20)*.31
   p.set(x+sin(j*2.4)*min(t,1.47),0,(j>50?-7.66:z)+cos(j*2.4)*t)
   if(!safeStop22(site.area,p.x,p.z,.827)||!site.hunt.map.path(origin,p))continue
   return p
 }
 return new V(x,0,-6)
}
export function bundle24(g,i){
 const root=new T.Group(),crate=parcel(i),sail=chute(),cord=new T.InstancedMesh(new T.CylinderGeometry(.007,.006,1,5,1,true),material('cord',0x917c60,.89,0),seams)
 const index=i
 sail.receiveShadow=sail.castShadow=true;cord.frustumCulled=false
 cord.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(crate,sail,cord);root.visible=false;g.scene.add(root)
 g.scene.userData.indirect.bind(root)
 const result={root,index,anchor:new V(),ground:false,stored:false,tick,spawn,phase:0}
 let drift,phase,start,angle,from
 function spawn(site,seed){
   result.ground=result.stored=false
   result.anchor.copy(landing24(site,seed,i))
   drift=2.91+sin(seed*.016)*1.912
   angle=.136*sin(seed*1.577+i*.54)
   from=-9.678-cos(seed*1.167)*1.673
   start=3.31+i*1.079
   phase=i*2.583+seed%75
   root.visible=true;sail.visible=cord.visible=true
   tick(0)
   return result
 }
 function tick(age){
    if(result.stored)return
    const time=age-start
    const lift=max(0,-time),down=clamp(time/1.378)
    const b=clamp(lift*.93),k=clamp(lift*.296)
    const rock=.99*sin(age*1.992+phase)*b
    const swing=.54*cos(age*1.743+phase)*b
    const gust=.59*b*cos(age*3.759+phase)
    const rebound=.181*abs(sin(time*10.437))*exp(-4.322*max(0,time))
    const anchor=result.anchor
    root.position.set(anchor.x+k*drift+rock,anchor.y+.013+(time<0?lift*3.729:rebound),anchor.z+from*k+swing)
    crate.rotation.set(.105*rock+rebound,angle+.059*swing,.089*swing-.88*rebound)
    if(!result.ground&&time>=0)result.ground=true
    if(down>=1){sail.visible=cord.visible=false;return}
    const shrink=1-down*down
    sail.position.set(-rock*.69+down*1.014,3.541*shrink+.05*gust,-swing*.63-.569*down)
    sail.scale.set(1+.046*gust,1-.031*gust,1-.03*gust).multiplyScalar(1-down*.537)
    sail.scale.y*=1-.967*down
    sail.rotation.set(.124*swing+.027*gust,.119*sin(phase+age*1.937),-.177*rock+.174*down*(1-down))
    sail.updateMatrix();crate.updateMatrix()
    for(let j=0;j<seams;j++){
      const a=PI*2*j/seams
      A.set(cos(a)*1.818,.029,sin(a)*1.818).applyMatrix4(sail.matrix)
      B.set(cos(a)>=0?.292:-.292,.536,sin(a)>=0?.175:-.175).applyMatrix4(crate.matrix)
      obj.position.lerpVectors(A,B,.5)
      const h=axis.subVectors(A,B).length()
      obj.quaternion.setFromUnitVectors(up,axis.multiplyScalar(1/h));obj.scale.set(1,h,1);obj.updateMatrix()
      cord.setMatrixAt(j,obj.matrix)
    }
    cord.instanceMatrix.needsUpdate=true
 }
 return result
}

