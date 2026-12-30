// Local landmarks in millimetres. The upper row is fixed to the skull.
// The lower row and the tongue follow different lever arms of the jaw.
// Use the aperture mesh's existing skin weights and material, no extra draw.
const {abs,min,max,sin,cos,PI}=Math
export function enamel19(centers,ring,source,extra){
  const [cx,cy,cz]=centers[0]
  let minX=1000,maxX=-1000,minZ=1000,maxZ=-1000
  for(const i of ring){
    const x=source[3*i]*1000,z=source[3*i+2]*1000
    minX=min(minX,x);maxX=max(maxX,x);minZ=min(minZ,z);maxZ=max(maxZ,z)
  }
  const middle=.5*(minX+maxX)
  const span=(maxX-minX)*.5,shrink=max(.77,min(1.085,span/21.5))
  const jaw=max(.0152,min(.0274,(maxZ-minZ+.8)/(span*span)))
  const depth=min(cz,maxZ-.21)
  const count=extra?20:10
  const v=[],idx=[]
  function loft(rows,column,callback){
    const base=v.length
    for(let i=0;i<rows;i++)for(let j=0;j<column;j++){
      v.push(callback(i,j,j*2*PI/column))
      if(!i)continue
      const a=base+column*(i-1)+j,b=a-j+(j+1)%column
      idx.push(a,b,a+column,b,b+column,a+column)
    }
    const last=base+column*(rows-1)
    for(let i=1;i<column-1;i++)idx.push(base,base+i+1,base+i,last,last+i,last+i+1)
  }
  for(const bottom of [false,true])for(const sign of [-1,1]){
    let x0=.088
    const widths=bottom?[5.4,5.52,5.79,5.85]:[7.92,6.14,5.81,5.47]
    const sections=[[.031,0],[.736,.096],[.926,.527],[1,2.42],[.984,4.54],[.863,7.32],[.633,8.63]]
    for(let k=0;k<widths.length;k++){
      const w=widths[k]*shrink
      const center=x0+w*.5
      const lower=bottom?-.971+abs(center)*.021:-1.147+(k===1?.31:k===2?-.13:.073)+.121*sign
      const stage=bottom?-1:1
      loft(sections.length,count,(i,j,a)=>{
        const [scale,height]=sections[bottom?sections.length-1-i:i]
        const A=cos(a),B=sin(a)
        const delta=scale*SignPow(A,.583)
        const X=sign*center+delta*(w*.498)
        const dy=stage*(height+.146*delta*delta+.082*sign*sin(3*a))
        const y=cy+lower+dy
        const z=depth-7.0-(bottom?1.293:0)-jaw*X*X+scale*1.945*SignPow(B,.671)
        const tone=(1-.029*k)*(.952+.021*sin(2.92*X)+.031*sign)
        return [middle+X,y,z,tone*(.842+.128*B+.016*sin(7*a)),height/8.63,bottom?-3:-2,bottom?-7.92:0,bottom?-.83:0,0]
      })
      x0+=w+.034
    }
  }
  loft(extra?10:6,count,(i,j,a)=>{
    const theta=PI*(i/(extra?9:5)-.5),t=cos(theta)
    const x=15.58*t*cos(a),z=8.36*t*sin(a)
    const margin=1-abs(x)/16
    return [middle+x,cy-6.1+3.367*sin(theta)-.69*margin,depth-17.251+z,
      .6+.39*sin(theta),margin,-4,-3.201,-1.147,1.13]
  })
  return {count:v.length*3,index:idx.length,write(pos,uv,deltas,ia,start,offset){
    for(let i=0;i<v.length;i++){
      const [x,y,z,u,w,t,jawY,jawZ,lift]=v[i],j=start+3*i
      pos[j]=x*.001;pos[j+1]=y*.001;pos[j+2]=z*.001
      uv[j]=u;uv[j+1]=w;uv[j+2]=t
      deltas[0][j+1]=jawY*.001;deltas[0][j+2]=jawZ*.001
      deltas[4][j+1]=lift*.001
    }
    for(let i=0;i<idx.length;i++)ia[offset+i]=start/3+idx[i]
  }}
}
function SignPow(x,y){return Math.sign(x)*Math.pow(abs(x),y)}

