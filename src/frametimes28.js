// F3 uses the wall clock. The simulation step is intentionally clamped
// during a hitch and cannot tell the player how long that hitch lasted.
export function frameTimes28(){
  const n=4096,end=new Float64Array(n),duration=new Float64Array(n),tmp=new Float64Array(n)
  let total=0,write=0,first=0,start=NaN,last=NaN,next=0
  function clear(){total=write=first=0;start=last=NaN;next=0}
  function record(now){
    if(!Number.isFinite(now))return null
    if(!Number.isFinite(last)||last>now){
      clear();next=now+508;start=last=now
      return null
    }
    if(now===last)return null
    while(total&&(end[first]<=now-5000||total===n)){
      first=(first+1)%n;total--
    }
    end[write]=now;duration[write]=now-last
    last=now;write=(write+1)%n;total++
    if(now<next)return null
    next=now+508
    let sum=0,long=0
    for(let i=0,k=first;i<total;i++,k=(k+1)%n){
      const dt=duration[k]
      tmp[i]=dt;sum+=dt
      if(dt>20.000001)long++
    }
    const order=tmp.subarray(0,total).sort()
    return {count:total,long,ms:sum/total,fps:total*1000/sum,p99:order[Math.ceil(total*.99)-1],max:order[total-1],seconds:(now-start)/1000}
  }
  function show(event,world,canvas,quality,report){
    const data=world.scene.userData,trace=data.traceStats,{triangles,calls}=world.renderer.info.render
    const timing=event.ms.toFixed(1)+' ms　'+event.fps.toFixed(1)+' FPS'
    const suffix=event.seconds<5?'采样中':'近 5 秒'
    const rows=[timing+'　／　'+suffix,
      'P99　'+event.p99.toFixed(1)+' ms　最慢　'+event.max.toFixed(1)+' ms',
      '超过 20 ms　'+event.long+' / '+event.count+' 帧',
      '输出　'+canvas.width+' × '+canvas.height,
      '场景　'+data.renderWidth+' × '+data.renderHeight,
      triangles.toLocaleString()+' 三角面　'+calls+' 次绘制']
    if(quality==='steady')rows.push('预计算间接光')
    if(trace?.enabled)rows.push('路径追踪　'+trace.width+' × '+trace.height+'　'+trace.bounces+' 次反弹')
    report.textContent=rows.join('\n');report.hidden=false
  }
  return {record,show,clear}
}
