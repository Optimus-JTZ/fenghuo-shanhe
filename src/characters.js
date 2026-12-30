import * as T from '../vendor/three.module.js';
import {detailEar,helmetDetail,thumbDetails,dressCuff,waistKit,shoulderRoll} from './fieldDetail15.js'
import {scans} from './props.js';
import {registerSupport16} from './contact16.js'
import {removeDetail26} from './sculpt.js'
import {workKit27} from './hands27.js'
import {apron27,coiffure27} from './wardrobe27.js'
import {softCap16,dyedCoat16} from './fieldCap16.js'
import {fitHand16,fitting16,gunMetal16} from './fit16.js'
import {sling16} from './sling16.js'
import {scalarMap14} from './scalars14.js'
import {skinRig,fittedHead,animateFace} from './sculpt.js';
import {identity,dyedUniform} from './identity08.js'
import {features} from './cast12.js'
import {performer} from './performance.js';
import {fitBayonet} from './bayonet11.js'
import {tunic as drapedTunic,tube as tailoredLimb,joint as clothJoint} from './tailoring.js';
import {campaignPack,shapeUniform} from './uniform14.js'

  // Beyond the detailed strap band, keep a short recessed bridge behind
  // the collar even though ears and their dynamic neck are not submitted.
  if(scans.cast&&!close)b.loft(skin,[0,.51,.01],[
    [0,.056,.051,0,.41],[.031,.053,.043,.003,.46],
    [.052,.046,.041,.008,.52],[.072,.034,.032,.014,.48]
  ],13)
// Units in metres. A character faces +Z, with the rifle on the -X shoulder.
// Parts are built once per variation; each articulated segment is a single draw.
const pi = Math.PI, { sin, cos, sqrt, abs, max, min } = Math;
const V = T.Vector3, Y = new V(0, 1, 0);
const sides = [-1, 1], variants = new Map();
const dark = 0x26221f, brass = 0xb19262, steel = 0x454449;
const leather = 0x473027, seam = 0x362a24, canvas = 0x887b60;
const toZ = [pi / 2, 0, 0], toX = [0, 0, -pi / 2];

function randomSource(seed) {
  return () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
}

function fieldMaterial() {
  const size = 512, texels = new Uint8Array(size * size * 4), relief = new Uint8Array(texels.length);
  const pores = new Uint8Array(texels.length), paint=new Uint8Array(texels.length);
  const oxide=new Uint8Array(texels.length), hammered=new Uint8Array(texels.length);
  const rand = randomSource(87);
  const samples = Float32Array.from({length:size*size}, rand);
  const noise = (x,y,p) => {
    x/=p; y/=p;
    const a=Math.floor(x), b=Math.floor(y), n=size/p;
    const s=x-a, t=y-b;
    const val=(u,v)=>samples[((v+n)%n)*size+(u+n)%n];
    return (1-t)*((1-s)*val(a,b)+s*val(a+1,b))+t*((1-s)*val(a,b+1)+s*val(a+1,b+1));
  };
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const grain=rand()+rand()-1, thread=sin((x+y)*pi/2+grain*1.4);
      const cloud=.47*noise(x,y,64)+.27*noise(x,y,32)+.15*noise(x,y,8)+.11*noise(x,y,2);
      const dirt=max(0,cloud+.085*grain-.523)*2.18;
      const fleck=rand()>.989?rand():0;
      const weave=thread*.45+sin(pi*x/2)*cos(pi*y/2)*.55+sin(pi*(2*x+y)/4)*.25;
      const scuff=noise(x+y*.12,y,16)*.43+.29*noise(x,y,4)+grain*.27+.28*cloud;
      const pigment=max(0,scuff-.61);
      const v=max(46,min(255,231+grain*62+39*weave-16*cloud-dirt*162-102*fleck));
      texels.set([min(255,v+68*pigment),max(0,v-37*dirt),max(0,v-90*dirt-144*pigment),255], (y*size+x)*4);
      const freckle=rand()>.987?54:0, value=min(255,239+grain*49-freckle-72*dirt);
      pores.set([value,value-13*dirt,value-19*dirt,255],(y*size+x)*4);
      const nx=38*thread+31*grain+15*sin(pi*x/2), ny=34*thread+45*(rand()-.5)+17*cos(pi*y/2);
      relief.set([128+nx,128+ny,128+sqrt(127*127-nx*nx-ny*ny),255],(y*size+x)*4);
      const chip=min(1,max(0,(.75*noise(x,y,8)+.23*grain+.27*cloud-.718)*9));
      const amt=max(0,195+grain*81-(cloud-.45)*172+61*chip);
      const off=(y*size+x)*4;
      paint.set([min(255,amt+chip*17+dirt*34),min(255,amt),max(0,min(255,amt-29*chip-28*dirt)),255],off);
      oxide.set([120,max(45,177+grain*32-84*chip+30*dirt),255,255],off);
      const mx=grain*35, my=(rand()-.5)*65;
      hammered.set([128+mx,128+my,128+sqrt(127*127-mx*mx-my*my),255],off);
    }
  }
  const texture = data => {
    const tex = new T.DataTexture(data,size,size);
    tex.wrapS = tex.wrapT = T.RepeatWrapping;
    tex.generateMipmaps = true;
    tex.minFilter = T.LinearMipmapLinearFilter;
    tex.magFilter = T.LinearFilter;
    tex.anisotropy=4;
    tex.needsUpdate = true;
    return tex;
  };
  const map=texture(texels), normalMap=texture(relief);
  const create=(r,m,a,albedo=map)=>new T.MeshStandardMaterial({ map:albedo, vertexColors:true, roughness:r, metalness:m,
    normalMap:a?normalMap:null,normalScale:new T.Vector2(a,a)});
  const portrait=create(.72,.005,.072,texture(pores));
  const helmet=create(.88,.46,.36,texture(paint));
  helmet.normalMap=texture(hammered);
  helmet.roughnessMap=scalarMap14(Uint8Array.from({length:size*size},(_,i)=>oxide[i*4+1]),size,size);
  const cloth=create(.89,.008,.52);
  const rifle=create(.56,.27,.19);
  return {far:create(.87,.015,0), cloth, portrait, helmet, rifle};
}
const surface = fieldMaterial();
// The landmarks of the commissioned portrait are registered to the 3D face,
// not a billboard. Each head has its own jaw, bridge, brow and orbit geometry.
// A second UV set preserves the seams, chin strap and ear materials.
function faceMaterials(){
  if(scans.patina_Diffuse&&scans.twill_Diffuse&&!surface.reinforced){
    surface.reinforced=true
    // The original dye palette remains per unit. Only thread/pigment variation
    // and relief are taken from the two physically scanned materials.
    const steel=surface.helmet
    steel.normalMap=scans.patina_nor_gl;steel.normalScale.set(1.54,1.54)
    steel.roughnessMap=scans.patina_Rough;steel.roughness=.85;steel.metalness=.33
    steel.customProgramCacheKey=()=> 'shell16'
    steel.onBeforeCompile=shader=>{
      shader.uniforms.wear={value:scans.patina_Diffuse}
      shader.vertexShader='varying vec3 shellP16;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n shellP16=position*1000.;')
      shader.fragmentShader='uniform sampler2D wear; varying vec3 shellP16;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
        #include <map_fragment>
        vec3 pit=texture2D(wear,vMapUv*.68+.128).rgb;
        float polish=clamp(dot(pit,vec3(.3,.53,.17))*11.,.0,1.22);
        // Irregular oxidation at the crown and bright slivers of scuffed
        // paint where long strokes cross the drawn metal.
        vec2 pitting15=vMapUv*vec2(.62,.86);
        vec3 patch15=texture2D(wear,pitting15+vec2(.23,.09)).rgb;
        float stain15=smoothstep(.047,.152,patch15.r+.46*pit.r);
        diffuseColor.rgb*=(.62+.84*polish)*mix(1.14,.65,stain15);
        float scratch15=smoothstep(.12,.29,pit.r*1.41-pit.g*.39);
        diffuseColor.rgb+=scratch15*vec3(.041,.035,.026);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.097,.051,.019),smoothstep(.038,.115,pit.r-pit.g)*.46);
        // Fine radial rubbing on the painted edge, soot in the drawn steel,
        // and streaks where rain has carried brick powder down the curved shell.
        float a16=atan(shellP16.z,shellP16.x+.0001),h16=shellP16.y;
        vec2 track16=vec2(a16*1.61,h16*.0033)+.012*sin(h16*.075);
        float dust16=texture2D(wear,track16).g;
        float pits16=texture2D(wear,pitting15*3.37).r;
        float runoff16=smoothstep(.042,.162,dust16)*smoothstep(.024,.08,patch15.g)*smoothstep(93.,141.,h16)*(1.-smoothstep(182.,231.,h16));
        float scratchBand16=smoothstep(.071,.148,pits16)*smoothstep(.062,.119,pit.g);
        float rub16=clamp(.62+.36*sin(4.81*h16+.81*sin(14.*a16)),.16,1.)*(1.-smoothstep(.22,.56,fwidth(h16)));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.183,.129,.076),.21*runoff16);
        diffuseColor.rgb+=vec3(.157,.143,.119)*pow(scratchBand16,3.)*(.29+.71*rub16);
        diffuseColor.rgb*=1.-.16*(1.-smoothstep(.018,.052,pits16));
      `)
    }
    surface.portrait.customProgramCacheKey=()=> 'wrist16'
    surface.portrait.onBeforeCompile=shader=>{
      shader.vertexShader='varying vec3 wrist15;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n wrist15=position*1000.;')
      shader.fragmentShader='varying vec3 wrist15;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
        vec2 d15=wrist15.xy+vec2(.51,-.77)*wrist15.z;
        float fine15=sin(3.3*d15.x+sin(3.71*d15.y))*.53+.47*sin(6.37*d15.y);
        float rough15=sin(d15.x*.36+.27*d15.y)*cos(.32*d15.y+.8);
        float wrinkle15=smoothstep(.72,1.,sin(1.86*d15.y+.55*sin(.53*d15.x)))*smoothstep(.1,.7,rough15);
        float hand16=smoothstep(8.,24.,wrist15.z)*smoothstep(-27.,-9.,wrist15.x);
        float tendon16=sin(.48*wrist15.y+.094*wrist15.z+.24*sin(.281*wrist15.z));
        float wristCrease16=exp(-pow(abs((wrist15.y-22.+.26*wrist15.z+1.86*cos(wrist15.z*.246))/2.2),2.));
        float callus16=hand16*smoothstep(.58,.92,cos(wrist15.z*.31+sin(wrist15.y*.24)))*smoothstep(24.,42.,wrist15.z);
        diffuseColor.rgb*=1.+hand16*(.053*tendon16-.19*wristCrease16);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.266,.108,.075),.21*callus16);
        float dar15=smoothstep(.27,.91,.35*fine15+.65*rough15);
        diffuseColor.rgb*=1.+.056*fine15+.045*rough15-.12*wrinkle15;
        diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.45,.46,.52),.69*dar15);
      `)
    }
    surface.cloth.normalMap=scans.twill_nor_gl
    surface.cloth.normalScale.set(.84,.84)
    surface.cloth.roughnessMap=scans.twill_Rough
    surface.cloth.roughness=1.08
    surface.cloth.onBeforeCompile=shader=>{
      shader.uniforms.weft={value:scans.twill_Diffuse}
      shader.fragmentShader='uniform sampler2D weft;\n'+shader.fragmentShader
        .replace('#include <map_fragment>',`
          #include <map_fragment>
          vec3 fiber=texture2D(weft,vMapUv*.81).rgb;
          float foldDye=clamp(dot(fiber,vec3(.29,.50,.21))*6.,.25,1.61);
          diffuseColor.rgb*=.45+foldDye*.59;
          vec3 speck15=texture2D(weft,vMapUv*.29+vec2(.071,-.13)).rgb;
          float pigment15=smoothstep(.18,.35,dot(speck15,vec3(.41,.38,.21)));
          float grease15=smoothstep(.08,.19,max(fiber.r+fiber.g*.07,speck15.r));
          diffuseColor.rgb*=mix(vec3(.74,.69,.631),vec3(1.,1.,1.),.23+.77*grease15);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.232,.176,.123),.18*pigment15);
          // A close, finer twill at grazing light. Filter against the pixel
          // footprint to keep it from shimmering at the far edge of the room.
          vec2 weave14=vec2(vMapUv.x+.34*vMapUv.y,vMapUv.y-.19*vMapUv.x)*113.;
          float vis14=1.-smoothstep(.19,.54,max(fwidth(weave14.x),fwidth(weave14.y)));
          vec2 thread14=sin(6.2831853*weave14);
          diffuseColor.rgb*=1.+.119*vis14*(thread14.x*thread14.y+.34*thread14.y);
        `)
        .replace('#include <color_fragment>',`#include <color_fragment>
          // Oil trapped in the stitching, chalky wear on raised fibres.
          vec2 size16=vMapUv*vec2(.717,.54);
          float grime16=texture2D(weft,size16+vec2(.375,.136)).g;
          float scuff16=texture2D(weft,size16*3.889).r;
          float coal16=smoothstep(.028,.139,grime16)*(1.-smoothstep(.041,.145,fiber.r));
          float chalk16=smoothstep(.13,.31,grime16)*smoothstep(.092,.21,scuff16);
          diffuseColor.rgb*=1.-.23*coal16;
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.26,.214,.142),.21*chalk16);
        `)
        .replace('#include <opaque_fragment>',`
          float lint=pow(1.-clamp(dot(normalize(vViewPosition),normal),.0,1.),3.);
          outgoingLight+=lint*diffuseColor.rgb*.17;
          #include <opaque_fragment>
        `)
    }
  }
  if(!surface.stock){
    const map=scans.weapon_walnut;
    if(map){
      const stock=surface.rifle.clone();
      stock.map=map;stock.roughness=.58;stock.metalness=.025;
      stock.normalScale.set(.16,.07);
      surface.stock=stock;
    }else surface.stock=surface.rifle;
  }
  if(!scans.zhouface||surface.skin)return;
  const material=(plate,roughness,lens)=>{
    plate.colorSpace=T.SRGBColorSpace;
    plate.anisotropy=6;
    const m=surface.portrait.clone();
    m.roughness=roughness;
    if(lens)m.normalMap=null;
    m.onBeforeCompile=s=>{
      s.uniforms.portraitAtlas={value:plate};
      s.vertexShader='attribute vec3 faceUV; varying vec3 vPortrait;\n'+s.vertexShader
        .replace('#include <begin_vertex>','#include <begin_vertex>\nvPortrait=faceUV;');
      s.fragmentShader='uniform sampler2D portraitAtlas; varying vec3 vPortrait;\n'+s.fragmentShader
        .replace('#include <color_fragment>',`#include <color_fragment>
          vec3 baseFace=texture2D(portraitAtlas,vPortrait.xy).rgb;
          vec3 diffuseFace=baseFace*vec3(1.058,1.013,.99);
          float texAO=1.-.65*smoothstep(.485,.728,vPortrait.y);
          texAO*=.87+.13*smoothstep(.095,.28,min(vPortrait.x,1.-vPortrait.x));
          texAO*=.79+.21*smoothstep(.01,.134,vPortrait.y);
          diffuseFace*=texAO;
          float detailWeight=clamp(vPortrait.z,0.,1.);
          diffuseColor.rgb=mix(diffuseColor.rgb,diffuseFace,detailWeight);`);
    };
    m.customProgramCacheKey=()=>lens?'iris-z3':'skin-z3';
    return m
  };
  surface.skin=material(scans.zhouface,.59,false);
  surface.sclera=material(scans.zhouface,.48,true);
  if(scans.manface){
    surface.young=material(scans.manface,.58,false);
    surface.youngEye=material(scans.manface,.48,true);
  }
}

// Cross sections are ordered bottom up. Optional columns offset the section
// in depth and shade its creases. A single indexed buffer retains smooth normals.
class Part {
  p = []; c = []; uv = []; ix = []; mapping = [];
  constructor(close=false) {this.close=close}
  patch(cols,rows,fn) {
    const base=this.p.length/3;
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++) {
      const [x,y,z,r,g,b,portraitUV]=fn(i/cols,j/rows);
      if(portraitUV){
        while(this.mapping.length<this.p.length)this.mapping.push(0);
        this.mapping.push(...portraitUV)
      }
      this.p.push(x,y,z);
      this.c.push(r,g,b);
      this.uv.push(x*3.6+z*1.5,y*3.6-z*2.3);
      if(i&&j){
        const k=base+j*(cols+1)+i;
        this.ix.push(k-cols-2,k-cols-1,k-1, k-cols-1,k,k-1);
      }
    }
  }
  cloth(c,profile,n,warp,folds) {
    if(!this.close){this.loft(c,[0,0,0],profile,n,null,warp);return}
    const rows=5*(profile.length-1), count=n>14?48:34;
    const sections=Array.from({length:rows+1},(_,i)=>interpolate(profile,i/5));
    this.loft(c,[0,0,0],sections,count,null,(v,a,j)=>{
      const base=warp(v,a,j/5);
      const fray=sin(91*v.y+5*a+sin(11*a+18*v.y))*.61+.4*cos(161*v.y-3*a+2.5*cos(5*a));
      const along=sin(9*a+v.y*17)+.48*cos(14*a-v.y*32);
      let lift=.00122*along+.0021*fray, light=1+.053*along+.073*fray;
      for(const [height,amp,tilt,phase,width=.012] of folds){
        // Diagonal fabric tension changes direction around a bent joint.
        const y=(v.y-height-tilt*cos(a+phase)-.007*sin(a*3+phase))/width;
        const tension=.56+.4*sin(phase+a*2)+.14*cos(a*7+phase+3*v.y);
        const arc=bell(y-1.04,1.06)-.89*bell(y,.79);
        lift+=amp*tension*arc*(n>14?.92:.71);
        light+=tension*(.31*arc-.29*bell(y,.97));
      }
      const seam=bell(cos(a+.16),.069);
      const factor=1+(.78*lift-.0019*seam)/max(.019,Math.hypot(v.x,v.z));
      v.x*=factor;v.z*=factor;
      const grime=sin(28*v.x+cos(v.y*9))*.2+cos(23*v.z-v.y*25)*.24+.14*sin(v.y*130+3*a);
      return base*max(.34,light-.27*seam-.41*max(0,grime-.136));
    });
  }
  strap(c,points,w,d,steps=16) {
    const curve=new T.CatmullRomCurve3(points.map(p=>new V(...p)));
    const col=new T.Color(c);
    const rim=[[0,1],[.73,1],[.79,.8],[.86,1.1],[1,.62],[1,-.62],[.86,-1],[0,-1],
      [-.86,-1],[-1,-.62],[-1,.62],[-.86,1.1],[-.79,.8],[-.73,1]];
    const path=Array.from({length:steps+1},(_,i)=>{
      const t=i/steps, dir=curve.getTangentAt(t);
      const across=new V(1,0,0).addScaledVector(dir,-dir.x).normalize();
      return [curve.getPointAt(t),across,new V().crossVectors(across,dir)];
    });
    this.patch(rim.length,steps,(u,t)=>{
      const [x,z]=rim[Math.round(u*rim.length)%rim.length];
      const [pt,xx,zz]=path[Math.round(t*steps)];
      const p=pt.clone().addScaledVector(xx,w*x/2).addScaledVector(zz,d*z/2);
      const along=sin(t*47)*sin(t*36.2)*.073+.04*cos(t*63+x);
      const v=(abs(x)===.79?.42:abs(x)===.86?1.26:abs(x)===1?.72:.99)+along;
      return [p.x,p.y,p.z,col.r*v,col.g*v,col.b*v];
    });
  }

  loft(color, at, sections, n = 10, turn, warp) {
    const base = this.p.length / 3;
    const col = new T.Color(color), v = new V();
    const q = !turn || turn.isQuaternion ? turn : new T.Quaternion().setFromEuler(new T.Euler(...turn));
    for (let j = 0; j < sections.length; j++) {
      const [y, w, d, z = 0, shade = 1, x = 0] = sections[j];
      for (let i = 0; i < n; i++) {
        const a = pi * 2 * i / n;
        v.set(w * sin(a) + x, y, d * cos(a) + z);
        const light = shade * (warp?.(v, a, j) ?? 1);
        if (q) v.applyQuaternion(q);
        v.x += at[0]; v.y += at[1]; v.z += at[2];
        this.p.push(v.x, v.y, v.z);
        this.c.push(col.r * light, col.g * light, col.b * light);
        this.uv.push(v.x * 2.72 + v.z * 1.64, v.y * 2.72 - v.z * 1.41);
        if (j) {
          const lo = base + (j - 1) * n, a0 = lo + i, b0 = lo + (i + 1) % n;
          this.ix.push(a0, b0, a0 + n, b0, b0 + n, a0 + n);
        }
      }
    }
    const top = base + (sections.length - 1) * n;
    for (let i = 1; i < n - 1; i++) {
      this.ix.push(base, base + i + 1, base + i, top, top + i, top + i + 1);
    }
  }
  oval(c, x, y, z, w, h, d, turn, n = 8) {
    if(this.close&&max(w,h,d)>.011) {
      const sections=[];
      for(let i=0;i<=8;i++){
        const a=pi*(i/8-.5)*.96;
        sections.push([h*sin(a),w*cos(a),d*cos(a),0,.94+.15*sin(a)]);
      }
      this.loft(c,[x,y,z],sections,max(n,13),turn);
      return;
    }
    this.loft(c, [x, y, z], [[-h, w*.22, d*.22, 0, .76], [-h*.65,w*.8,d*.8],
      [0,w,d], [h*.65,w*.8,d*.8], [h,w*.22,d*.22]], n, turn);
  }
  box(c, x, y, z, w, h, d, turn, bevel = 0) {
    if(this.close&&min(w,h,d)>=.016&&max(w,h,d)>.046) {
      const r=min(w,h,d)*.14, ix=w/2, iz=d/2;
      const sections=[[-h/2,ix-r,iz-r,0,.72],[-h/2+r*.4,ix-r*.2,iz-r*.2,0,.86],[-h/2+r,ix,iz],
        [0,ix*1.015,iz*1.015],[h/2-r,ix,iz],[h/2-r*.4,ix-r*.2,iz-r*.2],[h/2,ix-r,iz-r,0,1.05]];
      this.loft(c,[x,y,z],sections,16,turn,(v,a,j)=>{
        v.x=sections[j][1]*Math.sign(sin(a))*abs(sin(a))**.3;
        v.z=sections[j][2]*Math.sign(cos(a))*abs(cos(a))**.3;
        return 1+bevel*v.y/h;
      });
      return;
    }
    const col = new T.Color(c), v = new V(), q = !turn || turn.isQuaternion ? turn :
      new T.Quaternion().setFromEuler(new T.Euler(...turn));
    // Split face normals keep narrow equipment straps and seams crisp.
    for (const [ax, u, b] of [[0,1,2],[1,2,0],[2,0,1]]) {
      const dim = [w/2,h/2,d/2];
      for (const sign of sides) {
        const a = this.p.length / 3;
        for (const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]]) {
          v.setComponent(ax, sign * dim[ax]);
          v.setComponent(u, sign * i * dim[u]);
          v.setComponent(b, j * dim[b]);
          const s = 1 + bevel * v.y / h;
          if (q) v.applyQuaternion(q);
          this.p.push(v.x+x,v.y+y,v.z+z);
          this.c.push(col.r*s,col.g*s,col.b*s);
          this.uv.push((v.x+x)*3+v.z*1.9,(v.y+y)*3-v.z*2.5);
        }
        this.ix.push(a,a+1,a+2,a,a+2,a+3);
      }
    }
  }
  line(c, a, b, w, depth) {
    const start = new V(...a), t = new V(...b).sub(start), len = t.length();
    const q = new T.Quaternion().setFromUnitVectors(Y, t.normalize());
    if (depth) {
      const side = new V(t.y,-t.x,0);
      if (side.lengthSq()>.01) {
        side.normalize();
        q.setFromRotationMatrix(new T.Matrix4().makeBasis(side,t,new V().crossVectors(side,t)));
      }
      this.box(c,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,w,len,depth,q);
    } else this.loft(c,a,[[0,w,w],[len,w,w]],6,q);
  }
  finish() {
    const g = new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));
    g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2));
    if(this.mapping.length){
      while(this.mapping.length<this.p.length)this.mapping.push(0);
      g.setAttribute('faceUV',new T.Float32BufferAttribute(this.mapping,3));
    }
    g.setIndex(this.ix);
    g.computeVertexNormals();
    g.computeBoundingSphere();
    return g;
  }
}

// Smoothly interpolate cross sections while preserving explicit creases.
function interpolate(sections,t) {
  const k=min(sections.length-2,Math.floor(t)), h=t-k;
  const a=sections[max(0,k-1)], b=sections[k], c=sections[k+1], d=sections[min(sections.length-1,k+2)];
  return Array.from({length:5},(_,i)=>{
    const def=i===4?1:0, x=a[i]??def, y=b[i]??def, z=c[i]??def, w=d[i]??def;
    return y+.5*h*(z-x+h*(2*x-5*y+4*z-w+h*(3*(y-z)-x+w)));
  });
}
const sat=x=>max(0,min(1,x));
const bell=(x,w)=>Math.exp(-(x*x)/(w*w));
const spot=(u,v,w,h)=>bell(u,w)*bell(v,h);

// A single continuous facial surface, including the supraorbital ridges,
// eyelid folds, nose, philtrum, lips, lower jaw and cheekbones. Work in mm.
function portrait(h,eyes,lips,{skin,id,close,ally}) {
  const color=new T.Color(skin), sunburn=new T.Color(0xb86146), soot=new T.Color(0x261e1a);
  const brow=new T.Color(0x211c19), shortHair=new T.Color(0x29241e);
  const variant=id+(ally?0:3);
  const wide=[.966,.93,1.01,1.015,.967,.929][variant];
  const jaw=[58,52,60,56,60,54][variant], eye=[31.4,30.5,32.5,30.8,32.3,30.2][variant];
  const noseWidth=[1.06,.97,.92,1,1.09,.94][variant];
  const bridge=[13.3,12.6,14.9,14.2,12.2,13.8][variant];
  const age=[.9,.09,.51,.47,.19,.86][variant];
  const incline=[1.4,.84,.57,.88,.72,1.5][variant];
  const eyeY=109, lipY=51;
  const photographic=!!scans.zhouface;
  const young=!!scans.manface&&id===1;
  const register=(x,y,co,organ=false)=>{
    const nx=abs(x),dx=nx-eye;
    const mouth=spot(x,y-51,29,18);
    const nose=spot(x,y-77,24,17);
    const eyes=spot(dx,y-109,25,16);
    const slope=young?5.075:5.64;
    let tx=(slope + (young?.53:.73)*nose + (young?.68:.93)*mouth + ((young?154:176)/eye-slope)*eyes
      - .26*sat((nx-41)/28))*x;
    tx*=1-.068*sat((57-y)/25);
    let ty=y>109?567-(y-109)*6.1:y>72?567+(109-y)*6.42:y>51?804.54+(72-y)*7.50:962.04+(51-y)*7.04;
    if(young)ty=y>109?580-(y-109)*5.61:y>72?580+(109-y)*6.05:y>51?803.85+(72-y)*6.32:936.57+(51-y)*5.97;
    ty+=sin(x/17)*2+sat(nx/54)*1.5;
    // Covered portions of the eyeball sample the lid, avoiding a second iris
    // under the separate blink mesh. The visible sclera deforms with the lid.
    if(!organ&&abs(dx)<14.5&&abs(y-109)<6){
      const f=sqrt(max(0,1-(dx/14.5)**2));
      const cy=young?580:566,dh=young?32:25;
      if(ty>cy)ty=max(ty,cy+dh*f);
      else ty=min(ty,cy-dh*f);
    }
    if(variant===3||variant===5)tx=-tx;
    const cheek=sat((co-.16)/.39)*sat(((young?353:394)-abs(tx))/61)*sat((y-16)/5)*sat((174-y)/21);
    const amount=organ?1:cheek*min(.978,[.975,young?.975:.62,.53,.43,.39,.48][variant]+.4*eyes+.19*mouth+.22*nose);
    return [((young?640:624)+tx)/1254,1-ty/1254,amount];
  }
  const rings=[
    [15,8,13,62],[19,24,28,60],[25,36,52,42],[30,jaw*.78,62,33],
    [36,jaw*.92,70,24],[44,jaw,78,16],[54,jaw+5,84,10],[65,68,89,4],
    [77,73,93,-1],[89,77,96,-4],[99,79,97,-5],[109,79,98,-6],
    [119,78,99,-6],[129,78,100,-6],[143,79,102,-7],[160,80,102,-9],
    [180,78,95,-10],[203,68,77,-10],[222,48,54,-8],[232,9,12,-7]
  ];
  function shape(x,y) {
    // The section parameter is a monotonic function of height.
    let k=1;
    while(k<rings.length-1&&y>rings[k][0])k++;
    const t=k-1+sat((y-rings[k-1][0])/(rings[k][0]-rings[k-1][0]));
    const [,w,rz,zc]=interpolate(rings,t);
    const sinA=x/(w*wide), cosA=sqrt(max(0,1-sinA*sinA));
    return zc+rz*cosA+relief(x,y,sinA,cosA);
  }
  function relief(x,y,sinA,cosA) {
    if(cosA<0)return 0;
    const u=abs(x), dx=u-eye, dy=y-eyeY;
    const curl=lipY+1.2*bell(u-6,5)-1.8*(u/23)**2;
    const cheek=(4.3+age*.8)*spot(u-44,y-92,23,16)-(1.3+age*1.12)*spot(u-52,y-66,14,19);
    const orbit=-4.8*spot(dx,dy,19,10)+3.1*spot(dx,dy-13-.11*dx,23,6)
      +2.8*spot(dx,dy,13,5)-.9*spot(dx,dy-6-.08*dx,14,1.3)
      +1.3*spot(dx,dy+6,15,3)-1.1*spot(dx,dy+9,13,2.4);
    const nx=u/noseWidth;
    const nose=bridge*.84*spot(nx,y-95,10.6,22)+(bridge*.55+7.5)*spot(nx,y-80,11.7,9.25)
      +8.2*spot(nx-11.7,y-76,6.9,6.1)-2.6*spot(nx-9,y-72,3.6,2.3)
      +3.1*spot(nx,y-71,4.5,4)-1.3*spot(nx-17.4,y-75,2.9,5.1);
    const mouth=2.6*spot(u-7,y-curl-2.8,13.6,3.3)+3.6*spot(x,y-curl+3,16,3.7)
      -1.2*spot(x,y-curl,20,1.15)-1.6*spot(u-21,y-50,3.6,4)
      -.81*spot(x,y-62,3.9,6)+1.28*spot(u-5.3,y-61,4.8,7);
    const chin=2.8*spot(x,y-30,18,7)-2.1*spot(x,y-39,13,3)
      -(.7+age*1.45)*spot(u-23+(y-60)*.41,y-62,2.2,14);
    const browFurrow=age*(.88*spot(u-6,y-132,2.4,9)
      +.66*spot(x,y-136-2.8*cos(x*.11),42,1.6)+.86*spot(x,y-142-2*cos(x*.084),39,1.5));
    return 16.2*sinA*sinA*cosA + sat(cosA*3)*(cheek+orbit+nose+mouth+chin-browFurrow);
  }
  const dirt=randomSource(791+variant), tint=new T.Color();
  h.patch(close?112:28,close?100:30,(u,v)=>{
    const a=2*u-1, theta=a*(1.13+(pi-1.13)*a*a), si=sin(theta), co=cos(theta);
    const [y,w,rz,zc]=interpolate(rings,v<.9?v*16.6666667:15+(v-.9)*40);
    const x=w*wide*si, z=zc+rz*co+relief(x,y,si,co);
    const r=abs(x), dx=r-eye, dy=y-eyeY;
    const front=sat(co*2), lipLine=lipY+1.2*bell(r-6,5)-1.8*(r/23)**2;
    const lip=spot(x,y-lipLine,18,4.6), socket=spot(dx,dy,21,11);
    const cheeks=spot(r-45,y-86,22,16), nostril=spot(r/noseWidth-8.7,y-72.3,4,2.15);
    const hairline=135+22*co-19*bell(r-73,12);
    const beard=sat((69-y)/21)*sat((z-22)/35)*(.33+.32*dirt())*(.3+age*1.32);
    const stache=spot(x,y-62,20,4.5)*(.37+.4*dirt())*([1,.14,.36,.62,.22,.95][variant]);
    const grime=sat(.54*sin(x*.21+sin(y*.12))+.38*cos(y*.36+x*.21)+.18*dirt()+.35)*(
      .51*spot(x+45,y-84,18,17)+.53*spot(x-21,y-37,23,17)+.39*spot(x-56,y-118,18,16));
    const browY=124+2.5*bell(dx-8,12)+dx*.045;
    const eyebrow=spot(dx,y-browY,19.6,3.3)*(1.06+.41*dirt());
    tint.copy(color).lerp(sunburn,(.28*cheeks+.29*spot(x,y-80,18,12)+.74*lip)*front);
    tint.lerp(soot,sat((.53*beard+stache+grime*.71+.28*socket+.32*lip)*front));
    tint.lerp(brow,sat(front*(eyebrow+1.41*nostril+1.14*spot(x,y-lipLine,18,1.28)
        +.41*spot(dx,dy,13,1.95)+.25*spot(dx,dy+6,17,2.3))));
    const haircut=sat((y-hairline+2*dirt())/3)+sat((.31-co)*15)*sat((y-72-17*co)/9);
    tint.lerp(shortHair,sat(haircut));
    const shade=(.97+.105*(dirt()-.5))*(.70+.3*co)*(1-.32*sat((y-93)/48))
      *(.6+.4*sat((y-17)/14))*(1-.22*bell(y-70,3)*bell(x,17));
    return [x*.001,y*.001,z*.001,tint.r*shade,tint.g*shade,tint.b*shade,register(x,y,co)];
  });
  // Individual stubble follows the lower cheek instead of a flat painted
  // beard. Keep it out of the small, distant mesh.
  if(close&&id!==1&&!photographic)for(let i=0;i<(id===0?172:69);i++){
    const lip=i%3===0, y=lip?57+dirt()*9:27+dirt()*33, x=(2*dirt()-1)*(lip?20:39);
    if(!lip&&abs(x)<23&&y>42)continue;
    const z=shape(x,y), lean=dirt()*.65-.24;
    const tone=.42+.24*dirt();
    h.patch(1,1,(u,v)=>[(x+u*.41+v*lean)*.001,(y+v*1.4)*.001,(z+.36+v*.3)*.001,
      color.r*tone,color.g*tone,color.b*tone]);
  }
  for(const s of sides){
    // Eyelid curves follow the underlying socket. The eye mesh collapses to
    // a narrow resting crease during a blink, without scaling the entire head.
    const white=new T.Color(0xa88a72), iris=new T.Color(0x32251c), lash=new T.Color(0x261b18);
    eyes.patch(close?42:10,close?12:4,(u,v)=>{
      const t=(2*u-1), x=eye*s+t*14.7, a=s*t, arch=(max(.0001,1-t*t))**.74;
      const shift=incline*a-.18;
      const y=shift+(v*8.78-4.35)*arch, depth=shape(x,y+eyeY)+.63+1.14*arch*sin(v*pi);
      const rad=Math.hypot(t*14.7+s*.08,y-1.22);
      tint.copy(white).lerp(iris,sat((5.65-rad)*2.9));
      if(rad<2.6)tint.multiplyScalar(.24);
      if(rad>4.1&&rad<5.6)tint.multiplyScalar(.59);
      tint.multiplyScalar(.87-.39*v).lerp(lash,sat((v-.73)*6));
      tint.addScalar(.38*spot(t*14.7+1,y-2,.76,.67));
      return [x*.001,y*.001,depth*.001,tint.r,tint.g,tint.b,register(x,y+eyeY,1,true)];
    });
    // Upper lid rim and the fold above it, blended into the brow.
    h.patch(close?33:9,close?5:2,(u,v)=>{
      const t=u*2-1, x=eye*s+t*15.4, arch=sqrt(max(0,1-t*t));
      const y=eyeY+t*s*incline+(3.45+4.4*v)*arch;
      const z=shape(x,y)+.5+arch*(.72+.84*sin(v*pi));
      tint.copy(color).lerp(lash,.3+.44*v*v);
      return [x*.001,y*.001,z*.001,tint.r*.7,tint.g*.66,tint.b*.63,register(x,y,1)];
    });
    if(!photographic)h.patch(close?28:9,close?3:2,(u,v)=>{
      const t=u*2-1, x=eye*s+t*20.6, arch=max(0,1-t*t);
      const y=124+2.5*bell(t*s*20.6-8,12)+(1.6-id*.47)*t*s+(v-.5)*4.1*arch;
      const z=shape(x,y)+.59+.45*arch;
      tint.copy(soot).lerp(color,.03+.16*abs(t)+.07*dirt());
      return [x*.001,y*.001,z*.001,tint.r*.62,tint.g*.55,tint.b*.54];
    });
    // Ears with separate antihelix, tragus and lobule.
    const earX=.079*s*wide;
    h.oval(0x9e644a,earX,.09,-.006,.013,.031,.019,[.21,0,-s*.19]);
    if(!close){
      h.line(0x473728,[s*.089,.143,.029],[s*.07*wide,.068,.044],.005);
      h.line(0x473728,[s*.07*wide,.068,.044],[s*.024,.016,.069],.005);
      continue;
    }
    h.oval(0x6b3e30,earX+s*.0103,.091,-.007,.003,.019,.011,[.21,0,-s*.13]);
    h.oval(0x935742,earX+s*.012,.09,-.01,.002,.012,.003,[.28,0,0]);
    h.oval(0x8d523e,earX+s*.011,.083,.001,.003,.005,.004);
    for(let k=0;k<6;k++){
      const r=k/5;
      h.line(0x945c48,[earX+s*.011,.082+.021*r,-.006-.006*sin(pi*r)],
        [earX+s*.011,.082+.021*(r+.2),-.006-.006*sin(pi*(r+.2))],.0018)
    }
    h.strap(0x473728,[[s*.094,.173,.016],[s*.088,.133,.023],
      [s*.071*wide,.068,.045],[s*.057*wide,.042,.055],[s*.039,.023,.063],
      [s*.021,.016,.069]],.009,.011,13);
    const bx=s*.072*wide;
    const rot=[.33,.44*s,-s*.43];
    h.box(0x857355,bx,.067,.048,.01,.015,.008,rot);
    h.box(0x473727,bx+s*.0017,.065,.051,.0069,.011,.005,rot);
    h.oval(0x918065,bx+s*.004,.064,.053,.0015,.0019,.002);
    for(let i=0;i<4;i++){
      const y=.088+i*.008;
      h.oval(0x1a1a18,bx+s*(.004+.002*i),y,.042-.003*i,.0015,.0015,.0015);
    }
  }
  h.line(0x463428,[-.023,.016,.069],[.023,.016,.069],.005);
  lips.patch(close?32:10,close?8:2,(u,v)=>{
    const t=u*2-1, arch=max(0,1-t*t)**.8, y=(v-1)*9.56*arch-1.9*t*t+.53*cos(t*8);
    const x=t*19.3, z=shape(x,lipY)+1.33+1.57*arch;
    tint.set(v<.08?0x6f3a30:v>.68&&v<.96?0xab9a8a:0x271311);
    if(v>.68&&v<.96)tint.multiplyScalar(.34+.42*arch+.14*cos(19*t));
    return [x*.001,y*.001,z*.001,tint.r,tint.g,tint.b];
  });
}

function steelHelmet(h,ally,hat,id,close,army=false) {
  // Return over the outer shell from a recessed inner liner. No planar
  // triangle fan across the visor: the brim should reveal the forehead.
  const brim=ally?.119:.126;
  const lining=[
    [.219,.033,.048,0,.12],[.204,.077,.086,0,.18],[.176,.096,.116,0,.22],
    [.145,.101,.121,0,.19],[.125,.107,.131,0,.23],[.122,brim-.004,.142,0,.35]
  ];
  const crown=[
    [.123,brim-.001,.144,0,.55],[.125,brim,.145,0,1.33],[.127,brim,.145,0,1.17],
    [.129,brim-.002,.144,0,.92],[.135,.114,.136,0,.79],[.139,.112,.134,0,.7],
    [.142,.111,.133,0,.81],[.149,.11,.13,0,.88],
    [.172,.108,.126,0,.95],[.192,.102,.12,0,.99],
    [.209,.094,.111,0,1.04],[.225,.081,.097,0,1.04],[.238,.063,.078,0,1.07],
    [.249,.04,.051,0,1.08],[.253,.021,.027,0,1.09],[.254,.006,.007,0,1.08]
  ];
  const cut=lining.concat(crown), rand=randomSource(3951+id)
  const sections=close?[...cut.slice(0,10),...Array.from({length:(cut.length-11)*3+1},(_,i)=>interpolate(cut,10+i/3))]:cut
  const ease=x=>sat(x)*sat(x)*(3-2*sat(x));
  h.loft(hat,[0,0,-.005],sections,close?112:24,null,(v,a,j)=>{
    const transition=ease((cos(a)-.425)*4.6), edge=sat((.204-v.y)/.068);
    const dip=ally?-.025+.051*transition+.009*cos(a):.009+.013*cos(a);
    v.y+=edge*dip;
    if(ally&&j<10)v.z+=transition*.004;
    if(close&&j>=10){
      const dent=spot((a-1.4-id*.74)*.13,v.y-.207,.015,.011)
      const stress=.0023*dent+.0016*spot((a-5.14)*.115,v.y-.184,.019,.018)
      const del=.0003*sin(11*a+v.y*21+id)-stress
      v.x+=sin(a)*del;v.z+=cos(a)*del
      return .986+.043*sin(4*a+v.y*73)+(.15*rand()-.077)+.07*cos(7*a+id)-.26*dent
    }
    const nick=j>=6&&j<=9&&rand()<.17;
    if(nick)v.y+=.0007;
    return (.94+.12*rand()+.084*cos(6*a+id)+.095*sin(7*a-j*.71))*(nick?2.02:1);
  });
  if(close)helmetDetail(h,ally,id,hat)
  // Unwrap the helmet dome by latitude so grime follows the curved shell.
  // The seam is on the hidden underside, with a continuous pole.
  for(let k=0;k<h.p.length/3;k++){
    const x=h.p[3*k],y=h.p[3*k+1],z=h.p[3*k+2]+.005;
    const r=Math.hypot(x,z*.83)+1e-6;
    const f=Math.atan2(r,y-.154)/r*.41;
    h.uv[k*2]=x*f+.5;
    h.uv[k*2+1]=z*.83*f+.5;
  }
  function shell(y,z=0) {
    // Surface X on the outside of the skirt for stencilling the insignia.
    const cy=y+(.025-.009*(z+.005)/.128)*sat((.204-y)/.093);
    let k=1;
    while(k<crown.length-1&&crown[k][0]<cy)k++;
    const [y0,x0,z0]=crown[k-1], [y1,x1,z1]=crown[k], t=sat((cy-y0)/(y1-y0));
    const xRadius=x0+t*(x1-x0), zRadius=z0+t*(z1-z0);
    return xRadius*sqrt(max(0,1-((z+.005)/zRadius)**2));
  }
  if(close) {
    // Radial small scuffs follow the brim's profile and its rolled edge.
    const damage=new T.Color(0xc4b894);
    for(let i=0;i<143;i++){
      const a0=rand()*pi*2, ds=.007+rand()*.051, w=.00027+rand()*.0013;
      const transition=ease((cos(a0)-.425)*4.6);
      const dip=ally?-.025+.051*transition+.009*cos(a0):.009+.013*cos(a0);
      const l=.18+rand()*.57;
      h.patch(2,1,(u,v)=>{
        const a=a0+u*ds;
        const t=sin(u*pi)*.88+.12;
        const x=(brim+.00038)*sin(a), z=(.1454)*cos(a)-.005+(ally?transition*.004:0);
        return [x,.1254+dip+t*w*v,z,damage.r*l,damage.g*l,damage.b*l]
      });
    }
    for (const sign of sides)for(let i=0;i<41;i++){
      const y0=.134+rand()*.054,z0=rand()*.098-.05;
      const r=.00019+.0019*rand()**2, l=.13+rand()*.46;
      h.patch(6,1,(u,v)=>{
        const a=2*pi*u,vary=.6+rand()*.55;
        const y=y0+v*r*cos(a)*vary,z=z0-v*r*sin(a)*sign*vary*1.5;
        return [sign*(shell(y,z)+.0009),y,z,damage.r*l,damage.g*l,damage.b*l];
      })
    }
  }
  for(const s of sides){
    const vent=shell(.182,-.027);
    h.oval(hat,s*vent,.182,-.027,.0037,.0062,.0062);
    h.oval(0x272a24,s*(vent+.0034),.182,-.027,.001,.0037,.0037);
    h.oval(hat,s*shell(.166,.05),.166,.05,.0048,.0068,.0068);
    h.oval(hat,s*shell(.158,-.083),.158,-.083,.004,.006,.006);
  }
  if(ally){
    const blue=new T.Color(0x3c5c74), white=new T.Color(0xb6b59a);
    const disk=(rad,tint,lift,star=false)=>h.patch(star?24:36,close?6:2,(u,v)=>{
      const a=2*pi*u, r=rad*v*(star?.73+.27*cos(12*a):1);
      const y=.149+cos(a)*r, z=-.007-sin(a)*r, x=shell(y,z)+lift;
      const light=.61+rand()*.51;
      return [x,y,z,tint.r*light,tint.g*light,tint.b*light];
    });
    disk(.027,blue,.0009);
    disk(.023,white,.00112,true);
    disk(.0119,blue,.00143);
    disk(.0104,white,.00163);
  }else if(army){
    // Army detachments inland: a pressed metal star on the forward brow.
    // Keep the Shanghai landing-party anchor confined to its own shell.
    const brass=new T.Color(0xae9251)
    for(let i=0;i<10;i++){
      const xy=j=>{
        const a=j*pi*.2,r=j%2?.0078:.017
        return [r*sin(a),r*cos(a)]
      }
      const p=xy(i),q=xy(i+1)
      h.patch(1,close?3:1,(u,v)=>{
        const x=v*(p[0]*(1-u)+q[0]*u),y=v*(p[1]*(1-u)+q[1]*u)
        const shade=(i%2?.67:1.12)+.24*(1-v)
        return [x,.181+y,.131-.39*y-.005*v,brass.r*shade,brass.g*shade,brass.b*shade]
      })
    }
  }else{
    h.line(0xbca36b,[0,.156,.133],[0,.198,.118],.0023);
    h.line(0xbca36b,[-.011,.19,.121],[.011,.19,.121],.0022);
    for(const s of sides){
      h.line(0xbca36b,[0,.156,.133],[s*.014,.165,.129],.0022);
      if(close)h.box(0xbca36b,s*.014,.166,.129,.006,.006,.003,[.4,0,-s*.46]);
    }
    h.oval(0xbca36b,0,.201,.117,.005,.005,.003);
    h.oval(hat,0,.201,.119,.0025,.0025,.002);
  }
}

function earsAndStraps(ally,id,close,withStrap=true) {
  const h=new Part(close),skin=new T.Color([0xad7053,0xc1845b,0xaa6b4e][id]);
  const w=[1,.975,1.034,.971,1.024,.993][id+(ally?0:3)]
  for(const s of sides){
    if(close){detailEar(h,s,w,skin,id,ally,withStrap);continue}
    const cx=.076*w*s
    const col=new T.Color()
    h.oval(0x905239,cx,.089,.006,.012,.029,.016,[.24,0,.13*s],close?18:7);
    h.patch(close?52:15,close?22:7,(u,v)=>{
      const t=u*pi*2*s, a=sin(t),b=cos(t),r=.035+v*.97
      const scale=.91+.1*b
      const helix=bell(r-.837,.106),fold=bell(r-.51-.09*a,.11)
      const y=.092+.031*b*r-.0016*a*r
      const z=.005+.0162*a*scale*r-.007*b*r
      const x=abs(cx)+.008+.007*helix+.004*fold+.0024*b-.003*a
      col.copy(skin).multiplyScalar(.37+.39*helix+.22*fold+.17*v)
      return [s*x,y,z,col.r,col.g*.82,col.b*.8]
    })
    h.oval(0x8a4837,cx+s*.011,.084,.012,.0038,.007,.0045)
    h.oval(0x5c3426,cx+s*.004,.069,.012,.007,.011,.008)
    if(!withStrap)continue
    // The leather lies against the face rather than hanging outside the jaw.
    const path=[[s*.092,.157,.031],[s*.082,.126,.036],[s*.077*w,.085,.041],
      [s*.073*w,.055,.043],[s*.063*w,.030,.048],[s*.048*w,.015,.061],
      [s*.031*w,.004,.068],[s*.015,-.001,.072]]
    h.strap(0x473329,path,.0098,.0085,close?30:10)
    if(close){
      h.strap(0x987654,path.map(([x,y,z])=>[x+s*.0025,y,z+.0034]),.00093,.0014,24)
      h.box(0x887758,s*.075*w,.069,.044,.012,.017,.007,[.17,s*.33,s*-.26])
      h.box(0x463128,s*.076*w,.069,.047,.0077,.011,.0032,[.17,s*.33,s*-.26])
      h.oval(0xba9863,s*.076*w,.069,.049,.0019,.0016,.0013)
      for(let j=0;j<4;j++)h.oval(0x251f19,s*(.077*w+.001*j),.087+.007*j,.045-j*.0009,.001,.0013,.0011)
    }
  }
  if(close&&withStrap)h.box(0x533529,0,.005,.071,.032,.01,.012)
  else if(withStrap)h.line(0x533328,[-.017,-.001,.072],[.017,-.001,.072],.0049)
  // The collar is attached to the torso. Bridge the opening to the
  // underside of the skull in the same draw as the ears and chinstrap.
  // The lower rings follow a transformed collar point, the top stays
  // pinned just inside the skull. No rigid neck stump behind turned ears.
  const neckFirst=h.p.length
  const neck=close?[
    [-.052,.055,.051,-.03,.35],[-.042,.056,.053,-.03,.46],[-.031,.056,.052,-.03,.49],
    [-.024,.054,.052,-.03,.51],[-.015,.052,.05,-.029,.53],[-.007,.05,.048,-.028,.56],
    [.002,.049,.047,-.027,.61],[.01,.05,.046,-.026,.63],[.02,.052,.048,-.025,.61],
    [.029,.054,.049,-.024,.59],[.038,.055,.048,-.023,.56],[.046,.054,.046,-.022,.55],
    [.056,.05,.042,-.021,.53],[.066,.041,.037,-.02,.45],[.075,.032,.026,-.018,.38]
  ]:[[-.044,.054,.052,-.03,.47],[.003,.049,.046,-.027,.55],[.03,.054,.049,-.024,.57],[.068,.045,.037,-.02,.46]]
  h.loft(skin,[0,0,0],neck,close?54:13,null,(p,a)=>{
    const sine=abs(sin(a)),rise=sat((p.y+.033)/.086)
    const tendon=bell(sine-.36-.61*rise,.137)
    const pit=bell(sine-.59-.53*rise,.103)
    const throat=bell(p.x,.012)*bell(p.y+.006,.014)
    const d=(.00267*tendon-.0015*pit+.0046*throat)*sat(cos(a)*1.86)
    p.x+=sin(a)*d;p.z+=cos(a)*d
    p.y-=.0023*sin(3*a+id)
    return .91+.138*tendon-.146*pit+.13*throat+.043*sin(a*13+p.y*126)
  })
  const g=h.finish(),flex=new Float32Array(h.p.length),seat=new Float32Array(h.p.length),taper=new Float32Array(h.p.length)
  for(let i=0;i<neckFirst;i+=3){
    const a=withStrap?sat((.048-h.p[i+1])/.046):0
    flex[i+1]=-.0095*a;flex[i+2]=-.00186*a
    seat[i+1]=a*a*.012;taper[i]=Number(withStrap)*.009*sat((.072-h.p[i+1])/.042)*sat(h.p[i+2]/.05)*Math.sign(h.p[i])*sat((abs(h.p[i])-.023)/.021)
  }
  g.morphTargetsRelative=true
  g.morphAttributes.position=[new T.BufferAttribute(flex,3),new T.BufferAttribute(seat,3),new T.BufferAttribute(taper,3)]
  for(let k=0;k<3;k++){
    const offset=new Float32Array(h.p.length)
    for(let i=neckFirst;i<h.p.length;i+=3){
      const t=sat((.063-h.p[i+1])/.094)
      offset[i+k]=t*t*(3-2*t)*.124
    }
    g.morphAttributes.position.push(new T.BufferAttribute(offset,3))
  }
  g.userData.neckFirst17=neckFirst/3
  return g
}
function face(dress) {
  const {ally,hat,id,close}=dress;
  if(scans.cast){
    const shell=new Part(close)
    steelHelmet(shell,ally,hat,id,close)
    // Recruits replace all three facial surfaces on first close focus.
    // A low resolution placeholder supplies the six expression slots
    // without decoding three unused full-resolution portrait heads.
    const initial=ally?fittedHead(id,close):fittedHead(3+id,false)
    return {...initial,helmet:shell.finish(),gear:earsAndStraps(ally,id,close)}
  }
  const h = new Part(close), eyes = new Part(), lips = new Part();
  portrait(h,eyes,lips,dress);
  const shell=new Part(close);
  steelHelmet(shell,ally,hat,id,close);
  const head=h.finish();
  // A relative jaw morph deforms the chin and the leather buckle together.
  // Geometry is shared; the animation weight belongs to the individual actor.
  const jaw=new Float32Array(h.p.length),furrow=new Float32Array(h.p.length);
  for(let i=0;i<h.p.length;i+=3){
    const x=h.p[i], y=h.p[i+1], z=h.p[i+2];
    const k=sat((.052-y)/.003)*sat((z-.014)/.055)*sat((.071-abs(x))/.051);
    jaw[i+1]=-.011*k; jaw[i+2]=-.0019*k;
    const weight=spot(abs(x)-.019,y-.125,.019,.010)*sat((z-.02)/.05);
    furrow[i]=-.0014*Math.sign(x)*weight;
    furrow[i+1]=-.00335*weight;
    furrow[i+2]=.00135*weight;
  }
  head.morphTargetsRelative=true;
  head.morphAttributes.position=[new T.BufferAttribute(jaw,3),new T.BufferAttribute(furrow,3)];
  return {head, helmet:shell.finish(), eyes:eyes.finish(), lips:lips.finish()};
}

// Static crevice and contact lighting for the layers of the shirt, slings,
// ammunition pouches and straps. Bake in character space before animation.
function creaseLighting(geo){
  const {position:pos,normal,color}=geo.attributes;
  const spacing=.0056, width=113,height=148,depth=112,row=width*height;
  const hit=new Uint8Array(row*depth), grid=new Float32Array(pos.array.length);
  for(let i=0;i<grid.length;i+=3){
    grid[i]=pos.array[i]/spacing+width*.5;
    grid[i+1]=pos.array[i+1]/spacing+37;
    grid[i+2]=pos.array[i+2]/spacing+depth*.5;
  }
  const ids=geo.index.array;
  for(let j=0;j<ids.length;j+=3){
    let a=ids[j]*3,b=ids[j+1]*3,c=ids[j+2]*3;
    const ax=grid[a],ay=grid[a+1],az=grid[a+2];
    const ux=grid[b]-ax,uy=grid[b+1]-ay,uz=grid[b+2]-az;
    const vx=grid[c]-ax,vy=grid[c+1]-ay,vz=grid[c+2]-az;
    const n=Math.ceil(max(abs(ux),abs(uy),abs(uz),abs(vx),abs(vy),abs(vz)))+1;
    for(let i=0;i<=n;i++){
      const u=i/n;
      for(let k=0;k<=n-i;k++){
        const v=k/n;
        const x=Math.round(ax+u*ux+v*vx),y=Math.round(ay+u*uy+v*vy),z=Math.round(az+u*uz+v*vz);
        hit[x+y*width+z*row]=1;
      }
    }
  }
  const directions=Array.from({length:22},(_,i)=>{
    const y=(i+.5)/11-1,t=i*2.39996,r=sqrt(1-y*y);
    return [cos(t)*r,y,sin(t)*r];
  });
  const nrm=normal.array,occlusion=new Float32Array(pos.count);
  const radii=[1.8,2.9,4.3,6,8,10,13,16];
  for(let j=0;j<grid.length;j+=3){
    const nx=nrm[j],ny=nrm[j+1],nz=nrm[j+2];
    const x=grid[j]+nx*.76,y=grid[j+1]+ny*.76,z=grid[j+2]+nz*.76;
    let strength=0;
    for(let k=0;k<directions.length;k++){
      const dx=directions[k][0],dy=directions[k][1],dz=directions[k][2];
      const weight=dx*nx+dy*ny+dz*nz;
      if(weight<=.08)continue;
      for(let q=0;q<radii.length;q++){
        const d=radii[q],u=Math.round(x+dx*d),v=Math.round(y+dy*d),w=Math.round(z+dz*d);
        if(u<0||v<0||w<0||u>=width||v>=height||w>=depth)break;
        if(hit[u+width*v+row*w]){
          strength+=weight*(1-q*.106);
          break;
        }
      }
    }
    occlusion[j/3]=max(.31,1-strength*.153);
  }
  // Average occlusion along the local tangent so threads stay visible in shade.
  const temp=new Float32Array(pos.count), count=new Uint16Array(pos.count);
  for(let i=0;i<ids.length;i++){
    const a=ids[i],b=ids[i%3===2?i-2:i+1];
    temp[a]+=occlusion[b];count[a]++;
  }
  for(let i=0;i<pos.count;i++){
    const v=occlusion[i]*.64+.36*temp[i]/max(1,count[i]);
    color.array[i*3]*=v;
    color.array[i*3+1]*=v;
    color.array[i*3+2]*=v;
  }
}
// An aged, sewn cloth unit slip. The two lines are a fictional prop and do not
// identify any historical individual. Use live Chinese typesetting at texture resolution.
function chestSlip(){
  if(typeof document==='undefined')return null;
  if(!surface.label){
    const sheet=document.createElement('canvas');
    sheet.width=512;sheet.height=256;
    const p=sheet.getContext('2d');
    const rand=randomSource(524);
    p.fillStyle='#bba884';p.fillRect(0,0,512,256);
    p.lineWidth=6;p.strokeStyle='#342e22';p.strokeRect(9,9,494,238);
    p.fillStyle='#342e22';p.fillRect(9,124,500,5);
    p.textBaseline='middle';p.textAlign='center';p.font='bold 71px FangSong, SimSun, serif';
    p.fillText('第八十八師',256,70,450);
    p.font='bold 60px FangSong, SimSun, serif';
    p.fillText('五二四團 一營',256,188,460);
    p.lineWidth=3;p.strokeStyle='#cfc29e';p.setLineDash([9,6]);p.strokeRect(3,3,506,250);
    for(let i=0;i<11800;i++){
      p.fillStyle=rand()>.42?'#46372545':'#d8caab61';
      p.fillRect(rand()*512,rand()*256,rand()*5+1,rand()*4+1);
    }
    const map=new T.CanvasTexture(sheet);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    const m=surface.cloth.clone();m.map=map;m.vertexColors=false;m.normalMap=null;m.color.set(0xe0dbce);
    const g=new T.PlaneGeometry(.078,.04,22,8);
    const attr=g.attributes.position;
    for(let j=0;j<attr.count;j++){
      const x=attr.getX(j),y=attr.getY(j);
      attr.setZ(j,.00038*sin(x*422+y*48)+.00048*cos(397*y+x*55));
    }
    g.computeVertexNormals();surface.label={g,m};
  }
  const label=new T.Mesh(surface.label.g,surface.label.m);
  label.position.set(.084,.42,.1256);label.rotation.set(.21,.33,0);label.receiveShadow=true;
  return label;
}
function torso({ally,coat,trim,skin,id,close,civilian=false,medical=false,apron=false,woman=false,convalescent=false}) {
  const b = new Part(close);
  const fabric = (v,a,j) => {
    const crease = sin(7*a+j*.55)+cos(11*a-j*.6);
    const r = 1 + .008*crease;
    v.x *= r; v.z *= r;
    v.y += .0042*sin(5*a+j*.89)-.026*sat((v.y-.407)/.095)*sat((abs(v.x)-.096)/.12);
    const pleat=sat(v.z/.06)*sat((.442-v.y)/.22)*sat((v.y-.12)/.05);
    const f=abs(v.x)-.052-.056*(v.y-.19);
    v.z+=pleat*(.0043*bell(f,.018)-.0056*bell(f+.021,.013));
    const x=abs(v.x),y=v.y;
    const shoulderAO=bell(x-.104-(y-.15)*.11,.031);
    const slingAO=bell(v.x+.158-(y-.124)*.89,.032);
    const pockets=spot(x-.106,y-.335,.063,.065);
    const underChin=spot(x,y-.488,.11,.051);
    const collarAO=.31*bell(y-.527,.035);
    const beltAO=.32*bell(y-.109,.068);
    return max(.27,1+.041*crease-beltAO-collarAO-.21*pleat*bell(f+.021,.013)-sat(v.z*11)*(
        .45*underChin+.25*shoulderAO+.19*slingAO+.4*pockets+.19*bell(x,.025)));
  };
  if(close)drapedTunic(b,coat,id,ally);
  else b.cloth(coat,[
    [-.083,.208,.171,.014,.52],[-.076,.208,.171,.014,.88],[-.009,.197,.149,.008,.96],[.04,.182,.132,.002,.9],
    [.106,.162,.105,0,.72],[.142,.163,.104,0,.51],[.158,.172,.115,0,.87],
    [.179,.174,.118,0,1.06],[.19,.159,.115,0,.76],[.199,.166,.114],
    [.255,.171,.126],[.356,.194,.132],[.433,.205,.124],
    [.482,.206,.101],[.513,.163,.083,0,.9],[.532,.103,.069,0,.73],[.54,.076,.056,0,.49]
  ],18,fabric,[[-.042,.01,.021,1],[.043,.012,-.015,.2],[.167,.014,.014,2],
    [.204,.013,-.023,.6],[.242,.011,.028,4],[.29,.008,.039,1],[.423,.007,.03,.5],[.46,.007,-.022,2]]);
  const hemEnd=b.p.length;
  // Slender cord and flat twill binding. Stitching follows the curved path
  // at the same arc-length intervals even on the back of the shoulder.
  const ribbon=(tone,points,w,t,steps,sewn=.7)=>{
    if(!close)return;
    const curve=new T.CatmullRomCurve3(points.map(x=>new V(...x)));
    const color=new T.Color(tone);
    const rim=[[0,1],[.35,1.03],[.59,.98],[.71,1.013],[.77,.74],[.82,1],[.91,1.1],[1,.66],[1,-.61],[.89,-1],
      [0,-1],[-.89,-1],[-1,-.61],[-1,.66],[-.91,1.1],[-.82,1],[-.77,.74],[-.71,1.013],[-.59,.98],[-.35,1.03]];
    const fr=t=>{
      const p=curve.getPointAt(t),th=curve.getTangentAt(t);
      const ax=new V(1,0,0).addScaledVector(th,-th.x).normalize();
      const n=new V().crossVectors(ax,th);
      // Over the rounded shoulder the webbing's outer selvage sits lower.
      const fraction=bell(p.y-.51,.076)*Math.sign(p.x);
      ax.addScaledVector(n,-.269*fraction+.023*sin(9*t)).normalize();
      n.crossVectors(ax,th);
      return {p,ax,n};
    };
    const frames=Array.from({length:steps+1},(_,j)=>fr(j/steps));
    const point=({p,ax,n},x,h)=>p.clone().addScaledVector(ax,x*w/2).addScaledVector(n,h*t/2);
    b.patch(rim.length,steps,(u,s)=>{
      const [x,h]=rim[Math.round(u*rim.length)%rim.length],a=abs(x);
      const wear=.056*sin(s*63+x*13)+.03*cos(s*182-4*x)+.061*sin(s*43+2*x);
      const p=point(frames[Math.round(s*steps)],x,h+.054*sin(19*s+x));
      const stain=bell(p.y-.184,.06)+.67*bell(p.y-.392,.047)+.15*bell(p.y-.46,.018);
      const value=(a===.77?.44:a===.91?1.21:a===1?.69:1)+wear-.14*stain;
      const edge=.046*abs(x)**6;
      return [p.x,p.y,p.z,color.r*value+edge,color.g*value+edge*.63,color.b*value+edge*.39];
    });
    const mm=curve.getLength(),count=Math.ceil(sewn*mm/.0085);
    for(let i=0;i<count;i++){
      const a=fr(i*sewn/count),z=fr((i+.58)*sewn/count);
      if(a.p.y<.18||a.p.z<-.038)continue;
      for(const sign of sides){
        const one=point(a,.748*sign,1.024),two=point(z,.748*sign,1.024);
        b.line(tone===canvas?0x928166:0x98775b,one.toArray(),two.toArray(),.00046);
      }
    }
  };
  const clavicle=b.uv.length;
  if(!scans.cast)b.loft(skin,[0,0,0],[[.475,.084,.073,-.006],[.509,.075,.063,.009,.56],[.539,.068,.062,.013,.55],[.562,.064,.06,.014,.62],[.581,.056,.055,.019,.61],[.606,.061,.052,.021,.62],[.625,.057,.047,.023,.53]],close?26:10,null,(v,a)=>{
    const tendon=bell(abs(sin(a))-.61,.16);
    const band=sat((v.y-.503)/.056)
    v.y-=band*.0047*sin(a*3+.6)
    v.z+=sat(cos(a))*band*(.0027*bell(v.x,.021)+.0013*cos(v.y*93))
    v.z+=tendon*.004;
    return .83+.22*tendon;
  });
  for(let i=clavicle;i<b.uv.length;i++)b.uv[i]*=5.3;
  // Stand collar cut in two layers on a curved neckline. The mouth of the
  // collar sags forwards, with a small opening where the placket enters.
  const neckdrape=(a,h)=>-.013*cos(a)-.006*bell(sin(a),.23)*sat(cos(a))+.0037*sin(a*3+id)+h*.048*sin(a*5+.3);
  b.loft(trim,[0,0,.003],[[.506,.099,.094,0,.42],[.515,.095,.093,0,.84],[.518,.094,.092,0,1.09],
    [.521,.092,.09,0,.83],[.54,.088,.086],[.559,.083,.083],[.563,.083,.082,0,1.1],[.565,.081,.081],[.564,.076,.078,0,.61],
    [.554,.074,.076,0,.34],[.541,.065,.069,0,.21]],close?80:18,null,(p,a)=>{
      p.y+=neckdrape(a,p.y-.52);
      const gap=bell(p.x-.002,.008)*sat(cos(a));
      p.x*=.919+.021*cos(a*3)-.03*sat((p.y-.518)/.041);
      p.z=p.z*(.93+.024*sin(a*5))+.003-.004*gap;
      return 1-.55*gap-.092*sin(9*a+.5)-.17*bell(p.y-.516,.005);
    });
  if(close&&!civilian){
    for(const sign of sides){
      const tab = new T.Color(ally?0x7c3529:0x45462d);
      const coords=(u,v)=>{
        const a=sign*(.153+.682*u-.025*v);
        const h=.521+.035*v+.0016*sin(4*u)+.001*sign;
        const w=.091-.007*v+.0014*sin(v*pi);
        return [(w-.001)*sin(a),h+neckdrape(a,h-.52),w*cos(a)+.005];
      };
      b.patch(24,10,(u,v)=>{
        const pt=coords(sign===1?u:1-u,v);
        const stitched=min(abs(u-.055),abs(u-.945),abs(v-.078),abs(v-.922));
        const shadow=.52+.47*sin(pi*v)**.31-.19*bell(stitched,.026)+.064*cos(u*40-v);
        return [...pt,tab.r*shadow,tab.g*shadow,tab.b*shadow];
      });
      const [x,y,z]=coords(.37,.5);
      b.oval(0x58402d,x,y,z,.0058,.0058,.0026,[0,.429*sign,0]);
      b.oval(0xb69b6a,x+.001*sign,y+.0003,z+.001,.0046,.0046,.0026,[0,.429*sign,0]);
      b.oval(0xd1b98b,x+.001*sign,y+.001,z+.0028,.0025,.0023,.0014,[0,.429*sign,0]);
      const line=[];
      for(let k=0;k<16;k++){
        const a=(.075+.111*k)*sign;
        line.push([.076*sin(a),.56+neckdrape(a,.04),.006+.079*cos(a)]);
      }
      for(let k=0;k<line.length-1;k++)b.line(trim,line[k],line[k+1],.00124);
    }
  }
  if(close){
    // Soft trapezius ridge fills the collar under the raised harness.
    for(const sign of sides){
      b.loft(coat,[.121*sign,.494,-.003],[
        [-.046,.067,.091,0,.83],[-.032,.081,.091],[-.014,.073,.079],
        [-.007,.065,.072],[.003,.061,.067],[.009,.056,.058],[.014,.046,.044],
        [.026,.024,.039,0,.91]],30,[0,0,sign*.39],(p,a)=>{
          p.y-=.35*p.x*sign+.0023*sin(6*a)
          return .74+.095*sin(9*a)
        })
    }
  }
  if(close)ribbon(trim,[[.004,.143,.123],[-.002,.205,.129],[-.004,.244,.128],[.0006,.352,.136],[-.003,.422,.132],[.001,.461,.12],[.004,.527,.089]],.032,.010,52,1);
  else{
    b.line(trim,[0,.15,.116],[0,.36,.134],.023,.007);
    b.line(trim,[0,.36,.134],[0,.525,.09],.023,.007);
  }
  let slipStart=0,slipEnd=0
  if(civilian){
    // A workman's padded cotton coat. Braided frog closures follow
    // the chest contour, without cartridge pouches or webbing.
    const cord=[0x645542,0x4a5359,0x58483e][id]
    for(let j=0;j<6;j++){
      const y=.173+j*.061,z=[.135,.139,.142,.144,.14,.118][j]
      const end=.046+.007*sin(id*4+j*1.94)
      const p=(s,u,sign)=>[s*end*u,y+.0027*cos(u*5+j)+sign*.00243,z-.009*u*u+.0017*sin(u*4+sign*.7)]
      for(const s of sides)for(const f of sides){
        const n=close?14:3
        for(let k=0;k<n;k++)b.line(cord,p(s,k/n,f),p(s,(k+1)/n,f),close?.00149:.0027)
        if(close)b.oval(trim,s*end*.879,y,z-.006,.007,.004,.0038)
      }
      b.oval(0x302d27,.002,y,z+.0021,.009,.006,.004)
      b.oval(0xafa27b,.002,y+.001,z+.0041,.007,.005,.005)
    }
    const belt=[0x474234,0x4d4035,0x555348][id]
    b.loft(belt,[0,0,0],[[.079,.178,.127,0,.67],[.093,.181,.131,0,.85],[.107,.184,.133,0,1.12],[.123,.181,.134],[.131,.172,.123]],close?70:22,null,(a,t)=>{
       a.y+=.0087*cos(2*t)+.004*sin(4*t+id)
       return .87+.17*sin(t*19+a.y*87)
    })
    b.strap(belt,[[.11,.134,.094],[.132,.094,.096],[.14,.041,.118],[.155,-.051,.106]],.033,.008,12)
    if(apron)apron27(b,id,close,woman)
    if(!apron&&(id===2||id===0)){
       ribbon(0x897256,[[-.159,.112,.073],[-.075,.273,.129],[.065,.424,.132],[.133,.481,.087],[.149,.498,.051],[.146,.512,.023],[.116,.47,-.061],[.016,.293,-.136],[-.128,.171,-.104]],.033,.011,close?51:13,.792)
       b.loft(0x867447,[-.155,.093,.022],[[-.097,.046,.089,0,.56],[-.091,.06,.092],[-.057,.064,.103],[.016,.06,.104],[.079,.058,.094],[.095,.049,.081]],close?28:9)
       b.oval(0xc0a06c,-.201,.116,.078,.008,.009,.007)
    }
    if(id===1)for(let i=0;i<3;i++){
      const t=i*.011
      b.loft(i===1?0x665543:0x766553,[0,.496+t,0],[[-.014,.117,.111],[.0,.124,.119,0,1.15],[.02,.113,.115,0,.79]],close?52:15,null,(v,a)=>{
        v.y+=.019*sin(2*a-.6)+.008*cos(4*a)
        return .85+.083*cos(11*a+.9*i)
      })
    }
  }else{
  for (let i=0;i<5;i++) {
    const y = .206+.069*i, z = [.136,.138,.142,.14,.115][i],x=[-.002,-.004,.0003,-.003,.002][i];
    b.oval(0x372c21,x,y-.002,z-.001,.009,.008,.003);
    b.oval(0x94724a,x,y,z,.0075,.0075,.004);
    if(close){
      b.oval(0x5f4c35,x,y,z+.0035,.0048,.0048,.0016);
      for(const s of sides)b.oval(0x3f2f20,x+s*.0018,y,z+.0049,.00084,.00084,.00058);
    }
  }
  // Belt, buckle, box pouches, shoulder slings, collar tabs and jacket pockets.
  const beltWarp=(p,a)=>{p.y-=.009*cos(a-.35)-.006*sin(a*2+id);return .86+.096*sin(7*a)+.03*cos(18*a);};
  b.loft(leather,[0,0,0],[[.078,.174,.118,0,.54],[.083,.176,.121,0,1.18],[.088,.177,.12],[.094,.178,.121,0,.73],[.116,.178,.121],[.137,.177,.12,0,.99],[.139,.177,.121,0,1.22],[.145,.173,.118]],close?58:16,null,beltWarp);
  b.box(leather,-.017,.103,.126,.16,.056,.014,[0,0,.036]);
  if(close){
    for(const s of sides) {
      b.line(0x93805a,[s*.029,.078,.132],[s*.029,.128,.132],.0031);
      b.line(0x9d8052,[-.029,.103+s*.024,.132],[.029,.103+s*.024,.132],.0031);
      b.line(seam,[s*.044,.078,.129],[s*.044,.128,.129],.009,.004);
    }
    b.oval(0x251d13,.016,.106,.134,.0034,.0034,.001);
    b.line(brass,[-.027,.102,.135],[.019,.106,.135],.0022);
  }else {
    b.box(0x96724c,0,.103,.132,.067,.05,.014);
    b.box(seam,0,.103,.141,.048,.035,.007);
    b.box(brass,.003,.103,.145,.039,.005,.003);
  }
  for (const s of sides) {
    const x = .104*s, tilt = [0,s*.39,0];
    if(close){
      const pocket=new T.Color(coat);
      const coords=(u,v,flap=false)=>{
        const t=2*u-1;
        const xx=x+.053*t;
        const yy=flap?.364+v*.032-.009*sin(u*pi)*(1-v):.284+.103*v+.002*cos(4*u);
        const depth=.1445-.027*s*t-.007*t*t+.004*cos(u*9+v*3+id)+.003*sin(u*13-v*5);
        const zz=depth+.003*bell(t,.22)-.007*bell(t+.24,.11)+.002*sin(7*v)
          + (flap?.007+.013*(1-v):-.01*(1-v)**4);
        return [xx,yy,zz];
      };
      for(let tab of [false,true]){
        b.patch(20,12,(u,v)=>{
          const pt=coords(u,v,tab);
          const border=min(u,1-u,v,1-v);
          const crease=bell(u-.405,.065);
          const lum=(.72+.19*sin(v*pi)+.14*sin(u*pi)+.097*cos(u*7-v*10)-.24*bell(border,.036)-
            .18*bell(border-.08,.021)-.22*crease)*(tab?1:.86);
          return [...pt,pocket.r*lum,pocket.g*lum,pocket.b*lum];
        });
        for(let j=0;j<12;j++)b.line(trim,coords(j/12,.02,tab),coords((j+1)/12,.02,tab),.00167);
      }
      const pin=coords(.5,.32,true);
      b.oval(0x785d36,...pin,.0065,.0065,.0041);
      b.oval(0xad8c54,pin[0],pin[1],pin[2]+.003,.0046,.0046,.0016);
    }else{
      b.box(trim,x,.34,.11,.102,.104,.035,tilt,.17);
      b.box(coat,x,.377,.123,.108,.034,.022,tilt,.31);
      b.oval(brass,x,.369,.138,.006,.006,.005);
    }
    const tab=new T.Color(ally?0x752e24:0x38392d);
    if(!close)b.patch(5,2,(u,v)=>{
      const angle=(s>0?.227: -.823)+u*.596;
      const t=sin(v*pi),e=.63+.38*t+.12*bell(v-.86,.052);
      const w=.101-v*.005+.0015*t;
      return [w*sin(angle),.524+v*.026+.002*cos(7*angle),w*cos(angle)-.003,
        tab.r*e,tab.g*e,tab.b*e];
    });
    if(!close)b.oval(0xad8556,s*.038,.537,.091,.0047,.0047,.003,[0,s*.38,0]);
    if(!close)b.box(trim,s*.144,.489,-.005,.088,.012,.054,[0,0,-s*.391]);
    if(convalescent)continue
    if(close) {
      // Reinforced pocket hems and collar stitching sit just proud of the folds.
      b.line(trim,[s*.087,.524,.022],[s*.185,.472,.028],.004);
      // The keeper and its button are now on the sewn shoulder board.
      const bias=.0045*sin(id*2.77+s);
      ribbon(canvas,[[s*.086,.1,.124],[s*.102,.19,.12],[s*.11,.261,.137],[s*.116,.307,.151],
        [s*.129,.369,.157],[s*.139,.407,.119],[s*.149,.461,.088],[s*.145,.495,.046],[s*.147,.51,.006],
        [s*.139,.499,-.049],[s*.124,.46,-.09],[s*.106,.35,-.121],[s*.083,.18,-.113],[s*.073,.112,-.108]]
        .map(([x,y,z])=>[x+bias,y,z]),.036,.010,70,.93);
      const buckle=(a,t)=>[s*.116+bias+a*.018+s*.003*t,.304+t*.017-.003*s*a,.161+.002*t];
      for(const q of sides) {
        b.line(0xb29464,buckle(q,-1),buckle(q,1),.00243);
        b.line(0x9c8050,buckle(-1,q),buckle(1,q),.00243);
      }
      b.line(0x665330,buckle(-1,0),buckle(1,0),.0018);
      for(let k=0;k<4;k++){
        const x=s*(.119+k*.0023)+bias,y=.33+k*.009;
        b.oval(0x534735,x,y,.159+.0009*k,.00185,.00185,.00175);
      }
    } else {
      b.line(canvas,[s*.147,.53,-.06],[s*.148,.526,.075],.036,.022);
      b.line(canvas,[s*.148,.526,.075],[s*.133,.377,.139],.036,.019);
      b.line(canvas,[s*.133,.377,.139],[s*.083,.132,.131],.036,.018);
    }
    if(!close){
      b.box(0x65563c,s*.118,.302,.14,.039,.031,.011,[0,0,-s*.19]);
      b.box(brass,s*.118,.302,.148,.038,.009,.007,[0,0,-s*.19]);
    }
    if(medical)continue
    const pouch = ally ? 0x736243 : leather;
    for (let j=0; j<3;j++) {
      const a = s*(.409 + j*.329), ox = sin(a)*.199, oz = cos(a)*.153;
      const rot = [.032,a,-.014*s], dy=.008*sin(j*8+id+s*.7)-.008*cos(a-.28)+.005*sin(2*a+id);
      if(!close){
        b.box(pouch,ox,.108+dy,oz,.057,.114,.066,rot,.62);
        b.box(ally ? canvas : 0x70503a,ox,.148+dy,oz,.06,.042,.077,rot,.31);
        b.box(seam,ox+sin(a)*.036,.115+dy,oz+cos(a)*.036,.014,.061,.01,rot);
        b.oval(0x9f8557,ox+sin(a)*.042,.096+dy,oz+cos(a)*.042,.005,.006,.005);
      }
      if(close){
        const sag=.0037*sin(id+s+j*22);
        const patch=(v,u,k,sc)=> {
          const angle=u*2*pi/20;
          v.x=Math.sign(sin(angle))*abs(sin(angle))**.32*sc[k][1];
          v.z=Math.sign(cos(angle))*abs(cos(angle))**.32*sc[k][2];
          v.y+=.0021*sin(2*angle+.85*j)+sag*cos(angle);
          const p=1+.018*sin(5*angle+33*v.y+j)+.032*cos(4*angle+11*v.y-s*3);
          v.z*=p;v.x*=p;v.x+=sag*9*v.y;
          return .91+.06*sin(5*angle+2*j)+.054*cos(4*angle+42*v.y);
        };
        const bodyPattern=[[-.059,.023,.027,0,.52],[-.053,.026,.031],[-.044,.028,.033],[-.032,.027,.031],
          [.004,.027,.032],[.022,.028,.032,0,.64],[.047,.027,.031,0,.52]];
        const lidPattern=[[.014,.03,.035,0,.31],[.018,.032,.037,0,.91],[.022,.031,.036,0,1.1],
          [.026,.031,.036,0,.87],[.052,.031,.036],[.059,.028,.034],[.062,.022,.026]];
        for(const sc of [bodyPattern,lidPattern])b.loft(sc===bodyPattern?pouch:canvas,
          [ox,.105+dy,oz],sc,20,rot,(p,t,k)=>patch(p,t*20/(2*pi),k,sc));
        const flap=new T.Color(ally?0x95805d:0x674732);
        b.patch(12,7,(u,v)=>{
          const px=(u-.5)*.059,t=sin(u*pi),py=dy+.131+.037*v-.009*t;
          const pz=.038+.0017*t+.002*sin(v*pi),l=.62+.37*t+.13*v-.18*bell(v-.89,.08);
          return [ox+sin(a)*pz+cos(a)*px,py,oz+cos(a)*pz-sin(a)*px,flap.r*l,flap.g*l,flap.b*l];
        });
        const at=(h,r)=>[ox+sin(a)*r,h+dy+sag,oz+cos(a)*r];
        b.line(leather,at(.077,.036),at(.142,.045),.014,.006);
        b.oval(0x352817,...at(.092,.04),.006,.006,.006);
        b.oval(0xb69a64,...at(.092,.044),.0046,.0046,.0046);
        b.oval(0x3a2c1c,...at(.11,.046),.002,.003,.002);
        for(let k=0;k<2;k++)b.oval(0x382918,...at(.117+.008*k,.046),.002,.003,.002);
      }
    }
    if(!close){
      b.line(canvas,[s*.147,.534,-.04],[s*.119,.433,-.131],.035,.02);
      b.line(canvas,[s*.119,.433,-.131],[s*.078,.09,-.119],.033,.02);
    }
  }
  if(!convalescent){
  slipStart=b.ix.length
  if (ally) {
    const rot = [.21,.33,0];
    b.box(0x373c3a,.083,.422,.119,.086,.047,.006,rot);
    b.box(0xb8ab90,.084,.421,.122,.079,.04,.005,rot);
    if(!close||typeof document==='undefined')for(let i=0;i<3;i++)b.box(0x656252,.083,.408+i*.011,.123+i*.0024,.06,.003,.004,[.21,.33,0]);
  }
  slipEnd=b.ix.length
  if(close){
    ribbon(0x634630,[[-.178,.104,.066],[-.13,.187,.113],[-.043,.26,.145],
      [.039,.328,.166],[.07,.37,.183],[.108,.425,.153],[.143,.465,.103],[.15,.505,.055],
      [.151,.52,.011],[.146,.505,-.049],[.112,.449,-.097],[.035,.369,-.145],[-.067,.216,-.112],[-.146,.112,-.072]],.033,.011,82,.93);
    // Leather keeper and tongue threaded through a patinated two-bar slide.
    const rimColor=0x8e7650;
    const ring=[.119,.436,.149];
    const unit=new T.Vector3(.55,.63,-.57).normalize();
    const axis=new T.Vector3(.81,-.61,.06).normalize();
    const anchor=(u,v)=>new T.Vector3(...ring).addScaledVector(unit,v).addScaledVector(axis,u).toArray();
    for(const s of sides){
      b.line(rimColor,anchor(s*.019,-.017),anchor(s*.019,.017),.0023);
      b.line(rimColor,anchor(-.019,s*.017),anchor(.019,s*.017),.0023);
    }
    b.line(0x776042,anchor(-.019,0),anchor(.019,0),.0026);
    b.line(0xb29453,anchor(-.001,0),anchor(.001,.017),.0021);
    b.strap(0x473223,[[.069,.37,.19],[.08,.385,.185],[.109,.426,.158]],.032,.005,12);
    b.oval(0xab8b58,.081,.388,.185,.004,.004,.0027,[.3,.13,-.49]);
    for(let i=0;i<18;i++){
      const x=-.129-.00063*i,y=.374+.0044*i,z=.138-.0023*i;
      b.line(0x96825f,[x,y,z],[x-.00033,y+.00225,z-.0011],.00067);
    }
    for(let i=0;i<4;i++)b.oval(0x4c3627,-.135-i*.0014,.379+i*.012,.14-i*.0056,.0021,.002,.0023);
  } else {
    b.line(0x655743,[-.172,.105,.078],[-.034,.248,.145],.029,.018);
    b.line(0x655743,[-.034,.248,.145],[.155,.491,.106],.029,.018);
  }
  // Soft musette, bottle with a cork and the haversack's blanket roll.
  if(medical){
    const cotton=0x969077
    b.loft(cotton,[-.154,.132,.072],[[-.098,.052,.072,0,.7],[-.089,.075,.091],[-.063,.077,.096],[.041,.072,.096],[.085,.067,.089],[.108,.04,.078]],close?27:9,[.08,-.193,.045])
    b.box(0xc4bc9e,-.16,.188,.153,.114,.055,.019,[.113,-.14,0],.11)
    for(let j=0;j<2;j++)b.oval(0x5d5241,-.197+j*.066,.181,.168,.007,.008,.004)
    for(let j=0;j<3;j++){
      b.loft(0xd7c9a5,[.104+j*.034,.151,.138],[[-.044,.015,.017],[.047,.016,.016],[.051,.014,.014]],close?18:8)
      b.oval(0x594c36,.104+j*.034,.203,.138,.007,.002,.007)
    }
    b.strap(0x694e34,[[.079,.157,.15],[.099,.157,.164],[.142,.152,.169],[.184,.144,.154],[.188,.143,.121]],.018,.006,14)
    b.box(0x938665,0,.287,-.149,.262,.241,.099,null,.22)
    b.box(0xb49e78,0,.369,-.183,.263,.096,.071,null,.19)
    for(const s of sides)b.strap(leather,[[.07*s,.404,-.145],[.076*s,.372,-.223],[.076*s,.32,-.205],[.076*s,.189,-.184]],.018,.006,12)
  }else{
  if(close){waistKit(b,ally,id);shoulderRoll(b,ally,id)}
  else{
  b.box(0x726448,-.188,.008,-.068,.077,.183,.173,[-.18,.1,-.19],.27);
  b.box(canvas,-.192,.057,-.069,.095,.072,.183,[-.18,.1,-.19]);
  b.box(leather,-.238,.016,-.064,.016,.088,.035,[-.18,.1,-.19]);
  b.oval(0x746347,.164,.012,-.064,.057,.091,.072,[-.26,.51,.23]);
  b.box(dark,.16,.108,-.092,.046,.036,.037);
  b.line(leather,[.168,.103,-.061],[.22,.009,-.058],.014,.021);
  b.line(leather,[.22,.009,-.058],[.168,-.077,-.079],.014,.021);
  b.line(leather,[.16,.112,-.089],[.128,.144,-.055],.036,.016);
  }
  if (close&&(!ally||id===1)){
    campaignPack(b,ally,id,trim)
  }else if (!ally || id===1) {
    b.box(0x64593f,0,.302,-.154,.261,.274,.101,null,.23);
    b.box(0x837352,0,.382,-.185,.277,.112,.079,null,.18);
    b.loft(trim,[0,.449,-.159],[[-.182,.048,.046],[-.17,.062,.056],[.17,.062,.056],[.182,.048,.046]],close?26:10,toX);
    if(close)for(const s of sides){
      const col=new T.Color(trim);
      b.patch(48,3,(u,v)=>{
        const a=6*pi*u, r=.006+.038*u+.005*v, intensity=.65+.7*v;
        return [s*(.182+.003*v),.449+r*sin(a),-.159+s*r*cos(a),col.r*intensity,col.g*intensity,col.b*intensity];
      });
    }
    for (const s of sides) {
      b.box(leather,s*.076,.295,-.223,.022,.241,.017);
      b.box(brass,s*.076,.308,-.235,.031,.021,.01);
      b.loft(leather,[s*.076,.449,-.159],[[-.012,.065,.061],[.012,.065,.061]],10,toX);
    }
  } else {
    b.line(canvas,[-.153,.13,-.074],[0,.282,-.137],.026,.013);
    b.line(canvas,[0,.282,-.137],[.145,.498,-.054],.026,.013);
  }
  }
  }
  }
  const mesh=b.finish();
  if(slipEnd>slipStart)mesh.userData.slip=[slipStart,slipEnd]
  if(close)creaseLighting(mesh);
  // The tunic hem needs to rise with the front knee when a soldier kneels
  // or plants a foot. Keep the belt fixed and flare the cloth at the slit.
  const hem=new Float32Array(b.p.length);
  for(let j=0;j<hemEnd;j+=3){
    const x=b.p[j],y=b.p[j+1],z=b.p[j+2];
    const lift=sat((.068-y)/.152),front=sat((z+.049)/.112),left=sat((x+.12)/.18);
    const weight=lift*(.29+.71*left);
    hem[j]=.029*Math.sign(x)*weight*front;
    hem[j+1]=.139*weight*front;
    hem[j+2]=.058*weight*front;
  }
  mesh.morphTargetsRelative=true;
  mesh.morphAttributes.position=[new T.BufferAttribute(hem,3),...shapeUniform(mesh)];
  return mesh;
}

function limbs({coat,trim,skin,ally,id,close}) {
  // Each limb extends along local Y and is scaled between its IK joints.
  const thigh = new Part(close), shin = new Part(close), boot = new Part(close), upper = new Part(close), fore = new Part(close);
  const folds = (v,a,j) => {
    const wave = sin(a*5+j*.47) + sin(a*3+j*1.83);
    v.y += sin(a*2+j*.77)*.009;
    v.x *= 1+.031*wave; v.z *= 1+.037*wave;
    return 1+.077*wave;
  };
  const legs=close&&tailoredLimb(thigh,'thigh',coat,id);
  if(!close)thigh.cloth(coat,[
    [-.032,.071,.072,0,.48],[.071,.089,.088,0,.66],[.169,.094,.095],
    [.246,.089,.09],[.273,.089,.091],[.289,.086,.088,0,.84],
    [.321,.087,.09],[.345,.081,.087,0,.89],[.369,.08,.082],
    [.406,.075,.081],[.439,.068,.073,0,.83],[.468,.046,.045,0,.62]
  ],12,folds,[[.086,.009,.025,2],[.151,.009,-.032,.1],[.24,.011,-.039,.5],
    [.282,.013,.021,2],[.32,.011,.03,1],[.36,.011,-.023,1],[.41,.008,.017,2]]);
  const calf=close&&tailoredLimb(shin,'shin',coat,id);
  if(!close)shin.cloth(coat,[
    [-.059,.051,.056,0,.71],[-.025,.065,.068],[.006,.073,.076],[.035,.071,.075,0,.86],
    [.056,.074,.079],[.069,.07,.071,0,.75],[.079,.073,.071],[.101,.058,.061]
  ],12,folds,[[.018,.01,-.023,2],[.041,.01,.016,.4],[.075,.009,-.018,1]]);
  const bindings = [];
  for (let i=0;i<9;i++) {
    const y = .084 + i*.035, width = .061+.009*sin(i*.64)-.0012*i;
    bindings.push([y,width*.95,width,0,.64],[y+.006,width,width*1.05,0,1.04],[y+.031,width*.99,width*1.04,0,.91]);
  }
  shin.loft(ally?0x676b61:0x867851,[0,0,0],bindings,close?20:10,null,(v,a,j) => {
    v.y += cos(a)*.009+sin(a)*.006;
    return .97 + .05*cos(a+j*.31);
  });
  shin.loft(dark,[0,0,0],[[.352,.049,.055],[.36,.056,.063],[.42,.054,.065],[.44,.04,.05]],10);
  boot.loft(0x211f1d,[0,0,0],[[-.084,.058,.132,.058],[-.071,.062,.14,.058],[-.062,.06,.138,.058]],close?26:12);
  boot.loft(0x3a3029,[0,0,0],[
    [-.067,.058,.136,.059,.62],[-.044,.061,.134,.058],[-.019,.058,.129,.056],
    [.005,.056,.097,.029],[.032,.052,.067,.003],[.074,.053,.062,-.005]
  ],close?26:12);
  for (let i=0;i<4;i++) {
    if(close) {
      const y=.059-i*.016,z=.053+.009*i;
      for(const s of sides)boot.line(0x221e17,[s*.026,y,z],[-s*.026,y-.016,z+.016],.0032);
    }else boot.box(seam,0,.048-i*.015,.059+i*.012,.062,.008,.008,[-.24,0,.08]);
  }
  if(close){
    for(const s of sides){
      for(let i=0;i<7;i++){
        const z=-.042+i*.026;
        boot.line(0x1e1b18,[s*.052,-.076,z],[s*.049,-.086,z+.008],.009,.013);
      }
      for(let i=0;i<4;i++){
        const y=.059-i*.016,z=.053+.009*i;
        boot.oval(0x75634e,s*.027,y,z-.003,.0057,.0057,.0025);
      }
    }
    boot.loft(0x4b3931,[0,0,0],[[-.066,.061,.14,.058,.71],[-.062,.061,.14,.058,1.24],[-.06,.059,.136,.058]],28);
  }
  const arm=close&&tailoredLimb(upper,'shoulder',coat,id);
  if(!close)upper.cloth(coat,[
    [-.067,.036,.039,0,.91],[-.046,.064,.068],[.017,.079,.083],
    [.076,.076,.076],[.141,.069,.072],[.185,.068,.068],
    [.208,.059,.061,0,.71],[.225,.068,.068],[.247,.059,.062,0,.81],
    [.28,.064,.066],[.313,.059,.06],[.339,.035,.036,0,.62]
  ],10,folds,[[-.015,.008,.015,1],[.049,.01,.03,-.5],[.121,.01,-.027,2],[.167,.01,.036,-1],
    [.201,.01,-.019,.85],[.245,.009,.025,2.3],[.288,.011,.016,1.4]]);
  const sleeve=close&&tailoredLimb(fore,'sleeve',coat,id);
  if(!close)fore.cloth(coat,[
    [-.043,.042,.041,0,.69],[.021,.067,.065],[.06,.057,.061,0,.69],
    [.077,.066,.065],[.117,.063,.065],[.182,.052,.056,0,.82],
    [.2,.056,.059],[.229,.048,.049],[.249,.044,.045,0,.59]
  ],10,folds,[[.016,.012,.022,1],[.058,.01,-.016,1],[.114,.011,.026,2],[.163,.008,-.018,.5],[.21,.009,.016,1]]);
  fore.loft(trim,[0,0,0],[[.214,.053,.053],[.22,.055,.054],[.264,.048,.047],[.268,.046,.046,0,.65]],close?24:10);
  if(close) {
    fore.loft(coat,[0,0,0],[[.217,.054,.054],[.219,.057,.057],[.223,.056,.056]],24);
    fore.oval(brass,.054,.242,0,.004,.007,.007);
    fore.box(trim,.051,.237,.003,.005,.032,.037);
    dressCuff(fore,coat,trim,id)
    const lining=ally?0x706657:0x776d54;
    fore.loft(lining,[0,0,0],[[.253,.037,.038],[.269,.038,.037,0,.56],
      [.27,.039,.038,0,.98],[.275,.039,.038,0,1.12],[.279,.036,.036,0,.83],
      [.286,.035,.034,0,1.13],[.288,.034,.034,0,.8],[.29,.032,.032,0,.66]],
      36,null,(v,a,k)=>{
        v.y+=.003*cos(a*3+v.y*18)+.001*cos(a*7-k);
        return .88+.15*cos(9*a+.43*k);
      });
    fore.loft(coat,[0,0,0],[[.257,.048,.048,0,.75],[.259,.05,.049],[.262,.049,.049,0,1.14],
      [.265,.048,.048,0,.88],[.267,.043,.043,0,.4]],32);
    fore.loft(skin,[0,0,0],[[.269,.028,.028,0,.43],[.286,.026,.025,0,.77],[.292,.023,.022,0,.79]],20);
  } else {
    fore.loft(skin,[0,0,0],[[.244,.032,.033,0,.54],[.279,.031,.032],[.318,.031,.03]]);
  }
  const bareSleeve = upper.finish();
  if (ally) {
    const from=upper.p.length;
    // Period unit abbreviation stitched onto the upper left sleeve.
    upper.box(0x393f3c,.068,.108,0,.017,.054,.081);
    if(close){
      const panel=new T.Color(0xbdb591);
      upper.patch(13,14,(u,v)=>{
        const stitch=min(u,1-u,v,1-v);
        const tone=.98-.24*bell(stitch-.067,.012)-.14*bell(stitch,.017);
        return [.079,.085+.046*v,.037-.074*u,panel.r*tone,panel.g*tone,panel.b*tone];
      });
    }else upper.box(0xb9b497,.077,.108,0,.004,.047,.074);
    for (let n=0;n<3;n++) {
      const z = (n-1)*.021;
      if(n<2){
        for(const s of sides) {
          upper.box(dark,.079,.108,z+s*.0065,.003,.022,.003);
          upper.box(dark,.079,.108+s*.012,z,.003,.003,.013);
        }
        upper.box(dark,.079,.108,z,.003,.003,.015);
      }else{
        upper.box(dark,.079,.108,z-.0065,.003,.026,.003);
        upper.box(dark,.079,.108,z+.0065,.003,.014,.003);
        for(const s of sides){
          upper.box(dark,.079,.108+s*.012,z-.003,.003,.003,.01);
          upper.box(dark,.079,.108+s*.009,z+.004,.003,.003,.008,[s*.77,0,0]);
        }
      }
    }
    if(close){
      for(let i=from;i<upper.p.length;i+=3){
        const y=upper.p[i+1]-.108,z=upper.p[i+2];
        upper.p[i]+=.005-.11*y-2.2*z*z;
      }
    }
  }
  const parts={thigh:thigh.finish(),shin:shin.finish(),boot:boot.finish(),upper:bareSleeve,
    left:ally?upper.finish():bareSleeve,fore:fore.finish()};
  if(close){
    clothJoint(parts.upper,parts.fore,arm,sleeve);
    if(ally)clothJoint(parts.left,parts.fore,arm,sleeve);
    clothJoint(parts.thigh,parts.shin,legs,calf);
  }
  return parts;
}

// The fingers stay curled around the actual fore-end and grip. Blend bone-aligned
// segments in a narrow band, then contour the skin as a single continuous surface.
// Dimensions are millimetres in the receiver frame; the two meshes are shared.
const handLibrary = new Map();
function handShell(left,point=false){
  const key=point?'signal':left
  if(handLibrary.has(key))return handLibrary.get(key);
  const step=2.15, nx=88,ny=79,nz=106, xy=nx*ny;
  const zOrigin=point?-94:left?-123:154;
  const field=new Float32Array(xy*nz).fill(24);
  function chain(k,points) {
    for(let n=1;n<points.length;n++){
      const [x,y,z,r]=points[n-1],[x1,y1,z1,r1]=points[n];
      const dx=x1-x,dy=y1-y,dz=z1-z, inv=1/(dx*dx+dy*dy+dz*dz+.0001);
      const box=max(r,r1)+k+6;
      const low=[min(x,x1)+94,min(y,y1)+127,min(z,z1)-zOrigin].map(v=>max(0,Math.floor((v-box)/step)));
      const high=[max(x,x1)+94,max(y,y1)+127,max(z,z1)-zOrigin].map((v,i)=>min([nx,ny,nz][i],Math.ceil((v+box)/step)));
      for(let iz=low[2];iz<high[2];iz++)for(let iy=low[1];iy<high[1];iy++){
        const V=step*iy-127-y,W=step*iz+zOrigin-z;
        let j=iz*xy+iy*nx+low[0];
        for(let ix=low[0];ix<high[0];ix++,j++){
          const U=ix*step-94-x;
          const t=sat((U*dx+V*dy+W*dz)*inv),a=U-t*dx,b=V-t*dy,c=W-t*dz;
          const dist=sqrt(a*a+b*b+c*c)-(r+t*(r1-r));
          const h=max(0,k-abs(dist-field[j]));
          field[j]=min(field[j],dist)-h*h/(4*k);
        }
      }
    }
  }
  if(point){
    // Raised guiding hand, with the index uncurling at the MCP joint.
    chain(8,[[45,-70,-55,24],[45,-68,-26,21],[43,-62,6,17]])
    chain(7,[[42,-68,-42,14],[61,-61,-21,16],[68,-55,9,13]])
    chain(6,[[44,-68,-44,15],[29,-64,-23,18],[18,-58,4,13]])
    chain(4,[[62,-62,-22,15],[78,-53,-4,12],[78,-39,11,11],[66,-31,22,10],[54,-29,27,8]])
    chain(4,[[60,-55,-7,14],[64,-57,17,12],[67,-56,49,10],[68,-53,72,9],[67,-49,92,8]])
    for(let i=0;i<3;i++){
      const x=46-i*16,y=-56+i*2,z=9-i*4.7,r=10-i*.76
      chain(4,[[x,-62,-20,14],[x,y,z,12],[x-1,y+7,z+24,r]])
      chain(1.9,[[x-1,y+7,z+24,r],[x-2,y+23,z+17,r*.92],[x+3,y+26,z-2,r*.82],[x+6,y+17,z-12,r*.79]])
    }
  }else if(!left){
    chain(7,[[-51,-74,210,25],[-37,-62,241,23],[-37,-50,264,16],[-35,-47,277,16]]);
    chain(8,[[-44,-61,239,16],[-41,-66,257,17],[-35,-72,274,15]]);
    chain(5,[[-47,-56,230,14],[-34,-35,241,15],[-24,-23,245,14]]);
    chain(3,[[-26,-25,248,12],[-12,-12,244,12],[1,-9,243,11],[18,-17,259,10],[24,-27,270,9]]);
    chain(3,[[-42,-43,268,13],[-39,-40,283,11],[-37.4,-39,294,10.9],[-38.2,-38.9,304.8,10],
      [-37.8,-39.2,310,10.6],[-35.2,-38.3,317,9.7],[-32,-39.4,331,8.4],[-32.1,-39,334.8,8.85],[-30.1,-38.6,342,8.2],[-26,-39.1,351.4,7.25]]);
    for(let i=0;i<3;i++){
      const y=-56-i*16.3, z=295-i*9.5, r=9.65-i*.6;
      chain(4,[[-44,-61-i*4,252,12],[-43,y,z-16,r+3],[-37,y-2,z-1,r+1]]);
      chain(1.6,[[-39,y,z-6,r],[-27,y-4,z+11,r],[-7,y-7,z+12,r*.91],[12,y-4,z+7,r*.84],[19,y+6,z-5,r*.81]]);
    }
    for(let j=0;j<3;j++){
      chain(3,[[-57,-57-j*8,229,4],[-57,-50-j*11,251,5],[-50,-45-j*14,279-j*6,3.8]]);
    }
  }else{
    chain(8,[[47,-72,-57,23],[38,-69,-31,21],[33,-58,-14,19],[28,-58,15,14]]);
    chain(8,[[39,-71,-35,16],[23,-64,-29,18],[16,-62,17,15],[9,-61,32,11]]);
    chain(6,[[46,-63,-34,12],[41,-41,-31,14],[36,-25,-20,12],[29,-11,-4,11],[22,-3,10,9]]);
    chain(6,[[51,-64,-52,8],[53,-48,-37,7],[44,-35,-18,6]]);
    for(let i=0;i<4;i++){
      const z=31-i*19.6,r=10.1-i*.59,h=[0,-1,-4,-13][i];
      chain(4,[[18,-62,z,11],[1,-61,z,12],[-19,-55,z-1,r]]);
      chain(1.8,[[-17,-56,z-1,r],[-30,-40,z-4,r],[-30,-22+h,z-6,r*.97],
        [-27,-9+h,z-3,r*.84],[-20,1.5+h,z-1,r*.8]]);
    }
  }
  const strides=[1,nx,xy], idx=new Uint32Array(field.length);
  const vertices=[],faces=[],uv=[],colors=[];
  const edges=[];
  for(let d=0;d<3;d++){
    const a=(d+1)%3,b=(d+2)%3;
    for(let j=0;j<4;j++){
      const offset=[0,0,0];
      offset[a]=j&1;offset[b]=j>>1;
      edges.push([offset[a]*strides[a]+offset[b]*strides[b],d,...offset]);
    }
  }
  for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){
    const at=k*xy+j*nx+i, f=field[at];
    if(abs(f)>step*2.2)continue;
    let sx=0,sy=0,sz=0,n=0;
    for(const [off,d,cx,cy,cz] of edges){
      const v=field[at+off],w=field[at+off+strides[d]];
      if((v<0)===(w<0))continue;
      const t=v/(v-w);n++;
      sx+=cx+(d===0?t:0);sy+=cy+(d===1?t:0);sz+=cz+(d===2?t:0);
    }
    if(!n)continue;
    const id=vertices.length/3;
    idx[at]=id+1;
    vertices.push((i+sx/n)*step-94,(j+sy/n)*step-127,(k+sz/n)*step+zOrigin);
    for(let d=0;d<3;d++){
      if((field[at+strides[d]]<0)===(f<0))continue;
      const a=strides[(d+1)%3],b=strides[(d+2)%3];
      const p=idx[at-a]-1,q=idx[at-a-b]-1,t=idx[at-b]-1;
      if(min(p,q,t)<0)continue;
      if(f<0)faces.push(id,p,q,id,q,t);
      else faces.push(id,t,q,id,q,p);
    }
  }
  const n=vertices.length/3;
  const count=new Uint8Array(n),sum=new Float32Array(n*3);
  // Short convex relaxation preserves bent joints and removes grid stair steps.
  for(let pass=0;pass<2;pass++){
    sum.fill(0);count.fill(0);
    for(let p=0;p<faces.length;p+=3)for(let t=0;t<3;t++){
      const a=faces[p+t],b=faces[p+(t+1)%3];
      count[a]++;
      for(let d=0;d<3;d++)sum[a*3+d]+=vertices[b*3+d];
    }
    for(let j=0;j<n;j++)for(let d=0;d<3;d++){
      const key=j*3+d;
      vertices[key]+=.51*(sum[key]/max(1,count[j])-vertices[key]);
    }
  }
  const skinGeo=new T.BufferGeometry();
  skinGeo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));skinGeo.setIndex(faces);
  skinGeo.computeVertexNormals();
  const normal=skinGeo.attributes.normal.array;
  const dirt=randomSource(left?48:49);
  for(let i=0;i<n;i++){
    const a=i*3,x=vertices[a],y=vertices[a+1],z=vertices[a+2];
    let ao=0;
    for(const dst of [4,10,18]){
      const ix=Math.round((x+94+normal[a]*dst)/step),iy=Math.round((y+127+normal[a+1]*dst)/step),iz=Math.round((z-zOrigin+normal[a+2]*dst)/step);
      const f=field[ix+iy*nx+iz*xy];
      if(f!==undefined)ao+=sat(1-f/dst);
    }
    const contact=(1-sat((abs(x)-15)/19))*sat((y+75)/31);
    const crease=left?sin(z*.313+sin(y*.12)*.58):sin(y*.321+z*.045);
    // Short transverse creases at the PIP and DIP joints. Restrict
    // them to the back of the bent finger to keep the inner pad plump.
    const proximal=!left?spot(z-310-.091*(y+38),y+40,.86,9.4)+.74*spot(z-307.61,y+39,1.14,9.9):spot(y+23.2,x+28,.984,9.5)
    const distal=!left?spot(z-334.22+.213*(y+39),y+39,1.21,8.15):spot(y+37.55,x+29,1.53,10)
    const joint=!left?spot(z-309,y+41,1.5,10)+spot(z-333,y+39,1.19,7)+spot(z-283,y+51,1.6,31):
      spot(x+30,y+22,7,1.46)+spot(x+31,y+37,7,1.91)
    const grit=.097*cos(x*.137+sin(z*.12))*cos(y*.15-z*.08)+.094*dirt();
    const ring=left?spot(x+33,y+19,8,3):spot(z-292,y+56,8,33);
    const nail=left?spot(x+31,y+3,4.6,6)*sat(.39+.83*crease):spot(z-347,y+39,8,5)*sat((-x-33)/4);
    const knuckle=left?spot(x+28,y+27,8,19):spot(z-306,y+41,6.1,9);
    const tendon=left?0:spot(y+53+.139*(z-238),z-251,2.8,22)*sat((-x-45)/6);
    const stain=max(0,grit-.08)*2.2+.35*ring*max(0,crease)+.063*tendon;
    const light=max(.22,.94-.31*proximal-.21*distal-.19*joint-.173*ao-.205*contact-stain+(dirt()-.5)*.091+.122*knuckle+.17*nail);
    const vein=left?0:spot(y+45-.172*(z-255)+2.41*sin(z*.25),z-243,1.91,29)*sat((-x-55)/5)
    colors.push(light*(1-.18*vein),light*(.955-.033*joint-.164*ring+.38*nail),light*(.96-.05*joint-.19*ring+.59*nail+.046*vein));
    uv.push((x+z*.49)/132,(y-z*.31)/163);
  }
  const result={vertices,colors,uv,faces};
  handLibrary.set(key,result);return result;
}
function gripHands(leftPart,rightPart,skin,grip){
  const tint=new T.Color(skin).multiplyScalar(.86);
  for(const left of [false,true]){
    const g=left?leftPart:rightPart;
    const {vertices,colors,uv,faces}=handShell(left);
    const offset=g.p.length/3;
    for(let i=0;i<vertices.length;i+=3){
      g.p.push(vertices[i]*.001,vertices[i+1]*.001,vertices[i+2]*.001+(left?grip:0));
      g.c.push(tint.r*colors[i],tint.g*colors[i+1],tint.b*colors[i+2]);
    }
    for(const v of uv)g.uv.push(v);
    for(const id of faces)g.ix.push(id+offset);
  }
}
// Wrist-local geometry means the palm follows its arm even when the weapon
// has been dropped. The fingertip unrolls from the fore-end during a signal.
function wristGeometry(part,left,grip,point=false){
  const g=part.finish();
  g.translate(left?-.045:.051,left?.07:.074,left?.055-grip:-.213)
  const p=g.attributes.position,n=p.count,flex=new Float32Array(n*3),signal=new Float32Array(n*3)
  const unfold=left?new Float32Array(n*3):null
  const curlTrigger=left?null:new Float32Array(n*3),spread=left?new Float32Array(n*3):null,pad=[0,0]
  for(let i=0;i<n;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=i*3
    if(point){
      const curl=sat((z-.079)*25)*sat((x-.002)*81)
      flex[k+1]=.063*curl;flex[k+2]=-.036*curl
    }else if(left){
      const curl=sat((-x-.05)*91),rise=sat((y-.014)*21),f=curl*rise
      // Open thumb and fingers on opposite sides of the barrel. The palm
      // base remains fixed while the pads unwrap from the wooden fore-end.
      const open=sat((y+.001)*17)
      const away=Math.tanh((x+.045)*108)
      spread[k]=.047*away*open
      spread[k+1]=-.009*open*open
      spread[k+2]=.005*open
      // Uncurl the three phalanges around the knuckle line before
      // receiving a packet. The thumb turns out across the palm.
      const distal=sat((-x-.046)*72),pad20=sat((y-.006)*93)
      const finger=sat((.089-z)/.067)
      const angle=(1.153-.279*finger)*distal*pad20
      const ca=Math.cos(angle),sa=Math.sin(angle)
      const u=x+.060,w=y-.009
      const thumb=sat((x+.046)*62)*sat((y-.011)*21)
      unfold[k]=u*(ca-1)-w*sa-.026*thumb
      unfold[k+1]=u*sa+w*(ca-1)-.033*thumb
      unfold[k+2]=pad20*distal*(.006-.013*finger)+.037*thumb
      const edge=sat((z-.07)*119)
      flex[k]=f*(-.042);flex[k+1]=f*(-.056);flex[k+2]=f*.016
      signal[k]=f*edge*.011;signal[k+1]=f*edge*(-.009);signal[k+2]=f*edge*.015
    }else{
      const f=sat((z-.05)*19)*sat((x-.017)*24)
      flex[k]=.023*f;flex[k+1]=-.019*f;flex[k+2]=f*.013
      const trigger=sat((z-.067)*16)*sat((y-.015)*54)
      signal[k]=.039*trigger;signal[k+1]=-.02*trigger;signal[k+2]=-.056*trigger**2
      // Index finger curls at the two distal joints as the rifle is
      // shouldered. It straightens again before the hand leaves for the bolt.
      const distal=sat((z-.081)/.052),hinge=distal*distal*(3-2*distal)*sat((y-.014)*80)
      const turn=sat((z-.095)*23)*sat((y-.017)*119)
      const xx=x-.051+.021*hinge+.0021*turn, yy=y-.074-.020*hinge-.0015*turn
      const zz=z+.213-.012*hinge*distal
      const ox=x-.051,oy=y-.074,oz=z+.213
      let dx=(xx-ox)*hinge,dy=(yy-oy)*hinge;const dz=zz-oz
      // Sweep the contracting finger pad through the full trigger arc.
      // Correct the projected endpoint only when a sample would travel
      // inside the tapered wood. This keeps all intermediate blends clear.
      if(hinge>0&&part.close){
        for(let i=1;i<=12;i++){
          const t=i/12,px=ox+dx*t,py=oy+dy*t
          const penetration=fitting16(px,py,oz+dz*t,pad)
          if(penetration>-.00004){dx+=(pad[0]-px)/t;dy+=(pad[1]-py)/t}
        }
      }
      curlTrigger[k]=dx;curlTrigger[k+1]=dy;curlTrigger[k+2]=dz
    }
  }
  g.morphTargetsRelative=true
  g.morphAttributes.position=[new T.BufferAttribute(flex,3),new T.BufferAttribute(signal,3)]
  if(curlTrigger||spread)g.morphAttributes.position.push(new T.BufferAttribute(curlTrigger||spread,3))
  if(unfold)g.morphAttributes.position.push(new T.BufferAttribute(unfold,3))
  g.computeBoundingSphere()
  return g
}
function rifle({skin,ally,close}) {
  const g = new Part(close), stock=new Part(close);
  let strapRange
  const leftPart=new Part(close),rightPart=new Part(close),bolt=new Part(close);
  const wood = scans.weapon_walnut?(ally?0xe6cdb4:0xf0cfaf):(ally ? 0x7b4831 : 0x815131);
  const end = ally ? 1.112 : 1.269, grip = ally ? .572 : .598;
  stock.loft(wood,[0,0,0],[
    [.001,.021,.057,.065,1,-.015],[.042,.021,.054,.067,1,-.016],
    [.079,.020,.050,.069,1,-.017],[.115,.019,.048,.067,1,-.016],
    [.174,.019,.047,.058,1,-.011],[.215,.018,.043,.049,1,-.005],
    [.268,.018,.031,.039],[.333,.022,.027,.028],[.427,.026,.032,.02],
    [.52,.023,.031,.014],[.763,.022,.027,.011],[end-.146,.018,.021,.009],
    [end-.109,.017,.019,.01]
  ],close?28:10,toZ,(v,a,j)=> .91+.12*sin(a*5+j*.37));
  g.loft(0x393432,[-.015,-.065,.003],[[-.006,.019,.054],[-.003,.023,.058],[.005,.023,.058],[.008,.021,.056]],close?28:12,toZ);
  g.loft(steel,[0,.003,0],[[.257,.016,.016],[.491,.015,.015],[end,.009,.009]],close?28:10,toZ);
  g.loft(0x151619,[0,.003,0],[[end-.001,.006,.006],[end+.001,.006,.006]],8,toZ);
  stock.loft(wood,[0,.004,0],[[.52,.018,.015],[end-.206,.016,.012]],close?22:8,toZ);
  for(let i=0;i<stock.p.length/3;i++){
    const x=stock.p[i*3], y=stock.p[i*3+1],z=stock.p[i*3+2];
    stock.uv[i*2]=.028+.91*z/end;
    stock.uv[i*2+1]=.57+1.84*y-.42*x;
  }
  bolt.loft(0x93928a,[0,.01,.264],[[0,.011,.011],[.078,.011,.011]],close?20:8,toZ);
  bolt.line(steel,[-.01,.01,.287],[-.055,-.002,.286],.006);
  bolt.oval(steel,-.06,-.005,.286,.012,.012,.012);
  g.box(steel,0,-.055,.407,.04,.034,.099);
  g.box(steel,0,.021,.508,.03,.021,.063);
  g.box(steel,0,.033,.486,.027,.011,.009);
  g.box(steel,0,.021,end-.046,.008,.024,.012);
  g.box(steel,0,-.08,.334,.012,.008,.058);
  for (const dz of [.309,.362]) g.box(steel,0,-.066,dz,.011,.03,.008);
  for (const dz of [.772,end-.17,end-.115]) {
    g.loft(steel,[0,-.008,dz],[[-.016,.023,.031],[.012,.023,.031]],8,toZ);
  }
  if(close) {
    g.loft(0x38393a,[0,.004,.248],[[0,.008,.008],[.008,.011,.011],[.035,.011,.011],[.037,.012,.012],[.057,.012,.012]],22,toZ);
    g.loft(0x5b5c58,[0,.005,.341],[[0,.0138,.0138],[.009,.015,.015],[.032,.015,.015],[.034,.013,.013]],22,toZ);
    for(const d of [.286,.289,.304,.374,.38]){
      g.loft(0x252628,[0,.004,d],[[0,.013,.013],[.002,.013,.013]],18,toZ);
    }
    bolt.line(0x83847b,[-.014,.01,.288],[-.047,.0004,.287],.0058);
    bolt.oval(0x494948,-.061,-.004,.286,.0122,.0123,.0123,null,26);
    g.box(0x2b2d2f,0,-.043,.317,.01,.008,.022);
    g.line(steel,[.001,-.052,.346],[.001,-.069,.333],.0031);
    for(const s of sides)g.box(0x545554,s*.012,.033,.49,.004,.012,.022);
    strapRange=sling16(g,leather,end)
    g.box(0x4e4f4d,0,-.038,end-.166,.029,.018,.012);
    g.box(0x4e4f4d,0,-.109,.097,.027,.02,.012);
    g.loft(0x979184,[0,.004,0],[[.307,.012,.012],[.341,.012,.012]],22,toZ);
    for(const z of [.256,.329,.368,.407,.456,.789]) {
      const x=z<.37?.023:.018;
      for(const s of sides)g.oval(0x626264,s*x,-.019,z,.0021,.0045,.0045);
    }
    for(let i=0;i<8;i++)g.box(i===4?0xd7ca95:0x535657,0,.032,.48+i*.006,.023,.003,.004);
  }else{
    g.line(leather,[0,-.107,.097],[0,-.171,.407],.017,.005);
    g.line(leather,[0,-.171,.407],[0,-.165,end-.516],.017,.005);
    g.line(leather,[0,-.165,end-.516],[0,-.031,end-.164],.017,.005);
  }
  // Both levels of detail use the same independent wrist pivots.
  if(close) {
    gripHands(leftPart,rightPart,skin,grip);
    thumbDetails(leftPart,true,grip,skin)
    thumbDetails(rightPart,false,grip,skin)
    fitHand16(leftPart);fitHand16(rightPart)
    gunMetal16(g,stock,ally,end,grip)
  } else {
    rightPart.oval(skin,-.023,-.057,.278,.035,.049,.052,[-.26,0,0]);
    rightPart.oval(skin,.009,-.029,.264,.021,.021,.045,[.16,.28,0]);
    leftPart.oval(skin,.015,-.053,grip,.044,.034,.056);
    leftPart.oval(skin,.03,-.066,grip-.027,.034,.032,.038);
    leftPart.oval(skin,.036,-.023,grip-.021,.017,.037,.029,[-.67,0,0]);
    for(let i=0;i<4;i++) {
      const c=i%2?0xb77b59:skin;
      leftPart.oval(c,-.024,-.032,grip-.024+i*.02,.013,.033,.012,[-.19,0,.23]);
      rightPart.oval(c,-.007,-.052-i*.013,.312-i*.007,.034,.009,.012,[0,.13,0]);
    }
  }
  let pointer
  if(close&&ally){
    const part=new Part(true),mesh=handShell(true,true),tint=new T.Color(skin).multiplyScalar(.86)
    const {vertices,colors,faces,uv}=mesh
    for(let i=0;i<vertices.length;i+=3){
      part.p.push(vertices[i]*.001,vertices[i+1]*.001,vertices[i+2]*.001+grip)
      part.c.push(tint.r*colors[i],tint.g*colors[i+1],tint.b*colors[i+2])
    }
    for(const v of uv)part.uv.push(v)
    for(const id of faces)part.ix.push(id)
    pointer=wristGeometry(part,true,grip,true)
  }
  let refill
  if(close&&ally){
    const clip=new Part()
    clip.box(0x544d3e,0,.028,-.026,.014,.067,.005)
    for(const s of sides)clip.box(0x887753,.0064*s,.028,-.022,.002,.067,.007)
    for(let j=0;j<5;j++){
      clip.loft(0xb99559,[0,.0113*j,0],[[-.026,.0056,.0056],[-.023,.0056,.0056],[-.021,.005,.005],
        [.014,.005,.005],[.017,.0042,.0042],[.025,.0042,.0042]],12,toZ)
      clip.loft(0xa35e3b,[0,.0113*j,0],[[.024,.0039,.0039],[.036,.0037,.0037],[.049,.0003,.0003]],12,toZ)
    }
    refill=clip.finish()
  }
  const gun=g.finish()
  if(strapRange)gun.userData.sling16=strapRange
  return {gun,stock:stock.finish(),end,grip,bolt:bolt.finish(),pointer,refill,
    palmL:wristGeometry(leftPart,true,grip),palmR:wristGeometry(rightPart,false,grip)};
}

const spareCloth26=new Map()
function attire26(profile,id,close){
  const key=(profile.ward27?'patient':profile.porter26?'porter':'aid')+id+Number(close)*10+(profile.worker27?'/'+Number(profile.smock27)+'/'+Number(profile.woman27):'')
  if(!spareCloth26.has(key)){
    const g=torso({ally:true,coat:profile.woman27?[0x51423e,0x394e61,0x52615a][id]:profile.porter26?[0x5c666e,0x74695e,0x5a5c54][id]:[0x66757a,0x738399,0x657972][id],
       trim:profile.porter26?0x49463c:0x495862,skin:0xb78464,id,close,civilian:profile.porter26,medical:profile.helper26,convalescent:profile.ward27,apron:profile.smock27,woman:profile.woman27})
    if(close)registerSupport16(g)
    spareCloth26.set(key,g)
  }
  return spareCloth26.get(key)
}
function build(ally, id, close) {
  const dress = {
    ally, id, close,
    coat: (ally ? [0x66757a,0x738399,0x657972] : [0x88764d,0x887947,0x8c8350])[id],
    trim: ally ? 0x495862 : 0x685c42,
    hat: ally ? 0x515c53 : 0x707044,
    skin: (ally?[0xb48160,0xb77d5c,0xa97359]:[0xb07958,0xb88765,0xb37f60])[id]
  };
  const model={...limbs(dress), ...rifle(dress), ...face(dress), body:torso(dress)}
  if(close)for(const g of Object.values(model))if(g?.isBufferGeometry)registerSupport16(g)
  return model;
}

// Two equal-length bones. The pole vector selects which way the joint flexes.
const delta = new V(), bend = new V(), joint = new V();
const widthAxis = new V(), depthAxis = new V(), basis = new T.Matrix4();
function link(mesh, from, to, unit) {
  mesh.position.copy(from);
  delta.subVectors(to,from);
  mesh.scale.y = delta.length()/unit;
  delta.normalize();
  widthAxis.set(1,0,0).addScaledVector(delta,-delta.x).normalize();
  depthAxis.crossVectors(widthAxis,delta);
  mesh.quaternion.setFromRotationMatrix(basis.makeBasis(widthAxis,delta,depthAxis));
}
function solve(a,b,start,end,pole,length,kneel=0) {
  delta.subVectors(end,start);
  const dist = delta.length();
  delta.normalize();
  bend.copy(pole).addScaledVector(delta,-pole.dot(delta)).normalize();
  const height = sqrt(max(.0007,length*length - dist*dist*.25));
  joint.lerpVectors(start,end,.5).addScaledVector(bend,height);
  if (length>.4) joint.y = max(.075,joint.y);
  if (kneel) {
    // Pin the trailing knee as the stance settles onto the floor.
    joint.x += (-.171-joint.x)*kneel;
    joint.y += (.076-joint.y)*kneel;
    joint.z += (.035-joint.z)*kneel;
  }
  link(a,start,joint,length);
  link(b,joint,end,length);
}

// Compact front gear carried on the cloth itself. One draw per nearby man,
// shared by every role wearing the same combination of knots and straps.
const kitTemplates=new Map()
function fieldKit(k,porter){
  const key=porter?8:k.cross
  if(!key)return
  if(kitTemplates.has(key))return kitTemplates.get(key)
  const cloth=new Part(true),roll=porter?0x8f8370:key&1?0x756c53:0xb09d7b
  const ribbon=porter?0x5c5246:key&2?0x6b6249:0x948568
  if(porter||key&1){
    const s=key&4?1:-1
    cloth.strap(ribbon,[[s*.15,.479,-.073],[s*.13,.511,.006],[s*.119,.467,.106],
      [s*.106,.4,.16],[s*.084,.31,.166],[s*.12,.212,.134],[s*.155,.136,.102]],.039,.009,20)
    const at=(dx,dy)=>[s*(.107+.18*dy)+dx,.414+dy,.163-.62*dy]
    for(const a of sides){
      cloth.line(0x9b825b,at(a*.023,-.019),at(a*.023,.019),.0026)
      cloth.line(0xb3a07f,at(-.023,a*.019),at(.023,a*.019),.0029)
    }
    cloth.line(0x94704b,at(-.023,.002),at(.023,.002),.0027)
    cloth.strap(leather,[at(0,.018),at(0,.013),at(0,-.027),at(0,-.056)],.029,.009,10)
    cloth.oval(0xb69b71,s*.103,.387,.187,.004,.004,.002)
  }
  if(porter||key&2){
    // Frayed neck wrap. The cloth tracks the shoulders, not the turning jaw.
    cloth.loft(roll,[0,.521,.012],[[-.012,.096,.089,0,.61],[-.002,.103,.099,0,.94],
      [.006,.097,.093,0,.76],[.011,.099,.098,0,.93],[.021,.095,.091,0,1.07],
      [.031,.084,.082,0,.8]],37,null,(p,a)=>{
        p.y-=.028*cos(a)+.006*sin(a*3+key)+.007*sin(a*6+.1*p.y)
        return .95+.15*cos(9*a+key)
      })
    const knot=key===2?.003:-.011
    cloth.strap(roll,[[.032,.491,.106],[-.009,.493,.116],[-.03,.477,.134],[-.038,.455,.139],[-.052,.431,.134],[-.059,.417,.141]],.039,.011,23)
    cloth.strap(roll,[[knot-.076,.486,.039],[knot-.071,.491,.068],[knot-.046,.492,.106],[knot-.03,.473,.127],[knot-.011,.447,.135],[knot,.406,.139]],.034,.014,24)
    cloth.loft(roll,[-.029,.477,.125],[[-.016,.019,.008],[-.014,.027,.014],[-.006,.025,.016],
      [.009,.021,.016],[.013,.019,.012],[.016,.016,.009]],23,[0,-.11,.43],(p,a)=>{
        p.y+=.0038*sin(a*3)
        return .92+.16*cos(a*5)
      })
    for(let i=0;i<11;i++){
      const x=-.076+i*.0031
      cloth.line(roll,[x,.417,.141],[x+.003,.41-.006*sin(4*i),.138],.00082)
    }
  }
  if(porter||key&4){
    const turn=[-.17,-.21,.09]
    cloth.box(roll,-.103,.344,.156,.102,.089,.041,turn)
    cloth.box(ribbon,-.1,.369,.171,.106,.042,.024,turn)
    cloth.line(leather,[-.098,.387,.179],[-.098,.319,.182],.016,.008)
    cloth.oval(brass,-.098,.335,.187,.006,.006,.004)
  }
  const g=cloth.finish()
  kitTemplates.set(key,g)
  return g
}
// Keep the wearer's face/ears and body proportions when changing armies.
// Shared parts are read-only. This also keeps the far mesh instancing keys
// stable when an enemy pool entry returns to a 1930s campaign.
const riverBank17=new Map(),inland17=new Map(),ochre17=new WeakMap()
function armyHelmet17(id){
  if(!inland17.has(id))inland17.set(id,[false,true].map(close=>{
    const shell=new Part(close)
    steelHelmet(shell,false,0x707044,id,close,true)
    const helmet=shell.finish()
    if(close)registerSupport16(helmet)
    return {helmet}
  }))
  return inland17.get(id)
}
function defendingKit17(id){
  if(!riverBank17.has(id)){
    if(!variants.has(id))variants.set(id,{far:build(true,id,false),near:build(true,id,true)})
    const pair=variants.get(id)
    riverBank17.set(id,[false,true].map(close=>{
      const {body,upper,fore,thigh,shin,boot,gun,stock,bolt,palmL,palmR,end,grip}=close?pair.near:pair.far
      const tunic=dyedCoat16(body,1931)
      const helmet=softCap16(new Part(close),1949,id,close,true)
      const gear=earsAndStraps(false,id,close,false)
      if(close){registerSupport16(tunic);registerSupport16(helmet)}
      return {body:tunic,left:upper,upper,fore,thigh,shin,boot,gun,stock,bolt,palmL,palmR,end,grip,cap:true,helmet,gear}
    }))
  }
  return riverBank17.get(id)
}
let bladeTemplate
export function createSoldier(side, seed = 0) {
  faceMaterials();
  const ally = side === 'ally', id = abs(seed|0)%3, key = id + (ally?0:3);
  if (!variants.has(key)) variants.set(key, {far:build(ally,id,false), near:build(ally,id,true)});
  const profile=identity(side,seed),face=profile.porter||(!ally||profile.garrison)&&scans.recruits?profile.plate:key
  const traits=features(profile)
  const base=variants.get(key)
  const personal=traits&&scans.cast
  const parts=personal?{...base.far,...fittedHead(face,false,traits)}:base.far
  const near=personal?{...base.near}:base.near
  let detailed=false
  function detail(){
    if(detailed||!personal)return
    Object.assign(near,fittedHead(face,true,traits))
    registerSupport16(near.head)
    const width=near.head.userData.sideWidth15
    if(width)rig.gear.scale.x=width/(.076*(ally?[1,.975,1.034]:[.971,1.024,.993])[id])
    detailed=true
  }
  const uniform=dyedUniform(surface,profile)
  const segments=[];
  const rig=scans.cast?skinRig(face,traits):null
  const skinMaterial=rig?.skin||(id===1&&surface.young)||surface.skin||surface.portrait;
  const eyeMaterial=rig?.eyes||(id===1&&surface.youngEye)||surface.sclera||surface.portrait;
  const root = new T.Group();
  // The scene still traverses every hidden group by default. A dormant
  // role has no pose or skinning to propagate until it re-enters the stage.
  root.updateMatrixWorld=updateVisible
  root.name = side+'-'+seed;
  root.userData.profile=profile
  root.scale.set(profile.width,profile.height,profile.depth)
  function add(name, parent = root) {
    const mesh = new T.Mesh(parts[name],surface.far);
    mesh.name = name; mesh.castShadow = mesh.receiveShadow = true;
    segments.push(mesh);
    parent.add(mesh);
    return mesh;
  }
  const body = add('body'), head = add('head',body), gun = add('gun',body);
  const stock=add('stock',gun);
  const bolt=add('bolt',gun)
  const stripper=ally?new T.Mesh(near.refill,uniform.rifle):null
  if(stripper){stripper.name='refill';stripper.visible=false;gun.add(stripper)}
  if(!ally&&!bladeTemplate)bladeTemplate=fitBayonet(new T.Group(),surface.rifle,parts.end)
  const blade=ally?null:bladeTemplate.clone()
  if(blade)gun.add(blade)
  const extra=traits&&!profile.ward27&&!profile.porter26&&!profile.helper26&&fieldKit(traits,profile.porter)
  const kit=extra?new T.Mesh(extra,uniform.cloth):null
  if(kit){
    kit.name='webbing';kit.receiveShadow=true;body.add(kit)
  }
  const label=ally&&profile.portrait?.index26==null?chestSlip():null;
  if(label){body.add(label);label.visible=false;}
  const eyes = add('eyes',head), lips = add('lips',head), helmet=add('helmet',head);
  if(rig)rig.gear=add('gear',head)
  if(personal){
    head.morphTargetInfluences=Array(6).fill(0)
    rig.gear.scale.x=1+.026*traits.jaw;
    helmet.rotation.order='YXZ'
  }
  helmet.rotation.set(.016+id*.012,[-.088,.052,.07][id],[.034,-.04,.019][id]);
  helmet.position.y=ally?.004:.006;
  helmet.rotation.z+=profile.tilt
  helmet.rotation.x+=.043*Math.sin(1.43*profile.id)
  if(traits){
    helmet.rotation.y+=.095*traits.turn
    helmet.position.y+=.0043*traits.pitch
    helmet.rotation.z+=.036*traits.rest
  }
  if(profile.portrait?.index26!=null){
    const i=profile.portrait.index26
    helmet.position.y+=.0085+.0025*Math.sin(i*1.713)
    helmet.rotation.z*=.691;helmet.rotation.x*=.704
    helmet.scale.setScalar(1.005)
  }
  if(profile.portrait?.index22!=null){
    const i=profile.portrait.index22
    const lift=[.003,.002,.004,.007,.012,.012,.006,.005,.009,.005,.007,.009,.005,.007,.008,.006,.004,.008][i]??.006
    helmet.position.y+=lift
    helmet.rotation.x-=lift*2.17
    helmet.rotation.z*=.783
  }
  lips.castShadow = eyes.castShadow = false;
  lips.position.y = .051; eyes.position.y = .109;
  head.scale.set(.998/Math.pow(profile.width,.74),1.052/Math.pow(profile.height,.68),.996/Math.pow(profile.depth,.67));
  helmet.scale.set(1.02,.947,1.004);
  const muzzle = new T.Object3D();
  muzzle.name = 'muzzle';
  muzzle.position.set(0,.003,parts.end);
  gun.add(muzzle);
  const limbs = sides.map(s=>({
    s, thigh:add('thigh'), shin:add('shin'), boot:add('boot'),
    palm:add(s===1?'palmL':'palmR',body),
    upper:add(s===1?'left':'upper',body), fore:add('fore',body),
    shoulder:new V(.18*s,.426,.007),
    hand: s===-1 ? new V(-.051,-.074,.213) : new V(.045,-.07,parts.grip-.055)
  }));
  const epoch={year:1937,key:1937}
  const dress=new Map()
  const sleeves=ally?[uniform.far,uniform.cloth].map(m=>{
    if(ochre17.has(m))return ochre17.get(m)
    const k=m.clone()
    k.onBeforeCompile=m.onBeforeCompile;k.customProgramCacheKey=()=>m.customProgramCacheKey()
    k.color.multiply(new T.Color(2.12,1.12,.335))
    ochre17.set(m,k)
    return k
  }):null
  // Construct the optional uniforms on first entry only. Near and far
  // sections must switch together when the camera crosses the LOD seam.
  function setYear16(year=1937,warehouse=true){
    if(!ally){
      const river=year>=1948
      const inland=year===1931||year===1938||year===1940||year===1941||year===1942
      const key=river?1949:inland?1938:1937
      root.userData.year16=year
      root.userData.opposing17=river
      if(epoch.key===key)return
      if(river)[epoch.far,epoch.near]=defendingKit17(id)
      else if(inland)[epoch.far,epoch.near]=armyHelmet17(id)
      else epoch.near=epoch.far=null
      epoch.year=year;epoch.key=key
      const end=epoch.near?.end??parts.end
      muzzle.position.z=end
      if(blade)blade.position.z=end-.039
      return
    }
    const civilian=!!profile.porter26
    if(profile.ward27||profile.woman27||profile.worker27&&civilian&&seed%4!==1){
      detail();helmet.userData.fitted27=true;helmet.position.set(0,0,0);helmet.scale.setScalar(1)
    }
    const cap=profile.ward27||civilian||year===1931||year===1940||year>=1948
    const warehouseTag=!cap&&year===1937&&warehouse
    // The other 1937/38 companies keep their helmet and steel colour
    // without the 524th regimental slip or a borrowed divisional patch.
    const key=civilian?1932:cap?year:warehouseTag?1937:1938
    root.userData.year16=year
    root.userData.warehouseTag16=warehouseTag
    if(key===epoch.key)return
    if(warehouseTag){
      epoch.near=epoch.far=null
    }else{
      if(!dress.has(key))dress.set(key,[false,true].map(close=>{
        const model=close?near:parts
        const fitting=(profile.ward27||profile.porter26||profile.helper26)&&attire26(profile,id,close)
        const body=dyedCoat16(fitting||model.body,key)
        registerSupport16(body)
        if(!cap)return {body,left:model.upper}
        return {body,cap,sleeve:!civilian&&year>=1948&&sleeves?.[close?1:0],helmet:profile.ward27||profile.woman27||profile.worker27&&civilian&&seed%4!==1?
            coiffure27(new Part(close),profile,id,close,near.head):softCap16(new Part(close),civilian?1932:year,id,close),
          gear:earsAndStraps(true,id,close,false),left:model.upper}
      }))
      ;[epoch.far,epoch.near]=dress.get(key)
    }
    epoch.year=year;epoch.key=key
  }
  root.userData.year16=1937;root.userData.warehouseTag16=ally
  const duty27=profile.worker27?workKit27(body,Part,uniform.cloth):null
  const movement=performer({duty27,root,body,head,eyes,lips,helmet,gun,stock,bolt,label,limbs,segments,epoch,
    traits,kit,detail,stripper,distant:rig?.far,garrison:profile.garrison,
    near,parts,skinMaterial,eyeMaterial,closeSurface:uniform,side,seed,id,ally,link,solve,handShell,blade})
  const pose=rig?animateFace(rig,head,eyes,lips,movement):movement
  pose({profile,distance:ally&&!profile.garrison?0:42});
  const allMaterials={traverse(cb){
    root.traverse(cb)
    if(sleeves)for(const material of sleeves)cb({isMesh:true,material})
    for(const material of [uniform.far,uniform.cloth,uniform.stock,uniform.helmet,uniform.rifle,
      uniform.portrait,skinMaterial,eyeMaterial,rig?.mouth,rig?.far])if(material)cb({isMesh:true,material})
  }}
  function release26(){
    if(profile.portrait?.index26==null||root.visible)return
    if(detailed){
      near.head.dispose();near.eyes.dispose();near.lips.dispose()
    }
    parts.head.dispose()
    for(const pair of dress.values())for(const outfit of pair){
       if(!outfit?.cap)continue
       outfit.helmet?.dispose();outfit.gear?.dispose()
    }
    rig?.skin?.dispose();rig?.eyes?.dispose();rig?.mouth?.dispose()
    removeDetail26(face)
  }
  function close27(){
    detail()
    return [near.head,near.eyes,near.lips,near.boot,near.fore,near.thigh,near.shin,near.gun,near.stock,
      near.upper,near.palmL,near.palmR,epoch.near?.body||near.body,epoch.near?.helmet||near.helmet,epoch.near?.gear||near.gear]
  }
  function evict27(){
    if(!detailed||!personal||ally||root.visible)return false
    pose({profile,age:0,time:0,distance:64,death:0})
    for(const k of ['head','eyes','lips']){
      if(k==='head'&&near[k]===head.geometry)return false
      near[k]?.dispose();near[k]=base.near[k]
    }
    detailed=false
    return true
  }
  return {root,pose,muzzle,profile,allMaterials,setYear16,release26,close27,evict27,warm26:detail,bayonetTip:blade?.getObjectByName('point11')};
}
function updateVisible(force){
  if(this.visible)T.Group.prototype.updateMatrixWorld.call(this,force)
}
