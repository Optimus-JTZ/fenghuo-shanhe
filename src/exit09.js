import {art} from './exit09_art.js'
import {city} from './exit09_city.js'
import {stations} from './exit09_hall.js'
import {fireLane} from './exit09_fx.js'
// The street and covered receiving bay are condensed for the first-person route.
export function exit09Firing(t){
  const phase=t%4.8
  return phase>=.35&&phase<1.92
}
export function exit09(group,block){
  group.name='十月卅一 · 長街'
  const stage=art(group,block)
  city(stage)
  const receive=stations(stage)
  const fx=fireLane(stage,exit09Firing)
  stage.finishArt()
  function update(dt,t,progress=0,event=null){
    stage.updateArt(t)
    receive(progress,event)
    fx(t,progress)
  }
  update(0,0)
  return {update,bounds:[-19,39,-17.5,18.5]}
}
