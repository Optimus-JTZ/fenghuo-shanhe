import * as T from '../vendor/three.module.js'
const {min,max,abs,sin,sign}=Math
// Re-grade the yard behind each wharf without lifting the embankment
// or the water plane. Far trees in the former backdrop move as complete
// plants with their original branch transforms. Nearby solid trees stay put.
export function apronHan32(site){
  const port=site.place==='whBank18',river=port||site.place==='wuhan18'
  const plots=site.plots.filter(p=>p.han32),changed=new Set()
  const near=(p,x,z,d)=>abs(x-p.x)<p.hx+d&&abs(z-p.z)<p.hz+d
  const edge=site.area.bounds[3]+.046
  const offset=(x,z)=>max(0,z-edge)*.32*(.37+.28*sin(x*.54))
  for(const tree of site.trees21||[]){
    const {x,z,h}=tree
    if(!(z>14.96&&z<20.1&&abs(x)<19.96)&&!plots.some(p=>near(p,x,z,.49)))continue
    if(site.area.solids.some(b=>b.min.x<x&&b.max.x>x&&b.min.z<z&&b.max.z>z&&b.max.y>1.57))continue
    const d=new T.Vector3()
    if(z>14.96){
      const Z=port?19.144+.491*(z-15.7):edge+.611+.792*(z-15.06)
      d.set(0,river?offset(x,Z):0,Z-z)
    }else if(!river&&abs(x)>21.8)d.x=sign(x)*(3.153+max(0,25.3-abs(x)))
    else continue
    tree.x+=d.x;tree.z+=d.z;tree.y+=d.y
    for(const part of tree.stems.concat(tree.tips)){
      const m=part.matrix.elements
      m[12]+=d.x;m[13]+=d.y;m[14]+=d.z
      part.mesh.setMatrixAt(part.i,part.matrix)
      changed.add(part.mesh)
    }
    site.movedTrees32=(site.movedTrees32||0)+1
  }
  for(const mesh of changed){mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere()}
  site.root.traverse(mesh=>{
    if(!mesh.isMesh||mesh.isInstancedMesh)return
    const g=mesh.geometry,p=g?.attributes?.position
    if(!p)return
    if(river&&g.type==='PlaneGeometry'&&g.parameters.widthSegments===278&&g.parameters.heightSegments===240){
      for(let i=0;i<p.count;i++){
        const z=p.getZ(i)
        if(z<=14)continue
        const x=p.getX(i),height=min(3,(z-14)*.32)*(.37+.28*sin(x*.54))
        p.setY(i,p.getY(i)-height+min(3,max(0,z-edge)*.32)*(.37+.28*sin(x*.54)))
      }
      p.needsUpdate=true;g.computeBoundingSphere();g.computeVertexNormals()
    }
    if(!g.attributes.flutter16||p.count%5)return
    // Clumps of five vertices are translated together. The reeds removed
    // from under a building gather on the outer verge, with no holes in
    // the stems, re-seeding of the district or reduction in density.
    let shifted=0
    for(let i=0;i<p.count;i+=5){
      const x=.5*(p.getX(i)+p.getX(i+1)),z=.5*(p.getZ(i)+p.getZ(i+1))
      const lot=plots.find(q=>near(q,x,z,.176))
      if(!lot)continue
      const s=x>lot.x?1:-1,rel=(x-lot.x)/lot.hx
      const step=lot.x+s*(lot.hx+.182+.638*abs(rel))-x
      for(let j=0;j<5;j++)p.setX(i+j,p.getX(i+j)+step)
      shifted++
    }
    if(shifted){p.needsUpdate=true;g.computeBoundingSphere();site.movedRush32=shifted}
  })
}
