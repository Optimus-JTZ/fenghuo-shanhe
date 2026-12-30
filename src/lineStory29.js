// A railway porter knows his token by its edge. He and his old foreman
// are fictional; only the larger operations and dates are historical.
export function lineStory29(spec,api){
 const C=spec.chapters
 for(const c of C)c.steps.forEach((q,i)=>{q.source29=i;q.voice29=i})
 const insert=(where,kind,fixture,label,task,story)=>({...api.op('B',kind,task,story),label,fixture,scene29:true,ink29:true,voice29:null,where})
 const a=C[0].steps
 const ink=insert(0,'rubbing29','press29','印书处 · 木版','进村里的印书处，替范师傅印三张交接票',
   '师傅拿票钳给我看。人要走散了，怎么认？我说，听声。他摇摇头，把我的手摁到了纸上。')
 a[2].story='我吹了吹墨，把三张票分开放。一张给接人的，一张给领路的。最后一张，师傅说，给你自己留着。'
 a.splice(2,0,ink)
 const b=C[1].steps
 const cab=insert(1,'cab29','logbook29','西股道 · 机车二七','从侧面登上司机室，找到守车工留下的交班簿',
   '机车没冒烟。我认得那根磨白了的门把手。从前一停车，老贾就靠在那儿朝我喊，二喜，帮我捎壶水。')
 cab.cab29=true
 b[2].story='交班簿上没有字。两道短印，一道长印。老贾知道我不识字，留的是我们夜里用的灯号。'
 b.splice(2,0,cab)
 const r=C[3].steps
 const baggage=insert(3,'leftbox29','stationdesk29','东站房 · 售票窗','进候车室，在寄物单里找带有月牙印的那一张',
   '我顺着窗框摸过去。木头上有个新豁口，底下一层抽斗卡住了。用力一拉，票撒了一地。')
 const bell=insert(3,'token29','levers29','扳道房 · 联锁杆排','拿着寄物牌到扳道房，试出能和它合上的铜牌',
   '票上有个方方的压痕。我摸了摸口袋，去扳道房找老贾藏东西的那块木板。')
 r[1].story='铜牌背面贴着一张纸。去东边。师傅怕我看不懂，还在纸上画了只药箱。'
 r[2].story='箱底垫的是件旧汗褂。襟口那块歪歪扭扭的蓝补丁，是我给师傅缝的。'
 r.splice(1,0,baggage,bell)
 const c=C[4].steps
 const letter=insert(4,'mountain29','blackboard29','夜校 · 黑板','去夜校，照范师傅教的笔顺，在票背写一个山字',
   '他扶着我的手腕写了一遍，再松开。我才知道，手底下那张车票这么薄，铅笔稍重一点就会戳破。')
 c[11].story='老范把纸铺平，指了指门外头。你看，两边矮，当中高。先写当中的这一笔。'
 c.push(letter)
 const e=C[8].steps
 const note=insert(8,'eraser29','blackboard29','夜校 · 窗下','回到夜校，拂掉黑板上的浮灰，认出留下的记号',
   '铺盖卷走了。墙根还留着一排桌腿印。黑板上有一块地方，像是有人拿袖子擦过。')
 e[0].story='山。我念出声，吓了自己一跳。字底下有个小月牙。药箱里，还放着师傅那半截铅笔。'
 note.voice29=0;e[0].voice29=null
 e[8].story='我回去把门带上。合到一半，又给师傅留了一条缝。'
 e.unshift(note)
 const f=C[9].steps
 const name=insert(9,'names29','lastpaper29','山口救护所 · 名册','进救护所，在最后一张票背写下自己的名字',
   '师傅把最后那张推回给我。那是八月里留给我自己的。指头摸着票边的小月牙，我一笔一笔写了下去。')
 const old=f.at(-1)
 name.source29=old.source29;name.voice29=old.voice29
 f[f.length-1]=name
 spec.end='老范看完，把票正过来，又倒过来。“二喜，怎么只写了你一个？”他拿过半截铅笔，在我名字底下添了两个字。范平。我们一块儿扛了六年包，到今天，我才知道师傅叫什么。'
}
