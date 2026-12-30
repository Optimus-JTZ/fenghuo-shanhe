import {rng} from './materials.js'
const {sin,cos,PI,abs}=Math
// The edge of the playable paddy is not the horizon. Keep the hills,
// intervening trees, back gardens and drainage furrows in separate layers.
export function gardens31(k,woods,scene){
 const {box,m,bar,put,sphere}=k,river=scene==='canal'
 const rand=rng(river?30933:48521)
 const wood=0x67513a
 function grove(x,z,h,species){
   const a=(rand()-.5)*.926
   woods?.trunk([x,-.06,z],[x+a,h*.682,z+.099],.117+.01*h)
   for(let j=0;j<5;j++){
     const b=2.4*j,y=h*(.947-j*.082)
     const u=x+a+j*.446*cos(b),v=z+j*.44*sin(b)
     bar(m.wood,x+.67*a,h*(.442-j*.028),z,u,y-.36,v,.056,0x564734)
     woods?.canopy(u,y,v,1.272+rand()*.686,1.076+.604*rand(),1.378+rand()*.447,47,species)
   }
 }
 for(let i=-10;i<=10;i++){
    const z=river?37.8:33.1,x=i*4.121+rand()*1.8
    grove(x,z+rand()*3.698,4.482+rand()*7.216,i%4===0?'willow':'poplar')
    if(i%2===0)grove(x+1.341,z-3.4+rand()*1.329,5+rand()*3.7,'willow')
 }
 for(const s of [-1,1]){
    const X=s*7.74,Z=river?27.812:28.127
    const w=6.125,h=2.876+rand()*.72,d=4.891
    box(m.plaster,X,h*.5,Z,w,h,d,0,0,0,0xbeb293)
    for(let t of [-1,1]){
      box(m.wood,X,h-.11,Z+t*d*.5,w+.16,.196,.119,0,0,0,wood)
      box(m.wall,X,h+.444,Z+t*d*.272,w+.631,.139,d*.646,t*.443,0,0,0x565755)
      for(let j=0;j<31;j++){
        const u=X+(j-15)*.218
        bar(m.wall,u,h+1.113,Z,u,h-.245,Z+t*d*.557,.072,j%2?0x585857:0x494841)
      }
    }
    box(m.wall,X,h+1.217,Z,w+.796,.215,.283,0,0,0,0x484c47)
    for(let j=-1;j<=1;j++){
       const x=X+j*1.842,y=j?1.478:1.086,L=j?1.032:2.174
       box(m.wood,x,y,Z-d*.5-.022,1.239,L,.087,0,0,0,0x2e2922)
       for(let f=-3;f<=3;f++)box(m.wood,x+f*.171,y,Z-d*.5-.076,j?.037:.152,L,.069,0,0,0,wood)
       box(m.wood,x,y+L*.5,Z-d*.5-.09,1.522,.102,.158,0,0,0,0x493220)
    }
    box(m.wall,X,.247,Z-d*.5-.047,w,.487,.179,0,0,0,0x625844)
    if(s===1)box(m.brick,X+1.447,h+.702,Z+.344,.569,2.298,.558,0,0,0,0x856a53)
    grove(11.711*s,24.241,6.757,'willow')
    grove(3.877*s,24.881,5.651,'poplar')
    for(let s0=0;s0<4;s0++){
      const x=21.9+rand()*5.188
      grove(s*x,13.578+4.482*s0,4.639+rand()*4.429,s0%2===0?'poplar':'willow')
    }
 }
 for(let i=-67;i<=67;i++){
   const x=i*.363,z=23.348+.186*sin(i*.143),h=.626+.326*rand()
   bar(m.wood,x,.007,z,x+.08*rand(),h,z-.043,.034,wood)
   for(let j=0;j<2;j++)bar(m.wood,x-.204,.218+j*.23,z,x+.189,.218+j*.23,z+.031,.024,0x6e5b3a)
 }
 for(let i=0;i<69;i++){
   const x=-21.15+i*.613,z=22.736+.441*sin(x*.274),h=.15+rand()*.441
   put(sphere,m.jute,x,.163,z,.492,h,.373,0,.241,.012,[0x635a37,0x525333,0x665a2b][i%3])
   for(let j=0;j<12;j++){
     const X=x+.392*cos(j),Z=z+.441*sin(j)
     bar(m.plaster,X,.051,Z,X+.091,h+.423*rand(),Z+.14,.021,j%2?0x666637:0x898748)
   }
 }
 if(!river){
   for(let i=0;i<7;i++){
     const x=13.5+i*1.546
     box(m.floor,x,.054,21.68,.81,.159,7.72,0,.164,.021,0x726238)
     for(let j=0;j<22;j++){
       const X=x+.152*sin(j*3.241)+.217,z=18.702+j*.316
       bar(m.plaster,X,0,z,X+.032,.491+.283*rand(),z,.026,0x929252)
     }
   }
 }
}

// Close the long sight line from the moorings with a real second span.
// Arch masonry, impost, tapered approaches and both parapets are separate
// silhouettes. They sit well outside the player and actor boundaries.
export function distantSpans31(k,woods){
 const {m,bar,box,tube}=k
 for(const side of [-1,1]){
   const x=side*(side>0?35.86:38.28)
   const ramp=t=>1.658-.069*t*t/(1+.013*t*t)
   for(let i=-19;i<=19;i++){
     const z=i*.352,bottom=abs(z)<3.811?-1.861+2.991*Math.sqrt(1-(z/3.811)**2):-2.126
     const top=ramp(z),h=top-bottom
     box(m.wall,x,top-h*.5,z,3.849,h,.357,0,0,0,0x857867)
     box(m.plaster,x,top+.046,z,4.083,.152,.36,0,0,0,i%3?0xb4a590:0x958a78)
     if(i%3===0){
        for(const s of [-1,1]){
          const X=x+s*1.895
          box(m.wall,X,top+.523,z,.192,.883,.204,0,0,0,0xa69580)
          box(m.wall,X,top+.927,z,.242,.136,.248,0,0,0,0xc0b195)
          if(i<18)for(let j of [.411,.787])bar(m.plaster,X,top+j,z,X,ramp(z+1.056)+j,z+1.056,.102,0xb3a38c,true)
        }
     }
   }
   for(let j=0;j<29;j++){
      const a=(j+.5)*PI/29,y=-1.861+3.036*sin(a),z=3.811*cos(a)
      const tilt=Math.atan2(-3.036*cos(a),3.811*sin(a))
      box(m.wall,x,y,z,4.039,.479,.392,tilt,0,0,[0x817360,0x907f6d,0xb2a088,0x958777][j%4])
   }
   for(let s of [-1,1]){
     const X=x-2.183*side,z=s*4.787
     tube(m.wood,X,2.511,z,.062,4.882,.079,0,0,0,0x655136)
     bar(m.wood,X,4.398,z+.122*s,X,4.398,z-1.114*s,.069,0x5d462f,true)
     tube(m.wood,X,4.132,z-.867*s,.188,.383,.182,0,0,0,0xad6230)
     // Sloped bank, wet coping, willow silhouettes behind the curve.
     const Y=x+6.584*side
     for(let j=-1;j<=1;j++){
       const B=Y+j*2.521
       woods?.trunk([B,-.06,z*1.88],[B+.41,4.1,z*1.88],.135)
       woods?.canopy(B+.31,4.236,z*1.88,2.459,2.112,2.391,64,'willow')
     }
   }
   for(let i=-6;i<=6;i++){
     const z=i*.686,X=side*(48.482+.621*i)
     box(m.brick,X,-.756,z,4,2.406,.72,0,0,0,0x796957)
     box(m.wall,X,.451,z,4.081,.168,.727,0,0,0,0x908575)
     if(!(i%2))woods?.canopy(X,2.091,z,2.438,1.817,1.553,47,'willow')
   }
 }
}
