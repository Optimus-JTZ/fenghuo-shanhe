import * as T from '../vendor/three.module.js'

// All roughness inputs in this renderer use one scalar per texel. Previously
// the engine consumed just G from four uploaded bytes. Keep every G byte,
// mip, UV transform and sampling setting, and select R in the shader.
// This is scoped to our local Three build (all roughness producers below).
const original=T.ShaderChunk.roughnessmap_fragment
if(!original.includes('texelRoughness.g'))throw Error('Unexpected roughness sampler')
T.ShaderChunk.roughnessmap_fragment=original.replace('texelRoughness.g','texelRoughness.r')

export function scalarMap14(bytes,w,h,anisotropy=4){
  if(bytes.length!==w*h)throw Error('Invalid scalar plane')
  const t=new T.DataTexture(bytes,w,h,T.RedFormat,T.UnsignedByteType)
  t.wrapS=t.wrapT=T.RepeatWrapping
  t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter
  t.anisotropy=anisotropy;t.generateMipmaps=true;t.needsUpdate=true
  return t
}
export function scalarImage14(source){
  const {width:w,height:h}=source.image
  const canvas=document.createElement('canvas')
  canvas.width=w;canvas.height=h
  const ctx=canvas.getContext('2d',{willReadFrequently:true})
  ctx.drawImage(source.image,0,0)
  const data=ctx.getImageData(0,0,w,h).data
  const bytes=new Uint8Array(w*h)
  // Data textures are bottom-up. Account for the HTML texture's flipY.
  for(let j=0;j<h;j++){
    const offset=4*w*(source.flipY?h-j-1:j)+1
    for(let i=0;i<w;i++)bytes[j*w+i]=data[offset+i*4]
  }
  if(__QA__){
    for(let i=0;i<bytes.length;i++){
      const j=(i/w)|0
      const dst=(source.flipY?h-j-1:j)*w+(i-j*w)
      if(data[4*i+1]!==bytes[dst])throw Error('Lossy roughness conversion')
    }
    window.scalarTexels14=(window.scalarTexels14||0)+bytes.length
  }
  canvas.width=canvas.height=1
  source.dispose()
  return scalarMap14(bytes,w,h,source.anisotropy)
}
