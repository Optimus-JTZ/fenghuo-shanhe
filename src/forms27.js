import {scans} from './props.js'
const {abs}=Math
const shades=[[.35,.262,.214],[.115,.102,.087],[.363,.222,.127],[.328,.302,.264],[.169,.203,.247],[.616,.549,.435]]
export function actualShape27(faces,part){
  const name=part.herbs27?'herbs27':part.model
  const lib=scans.forms33?.metadata?.[name]?scans.forms33:scans.forms32?.metadata?.[name]?scans.forms32:scans.forms31?.metadata?.[name]?scans.forms31:scans.forms30?.metadata?.[name]?scans.forms30:scans.forms29?.metadata?.[name]?scans.forms29:scans.forms28?.metadata?.[name]?scans.forms28:scans.forms27
  if(!lib||!part.records.length)return false
  const slot=lib.metadata[name]
  if(!slot)return false
  const [offset,count]=slot
  const grid=new Uint8Array(lib.raw,lib.start+offset,count*7)
  const m=part.records[0].matrix.elements
  if(count+faces.length>15700)return false
  // The mesh may face any of the four walls. Read the same transform used
  // by the instanced render and project each light blocker into room space.
  for(let i=0;i<grid.length;i+=7){
    const u=(grid[i]+grid[i+3]-64)/24,v=(grid[i+1]+grid[i+4]-64)/24,w=(grid[i+2]+grid[i+5]-64)/24
    const W=(grid[i+3]-grid[i])/24,H=(grid[i+4]-grid[i+1])/24,D=(grid[i+5]-grid[i+2])/24
    const x=m[12]+u*m[0]+v*m[4]+w*m[8],y=m[13]+u*m[1]+v*m[5]+w*m[9],z=m[14]+u*m[2]+v*m[6]+w*m[10]
    const a=abs(W*m[0])+abs(H*m[4])+abs(D*m[8]),b=abs(W*m[1])+abs(H*m[5])+abs(D*m[9])
    const c=abs(W*m[2])+abs(H*m[6])+abs(D*m[10])
    const color=shades[grid[i+6]]
    faces.push([x-a,y-b,z-c,x+a,y+b,z+c,color[0],color[1],color[2]])
  }
  return true
}
