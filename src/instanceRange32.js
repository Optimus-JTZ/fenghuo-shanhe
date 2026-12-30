// For exclusive DynamicDrawUsage staging attributes only. Producers supply
// the union of modified *slots*, including the shadow-only tail. The range
// is not reset each frame: WebGLAttributes clears it on an actual upload.
export function instanceRange32(attribute,first,end){
  if(first>=end)return
  const start=first*attribute.itemSize,stop=end*attribute.itemSize
  const ranges=attribute.updateRanges
  if(ranges.length===1){
    const r=ranges[0]
    const a=Math.min(start,r.start),b=Math.max(stop,r.start+r.count)
    r.start=a
    r.count=b-a
  }else{
    attribute.addUpdateRange(start,stop-start)
  }
  attribute.needsUpdate=true
}
