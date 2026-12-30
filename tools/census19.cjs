// CPU-only regression: use real warehouse geometry & Cannon-ES, stub the
// offscreen drawing contexts. No browser, GL context, player saves or assets written.
const fs=require('node:fs'),path=require('node:path')
const root=path.resolve(__dirname,'..'),assets=path.resolve(process.env.SIHANG_ASSET_DIR || path.join(root,'assets'))
process.chdir(root)
const textureNames=fs.readdirSync(assets).filter(f=>/\.(jpg|png)$/.test(f)).map(f=>path.parse(f).name)
global.window={SCANS:Object.fromEntries(['props','interiors19','grove20','furnish20','keeps22','fieldwork24',...fs.readdirSync(assets).filter(f=>/(?:2[789]|3[0123])\.mesh$/.test(f)&&!f.startsWith('districtLight')&&!f.startsWith('support')).map(f=>path.parse(f).name),...textureNames].map(n=>[n,n]))}
global.fetch=async n=>new Response(fs.readFileSync(path.join(assets,n+'.mesh')))
global.document={createElement(){
  const canvas={width:12,height:12,getContext(){return ctx}}
  const data=(x,y)=>({data:new Uint8ClampedArray(x*y*4)})
  const ctx=new Proxy({canvas,measureText:t=>({width:t.length*72}),createImageData:data,getImageData:(x,y,w,h)=>data(w,h),
    createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}})
  },{get:(o,k)=>o[k]??(()=>{})})
  return canvas
}}
const boot=`
import * as T from './vendor/three.module.js'
import {preload,scans} from './src/props.js'
import {builders19,area19} from './src/maps19.js'
import {fronts16} from './src/chapters16.js'
T.TextureLoader.prototype.loadAsync=async url=>{const t=new T.Texture({width:4,height:4});t.name=url;return t}
const fs=require('node:fs'),assert=require('node:assert/strict')
async function makeDistrict(place){
  const district=area19(place)
  const block=(x,z,w,d,h,b=0)=>{
    const rect=new T.Box3(new T.Vector3(x-w/2,b,z-d/2),new T.Vector3(x+w/2,h,z+d/2))
    district.boxes.push(rect)
    if(b<1.6&&h>.1)district.solids.push(rect)
    return rect
  }
  const root=new T.Group(),start=performance.now()
  const update=builders19.get(place)(root,place,block)
  const state={night:false,frontRun:{chapter:0},p:{pos:new T.Vector3(0,1.62,10),move:0},time:.3}
  update(.3,state.p.pos,state)
  root.updateMatrixWorld(true)
  return {place,root,update,district,state,block,ms:performance.now()-start}
}
const rnd=x=>+x.toFixed(3)
const V=T.Vector3
const districts=Object.keys(fronts16).flatMap(k=>fronts16[k].chapters.map(c=>c.zone))
const land=[...builders19.keys()].filter(k=>k!=='river17')
const only=process.argv.slice(2)
const selected=only.length?only:land
`
module.exports=function test(code){
  const contents=boot+code+'\npreload().then(run).catch(e=>{console.error(e.stack);process.exitCode=1})'
  const built=require('esbuild').buildSync({tsconfigRaw:{compilerOptions:{alwaysStrict:true}},stdin:{contents,resolveDir:root},platform:'node',bundle:true,format:'cjs',write:false,define:{__QA__:'true'}})
  new Function('require',built.outputFiles[0].text)(require)
}
if(require.main===module)module.exports(`
async function run(){
  assert.deepEqual([...new Set(districts)].sort(),[...builders19.keys()].sort())
  const data={}
  for(const place of selected){
    const {root,district:a,ms}=await makeDistrict(place)
    const solids=a.boxes.filter(b=>!b.disabled&&!b.rayOnly&&b.max.y>.08&&b.min.y<3).map(b=>[...b.getCenter(new V()).toArray(),...b.getSize(new V()).toArray(),b.strike||'x'].map(n=>typeof n==='number'?rnd(n):n))
    let triangles=0,calls=0
    const m=new T.Matrix4(),v=new V(),q=new T.Quaternion(),w=new V(),instances=[]
    root.traverseVisible(o=>{
      if(!o.isMesh)return
      triangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)*(o.count??1)/3
      calls++
      if(!o.isInstancedMesh)return
      for(let i=0;i<o.count;i++){
        o.getMatrixAt(i,m);m.premultiply(o.matrixWorld);m.decompose(v,q,w)
        if(Math.abs(v.x)>42||v.z>30||v.z< -42||v.y>13||v.y<-.5)continue
        if(Math.max(w.x,w.z)<1.1&&w.y<1.4)continue
        instances.push([...v.toArray().map(rnd),...w.toArray().map(rnd),o.geometry.type.replace('Geometry',''),o.material.map?.name||o.material.type.replace('Material',''),...q.toArray().map(rnd)])
      }
    })
    data[place]={solids,instances,triangles,calls,ms:rnd(ms)}
    const big=solids.filter(([x,y,z,w,h,d])=>Math.abs(x)<=28&&z>=-35&&z<=21&&h>1.68&&w>1.54&&d>1.54)
    console.log(place,solids.length,instances.length,Math.round(triangles/1e3)+'k',big.map(([x,y,z,w,h,d,m])=>[x,z,w,d,h,m].join('/')).join(' '))
  }
  fs.writeFileSync('tools/census19.json',JSON.stringify(data))
}
`)
