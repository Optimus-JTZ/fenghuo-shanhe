import {civilians26,helpers26} from './parts26.js'
const ageTable26=[
  22,49,34,26,29,23,42,31,37,24,43,28,23,38,32,45,
  37,22,30,29,49,36,27,24,25,45,23,34,32,28,52,41,
  32,42,28,37,49,38,25,31,22,51,33,36,26,31,54,43,
  27,23,42,28,36,25,39,30,50,33,24,34,32,54,40,42,
  21,26,32,39,44,38,25,24,32,47,43,26,56,48,53,35,
  26,29,20,30,40,25,34,23,42,31,27,22,43,49,35,29,
  24,37,27,39,32,28,53,48,22,34,41,26,42,46,55,36,
  27,30,42,56,29,21,44,51,31,35,24,34,26,43,32,47,
  43,32,21,52,39,22,30,46,56,28,41,24,21,45,38,31,
  24,51,32,28,44,38,23,55,42,22,34,48,35,57,39,26,
  21,31,23,29,35,24,22,26,34,42,28,36,31,22,38,25,
  29,44,21,35,49,26,42,23,26,37,46,32,50,28,32,24,
  24,29,33,38,26,43,21,28,42,23,27,30,20,32,45,28
]
import {portraitSlot} from './portrait13.js'
// Fixed casting order: Zhou, Man, the third defender, then the first 24 arrivals.
// The body, head, gait and actor timing belong to a role, not a recycled slot.
const roster=[
 // height, build, stride, cadence as percentages
 [102,103,98,94],[96,90,95,107],[104,111,109,95],
 [103,92,110,103],[97,110,92,96],[99,91,91,93],[101,94,99,110],
 [106,106,109,98],[98,107,96,102],[95,92,93,99],[104,95,111,108],
 [96,114,89,94],[105,91,113,95],[100,102,104,103],[94,87,90,109],
 [99,115,97,91],[102,105,105,106],[96,90,92,110],[104,98,109,99],
 [98,110,92,90],[107,108,113,103],[102,88,106,106],[97,102,100,101],
 [95,113,93,97],[100,92,104,91],[106,93,110,107],[101,105,98,99]
]
export function identity(side,seed){
  const ally=side==='ally',porter=ally&&seed===3,portrait=portraitSlot(seed,ally)
  const garrison=ally&&!!portrait,id=garrison?98-seed:ally?(porter?-1:seed%3):seed-3
  const [h,w,s,c]=porter?[98,108,91,96]:roster[id]||[99.9+6.7*Math.sin(id*2.39),101+13.7*Math.cos(id*1.97),100+11.8*Math.cos(id*.832),100+9.1*Math.sin(id*1.09)]
  // Plate indexes a mesh registration. Only the independent portrait
  // address determines an enemy's baked texture.
  const plate=garrison?seed-94:ally?(porter?3:id):6+((seed-6)%60+60)%60
  const extra=portrait?.index26!=null
  const local=portrait?.index27,worker27=local!=null&&local<64
  const woman27=worker27&&local>=48,uniform27=worker27&&local>=32&&local<48
  return {id,ward27:local!=null&&local>=76&&local<80,worker27,woman27,uniform27,smock27:worker27&&(woman27&&local%3!==2||local<32&&seed%4===2),face:garrison?seed+95:ally?plate:seed,plate,portrait,porter,garrison,
    age26:extra?(ageTable26[portrait.index26]-17)/45:0,porter26:extra&&(civilians26.has(seed)||worker27&&!uniform27),helper26:extra&&(helpers26.has(seed)||uniform27&&seed%2===0),height:woman27?.935+.038*Math.sin(2.73*id):h/100,width:woman27?.916+.057*Math.cos(1.896*id):w/100,depth:woman27?.914+.055*Math.cos(.856*id):1+.009*(w-100)+.024*Math.sin(7.51*id),stride:s/100,tempo:c/100,
    tilt:Math.sin(id*7.14)*.057,dye:.91+.135*Math.sin(1.91*id),wear:.86+.14*Math.cos(2.4*id)}
}
const wardrobe=new Map()
export function dyedUniform(surface,p){
  const dye=Math.round(p.dye*32),wear=Math.round(p.wear*13)
  const key=dye*100+wear
  if(wardrobe.has(key))return wardrobe.get(key)
  const out={...surface}
  for(const k of ['cloth','helmet','far']){
    const source=surface[k],m=source.clone()
    m.onBeforeCompile=source.onBeforeCompile
    m.customProgramCacheKey=()=>source.customProgramCacheKey()
    m.color.multiplyScalar(dye/32)
    m.color.b*=.91+.16*wear/13
    if(k==='helmet')m.color.multiplyScalar(.74+.32*wear/13)
    out[k]=m
  }
  wardrobe.set(key,out)
  return out
}
