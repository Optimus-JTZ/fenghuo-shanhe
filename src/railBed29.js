import {rng} from './materials.js'
import {scans} from './props.js'
const {abs,sin,cos,min,max,PI}=Math,H=PI/2
// Rail heads are 70 mm wide. 1.505 m between centre lines leaves
// 1.435 m between their gauge faces. Ties / chairs / rail / fishplates.
export const railAxis29=.7525
const stops=[-35.28,15.84]
export function track29(k,x){
 const {m,box,put,tube,chip,wood,shadow}=k
 const rand=rng(991729+157*x)
 const centre=x===0
 const first=centre?-61:-49,last=centre?50:22
 const iron=0x6c5343,side=0x90705b
 // Consume the legacy sleeper sequence even where a stub track ends early.
 const ties=Array.from({length:79},()=>wood())
 const tint=()=>ties[Math.floor(rand()*ties.length)]
 const start=.72*first-.131,stop=.72*last+.131
 for(let i=first;i<=last;i++){
    const z=.72*i
    box(m.wood,x,-.013,z,2.472,.12,.207,0,.017*sin(i),0,ties[55+i]??tint())
    for(const d of [-1,1]){
      const X=x+d*railAxis29
      box(m.iron,X,.048,z,.268,.031,.154,0,0,0,iron)
      for(const c of [-1,1]){
        box(m.iron,X+.086*c,.069,z-.017*c,.061,.023,.073,.096*c,0,.116*c,0x927359)
        tube(m.iron,X+.104*c,.082,z-.023*c,.018,.027,.018,0,0,.073*c,0x89694d)
      }
    }
    for(let n=0;n<(centre?11:7);n++){
       const a=(n%2?1:-1)*(rand()<.6?.943+rand()*.689:rand()*1.337),b=z+.32*(rand()-.5)*2
       if(abs(abs(a)-railAxis29)<.111||abs(b-z)<.132&&abs(a)<1.248)continue
       const size=.012+rand()**1.77*.031
       put(chip,m.rubble,x+a,.006+rand()*.013,b,size,(.41+rand()*.306)*size,size*1.147,rand()*H,rand()*PI,rand()*1.18,n%3?0x8d7f6e:0x746e67)
    }
 }
 for(const d of [-1,1]){
    const X=x+d*railAxis29,n=Math.ceil((stop-start)/8),L=(stop-start)/n
    for(let i=0;i<n;i++){
      const z=start+(i+.5)*L
      box(m.iron,X,.068,z,.139,.015,L-.009,0,0,0,side)
      box(m.iron,X,.093,z,.025,.051,L-.009,0,0,0,iron)
      box(m.iron,X,.123,z,.07,.03,L-.009,0,0,0,0xb69374)
      box(m.metal,X,.139,z,.047,.004,L-.009,0,0,0,0xdcd3bb)
      if(i+1<n)for(const s of [-1,1]){
        const Z=z+.5*L
        box(m.iron,X+.023*s,.093,Z,.021,.046,.652,0,0,0,0x734e3c)
        for(const v of [-.243,-.089,.089,.243])tube(m.iron,X+.039*s,.093,Z+v,.009,.027,.009,0,0,H,0xb29577)
      }
    }
 }
 const cross=centre?[-23.04,-7.92,7.2,18.72]:[2.88,11.52]
 for(const z of cross){
    for(const s of [-1,1])for(let j=0;j<6;j++){
       const inside=j<3
       const a=inside?.111+.222*j:.942+.242*(j-3)
       box(m.wood,x+s*a,inside?.085:.082-(j-3)*.019,z,inside?.218:.238,.075,2.356,0,0,inside?0:-.123*s,tint())
       for(const b of [-.729,.729])tube(m.iron,x+s*a,inside?.128:.125-(j-3)*.019,z+b,.015,.013,.015,0,0,0,iron)
    }
 }
}
export function stopblocks29({site,ctx,box,rod,draw}){
 for(const x of [-12,12])for(const end of stops){
    const s=Math.sign(end),z=end-.937*s
    const pivot=ctx.addPart(ctx.rect(x,.034,z,2.469,1.288,1.691),'iron','steel',0x5a5044,1.93)
    pivot.model='stopblock29'
    for(const sign of [-1,1]){
      const X=x+sign*railAxis29
      const at=[X,1.169,z-s*.291]
      for(const v of [-.746,.771]){
        const to=[X,.136,z+s*v]
        rod(pivot,to,at,.122,'zinc',0x635344,true)
        box(pivot,'zinc',X,.189,to[2],.233,.122,.294,0x775544)
      }
      box(pivot,'zinc',X,.888,z-.331*s,.211,.471,.123,0x715645)
      draw(pivot,'tube','zinc',X,1.134,z-.492*s,.132,.228,.132,0xb09676,H)
      draw(pivot,'tube','steel',X,1.134,z-.626*s,.183,.062,.183,0x72675b,H)
    }
    box(pivot,'oak',x,1.142,z-.285*s,2.469,.351,.204,0xb7a584)
    for(let j=-3;j<=3;j++)box(pivot,'oak',x+.342*j,1.148,z-.398*s,.168,.334,.033,j%2?0xa5482e:0xe1d4af,0,0,.112*s)
    ctx.claim.push([x,z,1.351,.859])
 }
}
// The sleeper pattern controls compaction and streaks of grease along the
// lengths of the rails. Weathered dirt returns beyond the buffer stops.
export function ballast29(site,m){
 if(site.place!=='rail18')return
 const previous=m.onBeforeCompile
 m.customProgramCacheKey=()=> 'washed-gravel-29'
 m.onBeforeCompile=function(s,gl){
   previous.call(this,s,gl)
   s.uniforms.ballast29={value:scans.ballast29_Diffuse}
   s.fragmentShader='uniform sampler2D ballast29;\n'+s.fragmentShader
     .replace('float height27=',`
       float branch29=abs(abs(u22.x)-12.);
       float turnout29=1.-smoothstep(15.94,17.11,u22.y);
       turnout29*=smoothstep(-36.39,-35.19,u22.y);
       float rail29=min(abs(u22.x),branch29+3.*(1.-turnout29));
       float core29=1.-smoothstep(1.31,1.799,rail29+.308*(low27-.421)+.128*grit);
       vec3 gravel29=texture2D(ballast29,u22*.867+.074*dust27.gb).rgb;
       float pitch29=abs(fract(.5+u22.y/.72)-.5)*.72;
       float sleeper29=(1.-smoothstep(.081,.186,pitch29))*(1.-smoothstep(1.22,1.296,rail29));
       float oil29=1.-smoothstep(.012,.249,abs(rail29-.7525));
       float tread29=.469*sleeper29+.147*oil29+.121*(1.-smoothstep(.14,.505,rail29))+.127*moist27;
       vec3 bed29=gravel29*(.86+.48*high27+.339*grit+.173*knocked27)*vec3(1.06,.934,.841);
       bed29*=max(.213,1.-tread29)*(1.-.851*shade27.r);
       diffuseColor.rgb=mix(diffuseColor.rgb*vec3(1.119,.91,.761),bed29,core29);
       float height27=`)
     .replace('#include <normal_fragment_maps>',`
       height27=mix(height27,.022*sqrt(max(.0,grit27(gravel29)))+.004*grit-.002*sleeper29,core29);
       #include <normal_fragment_maps>`)
 }
}
