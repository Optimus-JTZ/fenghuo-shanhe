import * as T from '../vendor/three.module.js'
import {texture} from './materials.js'
const {cos,sin,PI,min,max}=Math,H=PI/2
const brass=0xb39663,iron=0x635d51,oak=0x885b35
let mark
function initials(){
  if(mark)return mark
  return mark=new T.MeshStandardMaterial({roughness:.932,map:texture(192,192,(g,W,h)=>{
    g.fillStyle='#995a35';g.fillRect(0,0,W,h)
    g.strokeStyle='#70432a';g.lineWidth=8;g.strokeRect(5,7,181,177)
    g.translate(94,104);g.rotate(-.112);g.font='bold 152px KaiTi,SimSun,serif'
    g.textAlign='center';g.textBaseline='middle'
    g.fillStyle='#cf8c56';g.fillText('宋',2,5);g.fillStyle='#41230f';g.fillText('宋',0,0)
    for(let j=0;j<660;j++){
      g.fillStyle=j%2?'#51291631':'#f2ba942b'
      g.fillRect(96+95*sin(3.9121*j),96+96*cos(.853*j),1+j%7,1+j%4)
    }
  },false)})
}
// Stocking, inspection and transport all use the same distorted seal.
// The brick is art on its supporting bench or stack, never left midair.
export function seal30(draw,q,x,y,z,a=0){
  draw('box','brick',x,y,z,.328,.169,.186,0xb76f43,q,0,a)
  draw('plane',initials(),x+sin(a)*.0943,y,z+cos(a)*.0943,.132,.134,1,0xffffff,q,0,a)
}
export function craft30(k){
  const {p,element,box,draw,rad,rod,attach,site}=k
  function unit(name,x,z,w,h,d,mat='oak'){
    const q=element('furniture',x,.038+h*.5,z,w,h,d,mat,mat==='brick'?0x9d5e38:oak,
      {strength:mat==='brick'?1.391:.823,invisible:true})
    q.model=name;p.furniture.push(q)
    return q
  }
  function table(q,x,z,w,h,d){
    for(const s of [-1,1]){
      for(const b of [-1,1]){
        box('oak',x+s*(w*.5-.107),h*.5,z+b*(d*.5-.093),.084,h-.018,.086,oak,q)
        box('zinc',x+s*(w*.5-.107),.151,z+b*(d*.5-.093),.092,.066,.093,iron,q)
      }
      box('oak',x,.242,z+s*(d*.5-.093),w-.135,.084,.052,0x805639,q)
      box('oak',x+s*(w*.5-.107),h-.139,z,.082,.129,d-.057,oak,q)
      rod(q,[x+s*(w*.5-.117),.312,z+d*.5-.157],[x+s*(w*.5-.424),h-.157,z+d*.5-.15],.059,'oak',0x724528)
    }
    for(let j=-2;j<=2;j++){
      box('oak',x,h-.041,z+j*d*.2,w,.082,d*.2-.004,j%3?0x97683e:0x91613a,q)
      for(const s of [-1,1])draw('tube','zinc',x+s*(w*.5-.109),h,z+j*d*.2,.013,.007,.013,iron,q)
    }
  }
  function lamp(x,z){
    const q=unit('lampTable30',x,z,1.924,1.566,.819)
    table(q,x,z,1.914,.813,.814)
    seal30(draw,q,x-.16,.897,z+.242,-.088)
    attach(q,'shiftbook29',x-.59,.816,z+.021,.12,.987)
    attach(q,'bowl29',x-.152,.816,z-.175,.213,.822,0xe2dec2)
    for(let j=0;j<2;j++){
      const X=x+.198+j*.446,Z=z-.091+.162*j
      draw('tube','zinc',X,.893,Z,.151,.158,.151,brass,q)
      draw('conic','zinc',X,.984,Z,.159,.052,.157,iron,q)
      draw('round','glass',X,1.143,Z,.119,.159,.118,0xb3aa8a,q)
      if(j===0)draw('round','shine',X,1.099,Z,.037,.068,.034,0xe6af88,q)
      else draw('tube','oak',X,1.029,Z,.013,.041,.013,0x211711,q)
      for(const h of [.874,.956,1.278])draw('rim','steel',X,h,Z,.15,.154,.12,brass,q,H)
      for(const a of [-1,1]){
        rod(q,[X+.149*a,.958,Z],[X+.141*a,1.28,Z],.014,'zinc',iron,true)
        rod(q,[X+.141*a,1.28,Z],[X+.086*a,1.458,Z],.008,'wire',brass,true)
      }
      draw('conic','steel',X,1.319,Z,.169,.104,.169,iron,q)
      draw('tube','zinc',X,1.398,Z,.093,.087,.092,brass,q)
      draw('rim','zinc',X,1.46,Z,.097,.106,.103,brass,q)
      for(let i=0;i<10;i++){
        const a=i*PI*.2
        draw('tube','wire',X+.091*sin(a),1.409,Z+.091*cos(a),.008,.016,.008,0x382619,q,H,a)
      }
    }
    return q
  }
  function fired(x,z,rows=3,columns=5){
    const flank=.076+.172*columns
    const q=unit('dryingForms30',x,z,2*flank+.11,rows*.417+.147,.801)
    for(const a of [-1,1])for(const b of [-1,1]){
      box('oak',x+a*flank,q.Y,z+b*.343,.081,q.H,.072,0x75472a,q)
      box('zinc',x+a*flank,q.Y*1.716,z+b*.343,.087,.138,.083,iron,q)
    }
    for(let j=0;j<=rows;j++){
      const y=.119+j*.417
      box('oak',x,y,z,2*flank+.038,.061,.622,oak,q)
      if(j===rows)break
      for(let i=0;i<columns;i++)for(let a=0;a<2;a++){
        if(j===rows-1&&a&&i>1)continue
        const X=x+(i-(columns-1)*.5)*.344,Y=y+.118+a*.181
        if(!a&&j===rows-1&&i===2)seal30(draw,q,X,Y,z+.216)
        else box('brick',X,Y,z+.176,.334,.17,.26,[0xa25e3a,0x9b593a,0xb27953,0xb16943][~~(rad()*4)],q)
        box('brick',X,Y,z-.119,.334,.17,.29,0x985735,q)
      }
    }
    for(const a of [-1,1])rod(q,[x+a*flank,.169,z-.373],[x-a*flank,q.H-.106,z-.373],.058,'oak',0x653f27)
    return q
  }
  function vat(x,z,slip){
    const q=unit(slip?'clayTrough30':'indigoVat30',x,z,1.327,.99,1.33)
    draw('tube','oak',x,.459,z,.572,.821,.567,0x523d26,q)
    const N=26
    for(let i=0;i<N;i++){
      const a=2*PI*i/N
      box('oak',x+.597*sin(a),.489,z+.597*cos(a),.136,.89+rad()*.021,.055,i%3?0x956942:0x775034,q,.061,a)
    }
    for(const h of [.117,.294,.776,.867])draw('tube','zinc',x,h,z,.634+.026*h,.049,.634+.026*h,iron,q)
    draw('tube','ceramic',x,.881,z,.587,.026,.587,slip?0x875637:0x17273a,q)
    for(let i=0;i<26;i++){
      const a=i*.979,b=rad()*.43,r=.023+rad()*.104
      draw('chip',slip?'brick':'linen',x+b*cos(a),.898,z+b*sin(a),r,.015+rad()*.031,r*.61,slip?0xb5865f:0x335680,q,0,a)
    }
    rod(q,[x-.132,.877,z+.165],[x+.41,1.614,z-.388],.042,'oak',oak,true)
    return q
  }
  function bin(x,z){
    const q=unit('coalHopper30',x,z,1.301,1.27,2.53)
    for(const b of [-1,1]){
      for(let i=0;i<4;i++)box('oak',x+b*.601,.176+i*.24,z,.074,.225,2.412,i%2?0x634231:0x7c5337,q)
      for(let i=0;i<3;i++)box('oak',x+b*.566,.644,z+(i-1)*1.207,.098,1.227,.094,0x6c4b32,q)
      for(let j=0;j<4;j++)box('oak',x,.159+j*.217,z+b*1.161,1.109,.201,.076,0x725034,q)
      rod(q,[x+b*.635,.132,z-1.032],[x+b*.635,.941,z+.99],.061,'zinc',iron)
    }
    box('slate',x,.494,z,1.114,.819,2.27,0x29221d,q)
    for(let i=0;i<126;i++){
      const X=rad()-.5,Z=rad()*2.136-1.068
      const h=.902+.32*max(0,1-X*X*3-Z*Z*.95),R=.056+.097*rad()
      draw('chip','slate',x+X,h,z+Z,R,R*.726,R*1.105,i%3?0x343034:0x211f1e,q,rad(),rad()*5)
    }
    return q
  }
  function rope(x,z){
    // Twisted groups converge through the travelling former. Three
    // independent pulley heads and the crank share a timber trestle.
    const q=unit('ropewalk30',x,z,2.979,1.57,1.083)
    for(const a of [-1,1]){
      const X=x+a*1.221
      for(const b of [-1,1]){
        rod(q,[X,.045,z+b*.461],[X,1.392,z+b*.081],.11,'oak',oak)
        box('oak',X,.138,z+b*.437,.151,.07,.134,0x64452f,q)
      }
      box('oak',X,1.174,z,.148,.487,.494,0x71472d,q)
      box('oak',x,.388,z+a*.338,2.73,.095,.11,oak,q)
      draw('tube','zinc',X,1.199,z,.046,.427,.046,brass,q,0,0,H)
      draw('rim','oak',X+a*.146,1.199,z,.265,.265,.265,oak,q,0,H)
      for(let i=0;i<7;i++){
        const v=i*PI*2/7
        rod(q,[X+a*.146,1.199,z],[X+a*.146,1.199+.26*sin(v),z+.26*cos(v)],.029,'oak',oak)
      }
    }
    for(let i=0;i<3;i++){
      const u=PI*i*2/3
      rod(q,[x-1.136,1.197+.139*sin(u),z+.139*cos(u)],[x+.428,1.177,z],.015,'oak',0xbd9760,true)
      let A=[x+.428,1.177+.014*sin(u),z+.014*cos(u)]
      for(let j=1;j<=28;j++){
        const b=u+j*.861,B=[x+.428+.721*j/28,1.177+.014*sin(b),z+.014*cos(b)]
        rod(q,A,B,.011,'oak',i?0xb08d5e:0x987045,true);A=B
      }
    }
    box('oak',x+.418,.782,z,.114,.917,.093,0x795337,q)
    draw('conic','oak',x+.419,1.178,z,.075,.17,.075,0xc4985d,q,0,0,H)
    for(let j=0;j<7;j++)draw('rim','oak',x-.736,.071+j*.042,z,.238,.243,.232,0x9d7a47,q,H)
    return q
  }
  return {lamp,vat,fired,bin,rope}
}
