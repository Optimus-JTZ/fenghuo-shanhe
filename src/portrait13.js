// The original four defenders already have a unique full frame or quadrant
// (Zhou, Man and the two small portraits in castface). The three new atlases
// contain only attacker albedos. A mesh registration is not a texture slot.
export const GRID=8, TILE=288, WIDTH=GRID*TILE
export const CROP_X=.141,CROP_Y=.154,SPAN_X=.718,SPAN_Y=.846

// New atlas. Rows are independent images of the three new squads.
// Positions are measured in each source cell, not global texture space:
// left pupil, right pupil, eye line, nose base, lip line, chin, mouth centre.
const anchors22=[
  [.334,.695,.351,.591,.724,.962,.517],
  [.334,.693,.322,.587,.743,.961,.522],
  [.328,.705,.345,.578,.731,.977,.518],
  [.354,.705,.306,.548,.707,.944,.517],
  [.343,.686,.303,.553,.707,.929,.497],
  [.358,.703,.317,.579,.735,.962,.541],
  [.353,.703,.339,.586,.737,.979,.551],
  [.347,.694,.326,.584,.744,.977,.518],
  [.362,.711,.332,.588,.734,.962,.537],
  [0.337321,0.686603,0.342105,0.602871,0.748804,0.983254,0.511962],
  [0.334928,0.69378,0.332536,0.595694,0.741627,0.973684,0.516746],
  [0.351675,0.688995,0.342105,0.602871,0.748804,0.980861,0.516746],
  [0.337321,0.688995,0.303828,0.583732,0.736842,0.985646,0.526316],
  [0.339713,0.69378,0.282297,0.557416,0.712919,0.956938,0.514354],
  [0.34689,0.679426,0.30622,0.562201,0.708134,0.971292,0.533493],
  [0.339713,0.712919,0.315789,0.58134,0.727273,0.971292,0.5311],
  [0.339713,0.698565,0.296651,0.559809,0.710526,0.988038,0.519139],
  [0.351675,0.720096,0.296651,0.569378,0.741627,0.983254,0.5311]
]
const rims22=[
 [.300714,.674031,.383126,.496194,.717563],
 [.328478,.675418,.396070,.509866,.731000],
 [.314563,.685920,.367521,.504902,.699840],
 [.337756,.695527,.343854,.526125,.688987],
 [.345552,.681590,.362364,.515614,.701976],
 [.324637,.694209,.350961,.512430,.685701],
 [.318785,.675597,.337998,.503820,.676334],
 [.319570,.680243,.360156,.505828,.690732],
 [.336873,.677550,.382184,.512070,.724382],
 [0.327604,0.697661,0.366608,0.512903,0.705192],
  [0.313292,0.684317,0.329309,0.502708,0.664151],
  [0.331621,0.686009,0.347042,0.513951,0.684358],
  [0.345075,0.680326,0.374427,0.514163,0.71213],
  [0.330306,0.681522,0.339698,0.508609,0.667424],
  [0.344427,0.67735,0.353412,0.519786,0.676307],
  [0.341757,0.687885,0.31779,0.515576,0.646908],
  [0.35429,0.673748,0.366625,0.516799,0.691722],
  [0.345254,0.674336,0.345816,0.51113,0.657379]
]
const range22=(u,a,b,x,y)=>x+(y-x)*(u-a)/(b-a)
function remap22(i,u,v){
  const [x1,x2,eyes,nose,lips,chin,mouth]=anchors22[i]
  const [l,r,E,M,L]=rims22[i],N=E+(L-E)*.621
  const t=Math.min(1,Math.max(0,(v-E)/(L-E)))
  const centre=(x1+x2)*.5*(1-t)+mouth*t
  const x=centre+(u-(l+r)*.5*(1-t)-M*t)*(x2-x1)/(r-l)
  const y=v<E?range22(v,0,E,.014,eyes):v<N?range22(v,E,N,eyes,nose):
    v<L?range22(v,N,L,nose,lips):range22(v,L,L+.201,lips,chin)
  return [Math.max(.022,Math.min(.978,x)),Math.max(.017,Math.min(.982,y))]
}
export function portraitSlot(seed,ally=false){
  if(ally){
    if(seed>=288&&seed<368){
      const i=seed-288
      return {atlas:'portrait27_'+Math.floor(i/16),col:i%4,row:Math.floor(i%16/4),grid:4,index26:i+128,index27:i}
    }
    if(seed>=160&&seed<288){
      const i=seed-160
      return {atlas:'portrait26_'+Math.floor(i/16),col:i%4,row:Math.floor(i%16/4),grid:4,index26:i}
    }
    if(seed>=145&&seed<154)return {atlas:'portrait13_front24',col:(seed-145)%3,row:Math.floor((seed-145)/3),grid:3,index22:seed-136}
    if(seed>=136&&seed<145)return {atlas:'portrait13_front22',col:(seed-136)%3,row:Math.floor((seed-136)/3),grid:3,index22:seed-136}
    const i=seed-100
    return i>=0&&i<36?{atlas:'portrait13_allies',col:i%6,row:Math.floor(i/6),grid:6}:null
  }
  const i=seed-6
  if(i<0||i>=189)return null
  return {atlas:'portrait13_'+Math.floor(i/64),col:i%8,row:Math.floor(i%64/8)}
}
// Work in the original normalized UV coordinates. Remap the anatomical
// vertices once on upload, preserving the registered mask and all eye/lip
// morphs. A small guard band isolates each atlas cell at lower mip levels.
export function registerPortrait(attr,num,slot){
  const out=attr.clone(),a=out.array
  const grid=slot.grid||GRID
  const sx=(num-6)%4,sy=Math.floor((num-6)%12/4)
  const guard=x=>Math.min(.96,Math.max(.04,x))
  for(let j=0;j<a.length;j+=3){
    const x=guard((a[j]*4-sx-CROP_X)/SPAN_X)
    const y=guard(((1-a[j+1])*3-sy-CROP_Y)/SPAN_Y)
    const pos=slot.index22==null?null:remap22(slot.index22,x,y)
    a[j]=(slot.col+(pos?pos[0]:x))/grid
    a[j+1]=1-(slot.row+(pos?pos[1]:y))/grid
  }
  return out
}
