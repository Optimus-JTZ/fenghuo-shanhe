import * as T from '../vendor/three.module.js'
import {prop,timberGate,skiff22,wirePost} from './streets22.js'
import {prop19} from './set19.js'
import {scans} from './props.js'
const {sin,cos,max,min,abs,PI}=Math,H=PI/2
const brick=[0x936351,0x724535,0x834c3a,0xa06d53,0xb3856b]
const sand=[0x85765e,0x75654c,0x88765a,0xac9177,0xb5a181]
function riverside(k){
 const {box,tube,shaft,m,cable,sign,wood,tree,r,pick,fire,solid}=k
 const z=-32.46
 for(let i=0;i<36;i++){
    const X=(i-17.5)*1.743
    if(abs(X)>3.14){
      box(m.wall,X,-.784,z,1.726,1.784,4.59,0,0,0,0x937961)
      box(m.wall,X,.177,z-1.997,1.77,.142,.537,0,0,0,pick(sand))
      box(m.brick,X,.326,z-1.446,1.73,.502,.41,0,0,0,0x745645)
      if(i%3===1){
        tube(m.iron,X,.694,z-1.661,.093,.722,.179)
        tube(m.iron,X,.991,z-1.661,.158,.118,.122)
        for(let j=0;j<4;j++)tube(m.wood,X,.719+j*.047,z-1.661,.169,.057,.155,0,0,0,0xaa8656)
      }
    }
 }
 for(let n=0;n<15;n++){
   box(m.wall,0,-.067-.103*n,-33.447-.353*n,5.921,.356,.441,0,0,0,0x867266)
   for(let side of [-1,1]){
     const x=side*2.855
     tube(m.iron,x,.417-.103*n,-33.447-.353*n,.044,.964,.046)
     if(n)shaft(m.wood,x,.902-.103*n,-33.447-.353*n,x,1.005-.103*n,-33.094-.353*n,.065,0xad8765)
   }
 }
 timberGate(k,0,-31.541,3.337,'渡口候船')
 for(let i=0;i<5;i++){
   const x=-18.361+8.162*i,z=-40.819-3.179*(i%2)
   skiff22(k,x,z,.267-.19*i)
   const h=3.77+.706*(i%2),dx=.387*i
   shaft(m.wood,x,-1.15,z,x+.117,h,z,.078,0xb69262)
   shaft(m.wood,x-1.794,h-.66,z,x+1.941,h-.35,z,.031,0xab7441)
   cable(x-2.311,-.966,z,x,h,z,.372,.012,m.wood,0x866548)
   cable(x+2.337,-.818,z,x+.117,h,z,.09,.012,m.wood,0x866548)
   for(let j=0;j<12;j++)tube(m.bunting,x-1.513+j*.294,h-.627+j*.023,z,.131,.411,.142,0,0,H,0xcdbf9c)
 }
 for(const s of [-1,1]){
   const x=s*5.233,z=-30.067
   box(m.wood,x,2.443,z,.376,4.897,.321,0,0,.038,0x694633)
   for(let u of [-1,1])shaft(m.wood,x+.49*u,0,z+.21,x,2.542,z,.163,0x735339,true)
   for(let j=0;j<4;j++)tube(m.iron,x,4.723-j*.155,z,.247,.113,.246)
   const X=x+1.59*s,Z=z-2.947
   shaft(m.wood,x-1.07*s,2.579,z+.946,X,5.965,Z,.237,0x996840,true)
   shaft(m.iron,x,4.772,z,X,5.947,Z,.041,0xc3c4c5)
   tube(m.iron,X,5.948,Z,.291,.141,.291,H)
   shaft(m.iron,X+.234,5.931,Z,X+.234,1.84,Z,.019)
   for(let i=0;i<3;i++)box(m.wood,X+.243,1.435+i*.237,Z,.842,.231,.826,0,0,0,wood())
   for(let u of [-1,1])shaft(m.wood,X+.243+.284*u,1.295,Z,X+.234,1.829,Z,.031,0xab764d)
   solid(x,-29.72,.593,.613,3.93,0,'timber')
 }
 for(let i=-7;i<=7;i++){
   const X=i*7.983,Z=r(-69,-63),Y=r(3.8,8.636)
   box(m.plaster,X,Y*.5,Z,7.711,Y,8.74,0,0,0,pick(sand))
   for(const a of [-1,1])box(m.wall,X,Y+.47,Z+a*2.33,8.21,.309,4.933,a*.218,0,0,0x635850)
   for(let j=0;j<3;j++){
     box(m.wood,X+(j-1)*2.1,Y*.518,Z+4.466,1.372,2.169,.117,0,0,0,0x423229)
     box(m.iron,X+(j-1)*2.1,Y*.518,Z+4.535,1.119,1.911,.079,0,0,0,0x2f373d)
   }
   if(i%3===0)fire(X,Y-.1,Z+1.355,2.17)
   tree(X+2.537,-61.036,r(5.761,9.114),false,'poplar')
 }
 prop(k,'net24',-4.742,-26.889,.037)
 prop(k,'net24',4.453,-17.762,-.126,.92)
 for(const side of [-1,1]){
   for(let i=0;i<13;i++){
     const x=(i*.374+2.514)*side
     box(m.wood,x,.119,-30.618,.358,.102,2.561,.007,0,.012*cos(i),0x805e45)
     for(let v of [-1,1])tube(m.iron,x,.174,-30.618+v*.909,.018,.009,.017)
   }
 }
 prop(k,'railcart22',4.684,-21.37,.03)
 prop(k,'haul22',-4.579,-8.481,-.267)
 prop(k,'slats22',4.379,-5.876,.224)
 prop(k,'grocery20',-4.487,4.34,-.314)
 prop(k,'water22',-5.31,8.066,-.199)
 prop(k,'postbox22',5.237,2.224,-.08)
 prop(k,'counter22',-4.22,-23.455)
 wirePost(k,4.265,-13.68,'船運交接')
}
function centralRidge(k){
 const {root,r,put,tree,tuft,box,m,tube,pick,chip,grassPatch,sign,shaft}=k
 const g=new T.PlaneGeometry(167,88,230,163).rotateX(-H).translate(0,0,-74.2)
 const color=[],c=new T.Color(),pt=g.attributes.position,uv=g.attributes.uv
 const hills=(x,z)=>{
   const t=max(0,-z-31.72),p=sin(x*.133+z*.079)*1.083+cos(x*.289-z*.142)*.79
   const wave=.427*sin(2.17*x+1.295*z)+.166*cos(3.911*x+.71*z)
   const swell=1.32*Math.exp(-((x+8.43)**2)/79-((z+53)**2)/226)
   const near=1-Math.exp(-t*t*.00253)
   return -.237+(p+wave+12.63+swell+1.967*sin(.081*x+.35)+4*cos(z*.072))*near
 }
 for(let i=0;i<pt.count;i++){
   const X=pt.getX(i),Z=pt.getZ(i),y=hills(X,Z)
   pt.setY(i,y);uv.setXY(i,X*.255,Z*.311)
   const v=.36+.286*sin(X*.72+Z*.075)+.193*cos(Z*.912)
   c.setRGB(.28+v*.118,.187+v*.206,.117+v*.186)
   color.push(c.r,c.g,c.b)
 }
 g.setAttribute('color',new T.Float32BufferAttribute(color,3));g.computeVertexNormals()
 const surface=new T.Mesh(g,new T.MeshStandardMaterial({map:scans.rubble_Diffuse,normalMap:scans.rubble_nor_gl||scans.floor_nor_gl,roughness:.978,vertexColors:true}))
 surface.name='张家山下 · 丘陵与削坡';surface.receiveShadow=true
 root.add(surface)
 for(let j=0;j<42;j++){
   const x=r(-57,51),z=r(-85,-36),Y=hills(x,z)-.25
   if(j%2)tree(x,z,r(3.5,6.8),false,j%3?'broken':'poplar',Y)
   else for(let t=0;t<5;t++){
      const X=x+r(-1.16,1.095),Z=z+r(-1.414,1.415),w=r(.412,2.99)
      put(chip,m.wall,X,hills(X,Z),Z,w,.47*w,w*.86,-.18,.472*t,.109*t,pick(sand))
   }
 }
 for(let j=0;j<126;j++){
   const x=r(-37,35),z=r(-64,-35)
   grassPatch(x,z,r(.82,3.78),r(.74,2.39),r(.343,.971),38,'green',hills(x,z)-.156)
 }
 for(let a of [-1,1]){
   const z=-31.82
   for(let j=0;j<48;j++){
     const X=(j*.53+2.13)*a
     box(m.wood,X,.512,z+sin(j*.48)*.42,.16,r(.64,1.74),.188,.09,.02,r(-.147,.16),0x5a432b)
     for(let n=0;n<5;n++){
       const x=X+r(-.33,.33),w=r(.224,.64)
       put(chip,m.rubble,x,.188+r(-.082,.24),z+r(.08,.62),w,.526*w,.831*w,r(-.4,.6),r(-1,1),r(-.5,.5),pick(sand))
     }
   }
 }
 sign('山下接應',-4.05,1.411,4.011,1.309,.341)
 box(m.wood,-4.051,.709,3.938,.09,1.469,.088)
 prop(k,'slats22',-4.173,-4.415,-.133)
 prop(k,'slats22',4.31,-3.276,.136)
 prop(k,'slats22',4.176,-14.531,-.476)
 prop(k,'rescue22',-5.121,8.248,.093)
 prop(k,'water22',4.04,2.241)
 wirePost(k,-4.326,-21.621,'交接處')
 for(let j=0;j<4;j++)prop(k,'bales20',j%2?4.183:-4.145,-6.82-j*4.238,.467*j,.86)
}


function wards24(k){
 const {box,tube,shaft,m,tree,r,pick,sign,solid,wood,props}=k
 timberGate(k,0,-33.03,3.678,'臨時救護院')
 for(const s of [-1,1]){
   for(let i=0;i<5;i++){
     const x=(5.21+i*6.225)*s,z=-35.729
     box(m.plaster,x,1.907,z,6.216,3.967,6.16,0,0,0,0xb39978)
     box(m.brick,x,.621,z+3.09,6.218,1.245,.142,0,0,0,0x845c4b)
     for(const n of [-1,1]){
        box(m.wall,x,4.141,z+n*1.702,6.324,.18,3.927,n*.236,0,0,0x584f48)
        const xo=x+n*2.945
        box(m.wall,xo,2.13,z,.227,4.316,6.811,0,0,0,pick(sand))
        for(let b=0;b<4;b++){
           box(m.plaster,xo,4.392+b*.296,z,.281,.437,5.331-b*1.154,0,0,0,0xc1af98)
           box(m.wall,xo,4.618+b*.296,z,.423,.126,5.488-b*1.157,0,0,0,0x605647)
        }
     }
     for(let j=-1;j<2;j++){
       const X=x+j*1.831,Z=z+3.25
       box(m.wood,X,2.047,Z,1.271,2.002,.106,0,0,0,0x543525)
       box(m.dark,X,2.047,Z+.053,1.12,1.86,.111,0,0,0,0x382d25)
       for(let b=0;b<5;b++)box(m.wood,X+(b-2)*.233,2.056,Z+.151,.037,1.823,.056,0,0,0,wood())
       for(let h=0;h<4;h++)box(m.wood,X,1.441+h*.474,Z+.156,1.1,.044,.051)
       box(m.wall,X,1.026,Z+.143,1.488,.112,.389)
     }
   }
   const x=s*4.422
   for(let i=0;i<4;i++){
     const z=.01+i*3.909
     if(i===0||i===3){
       const X=x+s*.93
       box(m.wood,X,1.479,z-.473,.109,2.967,.112,0,0,0,0x967059)
       solid(X,z-.473,.179,.175,2.962,0,'timber')
       shaft(m.wood,X,2.372,z-.473,X,2.897,z+(i===0?.47:-1.47),.073,0x906448,true)
     }
   }
 }
 prop(k,'rescue22',-5.242,8.143,-.103)
 prop(k,'cot',-4.314,3.922,H)
 prop(k,'wardkit24',4.21,1.978,-1.45)
 prop(k,'fieldbed24',4.174,8.756,.034)
 prop(k,'fieldbed24',-4.12,1.141,-.036)
 // Suspended from the four checked posts. Keep the longitudinal
 // entrance and both of the routes available to a carried man clear.
 const cover=prop19('awning24')
 k.put(cover.g,cover.mat,0,0,5.396,1,1,1,0,0,0,0xffffff)
 k.shadow(0,5.39,12.61,13.21,.025)
 for(let x of [-5.353,5.353])solid(x,5.39,.144,6.28,2.419,1.03,'timber')
 prop(k,'slats22',4.372,5.195,-.036)
 prop(k,'counter22',-4.327,-3.24,-.194)
 prop(k,'cot',-4.33,-7.169,H)
 prop(k,'water22',-4.381,-9.316,.271)
 prop(k,'rescue22',4.383,-17.61,-.294)
 prop(k,'slats22',-4.594,-21.137,-.169)
 wirePost(k,-4.365,-24.852,'病床分配')
 for(let i=0;i<3;i++)prop(k,'bales20',3.49+i*.686,-21.98,r(-.225,.227),.812)
}
function fields24(k){
 const {m,tube,box,shaft,tree,grassPatch,sign,r,pick,solid,wood}=k
 for(let j=0;j<7;j++){
    const x=(j-3)*11.84,z=-42.737+3.815*sin(j*.938)
    const h=4.361+1.196*cos(j)
    for(let s of [-1,1]){
       box(m.bunting,x,h+.453,z+2.529*s,11.493,.069,5.517,.236*s,0,0,j%2?0x837856:0x705a43)
       box(m.wood,x,h-.131,z+5.051*s,11.679,.17,.231)
       for(let u of [-1,0,1]){
        const X=x+u*5.46,Z=z+s*4.826
        tube(m.wood,X,h*.505,Z,.139,h+.237,.157,0,0,0,wood())
        shaft(m.wood,X,h-1.21,Z,X+1.16*(u===1?-1:1),h-.21,Z,.141,0x865633,true)
        if(u!=0)shaft(m.wood,X,h-.11,Z,X+1.116*u,0,Z+1.416*s,.031,0x443825)
       }
    }
    if(j===2||j===4)sign('物資存放',x,h-.113,z+5.212,3.862,.627)
    for(let t=0;t<9;t++){
       const Y=r(1,3.14)
       box(m.wood,x+r(-4.891,4.824),.5*Y,z+r(-4.18,2.79),r(.621,1.176),Y,.879,0,r(-.19,.19),0,0x705442)
    }
 }
 for(const s of [-1,1]){
    grassPatch(5*s,11.292,4.7,2.43,.376,147)
    for(let i=0;i<12;i++)grassPatch(s*16.273,-32.246+i*3.522,3.641,3.224,.419,71,'green')
    for(let t=0;t<7;t++)tree((t*4.82+3.338)*s,-54.31+r(-2,3),r(5.678,11.411),false,'poplar')
 }
 wirePost(k,-4.432,4.115,'接濟報數')
 prop(k,'aidpile24',4.23,5.237,.158)
 prop(k,'aidpile24',-4.47,-2.64,-.138)
 prop(k,'aidpile24',-4.496,-16.284,-.071)
 prop(k,'wardkit24',4.167,-11.4,-1.68)
 for(let side of [-1,1]){
   for(let j=0;j<4;j++){
      const x=side*(2.249+2.872*j),z=-28.574
      box(m.bunting,x,.027,z,2.872,.01,2.38,.003,.003,.004,j%2?0xdecead:0xcdc3ab)
      for(let t of [-1,1])box(m.wall,x+1.389,.112,z+t, .219,.158,.22,0,.069,.034,0x70594a)
   }
 }
 prop(k,'haul22',4.311,-4.832,-.363)
 prop(k,'haul22',-4.222,-10.381,.526)
 prop(k,'counter22',-5.263,8.207,-.161)
 prop(k,'water22',5.201,.918,.118)
 prop(k,'slats22',-4.281,-20.164,.286)
 prop(k,'slats22',4.394,-15.833,.072)
 for(let i=0;i<6;i++)prop(k,'bales20',i%2===1?-4.922:4.287,-23.425+.77*i*(i%2===1?-1:.96),r(-.22,.17),.829)
}
export function streets24(k,style){
 if(style==='landing')riverside(k)
 if(style==='hill')centralRidge(k)
 if(style==='infirmary')wards24(k)
 if(style==='supply')fields24(k)
 for(const a of [-1,1]){
   for(let i=0;i<6;i++){
     const z=10.88-i*8.177
     k.tree(a*17.173,z,k.r(4.615,9.217),true,style==='hill'?'dry':style==='landing'?'willow':'poplar')
   }
 }
}
