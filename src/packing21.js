// Pack entire houses, never individual floors. The empty texel at all
// faces prevents interpolation across adjacent pages. A small street index
// permits direct addressing with the warehouse's three sampler slots.
const {min,max,round,ceil}=Math
export const X21=420,Z21=372,OX21=35,OZ21=36,S21=6
export function pack21(directory){
  const lots=directory.map((row,i)=>({i,w:row[4]+2,h:row[5]+2,d:row[6]+2}))
  const volume=lots.reduce((sum,q)=>sum+q.w*q.h*q.d,0)
  const sorted=[...lots].sort((a,b)=>b.w*b.h*b.d-a.w*a.h*a.d)
  let best=null
  // Front and top corners of earlier blocks define the possible starts.
  // Adjacent lots can be stacked above a short one without a second page.
  for(const base of [84,108,132,160,192,222,252]){
    const slots=[],xSet=new Set([0]),ySet=new Set([0]),zSet=new Set([0])
    let W=1,H=1,D=1
    for(const n of sorted){
      let fit=null,cost=Infinity
      for(const y of ySet)for(const z of zSet)for(const x of xSet){
        const w=x+n.w,h=y+n.h,d=z+n.d
        if(w>base||d>base||h>254)continue
        const score=max(h,H)*1e6+max(w,W)*max(d,D)*4+y*144+z*11+x
        if(score>=cost)continue
        let clear=true
        for(const r of slots){
          if(x>=r.w||y>=r.h||z>=r.d||w<=r.x||h<=r.y||d<=r.z)continue
          clear=false;break
        }
        if(clear){fit={i:n.i,x,y,z,w,h,d};cost=score}
      }
      if(!fit)break
      slots.push(fit)
      xSet.add(fit.w);ySet.add(fit.h);zSet.add(fit.d)
      W=max(W,fit.w);H=max(H,fit.h);D=max(D,fit.d)
    }
    const cells=W*H*D
    if(slots.length!==lots.length||best&&cells>=best.cells)continue
    slots.sort((a,b)=>a.i-b.i)
    best={w:W,h:H,d:D,cells,offset:slots.map(q=>[q.x+1,q.y+1,q.z+1]),volume}
  }
  if(!best)throw Error('房屋光场未能放入显存页')
  return best
}
export function addresses21(chart,book){
  const data=new Uint8Array(4*X21*Z21)
  for(let rim=1;rim>=0;rim--){
    for(let i=0;i<chart.length;i++){
      const [hash,x,y,z,nx,ny,nz]=chart[i],offset=book.offset[i]
      const x0=round((x+OX21)*S21),z0=round((z+OZ21)*S21)
      if(x0<0||z0<0||x0+nx>X21||z0+nz>Z21)throw Error('建筑超出街道光照索引 '+hash)
      for(let v=-rim;v<nz+rim;v++)for(let u=-rim;u<nx+rim;u++){
        if(x0+u<0||z0+v<0||x0+u>=X21||z0+v>=Z21)continue
        const k=4*(x0+u+X21*(z0+v))
        data[k]=u+offset[0];data[k+1]=offset[1];data[k+2]=v+offset[2];data[k+3]=ny
      }
    }
  }
  return data
}
