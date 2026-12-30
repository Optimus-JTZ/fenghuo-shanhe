import * as T from '../vendor/three.module.js'
import {texture,rng} from './materials.js'
import {cutStone29} from './mason29.js'
const {sin,cos,PI}=Math,H=PI*.5
const wood=0x785131,walnut=0x4d2e1f,red=0x8d2819,iron=0x694f38,rope=0xb49466,gilt=0xb28e45
let urn
// Pushcarts in the civilian quarter carry either books or warm tea. The
// carved wheel felloes, bent handles and stationary feet share one hull.
function barrow(w,x,z,tea=false){
 const {box,draw,rod,stock,rand}=w
 const q=stock(tea?'teaBarrow33':'bookBarrow33',x,z,1.312,2.613,tea?1.584:1.318)
 const y=q.box.min.y
 for(const a of [-1,1]){
   const X=x+.571*a
   draw(q,'tube','zinc',X,y+.458,z-.162,.087,.178,.093,iron,0,0,H)
   draw(q,'rim','wire',X,y+.458,z-.162,.436,.436,.573,0x685544,0,H)
   for(let i=0;i<16;i++){
     const t=PI*i/8,A=.404*sin(t),B=.404*cos(t)
     box(q,'oak',X,y+.458+B,z-.162+A,.058,.057,.154,i%2?wood:walnut,t)
     rod(q,[X,y+.458,z-.162],[X,y+.458+B,z-.162+A],.013,'oak',wood)
   }
   box(q,'oak',x+.414*a,y+.723,z+.035,.068,.087,2.491,wood,.037)
   box(q,'oak',x+.437*a,y+.387,z+.735,.063,.741,.078,walnut,.053)
   for(const b of [-1,1]){
      box(q,'oak',x+.468*a,y+.917,z-.181+.841*b,.082,.497,.091,walnut)
      box(q,'zinc',x+.468*a,y+1.058,z-.181+.841*b,.088,.055,.101,gilt)
   }
   for(let i=0;i<5;i++)draw(q,'tube','jute',x+.415*a,y+.682,z+1.117+i*.027,.047,.025,.046,rope,H)
 }
 draw(q,'tube','steel',x,y+.458,z-.162,.047,1.236,.047,iron,0,0,H)
 for(let j=0;j<12;j++)box(q,'oak',x,y+.763,z-1.021+.151*j,1.009,.056,.148,wood)
 if(tea){
   if(!urn){
     const path=[[.007,0],[.194,0],[.201,.014],[.205,.046],[.211,.327],[.196,.397],[.153,.439],[.15,.484],[.021,.487]]
     urn=new T.LatheGeometry(path.map(([r,y])=>new T.Vector2(r,y)),26)
     urn.name='茶攤 · 銅壺'
   }
   const X=x+.069,Z=z-.498,Y=y+.793
   draw(q,urn,'zinc',X,Y,Z,1,1,1,gilt)
   draw(q,'rim','oak',X,Y+.459,Z,.249,.223,.191,walnut)
   for(const h of [.071,.304,.421,.481])draw(q,'rim','zinc',X,Y+h,Z,h>.389?.164:.211,h>.389?.164:.211,.078,gilt,H)
   draw(q,'round','oak',X,Y+.51,Z,.042,.039,.042,walnut)
   rod(q,[X-.166,Y+.161,Z],[X-.313,Y+.351,Z],.039,'zinc',gilt)
   rod(q,[X-.313,Y+.351,Z],[X-.377,Y+.361,Z],.033,'zinc',gilt)
   for(let j=0;j<6;j++){
     const X=x+.229*(j%3-1),Z=z+.108+.241*~~(j/3)
     draw(q,'conic','ceramic',X,Y+.066,Z,.073,.119,.072,0xe0d6bc,PI)
     draw(q,'rim','ceramic',X,Y+.128,Z,.072,.072,.051,0x3e5a6b,H)
     draw(q,'tube','ceramic',X,Y+.131,Z,.058,.003,.058,0x71432b)
   }
 }else{
   for(let j=0;j<3;j++){
     const Z=z+.521*(j-1)-.176
     for(let s of [-1,1]){
       const X=x+s*.228,n=4+~~(rand()*5)
       const shade=[0x744a3b,0x374653,0x7f664c,0x464b3e][~~(rand()*4)]
       for(let i=0;i<n;i++){
         const R=rand()*.064
         box(q,'paper',X,y+.816+.046*i,Z,.371,.044,.421,j%2?0xe7cf9e:0xcbb188,0,R)
         box(q,'linen',X,y+.839+.046*i,Z,.382,.009,.436,shade,0,R)
         box(q,'linen',X+.181*s,y+.817+.046*i,Z,.016,.048,.422,shade,0,R)
       }
       for(let k of [-1,1])box(q,'jute',X,y+.799+.046*n,Z+.116*k,.401,.014,.014,rope)
     }
   }
 }
}
function reel(w,x,z,kind){
 const {draw,rod,box,stock}=w
 const hose=kind==='fire'
 const q=stock(hose?'hose33':'cableReel33',x,z,1.646,1.083,1.327,'steel',1.116)
 const y=q.box.min.y
 for(let s of [-1,1]){
   const X=x+.637*s
   box(q,'oak',X,y+.114,z,.216,.216,1.049,walnut)
   for(let a of [-1,1])rod(q,[X,y+.151,z+a*.418],[X,y+.83,z],.091,'zinc',iron,true)
   draw(q,'tube','zinc',X,y+.753,z,.112,.336,.118,iron,0,0,H)
   draw(q,'tube','oak',x+.498*s,y+.753,z,.486,.052,.486,0x8a6a51,0,0,H)
   draw(q,'rim','zinc',x+.498*s,y+.753,z,.471,.471,.497,iron,0,H)
   for(let j=0;j<8;j++){
      const a=PI*j/4
      rod(q,[x+.538*s,y+.753,z],[x+.538*s,y+.753+.43*cos(a),z+.43*sin(a)],.023,'zinc',iron,true)
   }
 }
 for(let j=0;j<15;j++){
    const X=x+(j-7)*.061
    const r=.391+.018*sin(j*.984)
    draw(q,'rim',hose?'linen':'wire',X,y+.753,z,r,r,.413,hose?0xb99872:0x5a4a39,0,H)
 }
 if(hose){
    draw(q,'tube','zinc',x,y+.138,z+.302,.076,.649,.071,gilt,0,.071,H)
    draw(q,'conic','zinc',x-.392,y+.138,z+.302,.078,.286,.079,gilt,0,.071,H)
 }
}
function press(w,x,z,cable=false){
 const {box,rod,stock,draw}=w
 const q=stock(cable?'motorBed33':'fittingBed33',x,z,1.827,1.246,1.459,'steel',1.298)
 const y=q.box.min.y,col=cable?0x415751:0x555144
 box(q,'slate',x,y+.129,z,1.814,.279,1.214,0x96836a)
 for(const a of [-1,1]){
    const X=x+.609*a
    box(q,'zinc',X,y+.556,z,.124,.589,.389,col)
    for(let b of [-1,1]){
       const Z=z+b*.476
       rod(q,[X,y+.329,Z],[X,y+.818,z],.082,'zinc',col,true)
       box(q,'zinc',X,y+.298,Z,.212,.071,.198,iron)
       draw(q,'tube','steel',X,y+.368,Z,.039,.144,.039,gilt)
    }
    draw(q,'rim','zinc',X,y+.841,z,.507,.508,.564,iron,0,H)
    draw(q,'tube','zinc',X,y+.841,z,.124,.267,.138,iron,0,0,H)
    for(let j=0;j<7;j++){
       const a=2*PI*j/7
       rod(q,[X,y+.841,z],[X,y+.841+.491*sin(a),z+.491*cos(a)],.036,'zinc',col)
    }
 }
 draw(q,'tube','zinc',x,y+.841,z,.374,.889,.368,col,0,0,H)
 for(let j=0;j<11;j++)draw(q,'tube','zinc',x+(j-5)*.081,y+.841,z,.418,.021,.414,0x7d7868,0,0,H)
 draw(q,'tube','steel',x,y+.841,z,.084,1.796,.083,iron,0,0,H)
}
function notice(w,x,z,label,line){
 const {stock,box,rod,draw,sign}=w
 const q=stock('intakeBoard33',x,z,2.31,.534,2.263)
 const y=q.box.min.y
 for(const a of [-1,1]){
   const X=x+1.014*a
   box(q,'oak',X,y+1.096,z,.106,2.211,.129,walnut)
   box(q,'slate',X,y+.167,z,.312,.343,.513,0x978776)
   for(let d of [-1,1])rod(q,[X,y+.642,z],[X,y+.262,z+d*.24],.051,'oak',wood,true)
 }
 box(q,'oak',x,y+1.998,z,2.291,.136,.511,wood)
 for(let j=0;j<9;j++)box(q,'oak',x,y+.878+j*.128,z,2.092,.123,.081,j%2?0x876745:0x754f35)
 for(let a of [-1,1]){
   sign(q,x,y+1.611,z+a*.081,a===1?0:PI,label,line,1.471)
   for(let i=-2;i<=2;i++){
     const X=x+i*.371
     box(q,'paper',X,y+1.078,z+.047*a,.29,.391,.012,i%2?0xe0d0af:0xdac097,0,0,.042*sin(i))
     for(let j=0;j<5;j++)box(q,'oak',X,y+1.179-.038*j,z+.056*a,.164-.083*(j%3===2),.008,.007,0x705035)
     draw(q,'tube','zinc',X,y+1.247,z+.061*a,.011,.021,.011,iron,H)
   }
 }
}
const fronts=new Map()
// A fictional local newspaper for the existing newsagent's rack. The
// masthead reads right to left, columns top to bottom. Both sheets are
// original scenery. No photograph, report or historic page is reproduced.
function bulletin(index){
 if(fronts.has(index))return fronts.get(index)
 const random=rng(19337+index)
 const tex=texture(672,902,(c,W,D)=>{
   c.fillStyle=index?'#dbd0b5':'#d0c5ac';c.fillRect(0,0,W,D)
   c.textBaseline='middle';c.textAlign='center'
   c.strokeStyle=c.fillStyle='#322f29';c.lineWidth=3;c.strokeRect(19,21,W-38,D-42)
   c.font='bold 103px SimSun,STSong,serif'
   c.fillText('報 日 門 津',W*.5,98,W-88)
   c.fillRect(31,174,W-62,7);c.fillRect(32,189,W-64,3)
   const column=(text,x,y,size)=>{
     c.font='bold '+size+'px SimSun,STSong,serif'
     for(const [j,ch]of Array.from(text).entries())c.fillText(ch,x,y+j*size*1.077)
   }
   column(index?'河岸街坊告白':'本埠往來消息',575,268,72)
   column(index?'代尋寄存行李':'請各戶節省用水',488,246,45)
   c.fillRect(451,208,3,633)
   for(let i=0;i<18;i++){
     const x=427-i*22
     if(i%6===0)c.fillRect(x+12,207,2,653)
     for(let j=0;j<32;j++){
       const y=219+j*20
       if(index&&i>=7&&i<=16&&j>=4&&j<=13)continue
       if(random()<.12)continue
       for(let t=0;t<4;t++){
         c.fillRect(x-6,y+t*4,6+random()*8,1.8)
         c.fillRect(x-6+random()*12,y,1.7,5+random()*9)
       }
     }
   }
   if(index){
     c.strokeRect(68,292,215,205)
     column('寄存',223,352,61);column('啟事',139,352,61)
   }
   for(let j=0;j<9400;j++){
      c.fillStyle=j%3?'#bda47914':'#4741391d'
      c.fillRect(random()*W,random()*D,random()*17,random()*3)
   }
 },false)
 const m=new T.MeshStandardMaterial({map:tex,roughness:.961})
 m.name='津門日報 · 舊報樣張'
 fronts.set(index,m);return m
}
function newsstand(w){
 const {box,draw,sign}=w
 const item=w.stats.stock.find(o=>o.key==='supply27'&&o.x<0&&o.z<-10)
 if(!item)return
 const {q}=item,X=q.box.max.x,Z=q.Z,y=q.box.min.y
 box(q,'oak',X+.013,y+1.057,Z,.042,1.389,.996,walnut)
 for(const j of [-1,1]){
   const z=Z+.238*j
   box(q,'paper',X+.048,y+1.181,z,.031,.594,.424,0xb7a68c)
   draw(q,'plane',bulletin(j<0?1:0),X+.067,y+1.182,z,.424,.593,1,0xf9e9c9,0,H)
   box(q,'zinc',X+.074,y+1.478,z,.016,.046,.091,iron)
   for(let i=0;i<4;i++){
     const Y=y+.542+i*.077
     draw(q,'tube','paper',X+.109,Y,z,.043,.425,.042,i%2?0xb7b09c:0xc4b58f,H)
     for(const s of [-1,1])draw(q,'tube','jute',X+.109,Y,z+s*.103,.044,.017,.044,rope,H)
   }
 }
 box(q,'oak',X+.094,y+.474,Z,.217,.068,.969,wood)
 for(const j of [-1,1])box(q,'oak',X+.078,y+1.032,Z+.486*j,.117,1.227,.055,wood)
 sign(q,X+.081,y+1.666,Z,H,'書報零售','津　門',.893)
 w.site.newsstand33=q
}
function courtyard(w){
 const {place}=w
 notice(w,-4.598,14.186,'還書','憑 條 領 取')
 notice(w,5.287,14.663,'收發','來 信 暫 存')
 barrow(w,-22.544,12.713,true)
 barrow(w,21.714,13.17,false)
 barrow(w,-11.972,4.301,false)
 barrow(w,11.721,-28.147,false)
 const rock=cutStone29()
 // Gate aprons and a winter school yard. Worn granite runs right up
 // to the door. No combat kit or damaged barricades in the handover.
 for(let j=-4;j<=4;j++)for(let i=-5;i<=5;i++){
   w.box(null,rock,i*.831,-.021,13.217+j*.657,.821,.069,.644,(i+j)%3?0x8f877a:0xa39684)
 }
 for(const a of [-1,1]){
   place('bench29',a*23.853,16.822,PI,1)
   place('roadster27',a*25.958,13.498,.092*a,.944)
   place('portage27',a*23.393,9.624,.133,.903)
   place('books27',a*20.816,9.749,.041,.994)
 }
}
function markets(w,list){
 for(const [name,x,z,a=0,s=1] of list)w.place(name,x,z,a,s,{rad:.601})
}
export function streetGoods33(w){
 const name=w.site.place
 if(name==='hai22'){
   reel(w,13.822,-6.973,'fire')
   reel(w,4.349,-29.115,'fire')
   notice(w,-4.711,13.343,'領物','憑 據 辦 理')
   barrow(w,4.113,14.84,false)
   markets(w,[
     ['portage27',-3.725,7.949,.026,.832],
     ['casks27',-4.321,10.688,.159,.943],
     ['roadster27',-4.417,16.197,.259,.88],
     ['cases29',2.233,4.874,.241,.876],
     ['balance29',12.332,7.492,.066,.983],
     ['portage27',17.986,14.541,.118,.953],
     ['traps28',-17.739,14.267,.112,.928],
     ['cases29',-13.697,7.088,.341,.88],
     ['fishrack27',17.863,4.413,H,.871],
     ['casks27',-17.797,1.221,.206,.87],
     ['marline27',3.341,-2.556,.191,.977],
     ['portage27',17.738,-3.674,.061,.867],
     ['bales28',4.162,-7.414,.084,.851],
     ['supply27',-17.57,-12.388,H,.938],
     ['reelcart28',-4.582,-18.432,.157,.954],
     ['tooljack29',3.525,-16.638,.014,.991],
     ['cases29',-2.722,-20.701,.048,.921],
     ['barrow27',17.739,-19.846,.085,.913],
     ['traps28',-17.592,-24.353,.093,.859],
     ['casks27',5.789,-22.717,.201,.81],
     ['bales28',17.584,-27.086,-.041,.932],
     ['creel28',17.651,-13.302,H,.845],
     ['portage27',-5.376,-29.973,.087,.965],
     ['casks27',10.824,-31.736,.066,.928],
     ['marline27',-14.946,-31.616,.021,.962],
     ['traps28',20.682,-31.47,.187,.975],
     ['paddy27',-21.993,-31.698,.034,.786],
     ['roadster27',5.31,11.279,H,.902]
   ])
   newsstand(w)
 }else if(name==='west22'){
   press(w,4.003,13.637,true)
   reel(w,-4.287,14.348,'wire')
   notice(w,20.897,14.937,'名冊','夜 班 登 記')
   press(w,24.846,11.384,false)
   reel(w,24.757,15.479,'wire')
   markets(w,[
     ['supply27',-17.721,14.847,H,.881],
     ['bench29',20.332,13.338,.017,.941],
     ['casks27',21.468,9.313,.118,.916],
     ['motors27',17.531,5.875,H,.946],
     ['cases29',-17.173,7.586,.098,.946],
     ['bales28',-3.514,11.964,.035,.867],
     ['wheelsmith29',3.369,11.268,-.151,.864],
     ['reelcart28',-5.096,2.386,H,.84],
     ['tooljack29',5.991,3.784,.109,1],
     ['stockwheels29',-2.883,-1.973,.018,.938],
     ['fitter28',-17.538,-3.884,H,.87],
     ['bales28',17.953,-1.661,.157,.827],
     ['supply27',-3.243,-6.66,.028,.926],
     ['tooljack29',4.437,-7.833,.096,.933],
     ['casks27',-17.16,-12.696,.116,.868],
     ['motors27',17.942,-19.098,H,.846],
     ['reelcart28',5.73,-12.106,.064,.913],
     ['cases29',-4.983,-14.119,.117,.816],
     ['rolls28',4.339,-17.521,.018,.897],
     ['lathe27',17.586,-26.681,H,.924],
     ['platform27',-4.017,-22.939,.054,.824],
     ['paddy27',14.041,10.732,.026,.762],
     ['cases29',5.122,-28.519,.118,.883]
   ])
 }else{
   courtyard(w)
   markets(w,[
     ['roster27',-2.753,9.933,-.017,.906],
     ['lesson27',-3.365,7.439,.063,.987],
     ['portage27',3.58,10.985,.142,.893],
     ['bench29',5.358,17.336,.026,1],
     ['bench29',-4.856,17.366,.041,1],
     ['books27',-10.013,6.732,.086,.981],
     ['cases29',-13.739,7.353,.218,.921],
     ['bales28',-13.861,1.483,.094,.793],
     ['kettle27',5.293,2.033,.043,.884],
     ['books27',-2.812,1.718,.184,.834],
     ['lesson27',-17.54,4.647,H,.935],
     ['roadster27',17.668,6.252,H,.93],
     ['creel28',-17.621,-5.877,H,.925],
     ['rolls28',17.936,-4.271,H,.879],
     ['cases29',-6.229,-7.019,.111,.92],
     ['paddy27',5.966,-14.078,.071,.845],
     ['portage27',-5.572,-13.857,.074,.866],
     ['books27',17.563,-16.992,H,.903],
     ['bench29',-17.645,-19.914,H,.907],
     ['lesson27',-3.671,-23.428,.183,.872],
     ['paddy27',-11.782,-29.041,.041,.891],
     ['portage27',-4.074,-30.836,.171,.924],
     ['roadster27',5.51,-31.102,H,.873],
     ['jinrickshaw27',18.709,-31.446,.025,.941],
     ['cases29',-17.732,-30.142,-.071,.832]
   ])
 }
}
