import * as T from '../vendor/three.module.js'
import {texture,rng,batches} from './materials.js'
const {PI,sin,cos}=Math

// A single improvised direction marker high above the quayside. Keep it
// above the tug's cabin, attached to the two poles at the river wall.
export function signal09(root,kit){
  const {sub,wood,material}=kit
  const group=sub(root,-3.65,-2.41,106.08,'南岸 · 布牌')
  group.rotation.y=PI
  const map=texture(640,640,(c,w,h)=>{
    const r=rng(5812)
    c.fillStyle='#ebe3bf';c.fillRect(0,0,w,h)
    c.lineWidth=7;c.strokeStyle='#8e593e';c.strokeRect(21,21,w-42,h-42)
    c.textAlign='center';c.font='bold 510px KaiTi, FangSong, serif'
    c.fillStyle='#291c16';c.fillText('西',320,488)
    for(let i=0;i<11566;i++){
      c.fillStyle=i%2?'#fff5c024':'#5d3d1420'
      c.fillRect(r()*w,r()*h,2+r()*7,2+r()*6)
    }
    for(let i=0;i<w;i+=3){c.fillStyle='#3c2d241e';c.fillRect(i,0,1,h)}
    for(let i=0;i<h;i+=3){c.fillStyle='#fff5e729';c.fillRect(0,i,w,1)}
  },false)
  const b=batches(group)
  const beam=4.02,top=5.49
  for(const s of [-1,1]){
    b.tube(wood,s*2.02,2.84,0,.048,5.7,.048,0,0,0,0xc59f68)
    for(const y of [2.34,5.464])for(let i=0;i<4;i++)
      b.tube(material,s*2.02,y+.023*i,0,.071,.023,.071,0,0,0,0x756044)
    for(let i=0;i<18;i++)
      b.tube(wood,s*2.02,.21+i*.304,0,.056,.018,.056,0,0,0,0x65472d)
    b.tube(material,s*2.02,.386,0,.137,.78,.137,0,0,0,0x413720)
    // Webbing stays running back to the bank.
    b.tube(material,s*2.02,2.232,-.73,.013,4.69,.013,.32,0,0,0x8c795f)
  }
  b.tube(wood,0,top,.056,.05,4.32,.05,0,0,PI/2,0xaf7645)
  b.finish()
  const cloth=new T.PlaneGeometry(beam,3.167,36,26)
  const m=new T.MeshLambertMaterial({map,side:T.DoubleSide,emissiveMap:map,emissive:0x98805a,emissiveIntensity:1.11})
  const sheet=new T.Mesh(cloth,m)
  sheet.position.y=top-1.59;group.add(sheet)
  const {position,uv}=cloth.attributes
  return (s,t,p)=>{
    group.visible=s==='warn'||s==='relay'
    if(!group.visible)return
    for(let i=0;i<position.count;i++){
      const u=uv.getX(i),v=uv.getY(i)
      const d=sin(u*PI)*(1-v)
      const wind=sin(u*12+v*5.5-t*2.6)+.37*cos(u*32-v*8-t*3.1)
      position.setXYZ(i,(u-.5)*beam,sin(u*PI)*(-.079+d*.048*wind)+(v-.5)*3.167,.03+d*(.25*wind+.47))
    }
    position.needsUpdate=true;cloth.computeVertexNormals()
    sheet.scale.y=1-.13*(1-T.MathUtils.smoothstep(t,0,1.18))
    sheet.position.y=top-1.59*sheet.scale.y
  }
}
