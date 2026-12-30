// One buffer for two passes: camera-visible instances first, followed by
// shadow-only casters. Three draws depth before the colour pass. Shrink
// only the colour draw; restore the original callback and count afterward.
export function prefix21(batch,mesh,count,camera){
  if(!batch.apply21){
    batch.apply21=function(renderer,scene,eye,geometry,material,group){
      if(eye===batch.camera21)this.count=batch.prefix21
      batch.old21.call(this,renderer,scene,eye,geometry,material,group)
    }
  }
  batch.old21=mesh.onBeforeRender;batch.camera21=camera;batch.prefix21=count
  mesh.onBeforeRender=batch.apply21
}
export function unlink21(batch,mesh){
  if(mesh.onBeforeRender===batch.apply21){
    mesh.onBeforeRender=batch.old21
    batch.old21=batch.camera21=null
  }
}
