import {addPlot19} from './plots19.js'
import {liaoRoom33} from './liaoRoom33.js'
import {liaoStreet33} from './liaoStreet33.js'

// The original 1948 cable routes refer to plot numbers. Keep every
// existing telephone, cobbler's bench and shipyard in its original slot.
const sites={
  bridge:[
    ['westbag33','西哨送信處',-12.216,-20.761,5.557,3.536,4.214,'city','desk'],
    ['bridgeMedic33','同濟接護',12.203,-20.827,5.478,3.552,4.173,'city','clinic'],
    ['issue33','工廠收發',-12.173,-30.636,5.579,4.025,4.693,'mill','desk'],
    ['loomFix33','鈑工房',12.127,-30.651,5.687,4.047,4.758,'mill','repair'],
    ['press33','虬江報房',-3.428,13.657,5.301,3.547,4.472,'city','desk'],
    ['bridgePhone33','橋南電話間',4.793,13.332,6.582,4.499,4.488,'city','relay']
  ],
  yard22:[
    ['heel33','楦頭作坊',-23.472,-16.478,7.621,7.387,4.548,'loam','repair'],
    ['linen33','北院裁縫',23.482,-16.351,7.513,7.361,4.217,'reed','cloth'],
    ['shoeform33','西院鞋鋪',-23.581,3.772,7.982,9.874,4.856,'loam','repair'],
    ['sockset33','村東聽線房',23.471,3.819,7.947,9.819,4.978,'loam','relay'],
    ['triage33','西院救護',-23.342,17.981,8.008,9.684,4.951,'reed','clinic'],
    ['bread33','東院大灶',23.553,18.161,8.047,9.341,4.66,'loam','tea']
  ],
  railway22:[
    ['ballast33','換軌棚',-23.594,-16.683,7.447,7.457,4.616,'steel','repair'],
    ['marker33','信號班',23.395,-16.721,7.459,7.58,4.949,'station','relay'],
    ['dispatch33','道口值班',-23.452,3.891,7.944,10.337,4.895,'station','desk'],
    ['sleeper33','枕木場',23.483,3.741,8.125,9.811,4.652,'steel','repair'],
    ['drivers33','南道班',-23.451,18.681,7.943,8.293,4.617,'station','inn'],
    ['aid33','下行接運',23.384,18.874,8.052,8.192,4.653,'reed','clinic']
  ],
  coast22:[
    ['saltbin33','鹽場過斗',-23.543,-16.842,7.618,7.168,4.636,'salt','stores'],
    ['shorePhone33','望海接線',23.431,-16.682,7.595,7.247,4.677,'reed','relay'],
    ['net33','西院補網',-23.376,3.633,7.913,9.834,4.621,'salt','repair'],
    ['boatmen33','海口船戶',23.457,3.891,7.942,10.127,4.773,'loam','inn'],
    ['rush33','葦席行',-23.549,17.805,7.729,9.254,4.953,'reed','cloth'],
    ['coastCare33','轉送登記',23.361,17.93,7.861,9.779,4.698,'salt','clinic']
  ]
}
export function layoutsLiao33(site){
  const list=sites[site.place]
  if(!list)return
  if(site.place==='bridge')site.area.bounds.splice(0,4,-19.42,19.42,-33.58,16.541)
  else {
    // The old outer houses opened a little strip of land behind the
    // salt store and signal room. Widening the yard must not remove it.
    const front=site.plots.reduce((z,p)=>Math.min(z,p.z-p.hz-1.13),-30)
    site.area.bounds.splice(0,4,-28.126,28.129,front,24.813)
  }
  for(const [trade,name,x,z,w,d,h,face33,role33]of list){
    addPlot19(site,{trade,name,x,z,w,d,h,face33,role33,angle:0,style:'liao33',stories:1,
      newRoof:true,addition28:true,addition33:true,liao33:true})
  }
}
export function buildLiao33(kit){
  if(kit.p.liao33)liaoRoom33(kit)
}
export function outsideLiao33(site){
  if(sites[site.place])liaoStreet33(site)
}
