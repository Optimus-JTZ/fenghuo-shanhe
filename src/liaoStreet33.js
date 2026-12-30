import {liaoApron33} from './liaoApron33.js'
import {coast33} from './liaoCoast33.js'
import {railway33,village33} from './liaoTashan33.js'
import {bridge33} from './liaoBridge33.js'
export function liaoStreet33(site){
  const f={coast22:coast33,railway22:railway33,yard22:village33,bridge:bridge33}[site.place]
  if(f)f(liaoApron33(site))
}
