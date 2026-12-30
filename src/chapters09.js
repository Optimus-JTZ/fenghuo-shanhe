// Checkpoint ids predate the chapter list. Keep them stable across upgrades.
const episodes=[
  [6,'26','深夜','点名','四行仓库 · 二楼','楼下的大队还在往西走。老周递给我一张仓单，叫我在背面记上咱们仨。阿满说，他只会写半个名字。','登记姓名，修筑工事，核对货门暗号，再去西窗认灯。'],
  [0,'27','午后','北面阻击','闸北 · 北窗','天亮以后，对岸站满了人。老周只给我两排子弹。东头有人喊，最后一队自己人还在街上。','掩护转移，拦住攀窗的敌兵。水管断了，取水送往救护处，再接夜班。'],
  [3,'28','凌晨','窗沿上的响声','四行仓库 · 西北角','战友刚把右臂负伤的阿满扶到西南角的救护处，北窗外又传来一声铁器磕碰。','击退夜袭，去后方为阿满包扎，再守住西口，扑灭蔓延的火。'],
  [7,'28','下午','隔河示警','苏州河 · 北岸','河对岸有人举起一块布牌，朝着仓库这边使劲挥手。电话旁的弟兄等你看清上面的字。','辨认布牌，驰援西北窗，再架设新电话线，为楼下指示火力点。'],
  [8,'28','夜','一封家书','四行仓库 · 救护处','阿满右手使不上劲，求我替他写几行家书。刚合上笔帽，东头送来一个裹得严严实实的布包。','分送敷料，核对床号，替阿满写下家书，再护送旗包上楼。'],
  [10,'29','拂晓','天亮以前','四行仓库 · 天台','我答应阿满，升起旗就下来讲给他听。风把绳子勒进手心。苏州河那头，已经有人仰起了脸。','拉动旗绳，望向南岸，守住北侧缺口，操作防空机枪，逼退两队来袭飞机。'],
  [12,'30','清晨','第四天','国庆路 · 西侧阵地','墙上又剥落一块灰。弟兄们轮着喝最后几口水，弹药箱旁却突然冒起了烟。','接替西侧哨位，抢救弹药箱，带领机枪组掩护东侧火场。'],
  [14,'30','深夜','最后一班岗','四行仓库 · 南窗','电话响了。伤员先下楼，老周留下你再守一阵。靠窗的桌上还压着那封信。','接听电话，安排伤员先走，掩护担架通过东梯。清理闯入者，收好家书后再撤。'],
  [16,'31','凌晨','两阵枪声之间','西藏北路 · 曲阜路口','转过街角，前面的人忽然蹲下了。老周在数枪声的间隔。阿满伸出左手，等你扶他一把。','扶阿满过街，交出步枪，铺开那张没写满的仓单。']
]
export function chapterMenu(show,begin){
  const $=id=>document.getElementById(id)
  const root=$('selectChapter'),open=$('chapterOpen'),start=$('start')
  const confirm=$('beginChapter'),list=$('episodeList')
  const branch=[...root.querySelectorAll('[data-letter]')]
  const buttons=[]
  const digits=n=>String(n).padStart(2,'0')
  let index=0,letter=1
  function chooseLetter(n){
    letter=n
    for(const btn of branch)btn.setAttribute('aria-pressed',String(+btn.dataset.letter===letter))
    $('letterQuote').textContent=letter===1?'娘，入冬了，记得把窗缝糊严实。':'娘，弟弟的学费，在我枕下的铁盒里。'
  }
  function select(i,focus=false){
    index=(i+episodes.length)%episodes.length
    const [,day,when,title,where,story,task]=episodes[index]
    for(const [k,btn] of buttons.entries()){
      btn.setAttribute('aria-pressed',String(k===index));btn.tabIndex=k===index?0:-1
    }
    $('episodeMeta').textContent='1937.10.'+day+'　'+when+'　／　'+where
    $('episodeTitle').textContent=title
    $('episodeText').textContent=story
    $('episodeGoal').textContent=task
    $('letterSetup').hidden=index<5
    $('episodeIndex').textContent=digits(index+1)
    if(focus)buttons[index].focus({preventScroll:true})
  }
  episodes.forEach(([,day,when,title],i)=>{
    const b=document.createElement('button')
    b.dataset.slot=episodes[i][0]
    b.innerHTML='<span>'+digits(i+1)+'</span><b>'+title+'</b><time>10.'+day+'　'+when+'</time>'
    b.addEventListener('click',()=>select(i,true))
    buttons.push(b);list.appendChild(b)
  })
  function enter(){
    if(root.hidden||confirm.disabled||start.disabled)return
    document.activeElement?.blur()
    begin(episodes[index][0],{shots:0,hits:0,downs:0,seconds:0,letter:index>=5?letter:1})
  }
  function back(){
    show('home');open.focus({preventScroll:true})
  }
  for(const btn of branch)btn.addEventListener('click',()=>chooseLetter(+btn.dataset.letter))
  confirm.addEventListener('click',enter)
  $('chapterBack').addEventListener('click',back)
  function ready(){confirm.disabled=start.disabled;open.disabled=start.disabled}
  new MutationObserver(ready).observe(start,{attributeFilter:['disabled']})
  new MutationObserver(()=>{if(!root.hidden)select(index,true)}).observe(root,{attributeFilter:['hidden']})
  ready();chooseLetter(1);select(0)
  window.addEventListener('keydown',e=>{
    if(root.hidden||e.altKey||e.metaKey||e.ctrlKey)return
    const key=e.code
    if(key==='Escape')back()
    else if(key==='ArrowUp'||key==='ArrowDown')select(index+(key==='ArrowDown'?1:-1),true)
    else if(key==='Home'||key==='End')select(key==='Home'?0:episodes.length-1,true)
    else if(index>=5&&(key==='ArrowLeft'||key==='ArrowRight'))chooseLetter(key==='ArrowLeft'?1:2)
    else if((key==='Enter'||key==='NumpadEnter')&&buttons.includes(document.activeElement)){
      if(!e.repeat)enter()
    }else return
    e.stopImmediatePropagation();e.preventDefault()
  },true)
}
