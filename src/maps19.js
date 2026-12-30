import {buildWuhan18} from './wuhan18.js'
import {buildRail18} from './rail18.js'
import {buildHuai18} from './huai18.js'
import {buildTaier17} from './taier17.js'
import {buildRiver17} from './river17.js'
import {buildTheatre16} from './theatres16.js'
import {buildFrontier15} from './frontier15.js'
import {scenes22} from './geography22.js'
const planners=[
  [buildFrontier15,'bridge luodian fields ruins canal'],
  [buildTheatre16,'jiangqiao dujiang '+scenes22.join(' ')],
  [buildTaier17,'taierzhuang kiln17 lane17 lock17'],
  [buildRiver17,'north17 inland17 river17'],
  [buildWuhan18,'whRail18 whBank18 whRoad18 wuhan18'],
  [buildRail18,'rail18 railVillage18 railCut18 railFort18'],
  [buildHuai18,'huai18 huaiField18 huaiVillage18']
]
export const builders19=new Map(planners.flatMap(([fn,ids])=>ids.split(' ').map(x=>[x,fn])))
export function area19(place){
  return {place,boxes:[],solids:[],bounds:[-19,19,-30,13],rooms:[]}
}
