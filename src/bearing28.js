// The route up-screen follows the advance. Only reverse the north
// indicator in operations whose forward axis runs south. The HUD and
// the map must always agree, including the northbound return crossing.
export function north28(state){
  return state.stage==='jiangqiao'||state.stage==='dujiang'&&state.voyage17?.leg!==1?180:0
}
