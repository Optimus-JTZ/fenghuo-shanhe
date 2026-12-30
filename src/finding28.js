// Small discoveries share the same text hierarchy. No global animation
// clock changes or input capture. A map, shot or new objective can hide it.
export function observation28(){
  const card=document.getElementById('observation28')
  let remaining=0
  function off(){
    if(card&&!card.hidden)card.hidden=true
    remaining=0
  }
  function show(location,owner,text,footer='',duration=6.499){
    if(!card)return
    for(const [i,value]of [location,owner,text,footer].entries()){
      const node=card.children[i]
      node.textContent=value
      node.hidden=!value
    }
    card.hidden=false;remaining=duration
  }
  function tick(dt,blocked){
    if(!remaining)return
    remaining=Math.max(0,remaining-dt)
    if(blocked||remaining===0)off()
  }
  return {show,tick,off,get active(){return remaining>0}}
}
