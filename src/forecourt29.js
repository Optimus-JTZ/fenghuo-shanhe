import * as T from '../vendor/three.module.js'
import {scans} from './props.js'
import {masonry29} from './mason29.js'
import {apron28} from './apron28.js'
import {id29} from './railcar29.js'

const {sin,cos,hypot,ceil,PI,abs,min,max}=Math,H=PI*.5
const wood=0x70482c,dark=0x513a28,iron=0x694f42,grey=0x948365
let dry
// UVs are in true metres, with a dusty foot-worn stripe down the aisle.
export function beaten29(){
 if(dry)return dry
 const m=dry=new T.MeshStandardMaterial({map:scans.silt27_Diffuse,roughness:.933})
 m.name='山地 · 夯土地面';m.customProgramCacheKey=()=> 'threshold29'
 m.onBeforeCompile=s=>{
   s.vertexShader='varying vec3 loc29;\n'+s.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
     loc29=position;
     #ifdef USE_INSTANCING
       vec3 hall29=(instanceMatrix*vec4(position,1.)).xyz;
       vMapUv=hall29.xz*.451;
     #endif`)
   s.fragmentShader='varying vec3 loc29;\n'+s.fragmentShader.replace('#include <map_fragment>',`
     vec3 earth29=texture2D(map,vMapUv).rgb;
     vec3 track29=texture2D(map,vMapUv*.137+vec2(.376,.137)).rgb;
     float heel29=1.-smoothstep(.074,.216,abs(loc29.x)+.133*earth29.g+.152*track29.r);
     float dry29=smoothstep(.228,.534,max(abs(loc29.x),abs(loc29.z)));
     float base29=dot(earth29,vec3(.262,.627,.111));
     diffuseColor.rgb*=mix(earth29,earth29*vec3(1.19,1.13,1.08),heel29)*(.918+1.219*track29.r)*(1.-.49*dry29);
   `).replace('#include <normal_fragment_maps>',`
     vec3 a29=dFdx(-vViewPosition),b29=dFdy(-vViewPosition);
     vec3 rx29=cross(b29,normal),ry29=cross(normal,a29);
     float den29=dot(a29,rx29);
     float h29=base29*(.004-.0018*heel29);
     normal=normalize(normal-sign(den29)*(rx29*dFdx(h29)+ry29*dFdy(h29))/max(.00000012,abs(den29)));
   `)
 }
 return m
}
function stockpiece(w,k,x,y,z,W,h,d,m='oak',life=1.15,owner=null){
 const {ctx}=w
 const q=ctx.addPart(ctx.rect(x,y,z,W,h,d),m==='steel'?'iron':'furniture',m,m==='steel'?iron:wood,life,owner)
 q.model=k;q.work29=true
 return q
}
// Open sided receiving shelter. Each pair of shoes and braces is one load
// path to a roof section. Broken rafters take their slats and signs down.
export function shed29(work,x,z,W,D,height,type='station',name='交運',num=''){
 const {ctx,site,box,draw,rod,rand}=work
 const station=type==='station',clinic=type==='clinic',tiles=type==='school'
 const a=W*.5,b=D*.5,span=station?.19:.137
 const paint=station?0x42544f:clinic?0x786644:0x644029
 const roof=stockpiece(work,'shelter29',x,height-.168,z,W+.288,.23,D+.579,station?'steel':'oak',1.767)
 const legs=[],foot=[],cover={base:roof,legs}
 roof.shade27=[x,z,a+.13,b+.26,.878,81,35,22]
 for(const d of [-1,1]){
   const Z=z+b*d
   box(roof,'oak',x,height-.11,Z,W+.269,.208,.186,dark)
   const top=height+b*.291-.019,y=top-(b+.321)*.147
   const length=(b+.313)*1.042
   box(roof,'oak',x,y,Z-d*(b*.5-.161),W+.239,.104,length,paint,.283*d)
   const n=ceil((W+.361)/.228)
   for(let j=0;j<n;j++){
     const X=x+((j+.5)/n-.5)*(W+.361),Q=0x877664
     if(station||clinic){
        box(roof,'zinc',X,y+.075,z+d*(b+.316)*.5,(W+.361)/n+.003,.057,length,j%2===0?0x99795a:Q,.283*d)
        box(roof,'zinc',X-.096,y+.114,z+d*(b+.317)*.5,.023,.036,length,0x795c49,.283*d)
     }else{
        draw(roof,'tube','slate',X,y+.096,z+d*(b+.311)*.5,.101,length,.091,Q,H+.283*d)
        box(roof,'slate',X,y+.063,z+d*(b+.311)*.5,.232,.069,length,0x827467,.283*d)
     }
     if(j%2===0)box(roof,'oak',X,y-.107,z+d*(b+.291)*.5,.069,.114,length+.079,wood,.283*d)
   }
   for(let j=1;j<5;j++)box(roof,'oak',x,top-.187-.29*b*j/5,z+d*b*j/5,W+.172,.077,.074,wood)
   for(const s of [-1,1]){
     const X=x+s*(a-.145),Y=height-.157
     const base=stockpiece(work,'plinth29',X,-.018,Z,.327,.314,.336,'slate',1.913)
     box(base,'slate',X,.123,Z,.333,.316,.336,0xc0a68c)
     box(base,'zinc',X,.264,Z,.293,.06,.287,grey)
     const leg=stockpiece(work,'pillar29',X,.292,Z,span,Y-.291,span,station?'steel':'oak',1.169)
     if(station)draw(leg,'tube','zinc',X,(.28+Y)*.5,Z,span*.5,Y-.272,span*.5,paint)
     else box(leg,'oak',X,(.28+Y)*.5,Z,span,Y-.272,span,paint)
     for(const h of [.305,.443,Y-.127,Y-.24]){
       box(leg,'zinc',X,h,Z,span+.043,.069,span+.041,iron)
       for(const e of [-1,1])draw(leg,'tube','steel',X+e*span*.264,h,Z+d*(span*.5+.025),.014,.036,.014,0xa4896b,H)
     }
     for(const t of [true,false]){
       rod(leg,[X,Y-.771,Z],[X-(t?s*.726:0),Y+.031,Z-(t?0:d*.666)],.081,station?'zinc':'oak',paint,true)
     }
     leg.pierLoad27=cover;legs.push(leg);base.carries27=[leg];foot.push(base)
   }
 }
 roof.loss27=legs
 for(const s of [-1,1]){
    const X=x+s*(a-.146)
    box(roof,'oak',X,height-.194,z,.129,.129,D+.249,wood)
    for(let j=-2;j<=2;j++){
      const Z=z+j*b*.316
      box(roof,'oak',X,height-.137+b*(1-.316*abs(j))*.141,Z,.069,.283*b*(1-.316*abs(j))+.123,.064,paint)
    }
 }
 draw(roof,'tube','slate',x,height+b*.298+.095,z,.163,W+.493,.146,station?0x906d58:grey,0,0,H)
 if(name)for(const s of [-1,1]){
   const Z=z+s*(b+.146),y=height-.467,L=min(W*.575,1.643)
   box(roof,'oak',x,y,Z,L+.091,.546,.056,wood)
   draw(roof,'plane',id29(name,num),x,y,Z+.033*s,L,.499,1,0xfff5d6,0,s<0?PI:0)
   for(const a of [-1,1])rod(roof,[x+a*L*.39,y+.239,Z],[x+a*L*.39,height-.078,Z-.111*s],.019,'steel',iron,true)
 }
 ctx.claim.push([x,z,a+.114,b+.271])
 ;(site.sheds29??=[]).push({roof,foot,legs})
 return {roof,foot,legs}
}
export function handling29(work){
 const {ctx,site,draw,box}=work
 const wall=masonry29()
 for(const s of [-1,1]){
   const x=s*17.687,z=5.837
   const b=ctx.rect(x,-.039,z,2.749,.452,2.27)
   b.staticRail27=true;b.strike='masonry'
   site.area.boxes.push(b);site.area.solids.push(b)
   box(null,wall,x,.143,z,2.734,.376,2.227,0xc8a578)
   for(let j=0;j<9;j++)box(null,'oak',x,.366,z+(j-4)*.254,2.763,.092,.25,j%2?0x81664c:0x766452)
   for(const e of [-1,1]){
      box(null,'zinc',x+e*1.369,.229,z,.064,.293,2.244,0x74614d)
      for(let j=-3;j<=3;j++)draw(null,'tube','steel',x+e*1.414,.324,z+j*.332,.023,.026,.023,0x806a53,0,0,H)
   }
   ctx.claim.push([x,z,1.419,1.143])
 }
 work.place('bench29',4.423,20.55,PI,.987,{rad:0,free:true})
 work.place('balance29',7.165,17.343,-.43,1,{rad:0,free:true,m:'steel'})
 work.place('casks27',4.073,16.987,.21,.93,{rad:0,free:true})
 work.place('bales28',7.033,20.027,-.09,.95,{rad:0,free:true})
 shed29(work,5.451,18.649,5.641,5.683,3.364,'station','行包交運','石　太')
}
