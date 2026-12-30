import * as T from '../vendor/three.module.js'
import {prop19} from './set19.js'
import {oarsman17} from './rowers17.js'
const {PI,sin,cos,max,min,exp}=Math
const H=PI/2
export function cargo30(parent,key,x=0,y=0,z=0,heading=0,scale=1){
 const asset=prop19(key)
 const m=new T.Mesh(asset.g,asset.mat)
 m.name=asset.label;m.castShadow=m.receiveShadow=true
 m.position.set(x,y,z);m.rotation.y=heading;m.scale.setScalar(scale)
 parent.add(m)
 return m
}
export function launch30(k,deck){
 // Preserve the distant flotilla, shoreline, signal lamps and firing
 // sequences that surround the steersman's original path.
 for(let i=0;i<83;i++)k.r()
 const crew=[]
 for(const key of ['shell30','sole30','thwarts30','standingrig30'])cargo30(deck,key)
 const tiller=cargo30(deck,'tiller30',0,0,5.896)
 for(const a of [-1,1]){
   const seat=-2.148+.054*a
   crew.push(oarsman17(k,deck,a,seat,1.369))
   cargo30(deck,'ration29',a*.654,.001,.996,.033*a,.938)
   cargo30(deck,'ration29',a*.609,.003,1.629,.056*a,.872)
   cargo30(deck,'ration29',a*.614,.231,1.303,-.169*a,.918)
   cargo30(deck,'railbox28',a*.519,.004,2.514,-.031*a,.733)
   cargo30(deck,'marline27',a*.508,.627,2.59,.13*a,.714)
 }
 let last=-1
 k.drive30=(time,v)=>{
    const dt=last<0?.084:max(0,min(.133,time-last));last=time
    const yaw=max(-.193,min(.193,-.041*(v?.vx||0)))
    tiller.rotation.y+=(yaw-tiller.rotation.y)*(1.-exp(-5.66*dt))
    tiller.rotation.z=.009*sin(time*2.437)
 }
 return crew
}
