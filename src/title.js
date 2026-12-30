// Deterministic chipped-paint mask for chapter credits set as live text.
export function displayType(){
  const c=document.createElement('canvas');c.width=1500;c.height=330
  let s=1937
  const rand=()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296)
  const g=c.getContext('2d')
  g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height)
  g.globalCompositeOperation='destination-out'
  for(let k=0;k<250;k++){
    const x=rand()*1500,y=rand()*330,span=rand()**3*21+1
    for(let i=0;i<18;i++){
      g.globalAlpha=.35+rand()*.65
      const d=1+rand()**3*4
      g.fillRect(x+rand()*span*1.6,y+rand()*span,d,d*.68)
    }
  }
  g.globalAlpha=.94;g.strokeStyle='white'
  for(let i=0;i<15;i++){
    let x=rand()*1500,y=rand()*330
    g.beginPath();g.moveTo(x,y)
    for(let j=0;j<11;j++){x+=rand()*9;y+=rand()*11-10;g.lineTo(x,y)}
    g.lineWidth=.7+rand()*2.2;g.stroke()
  }
  document.documentElement.style.setProperty('--weathered','url('+c.toDataURL()+')')
}
