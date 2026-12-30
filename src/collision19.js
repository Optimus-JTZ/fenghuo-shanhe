import {boxContacts21} from './boxes21.js'
import {Body,SAPBroadphase} from '../vendor/cannon-es.js'

// Cannon's default dense pair table clears N*(N-1)/2 slots per substep,
// most of them static/static. Key only actual contacts by immutable IDs.
// This also survives removing a proxy and renumbering subsequent bodies.
export class ContactSet {
  constructor(){this.contacts=new Set()}
  key(a,b){
    const hi=Math.max(a.id,b.id)
    return hi*(hi-1)*.5+Math.min(a.id,b.id)
  }
  get(a,b){return this.contacts.has(this.key(a,b))}
  set(a,b,value){
    const k=this.key(a,b)
    if(value)this.contacts.add(k)
    else this.contacts.delete(k)
  }
  setNumObjects(){}
  reset(){this.contacts.clear()}
}
// The shell consists of long thin beams and flat walls. A sphere around
// them covers much of the warehouse. Sweep sorted box endpoints first,
// preserving all true overlapping pairs for the original narrow phase.
export class StructuralSweep extends SAPBroadphase{
  collisionPairs(world,a,b){
    if(this.dirty){this.sortList();this.dirty=false}
    const list=this.axisList,n=list.length
    // Exact successor lists skip the O(n²) run of immobile pairs while
    // preserving Cannon's original order for contacts and constraints.
    let next=this.next19
    if(!next||next.length<n+1)next=this.next19=new Int32Array(n+128)
    next[n]=n
    for(let i=n-1;i>=0;i--){
      const b=list[i]
      next[i]=b.type&Body.STATIC||b.sleepState===Body.SLEEPING?next[i+1]:i
    }
    for(let i=0;i<n;i++){
      const one=list[i],A=one.aabb,high=A.upperBound
      const fixed=next[i]!==i
      for(let k=fixed?next[i+1]:i+1;k<n;k=fixed?next[k+1]:k+1){
        const two=list[k],B=two.aabb,low=B.lowerBound
        if(low.x>high.x)break
        if(high.z<low.z||high.y<low.y||A.lowerBound.z>B.upperBound.z||A.lowerBound.y>B.upperBound.y)continue
        if(!this.needBroadphaseCollision(one,two))continue
        a.push(one);b.push(two)
      }
    }
  }
}

export function activePairs19(world){
  world.collisionMatrix=new ContactSet()
  world.collisionMatrixPrevious=new ContactSet()
  world.broadphase=new StructuralSweep(world)
  world.broadphase.axisIndex=0
  return boxContacts21(world)
}
