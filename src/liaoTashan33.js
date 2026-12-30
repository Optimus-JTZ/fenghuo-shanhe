import * as T from '../vendor/three.module.js'
import {straw29} from './straw29.js'
import {hanging30} from './taiStalls30.js'
const {sin,cos,abs,PI,max,min,round}=Math,H=PI/2
const steel=0x655747,timber=0x805632,bronze=0xb18c52,bark=0x5e4634
// The track shop occupied a formerly decorative stack. Keep every old
// sleeper, but move them to the open yard and give each row a load path.
function timber33(k){
  const {site,item,box,art}=k
  const frame=new T.Matrix4(),ink=new T.Color(),list=[]
  for(const n of site.root.children){
    if(!n.isInstancedMesh||!n.userData.rigidBatch19||n.geometry.type!=='BoxGeometry')continue
    for(let i=0;i<n.count;i++){
      n.getMatrixAt(i,frame)
      const [x,y,z]=frame.elements.slice(12)
      if(abs(z+18.43)>.001||x< -21.28||x> -20.26||y>1.016)continue
      const level=round((y-.129)/.216),index=round((x+21.27)/.497)
      if(abs(y-(.129+level*.216))>.0001||abs(x-(-21.27+index*.497))>.0001)continue
      n.getColorAt(i,ink)
      list.push({n,i,m:frame.clone(),index,level,col:ink.clone()})
    }
  }
  if(list.length!==15)return
  const off=new T.Matrix4().makeScale(.00001,.00001,.00001).setPosition(0,-3,0)
  const row=[null,null,null],wood=art.sleepers=[]
  for(const {n,i,m,index,level,col}of list.sort((a,b)=>a.level-b.level)){
    const x=-4.177+(index-1)*.497,z=-23.431,y=.129+level*.216
    const q=item('splitTie33',x,y-.1055,z,.464,.211,2.624,'oak',1.029,row[index])
    m.setPosition(x,y,z)
    site.fabric.add(n.geometry,n.material,m,col,q)
    n.setMatrixAt(i,off);n.instanceMatrix.needsUpdate=true
    row[index]=q;wood.push(q)
    if(level===4&&index===2){
      for(let j=0;j<4;j++)box(q,'linen',x,y,z+.733+j*.056,.462,.239,.067,0xe6e0ca,0,.044*j)
      box(q,'linen',x+.246,y-.114,z+.781,.039,.421,.069,0xdccfaf,0,0,.107)
    }
  }
}
function stopArm(k,x,z){
  const {item,box,draw,rod,art,tag}=k
  const q=item('brakePost33',x,-.039,z,.544,2.481,.473,'steel',1.421)
  box(q,'slate',x,.169,z,.544,.411,.484,0x8e826e)
  for(let a of [-1,1]){
    box(q,'steel',x+a*.146,1.39,z,.066,2.043,.252,steel)
    for(let j=0;j<7;j++)draw(q,'tube','zinc',x+a*.146,.523+.285*j,z+.141,.031,.072,.029,bronze,H)
  }
  const lever=item('stationArm33',x+.041,1.246,z-.016,.491,4.022,.231,'oak',.816,q,true)
  const angle=.108
  for(let j=-3;j<=5;j++){
    const h=(j+1.2)*.422
    box(lever,'oak',x+h*sin(angle),2.169+h*cos(angle),z,.159,.423,.131,j%2?0x9f442e:0xd4cbb4,0,0,-angle)
  }
  draw(q,'tube','steel',x,2.168,z,.149,.589,.148,steel,H)
  draw(q,'rim','zinc',x,2.168,z+.303,.261,.261,.261,bronze)
  for(let i=0;i<7;i++)rod(q,[x,2.168,z+.303],[x+.246*cos(i*.898),2.168+.246*sin(i*.898),z+.303],.017,'zinc',bronze)
  for(const s of [-1,1]){
    box(q,'steel',x+s*.157,.869,z,.104,.426,.438,steel)
    draw(q,'tube','zinc',x+s*.178,1.067,z,.085,.088,.104,steel,H)
  }
  tag(q,'道口',x,1.487,z+.223,0,.789,.342)
  art.arm={q,lever}
}
function shed33(k,x,z,type){
  const {site,art,draw,box,rod,item,pillars,tag}=k
  const rail=type==='rail',W=rail?4.072:4.419,D=rail?2.231:2.796,h=rail?3.521:3.167
  const top=item('laneShelter33',x,h,z,W+.23,.256,D+.159,rail?'steel':'oak',1.491)
  const legs=[]
  for(const a of [-1,1])for(const b of [-1,1]){
    const X=x+(W*.5-.137)*a,Z=z+(D*.5-.114)*b
    const q=item('shelterFoot33',X,-.023,Z,.217,h+.023,.218,rail?'steel':'oak',.916)
    legs.push(q)
    box(q,'slate',X,.129,Z,.312,.259,.322,0x90816c)
    if(rail){
      box(q,'steel',X,h*.511,Z,.069,h-.097,.136,steel)
      for(let s of [-1,1])box(q,'zinc',X,h*.518,Z+s*.083,.167,h-.13,.044,steel)
    }else draw(q,'tube','oak',X,h*.52,Z,.091,h-.158,.092,timber)
    rod(q,[X,h-.699,Z],[X-.717*a,h+.044,Z],.077,rail?'zinc':'oak',bark,true)
    rod(q,[X,h-.613,Z],[X,h+.073,Z-.582*b],.071,rail?'zinc':'oak',bark,true)
    for(let j=0;j<4;j++)box(q,'zinc',X,h-.153-.038*j,Z,.197,.025,.211,bronze)
  }
  pillars(top,legs)
  const cover=rail?'zinc':straw29(site)
  for(const s of [-1,1]){
    const z0=z+s*(D*.25+.047)
    box(top,'oak',x,h+.088,z+s*(D*.5-.077),W+.152,.154,.139,bark)
    box(top,cover,x,h+.331,z0,W+.416,.145,D*.542+.26,rail?0x756353:0xd2bc8d,.354*s)
    for(let j=-10;j<=10;j++){
      const X=x+(W+.147)*j/20
      if(rail)box(top,'zinc',X,h+.426,z0,.041,.045,D*.542+.26,j%2?0x826654:0x755846,.353*s)
      else draw(top,'tube',cover,X,h+.399,z0,.137,D*.542+.331,.121,0xbfa16e,H+.354*s)
      if(j%2===0)box(top,'oak',X,h+.221,z0,.063,.073,D*.542+.368,timber,.353*s)
    }
    tag(top,rail?'道班修理':'代收口信',x,h-.284,z+s*(D*.5-.067),s>0?0:PI,1.493,.347)
    for(let a of [-1,1])rod(top,[x+.58*a,h-.09,z+s*(D*.5-.112)],[x+.58*a,h+.108,z+s*(D*.5-.058)],.013,'wire',bronze)
  }
  draw(top,'tube','oak',x,h+.731,z,.121,W+.557,.124,0x895235,0,0,H)
  if(!rail){
    const curtain=hanging30(k,top,x+W*.5-.129,h-.04,z,D-.186,1.391,0x936841,H,true)
    curtain.mesh.name='塔山 · 擋風的舊被面'
  }
  top.shade27=[x,z,W*.5,D*.5,1.082,93,61,72]
  art.canopy=top
}
function clothes33(k,x,z){
  const {item,box,draw,rod,art}=k
  const high=2.687,W=4.171
  const q=item('dryLine33',x,high-.137,z,W,.071,.087,'oak',.412)
  const ends=[]
  for(let s of [-1,1]){
    const X=x+s*W*.5
    const support=item('dryPost33',X,-.027,z,.127,high-.111,.137)
    ends.push(support);support.carries27=[q]
    draw(support,'tube','oak',X,high*.466,z,.063,high-.111,.062,timber)
    for(let j=0;j<5;j++)draw(support,'rim','oak',X,high-.148-j*.022,z,.076,.076,.079,0xaa8055,H)
  }
  box(q,'oak',x,high-.098,z,W+.287,.066,.071,bark)
  for(let i=-2;i<=2;i++){
    const X=x+i*.731
    const flag=hanging30(k,q,X,high-.136,z,.624,i%2?.881:1.196,[0x704c37,0xcbb992,0x7a7a6d,0x8d9078,0xa07c55][i+2],0,i===-2)
    flag.mesh.name='塔山 · 院裡的粗布'
    for(let a of [-1,1])box(q,'oak',X+a*.203,high-.127,z,.044,.145,.094,0xac835b)
  }
  art.clothes={q,ends}
}
export function railway33(k){
  const {set,bank,bits,art}=k
  timber33(k)
  // The flanges sit 26 mm below the treads. The old track centres are
  // 1.528 m apart and their heads are exactly 191 mm above grade.
  art.truck=set('trolley33',4.383,11.83,H,1,0xffffff,0,.165)
  stopArm(k,-5.851,9.773)
  shed33(k,4.136,-13.624,'rail')
  set('fitter28',4.237,-13.711,.118)
  set('stockwheels29',5.544,-11.816,-.148)
  set('tooljack29',4.449,-22.914,.229)
  set('ragfence30',-4.377,-2.911,.017,.834)
  set('pliers32',-4.661,2.277,.093)
  set('supply27',-5.357,-6.612,.129)
  set('casks27',4.18,-7.198,-.147,.926)
  set('tooljack29',-2.619,-13.997)
  set('quiltload29',12.441,-17.344,.051)
  set('railbox28',-13.381,8.287,.017)
  set('sleeper27',-4.333,-28.21,.078,.941)
  set('rakes28',4.22,-27.817,.062)
  set('barrow27',-18.245,-22.559,.128,.873)
  set('bogie28',22.597,11.83,H,1,0xe6cfb5,0,.165)
  set('casks27',-26.018,-21.588,-.178,.853)
  set('cases29',-25.691,-12.021,.042,.81)
  bits(4.662,-13.691,3.817,3.125,55)
  bits(-4.125,-23.669,3.174,2.546,31)
}
export function village33(k){
  const {set,bits,bank,art}=k
  k.site.frost29??={value:0}
  shed33(k,4.019,-7.714,'village')
  clothes33(k,-22.828,10.674)
  set('ticketdesk31',4.346,-7.481,-.044)
  set('peg27',2.918,-7.761,H,.928)
  set('cases29',4.299,11.611,-.061)
  set('hamper27',2.687,10.662,.025)
  set('rakes28',-3.619,-13.719,-.051)
  set('splice31',-3.693,-21.805,-.009)
  set('millet31',4.451,-23.689,.066)
  set('fuel28',2.487,-27.784,.071,.841)
  set('wattle28',-4.297,-28.928,.104)
  set('buckets31',-2.816,6.916,.084,.911)
  set('quiltload29',-20.968,11.948)
  set('corncrib28',22.148,10.913,.036,.877)
  set('rakes28',25.711,11.214,.19)
  set('bales28',18.681,-20.967,-.068)
  set('bales28',-18.274,-22.79,.096)
  set('barrow27',-18.281,6.569,-.109,.879)
  set('pickles28',18.191,5.771,H,.831)
  bits(4.362,-7.119,4.341,3.774,37)
  bits(-4.323,-20.536,3.401,2.538,29)
}
