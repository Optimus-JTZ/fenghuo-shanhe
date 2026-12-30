// Visibility beyond the window is shared by nearby properties. Each band
// represents one storey, with the transmitted light determined from remaining
// wall area. Recompute the receiving rooms only on a visible silhouette change.
const {abs,hypot,max,min,round}=Math
export function surround27(site){
  const nodes=[]
  const axis=(p,q)=>max(0,abs(p.x-q.x)-p.hx-q.hx)
  const dist=(p,q)=>hypot(axis(p,q),max(0,abs(p.z-q.z)-p.hz-q.hz))
  for(const p of site.plots){
    p.neighborhood27=[]
    p.skyBands27=[]
    for(let k=0;k<p.levels;k++){
      const band=p.panels.filter(q=>q.level===k),deck=p.decks.filter(q=>q.level===k)
      const parts=band.concat(deck)
      const row={p,parts,cover:12,viewers:[],sail:p.style==='tent',bounds:[p.x-p.hx,p.z-p.hz,p.x+p.hx,p.z+p.hz,k*p.rise,(k+1)*p.rise+.086]}
      let area=0
      for(const q of parts){
        q.shadowBand27=row
        q.surface27=q.kind==='panel'?q.H*max(q.W,q.D):q.W*q.D*.42
        area+=q.surface27
      }
      row.area=area
      if(area>.016){
        p.skyBands27.push(row)
        nodes.push(row)
      }
    }
  }
  for(const obj of site.extra27.works){
    if(!obj.canopy)continue
    const q=obj.canopy
    const row={p:obj,cover:12,parts:[q],area:1,viewers:[],sail:true,bounds:[obj.x-obj.hx,obj.z-obj.hz,obj.x+obj.hx,obj.z+obj.hz,q.Y-.23,q.Y+.293]}
    q.shadowBand27=row;q.surface27=1
    nodes.push(row)
  }
  for(const n of nodes){
    const p=n.p
    for(const other of site.plots){
      if(p===other)continue
      const d=dist(p,other)
      if(d>(p.canopy?6.71:11.864))continue
      other.neighborhood27.push(n)
      n.viewers.push(other)
    }
  }
  site.shadows27=nodes
}
// The fractional coverage is quantised only in the distant obstruction test.
// In the actual room each breach still uses all its remaining brick courses.
export function updateBand27(row){
  let visible=0
  for(const q of row.parts)if(!q.broken)visible+=q.surface27*min(1,max(0,q.health))
  const step=round(12*visible/row.area)
  if(row.cover===step)return false
  row.cover=step
  return true
}
export function bands27(p){
  if(!p.neighborhood27?.length)return []
  const records=[]
  for(const n of p.neighborhood27)if(n.cover){
    const factor=n.cover/12
    records.push([...n.bounds,(n.sail?.42:.458)*factor,(n.sail?.738:.936)*factor])
  }
  return records
}
