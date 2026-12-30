import {streets31} from './luoStreets31.js'
import {farm31} from './luoFarm31.js'
import {creek31} from './luoCreek31.js'
import {rubble31} from './luoRubble31.js'
import {streetOld31} from './luoStreet31.js'
export function luoYard31(site){
  const action={fields:farm31,canal:creek31,ruins:rubble31,luodian:streetOld31}[site.place]
  if(action)action(streets31(site))
}
