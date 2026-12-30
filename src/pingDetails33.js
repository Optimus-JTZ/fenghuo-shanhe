import * as T from '../vendor/three.module.js'
import {texture,rng} from './materials.js'
const {PI,sin,cos,ceil,abs}=Math,H=PI*.5
const old=0x5d402d,stone=0xb9aa8f,zinc=0x796550,gold=0xb98946,red=0x993925
let dial,lantern
function dial33(){
 if(dial)return dial
 const rand=rng(19490116)
 const map=texture(768,768,(c,W,D)=>{
   c.fillStyle='#d2c8a8';c.fillRect(0,0,W,D)
   c.save();c.translate(384,384)
   c.strokeStyle=c.fillStyle='#251f1b';c.lineWidth=4
   for(const r of [214,323,355]){c.beginPath();c.arc(0,0,r,0,PI*2);c.stroke()}
   for(let i=0;i<60;i++){
     c.save();c.rotate(i*PI/30)
     c.fillRect(i%5===0?-4:-2,-347,i%5===0?8:4,i%5===0?24:14)
     c.restore()
   }
   c.font='bold 74px Georgia, serif';c.textAlign='center';c.textBaseline='middle'
   for(let i=1;i<=12;i++)c.fillText(String(i),267*sin(i*PI/6),-267*cos(i*PI/6))
   c.font='bold 32px KaiTi, SimSun, serif'
   c.fillText('隆　永',0,-133)
   c.fillStyle='#746449';c.fillText('津　天',0,144)
   c.restore()
   for(let i=0;i<6200;i++){
     c.fillStyle=i%2?'#65533422':'#cfc7b419';c.fillRect(rand()*W,rand()*D,rand()*9,rand()*6)
   }
 },false)
 dial={g:new T.CircleGeometry(1,64),m:new T.MeshStandardMaterial({map,roughness:.593})}
 dial.m.name='永隆 · 鐘面'
 return dial
}
function clock(k){
 const {p,U,V,eaves,entry:s,box,draw,rod,rock,part}=k
 const wall=(V+.332)*s,Y=eaves+.876
 const owner=p.decks.filter(q=>q.kind==='roof'&&q.z*s>0).sort((a,b)=>abs(a.x)-abs(b.x))[0]
 const q=part('item',0,0,Y-.172,wall,2.133,2.327,.556,'brick',0x9e6651,
   {frame:owner,invisible:true,strength:1.037})
 const at=(x,h,z)=>[x,Y+h,wall+s*z]
 box('brick',0,Y-.153,wall,2.117,2.231,.539,0xad694f,q)
 const {g,m}=dial33()
 for(let i=0;i<3;i++){
   box(rock,...at(0,.846+i*.096,.015),2.164+i*.148,.111,.687+i*.139,i===0?0x998369:stone,q)
 }
 for(let a of [-1,1]){
   box(rock,...at(.939*a,-.044,.262),.171,1.876,.237,stone,q)
   for(const b of [-1,1])box(rock,...at(.939*a,b*.742,.253),.247,.149,.342,0xb29c7d,q)
   draw('round','zinc',...at(.996*a,1.271,0),.126,.165,.126,gold,q)
   rod(q,at(.917*a,-.836,-.263),at(a*1.744,-.793,-1.211),.121,'steel',zinc)
 }
 draw(g,m,...at(0,0,.301),.782,.782,1,0xf1e4cd,q,0,s>0?0:PI)
 for(const [r,d,c]of [[.831,.297,zinc],[.774,.311,gold],[.769,.349,0x342919]]){
   draw('rim','zinc',...at(0,0,d),r,r,.166,c,q)
 }
 // Frozen at quarter to five, like the deliberately slow watch on
 // the receipt in the old chapter. Both hands face the street.
 for(const [a,r,w,d]of [[1.5*PI,.644,.038,.397],[4.75*PI/6,.413,.067,.424]]){
    const u=s*sin(a),v=cos(a)
    rod(q,at(-.081*u,-.081*v,d),at(r*u,r*v,d),w,'steel',0x392c1d)
 }
 draw('round','zinc',...at(0,0,.425),.063,.063,.049,0xb5854d,q)
}
function lantern33(){
 if(lantern)return lantern
 const pts=[]
 for(let i=0;i<=20;i++){
   const t=i/20,a=PI*(t-.5)
   pts.push(new T.Vector2(.134+.101*cos(a)**.76,.323*sin(a)))
 }
 lantern=new T.LatheGeometry(pts,28);lantern.name='城外 · 紅燈籠'
 return lantern
}
function pair(k,q,x,z){
 const {p,box,draw,rod,trim,eaves}=k
 const s=p.z>8?-1:1
 const y=eaves-.901
 rod(q,[x,eaves-.237,z-.453*s],[x,eaves-.272,z+.172*s],.064,'oak',trim)
 rod(q,[x,eaves-.277,z],[x,y+.381,z],.013,'wire',gold,true)
 draw(lantern33(),'linen',x,y,z,1,1,1,red,q)
 for(let a of [-1,1]){
   draw('tube','oak',x,y+a*.327,z,.141,.064,.136,0x885129,q)
   draw('tube','zinc',x,y+a*.368,z,.098,.021,.098,gold,q)
   draw('rim','zinc',x,y+a*.279,z,.192,.192,.071,gold,q,H)
 }
 for(let j=-4;j<=4;j++){
   const X=x+.017*j
   rod(q,[X,y-.388,z],[X+.029,y-.593+.021*sin(j),z+.043],.008,'linen',j%3?red:0xca802d,true)
 }
 for(let i=0;i<8;i++){
    const a=i*PI/4
    let from
    for(let j=0;j<=10;j++){
      const b=PI*(j*.1-.5),r=.135+.102*cos(b)**.76
      const to=[x+r*cos(a),y+.323*sin(b),z+r*sin(a)]
      if(from)rod(q,from,to,.005,'oak',0xbe8c4d,true)
      from=to
    }
 }
}
function outer33(k){
 const {p,U,V,classic,grand,industrial,entry,trim,eaves,box,draw,rock,rod,part}=k
 const level=p.levels-1,Y=level*p.rise+eaves
 for(const s of [-1,1]){
   const z=(V-.039)*s
   const q=part('beam',level,0,Y-.159,z,p.w+.078,.168,.169,industrial?'zinc':'oak',trim,{axis:0,side:s,strength:1.362})
   const N=ceil(p.w/(classic?.527:.767))
   for(let i=0;i<N;i++){
      const X=p.w*((i+.5)/N-.5)
      if(classic){
        for(let j=0;j<3;j++){
          const h=Y-.453+.109*j,L=.232+.164*j
          box('oak',X,h,z+.171*s*j,.124+j*.044,.116,L,j===0?trim:j===1?0x3d574f:old,q,.104*s)
          box('oak',X,h-.042,z+s*(.171*j+.079),.249+j*.067,.037,.113,j%2?0xa88c55:trim,q)
        }
        draw('tube','zinc',X,Y-.253,z+s*.623,.031,.033,.028,0x9b7742,q,H)
      }else if(industrial){
        const D=.489
        rod(q,[X,Y-.176,z+s*D],[X,Y-.542,z],.036,'zinc',zinc,true)
        box('zinc',X,Y-.174,z+s*.217,.062,.055,D+.096,trim,q)
      }else if(grand){
        box(rock,X,Y-.291,z+s*.162,.148,.232,.263,0xc3ad8c,q)
        box(rock,X,Y-.431,z+s*.139,.097,.113,.178,0xbba68c,q)
        box(rock,X,Y-.137,z+s*.221,p.w/N-.005,.107,.267,stone,q)
      }else box('oak',X,Y-.149,z+s*.232,.126,.141,.559,old,q,.187*s)
   }
   if(s===entry&&classic)for(const a of [-1,1])pair(k,q,a*(U-.461),z+s*.537)
   if(!classic&&industrial){
     const X=s*(U-.174)
     const post=p.panels.filter(v=>v.side===s&&v.bearing&&v.axis===0).sort((a,b)=>s*(b.x-a.x))[0]
     draw('tube','zinc',0,Y-.159,z+.571*s,.076,p.w+.237,.077,iron33,q,0,0,H)
     draw('tube','zinc',X,(Y-.566)*.5,z+.159*s,.073,Y-.472,.073,iron33,post)
     rod(q,[X,Y-.458,z+.159*s],[X,Y-.169,z+.576*s],.073,'zinc',iron33,true)
     for(const h of [.274,1.443,2.237])box('zinc',X,h,z+.087*s,.172,.091,.216,gold,post)
   }
 }
 if(p.genre33==='clock')clock(k)
 if(industrial){
   const side=p.x>0?1:-1,x=side*(U-.634),z=-V+.813
   const owner=p.decks.find(t=>t.x*side>0&&t.z<0)
   const q=part('item',0,x,Y+1.179,z,.467,2.859,.477,'steel',iron33,{frame:owner,invisible:true,strength:.967})
   draw('tube','zinc',x,Y+1.153,z,.198,2.811,.193,iron33,q)
   for(let j=0;j<4;j++)draw('tube','zinc',x,Y+.461+j*.545,z,.223,.053,.225,zinc,q)
   draw('conic','zinc',x,Y+2.603,z,.363,.151,.367,iron33,q)
   for(let s of [-1,1])rod(q,[x,Y+1.44,z],[x-s*.628,Y+.319,z+.426],.014,'wire',iron33,true)
 }
}
const iron33=0x705648
function lighting33(k){
 const {p,site,draw,part,rod,eaves,industrial,grand,U}=k
 for(let floor=0;floor<p.levels;floor++){
   const x=p.levels>1?-.48:U>4?U*.397:0
   const y=floor*p.rise+(grand?2.496:2.403),z=.26
   const owner=part('lamp',floor,x,y,z,.337,.396,.317,'zinc',iron33,{strength:.129,ray:true,invisible:true})
   rod(owner,[x,eaves+floor*p.rise-.158,z],[x,y+.103,z],.009,'wire',iron33,true)
   draw('tube','zinc',x,y+.099,z,.049,.198,.047,gold,owner)
   if(industrial){
     draw('conic','zinc',x,y+.067,z,.188,.076,.187,0x345644,owner)
     for(let i=0;i<6;i++){
       const a=PI*i/3
       rod(owner,[x+.078*cos(a),y+.031,z+.078*sin(a)],[x+.066*cos(a),y-.147,z+.066*sin(a)],.006,'steel',iron33,true)
     }
   }else{
     draw('round','glass',x,y-.047,z,.141,.162,.141,0xe8d3a3,owner)
     draw('rim','zinc',x,y-.057,z,.141,.141,.043,gold,owner,H)
   }
   draw('round','shine',x,y-.067,z,.057,.079,.057,0xffbe60,owner)
   site.lamps.push({part:owner,p,level:floor,x:p.x+x,y:y-.081,z:p.z+z,power:industrial?1.526:1.369})
 }
}
export function details33(k){
 outer33(k)
 lighting33(k)
}
