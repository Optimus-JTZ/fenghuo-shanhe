// The light field stores a room ID separately from irradiance.
// Respond to a broken wick in the draw of the impact itself, even when
// a high-resolution diffuse transport solve is already in flight.
export function wicks20(site,bits){
  bits.fill(0)
  if(!site)return
  for(const source of site.lamps){
    const id=1+source.p.index*4+source.level
    if(source.part.broken&&id<128)bits[id>>>5]|=1<<(id&31)
  }
  site.extinct20=bits
}
export function lit20(site,id){
  return !(site?.extinct20?.[id>>>5]&(1<<(id&31)))
}
export const wickShade20=`
  if(district19&&giWeight>.0001){
    uint wick20=uint(clamp(floor(giVis.g*255.+.5),0.,127.));
    uint broken20=outage20[int(wick20>>5u)]&(1u<<(wick20&31u));
    if(broken20!=0u)giFlux.a=0.;
  }
`
