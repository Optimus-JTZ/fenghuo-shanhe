import * as T from '../vendor/three.module.js'
import {pieces20} from './pieces20.js'
// Compile the precise combination of instanced colour, plank UV,
// normals, roughness and indirect transport used when a joist splits.
// The sacrificial triangles sit outside both projections. They only enter
// the loading pass. Never create a real fracture in the player's district.
export function prepareBreakage25(scene,indirect){
 const bank=pieces20(),root=new T.Group()
 const m=new T.Matrix4().makeTranslation(0,-301,0),white=new T.Color(1,1,1)
 root.name='校准破损面';root.visible=false
 for(const [name,geo,material] of [
    ['木梁',bank.joists[1],bank.wood],['砖组',bank.brick,bank.stone],['小瓦',bank.tile,bank.ceramic]
 ]){
   const o=new T.InstancedMesh(geo,material,1)
   o.name=name;o.frustumCulled=false;o.receiveShadow=o.castShadow=true
   o.setMatrixAt(0,m);o.setColorAt(0,white);root.add(o)
 }
 // Masonry impacts use an uncoloured instance stream with colour
 // baked in the individual triangles. Their depth variant is separate.
 const rock=scene.getObjectByName('崩落断砖 0')
 if(rock){
   const prototype=new T.InstancedMesh(rock.geometry,rock.material,1)
   prototype.name='砖面校准';prototype.frustumCulled=false
   prototype.receiveShadow=prototype.castShadow=true
   prototype.setMatrixAt(0,m);root.add(prototype)
   // A non-empty visibility batch can also own a tint after the first
   // packed shadow draw. Prime both depth shaders ahead of first impact.
   const toned=new T.InstancedMesh(rock.geometry,rock.material,1)
   toned.name='砖面色组校准';toned.frustumCulled=false
   toned.receiveShadow=toned.castShadow=true
   toned.setMatrixAt(0,m);toned.setColorAt(0,white);root.add(toned)
 }
 scene.add(root);indirect.bind(root)
 let last=null,armed=false
 function arm(map=false,force=false){
   // Each lighting arrangement is linked at its first preparation frame.
   // No draw, including a reflection, needs one of these once it is ready.
   const family=map?'district':'warehouse'
   if(last!==family||force){armed=true;last=family}
 }
 function begin(){
   if(!armed)return
   root.visible=true;armed=false
 }
 function end(){root.visible=false}
 return {arm,begin,end}
}
