import {apron28} from './apron28.js'
import {cutStone29,masonry29} from './mason29.js'
import {geology29,rockForm29} from './ravine29.js'
import {id29} from './railcar29.js'
const {PI,sin,cos,ceil,abs}=Math,H=PI/2
const wood=0x764a31,worn=0xa27c54,iron=0x534c40,bronze=0x9c773e

function piece(w,key,x,z,y,W,D,h,mat='oak',ray=false){
  const {ctx,stats}=w
  const q=ctx.addPart(ctx.rect(x,y,z,W,h,D),'revetment',mat,mat==='slate'?0x958573:wood,.966,null,null,ray)
  q.open28=true;q.fort32=true;q.model=key
  stats.pieces.push(q)
  if(!ray)ctx.claim.push([x,z,W*.5,D*.5])
  return q
}

// A shallow doubled roof above the existing road checkpoint. Original
// poles, clearance and sign stay intact; no new ground blocker in the lane.
function canopy(w){
  const {box,draw,rod}=w
  const Z=-8.75
  const top=piece(w,'ridgeFort32',0,Z,5.167,10.316,1.836,.579,'oak',true)
  box(top,'oak',0,5.238,Z,10.031,.217,.278,wood)
  for(const s of [-1,1]){
    const a=s*.391,z=Z+s*.478
    box(top,'oak',0,5.432,z,10.341,.109,1.048,0x59412c,a)
    box(top,'slate',0,5.503,z,10.391,.069,1.053,0x6d6359,a)
    for(let j=0;j<48;j++){
      const x=(j-23.5)*.214
      draw(top,'tube','slate',x,5.542,z,.059,1.091,.059,j%3?0x857762:0x675e54,H+a)
      if(j%2)box(top,'oak',x,5.328,z,.085,.121,1.027,worn,a)
    }
    box(top,'oak',0,5.217,Z+s*.954,10.39,.177,.106,0x4b3729)
    const x=3.998*s
    for(const side of [-1,1]){
      rod(top,[x,4.153,Z],[x,5.234,Z+side*.843],.122,'oak',wood,true)
      box(top,'steel',x,5.09,Z+side*.311,.314,.084,.086,iron)
      box(top,'oak',x,5.112,Z,.171,.193,1.891,0x634031)
    }
    for(let j=0;j<3;j++){
      const y=4.928-j*.112
      box(top,'oak',x,y,Z,1.192-j*.243,.103,.427-j*.039,worn)
    }
    // Hanging quartered lanterns, shutters turned towards either approach.
    for(const side of [-1,1]){
      const zz=Z+side*.708
      rod(top,[x,5.205,zz],[x,4.671,zz],.013,'wire',0x443a33)
      draw(top,'conic','zinc',x,4.637,zz,.217,.147,.217,iron)
      draw(top,'tube','linen',x,4.373,zz,.141,.411,.141,0xae7546)
      for(const y of [4.179,4.252,4.493,4.581])draw(top,'tube','steel',x,y,zz,.156,.039,.156,iron)
      for(let n=0;n<6;n++){
        const a=n*PI/3
        box(top,'steel',x+.149*cos(a),4.373,zz+.149*sin(a),.014,.39,.014,bronze)
      }
    }
    const zEdge=Z-.214
    if(s===1)box(top,'oak',0,4.558,zEdge,2.965,.781,.107,wood)
    if(s===1)draw(top,'plane',id29('榆遼公路','往山口'),0,4.563,zEdge-.066,2.791,.702,1,0xf0e0ae,0,PI)
  }
  draw(top,'tube','slate',0,5.742,Z,.119,10.593,.119,0x78716a,0,0,H)
  for(let j=0;j<24;j++)box(top,'slate',(j-11.5)*.429,5.647,Z,.41,.114,.356,j%3?0x9e8978:0x887563)
}

function retaining(w,x,z,span,h,side){
  // Broken dry-stone retaining bays sit on the actual slope. Short
  // independently breakable bays avoid one invisible wall along the track.
  const {site,draw,rod,box,rand}=w
  const n=ceil(span/1.341),len=span/n,rock=masonry29()
  for(let j=0;j<n;j++){
    const zz=z+(j+.5-n*.5)*len
    const xx=x+side*.087*cos(j*1.43)
    const y=site.y27(xx,zz)-.059,H=h*(.88+rand()*.24)
    const base=piece(w,'scarpFort32',xx,zz,y,.634,len-.01,H,'slate')
    box(base,rock,xx,y+H*.486,zz,.581,H*.972,len,0xbfad95)
    for(let row=0;row<4;row++){
      const columns=(row+j)%2?3:4
      for(let i=0;i<columns;i++){
        const z0=zz+((i+.5)/columns-.5)*len
        const colour=[0xb0906e,0x867363,0x927862,0xac907b][(i+j+row)%4]
        box(base,cutStone29(),xx-side*(.291-.026*row),y+H*(row+.5)/4,z0,.207,H/4-.012,len/columns-.013,colour,
           .039*(rand()-.5),.093*(rand()-.5),-.071*side)
      }
    }
    for(let i=0;i<3;i++){
      const z0=zz+len*(i-1)/3
      draw(base,rockForm29((i+j)%4),geology29(),xx,y+H-.078,z0,.362,.159,.253,.11*rand(),.291*rand(),.113*rand(),0xb3987d)
    }
    if(j%2===0){
      rod(base,[xx-side*.396,y+.078,zz],[xx-side*.317,y+H+.211,zz],.102,'oak',wood,true)
      box(base,'steel',xx-side*.331,y+H-.033,zz,.136,.067,.112,iron)
    }
  }
}

function markers(w,x,z,text,subtitle,angle){
  const {box,draw,site}=w,y=site.y27(x,z)
  const q=piece(w,'postFort32',x,z,y-.028,.269,.267,2.212)
  box(q,cutStone29(),x,y+.186,z,.379,.427,.396,0x8e775e)
  box(q,'oak',x,y+1.131,z,.161,2.146,.159,wood)
  for(const a of [.456,1.308,2.139])box(q,'steel',x,y+a,z,.182,.073,.176,iron)
  for(const s of [-1,1]){
    const a=angle+(s===1?0:PI)
    const u=sin(a),v=cos(a)
    box(q,'oak',x+.119*u,y+1.791,z+.119*v,1.184,.448,.067,0x563a28,0,a)
    draw(q,'plane',id29(text,subtitle),x+.157*u,y+1.794,z+.157*v,1.106,.382,1,0xe5d6b2,0,a)
    for(let i=0;i<3;i++){
      const xx=x+.107*u+.071*(i-1)*v,zz=z+.107*v-.071*(i-1)*u
      box(q,'linen',xx,y+1.358,zz,.059,.413-.091*i,.027,0x95624a,0,a,.078*i)
    }
  }
}

function pass(w){
  retaining(w,-18.091,-4.52,8.76,1.174,-1)
  retaining(w,-17.973,-19.798,8.139,1.417,-1)
  retaining(w,18.12,.346,6.282,1.176,1)
  retaining(w,17.967,-24.896,6.925,1.528,1)
  markers(w,-5.88,11.783,'西溝','擔架　轉送',-.29)
  markers(w,5.934,11.717,'東溝','聯絡　轉運',.29)
  return [
    ['rescue32',-4.571,9.028,.312,.917],['gabionFort32',4.812,11.896,-.138,.935],
    ['millet31',-13.98,10.797,.357,.899],['packstall31',13.211,11.714,-.23,.917],
    ['lanternFort32',-5.068,-8.048,.392,.932],['gabionFort32',5.073,-7.074,-.32,.868],
    ['quiltload29',-10.657,-10.19,1.107,.911],['reelcart28',13.869,-10.569,-.137,.878],
    ['cases29',-5.267,-19.153,-.121,.941],['pliers32',-11.702,-21.162,.089,.962],
    ['packstall31',10.454,-13.791,.217,.908],['gabionFort32',4.517,-27.114,-.09,1.017],
    ['sleeper27',4.681,-30.228,-.163,.842],['litterFort32',-12.514,-24.114,-.18,.93],
    ['barrowframe29',-11.193,-30.91,.278,.824],['railbox28',-17.872,-27.722,.011,.994],
    ['casks27',17.646,7.282,.156,.947],['fuel28',-17.794,9.126,.327,.915]
  ]
}
function fort(w){
  canopy(w)
  retaining(w,-17.948,-17.49,8.241,1.198,-1)
  retaining(w,17.938,-16.477,6.817,1.353,1)
  markers(w,5.603,3.293,'過路','候查',-.286)
  return [
    ['drayFort32',4.128,5.941,-H,.945],['gabionFort32',3.846,1.695,.113,.922],
    ['wireoffice29',-5.38,10.931,PI+.128,.948],['cases29',5.067,11.761,.264,1],
    ['packstall31',-10.128,8.334,.222,.981],['quiltload29',12.062,11.153,-.068,.957],
    ['lanternFort32',-12.723,1.99,H-.326,.913],['tooljack29',-13.942,-10.672,.042,1],
    ['gabionFort32',5.002,-4.311,-.084,.983],['litterFort32',11.612,-12.09,.062,.917],
    ['stockwheels29',4.538,-10.914,.138,.833],['fuel28',-4.378,-16.467,-.136,.939],
    ['gabionFort32',-5.08,-20.553,.076,.893],['packstall31',5.349,-20.663,-.077,.841],
    ['barrow27',-12.144,-25.937,.146,.949],['portage27',-10.534,-27.702,.359,.858],
    ['quiltload29',-17.713,1.974,.614,.891],['ricepannier29',17.731,6.491,.712,.899]
  ]
}

export function roadside32(site){
  const previous=site.apron28,work=apron28(site.extra27)
  const entries=site.place==='railFort18'?fort(work):pass(work)
  for(const [key,x,z,angle,scale] of entries)work.place(key,x,z,angle,scale,{pad:.133,free:false,rad:1.837})
  // Merge the new stock into the existing viaduct ledger. Keep bridge
  // owner identity and indices for savestates created before the upgrade.
  if(previous){
    for(const key of ['stock','pieces','lost'])previous[key].push(...work.stats[key])
    for(const key of ['low','plants','tris'])previous[key]+=work.stats[key]
    site.apron28=previous
  }
}
