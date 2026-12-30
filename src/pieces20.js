import * as T from '../vendor/three.module.js'
import {scans} from './props.js'
import {rng} from './materials.js'
const {sin,cos,abs,max,min,PI}=Math
let bank
function profile(){
  const x=[],uv=[],rgb=[],indices=[]
  function edge(a,b,c,d,gain,scale=1){
    const base=x.length/3
    for(const v of [a,b,c,d]){
      x.push(...v);rgb.push(gain,gain*.984,gain*.963)
    }
    uv.push(0,0,scale,0,scale,1,0,1)
    indices.push(base,base+2,base+1,base,base+3,base+2)
  }
  function finish(){
    const g=new T.BufferGeometry()
    for(const [key,data,n] of [['position',x,3],['uv',uv,2],['color',rgb,3]])g.setAttribute(key,new T.Float32BufferAttribute(data,n))
    g.setIndex(indices);g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere()
    return g
  }
  return {edge,finish}
}
// Extruded strips have a true cross section, a back face and end grain.
// Each end of the split joist has different tear lengths along its fibres.
function brokenTimber(index){
  const {edge,finish}=profile(),rand=rng(211+index*7411)
  const rows=8+index
  let prev
  const cut=side=>.5*side*(rand()<.44?.976-.013*rand():.91-rand()*.25)
  for(let j=0;j<=rows;j++){
    const y=j/rows-.5
    const a=cut(-1),b=cut(1),h=abs(y)>.482?.41:.494
    const left=[a,-h,y],right=[b,-h,y],top=[a+.015,h,y],end=[b-.013,h,y]
    if(prev){
      edge(prev.top,prev.end,end,top,.927+rand()*.105)
      edge(prev.right,prev.left,left,right,.758+rand()*.107)
      edge(prev.left,prev.top,top,left,.679+rand()*.274)
      edge(prev.end,prev.right,right,end,.591+rand()*.298)
    }
    if(!j)edge(left,right,end,top,.817)
    if(j===rows)edge(top,end,right,left,.882)
    prev={left,right,top,end}
  }
  return finish()
}
function barrelTile(){
  const {edge,finish}=profile()
  let prev
  for(let i=0;i<=8;i++){
    const theta=(i/8-.5)*2.336
    const u=.545*sin(theta),v=1.147*(cos(theta)-.61)
    const h=.39+.071*cos(7.72*i)+.032*sin(211*i)
    const left=[u,v,-.5],right=[u*.921,.91*v,h]
    const under=[u*.944,v-.176,-.5],lip=[u*.874,.91*v-.18,h]
    if(prev){
      edge(prev.left,left,right,prev.right,.736+.22*cos(theta))
      edge(prev.lip,lip,under,prev.under,.581)
      edge(prev.under,under,left,prev.left,.883)
      edge(prev.right,right,lip,prev.lip,.972)
    }
    if(!i)edge(under,left,right,lip,.761)
    if(i===8)edge(left,under,lip,right,.728)
    prev={left,right,under,lip}
  }
  return finish()
}
function brick(){
  const g=new T.BoxGeometry(1,1,1,3,2,2).toNonIndexed(),q=g.attributes.position,shade=[]
  for(let i=0;i<q.count;i++){
    let x=q.getX(i),y=q.getY(i),z=q.getZ(i)
    const a=sin(x*71+y*337+z*119),b=cos(x*901-y*62+z*147)
    const cut=.96+.04*a
    const h=.482-.171*max(0,y+z-.237)
    q.setXYZ(i,min(h,x*cut),y*(.964+.036*b),z*cut)
    const f=.74+.12*b+.116*a;shade.push(f,f*.976,f*.931)
  }
  g.setAttribute('color',new T.Float32BufferAttribute(shade,3))
  g.computeVertexNormals()
  return g
}
export function pieces20(){
  if(bank)return bank
  const m=(name,strength=.48)=>{
    const mat=new T.MeshStandardMaterial({map:scans[name+'_Diffuse'],normalMap:scans[name+'_nor_gl']||null,
      roughnessMap:scans[name+'_Rough']||null,roughness:.946,vertexColors:true})
    mat.normalScale.setScalar(strength);return mat
  }
  bank={tile:barrelTile(),brick:brick(),joists:[0,1,2].map(brokenTimber),wood:m('wood'),stone:m('rubble',.594),ceramic:m('wall',.31)}
  return bank
}
