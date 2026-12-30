import * as T from '../vendor/three.module.js'
import {prop19} from './set19.js'
import {chalk} from './indoor27.js'
import {craft30} from './taiCraft30.js'
const {cos,sin,PI,min,max}=Math,H=PI/2
// All inventory positions are relative to plan centres. Subtract the
// authored pivot, including any offset from an overhanging lever or basket.
export function furnishTai30(k){
  const {site,p,U,V,t,draw,attach,furniture,box,rod}=k
  const shop=craft30(k),u=U-t,v=V-t
  function set(key,x,z,a=0,s=1,tone=0xffffff,m='oak'){
    const o=prop19(key)
    const unit=furniture(key,x-s*(o.u*cos(a)+o.v*sin(a)),z-s*(o.v*cos(a)-o.u*sin(a)),a,s,tone,m,m==='steel'?1.14:.86)
    if(key==='herbs27'){
      // The original dispensary owns the medicine-drawer type atlas.
      const donor=site.plots.flatMap(p=>p.furniture).find(f=>f.herbs27)
      const tag=donor?.records.find(r=>r.batch.mat.customProgramCacheKey()==='herbs27-tags')
      if(tag)for(const [i,j,l,id]of o.cards){
        draw('plane',tag.batch.mat,unit.x+s*(i*cos(a)+l*sin(a)),unit.y+j*s,
          unit.z+s*(l*cos(a)-i*sin(a)),.118*s,.042*s,1,new T.Color(id,1,1),unit.q,0,a)
      }
    }
    return unit.q
  }
  function anchor(q,h,a=0,x=null,z=null){
    const c=cos(a),s=sin(a),dx=q.W*.5,dz=q.D*.5
    const standing=new T.Vector3(x===null?q.X+s*(dx+.791):x+p.x,0,z===null?q.Z+c*(dz+.791):p.z+z)
    const eye=new T.Vector3(q.X+s*dx*.723,h,q.Z+c*dz*.716)
    ;(site.tai30??={})[p.trade]={p,q,standing,eye}
    return q
  }
  function board(x,z,a,lines,s=.926){
    const b=set('roster27',x,z,a,s)
    const off=(.0395-prop19('roster27').v)*s
    b.slate30=draw('plane',chalk({site},lines),x+sin(a)*off,.038+1.26*s,z+cos(a)*off,1.232*s,.871*s,1,0xffffff,b,0,a)
    return b
  }
  const coil=(x,z,a=0,s=.942)=>set('marline27',x,z,a,s)
  const pages=(q)=>attach(q,'shiftbook29',q.x,q.box.max.y+.005,q.z,-.113)
  switch(p.trade){
    case 'taiMould':{
      anchor(set('rawbrick30',-2.203,-2.571),1.004)
      shop.fired(2.119,-2.688)
      set('rakes28',-u+.431,1.976,H,.944)
      board(2.867,2.657,PI,['宋記窯場','生坯放東棚','三窯未出火','二郎代收信','長庚回來取'])
      set('planes29',-1.967,v-.564,PI,.973)
      set('hamper27',1.54,2.717)
      // A pair of discarded frames, the small form nested in the larger.
      for(const s of [-1,1])for(const b of [-1,1]){
        const x=3.003+.259*s,z=1.271,y=.103
        box('oak',x+.099*b,y,z,.029,.123,.449,0x925a38,null)
        box('oak',x,y,z+.183*b,.221,.121,.034,0xb58755,null)
      }
      break
    }
    case 'taiWash':{
      anchor(shop.vat(2.733,-2.39,true),1.091)
      shop.vat(1.193,-2.346,true)
      set('rakes28',-2.29,-v+.479,.041)
      set('casks27',2.854,2.423,PI,.948)
      set('hamper27',1.336,2.637)
      shop.fired(-2.22,2.607,2)
      coil(-1.476,-1.495)
      break
    }
    case 'taiMedic':{
      anchor(set('woundcase27',1.662,-v+.551),1.085)
      set('cot27',-1.724,-v+.601,.051,.879)
      set('cot27',-1.744,v-.648,PI-.073,.878)
      set('wardlinen27',2.293,v-.536,PI)
      set('cases29',1.131,2.677,PI,.783)
      set('peg27',-u+.36,-1.091,H)
      break
    }
    case 'taiCanteen':{
      anchor(set('flatbread29',-1.612,-v+.574),1.071)
      set('kettle27',1.74,-v+.634,.052)
      set('fuel28',u-.548,-.143,-H,.981)
      set('pickles28',1.682,v-.659,PI,.895)
      set('bench29',-1.687,v-.503,PI,.866)
      set('hamper27',-.867,1.713)
      break
    }
    case 'taiStore':{
      anchor(set('balance29',1.476,-v+.879,0,.931,0xffd6b8,'steel'),1.306,0,.411,-2.757)
      for(const b of [-1,1]){
        shop.fired(-1.426,b*(v-1.032),4,4)
        set('portage27',1.504,b*1.749,b>0?PI:0,.882)
      }
      board(1.461,v-.532,PI,['驗磚','灰磚 二百','紅磚 八十','缺角另放','西門急用'])
      break
    }
    case 'taiCoal':{
      anchor(shop.bin(1.51,-1.997),1.074,-H)
      shop.bin(-1.518,1.963)
      set('fuel28',-1.713,-1.914,H)
      set('rakes28',1.797,1.914,-H,.944)
      break
    }
    case 'taiLamp':{
      anchor(shop.lamp(-1.633,-v+.596),1.011)
      set('herbs27',1.686,-v+.522)
      set('wardlinen27',-1.949,v-.43,PI)
      set('cases29',1.651,v-.671,PI)
      board(-2.472,.093,H,['仁安堂','西院有床','東巷取藥','出門遮燈','借燈人 宋長庚'],.811)
      break
    }
    case 'taiWire':{
      const line=anchor(set('exchange28',-1.315,-v+.614,.024,.941),1.239)
      set('telegraph27',1.542,-v+.531)
      set('peg27',-1.562,v-.451,PI)
      set('cases29',1.535,v-.669,PI)
      board(1.92,-1.581,-H,['接線間','頭路 北門','二路 祠堂','三路 河埠','夜裡等回音'],.798)
      // Wires come off three porcelain terminals at the top of the board.
      for(let i=0;i<3;i++){
        const x=line.x+(i-1)*.249,z=line.z-.263
        const y=k.eaves-.29
        rod(line,[x,1.173,z],[x+.024*i,y,z-.132],.009,'wire',0x373831,true)
        draw('tube','ceramic',x+.024*i,y,z-.131,.053,.083,.053,0xb5b5a6,line)
        draw('rim','ceramic',x+.024*i,y+.019,z-.131,.062,.056,.067,0xe6d8b8,line,H)
      }
      box('oak',line.x,k.eaves-.206,line.z-.143,.724,.133,.368,p.wood,line)
      break
    }
    case 'taiDye':{
      anchor(set('rolls28',1.781,-v+.665,-.046,.946),1.054)
      shop.vat(-2.033,-.987,false)
      set('creel28',-1.712,v-.487,PI)
      set('braid27',2.163,v-.513,PI)
      // Three lengths of indigo run over the drying pole. Their owner is
      // the frame; none is hung inside the movement or aiming corridor.
      const q=set('reelcart28',-2.593,.269,H,.792)
      const x=-u+.342
      rod(q,[x,2.649,-1.638],[x,2.649,1.649],.033,'oak',p.wood,true)
      for(const s of [-1,1])rod(q,[-u+.032,2.815,s*1.526],[x,2.649,s*1.526],.053,'oak',p.wood)
      for(let j=-1;j<=1;j++)for(let i=-8;i<=8;i++){
        const z=i*.052+j*.986,h=1.167+.107*cos(j+.644*i)
        box('linen',x+.049+.056*sin(i*1.041),2.662-h*.5,z,.062,h,.067,
          [0x435667,0x767b87,0x495766][j+1],q,.016,0,.012)
      }
      break
    }
    case 'taiBaker':{
      anchor(set('flatbread29',-1.312,-.862,.023,.881),1.028,0,-.398,.061)
      set('teahearth27',1.428,-.886)
      set('paddy27',1.458,.851,PI,.847)
      set('bench29',-1.312,.952,PI,.812)
      break
    }
    case 'taiBand':{
      anchor(set('telegraph27',-1.52,-.898),1.192)
      set('supply27',1.549,-1.024)
      pages(set('railbox28',1.679,.837,PI,.822))
      set('peg27',-1.493,1.018,PI)
      break
    }
    case 'taiWard':{
      anchor(set('woundcase27',-2.134,-v+.553),1.239)
      set('cot27',1.784,-v+.577,.022,.973)
      set('cot27',1.9,v-.561,PI,.951)
      set('wardlinen27',-2.618,v-.472,PI)
      set('cases29',-1.244,v-.573,PI,.826)
      break
    }
    case 'taiHerbs':{
      anchor(set('herbs30',1.802,-v+.614),1.106)
      set('herbs27',-1.948,-v+.516)
      set('herbs27',-2.46,v-.571,PI,.946)
      set('teahearth27',2.157,v-.579,PI)
      set('hamper27',-1.069,v-.594)
      break
    }
    case 'taiSchool':{
      anchor(board(-1.643,-v+.55,0,['今日習字','仁　義　禮　信','中　國　山　河','平　安　回　家','明日再寫']),1.316,0,-.382,-1.773)
      for(const a of [-1,1])for(const s of [-1,1])set('lesson27',a*1.537,s*1.413,a*.016,.931)
      set('books27',1.62,-v+.501)
      set('books27',-1.441,v-.549,PI,.867)
      set('peg27',1.591,v-.446,PI)
      break
    }
    case 'taiLinen':{
      anchor(set('sewing28',1.416,-v+.521,.017,.881),1.068)
      set('rolls28',-1.42,-v+.701,.033,.853)
      set('reelcart28',1.71,1.332)
      set('wardlinen27',-1.706,v-.544,PI,.961)
      set('creel28',1.348,v-.474,PI,.898)
      break
    }
    case 'taiBoat':{
      const hull=anchor(set('mould28',-2.536,-.381,0,.912),1.013,H)
      for(const s of [-1,1]){
        const z=hull.z+s*1.69
        for(let j=0;j<6;j++)box('oak',hull.x,.118+j*.065,z,2.064-j*.134,.057,.342,0x705138,hull)
        rod(hull,[hull.x-.867,.183,z],[hull.x+.873,.269,z],.069,'oak',0x9c744d)
      }
      set('caulking30',2.333,-v+.611,.036)
      set('shipwright30',2.696,v-.658,PI)
      set('traps28',1.645,1.369,.074,.871)
      coil(3.018,-1.717)
      set('rakes28',-2.795,v-.541,PI,.833)
      break
    }
    case 'taiRope':{
      anchor(shop.rope(-2.191,-2.493),1.208)
      set('braid27',2.364,-v+.591,.074)
      set('creel28',-2.649,v-.549,PI)
      set('traps28',2.408,v-1.243,PI,.917)
      for(const a of [-1,1])for(let j=0;j<3;j++)coil(a*(1.483+j*.84),a<0?1.939:-1.732,j*.347,.919)
      break
    }
    case 'taiFerry':{
      anchor(set('quayledger30',1.385,-v+.6,.04,.977),1.205)
      board(-1.584,-v+.538,0,['夜裏過閘','短哨兩聲','藥瓶輕放','空車先回','白布留兩匹'])
      set('quiltload29',1.5,v-.737,PI)
      set('cases29',-1.513,v-.689,PI)
      set('portage27',1.619,.546,-H,.873)
      break
    }
    case 'taiFlour':{
      anchor(set('grind29',-1.544,-v+.977,.02,.919,0xffffff,'slate'),1.26)
      set('rushbin29',1.538,-v+.946)
      set('winnow27',1.462,v-1.008,PI,.937)
      set('ricepannier29',-1.562,v-.811,PI,.966)
      attach(null,'shavings29',-1.389,.033,-1.617,.08,.97)
      break
    }
    default:throw Error('Unknown canal room '+p.trade)
  }
}
