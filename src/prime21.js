// Warm the actual materials and solvers in the loading scene. This routine
// owns no campaign or player state. The original unbroken street is restored
// before the first controllable frame, including cached illumination.
export function primeSalvo21(rooms,frame){
  const p=rooms.plots[4],point=p.parts[0].box.min.clone()
  const scene=rooms.damage
  const saved=[rooms.onGlass19,rooms.onDebris19,rooms.relight19,rooms.signal19]
  const place=(x,y,z)=>point.set(...p.toWorld(x,y,z))
  try{
    rooms.onGlass19=rooms.onDebris19=rooms.relight19=rooms.signal19=null
    for(const [x,z] of [[-1,-1],[1,-1],[-1,1],[1,1]]){
      scene.blast(place(x*(p.w/2-.417),1.37,z*(p.d/2-.617)),1.928)
    }
    for(let i=0;i<36;i++)scene.update(1/60,false)
    frame?.(p)
    for(let i=0;i<9;i++)scene.update(1/60,false)
  }finally{
    scene.restore()
    ;[rooms.onGlass19,rooms.onDebris19,rooms.relight19,rooms.signal19]=saved
  }
}
