// Each lock is a tapered strip seated at a registered skin vertex. Carry
// all six deltas to the outer edge, including blink deltas on the lashes.
// Pack the result into the oral feature buffer: no extra render passes.
export function groom17(head,rims,traits,num){
  const pos=head.attributes.position.array,norm=head.attributes.normal.array
  let state=(0x25793c7^(num+3)*0x3519^Math.round((traits?.seed||0)*53797))>>>0
  const rand=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)>>>8)/16777216
  const age=traits?.age??(.57-.14*(num%3))
  const beard=traits?.beard??(.55-.19*(num%3))
  const brow=traits?.brow??.37
  const fibres=[]
  const lock=(i,dx,dy,dz,width,shade,arch)=>{
    const length=Math.hypot(dx,dy)||1,w=width/length
    fibres.push([i,dx,dy,dz,-dy*w,dx*w,shade,arch])
  }
  for(let k=0;k<2;k++){
    const ring=rims[k],side=k===0?-1:1
    let low=1,high=-1
    for(const id of ring){low=Math.min(low,pos[id*3+1]);high=Math.max(high,pos[id*3+1])}
    let next=0
    for(let j=0;j<ring.length;j++){
      const i=ring[j]*3,x=pos[i]*1000*side
      if(x<21||x>45)continue
      const top=(pos[i+1]-low)/(high-low)>.51
      if(j<next)continue
      next=j+(top?1:2)+Math.floor(rand()*2)
      const outer=(x-21)/24,scale=(.41+.59*Math.sin(outer*2.72))*(.68+.45*rand())
      lock(i,side*(.52+.84*outer)*scale,(top?.86:-.77)*scale,
        (top?3.74:1.94)*scale,top?.142:.104,.011+.009*rand(),top?.151:.071)
    }
  }
  for(let i=0;i<pos.length;i+=3){
    const z=pos[i+2]
    if(z<.034||norm[i+2]<.056)continue
    const y=pos[i+1]*1000
    if(y>129||y<9||y>64&&y<112)continue
    const side=Math.sign(pos[i]),x=Math.abs(pos[i])*1000
    const grey=rand()<.041*age
    const shade=grey?.137+rand()*.102:.013+.013*rand()
    if(y>112){
      const phase=(x-11)/42
      const h=121.5+.13*(x-22)-.013*(x-27)**2+.74*side*(traits?.mark??1)
      if(phase<0||phase>1||Math.abs(y-h)>(1.51+2.95*Math.sin(phase*3.59))||rand()>.40+.35*brow)continue
      const scale=.584+rand()*.523
      const dx=side*(1.44+2*phase)*scale,dy=(2.14-3.91*phase+.89*(rand()-.5))*scale
      const dz=.73-(dx*norm[i]+dy*norm[i+1])/Math.max(.47,norm[i+2])
      lock(i,dx,dy,dz,.152+.082*rand(),shade,1.14)
      continue
    }
    if(traits?.portrait?.index27>=48&&traits.portrait.index27<64)continue
    // Restrict whiskers to follicles on the lip, chin and lower cheeks.
    // Avoid the leather chinstrap and the corners of the mouth.
    if(y>48&&x<25&&y<59-.008*x*x&&y>53-.005*x*x&&x>2){
      if(rand()>.15+.53*beard)continue
      lock(i,side*(.46+.54*rand()),-.67-1.63*beard*rand(),.36,.145,shade+.011,.36)
      continue
    }
    if(x>62||y>26+.009*(x-8)**2||rand()>.031+.062*beard+.034*age)continue
    const size=.58+rand()*(.34+.86*beard)
    lock(i,.69*norm[i]-.24*side,-size,.36+.56*rand(),.103+.038*rand(),shade,.23)
  }
  return fibres
}

export function insertFibres17(face,fibres,p,uv,index,deltas,v,ix){
  for(const [i,dx,dy,dz,wx,wy,shade,lift] of fibres){
    const base=v/3
    for(let row=0;row<5;row++){
      const t=row<2?0:row<4?.573:1,side=row===4?0:row%2===0?1:-1
      const width=(1-.68*t)*side
      p[v]=face.attributes.position.array[i]+(dx*t+wx*width)*.001
      p[v+1]=face.attributes.position.array[i+1]+(dy*t+wy*width)*.001
      p[v+2]=face.attributes.position.array[i+2]+(dz*t+lift*4*t*(1-t)-.087*(1-t))*.001
      uv[v]=shade*(.78+.37*t);uv[v+1]=t;uv[v+2]=-1
      for(let j=0;j<6;j++){
        const d=face.morphAttributes.position[j].array,o=deltas[j]
        o[v]=d[i];o[v+1]=d[i+1];o[v+2]=d[i+2]
      }
      v+=3
    }
    index[ix++]=base;index[ix++]=base+1;index[ix++]=base+2
    index[ix++]=base+1;index[ix++]=base+3;index[ix++]=base+2
    index[ix++]=base+2;index[ix++]=base+3;index[ix++]=base+4
  }
}
