import {works32} from './hanWorks32.js'
import {rail32} from './hanRail32.js'
import {quay32} from './hanQuay32.js'
import {road32,fort32} from './hanField32.js'
export function hanStreet32(site){
  const build={whRail18:rail32,whBank18:quay32,whRoad18:road32,wuhan18:fort32}[site.place]
  if(build)build(works32(site))
}
