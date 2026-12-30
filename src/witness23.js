import {still27} from './plates27.js'
import {fronts16} from './chapters16.js'
import {routes18,records18} from './passage18.js'
import {frontsVoice22} from './ensemble24.js'
import {voiceBank} from './lines10.js'
import {dossier23} from './chronicle23.js'
const id=x=>document.getElementById(x)
const num=x=>String(x).padStart(2,'0')
const dates=[
 ['10.26','点名','老周把仓单翻了一面。阿满只写得出三点水，老周叫我留下一格，等他自己来填。'],
 ['10.27','北面阻击','我跟老周领了两排子弹。窗下晃着的，是身后大队还没撤完的人。'],
 ['10.28','窗沿上的响声','夜班快交了，窗沿上响了一下。阿满已被人扶到西南角，右手垂在膝头。'],
 ['10.28','隔河示警','隔着一条苏州河，南岸有人给我们报信。忙着往楼下打电话时，我才发现自己忘了道一声谢。'],
 ['10.28','一封家书','右手还使不上劲，阿满拿左手在桌上虚写。老周问他，给家里写信，四个字够不够。'],
 ['10.29','天亮以前','我答应阿满，升起旗就下来给他讲。到了天台才晓得，这阵声响，底下比我听得还清楚。'],
 ['10.30','第四天','墙灰从袖口灌进去，一抬胳膊，里面的缝线都白了。昨晚还拿来洗手的一盆水，今天得省着喝。'],
 ['10.30','最后一班岗','电话铃响过以后，担架一副接着一副下楼。轮到我们，该把账本下面的东西收起来了。'],
 ['10.31','两阵枪声之间','老周数枪停下来的空当。我腾出一只手，等阿满把没伤的胳膊递给我。']
]
const wh=[[6,24],[0,1,2,25,19],[3,4,26],[7,27],[8,28,5,9,20],[10,11,29,21],[12,13,30],[14,31,15,22],[16,17,18]]
const dispatch23='sh37.history23'
const raw=()=>{
 try{return JSON.parse(localStorage.getItem(dispatch23)||'{}')||{}}catch{return {}}
}
const heard=raw()
let armed=false,dirty=false,encounter=null
const listOf=(k)=>k==='sihang'?dates:fronts16[k].chapters.map(s=>[s.date,s.name,s.opening])
const match=k=>routes18.includes(k)&&!!heard[k]&&Array.isArray(heard[k].parts)
function chapter23(s){
 if(s.front15&&s.frontRun)return [s.stage,s.frontRun.chapter]
 if(s.stage==='collapse16'||s.stage==='sortie')return null
 const n=wh.findIndex(a=>a.includes(s.check))
 return n<0?null:['sihang',n]
}
function push(k,n){
 if(!armed||!routes18.includes(k))return null
 if(!match(k))heard[k]={parts:[],last:n,finished:false,choice:0}
 const progress=heard[k]
 let entry=progress.parts[n]
 if(!entry)entry=progress.parts[n]={voices:[],notes:[]}
 if(!Array.isArray(entry.voices))entry.voices=[]
 if(!Array.isArray(entry.notes))entry.notes=[]
 progress.last=n
 dirty=true
 return entry
}
function add(list,item){
 if(!list.includes(item))list.push(item)
}
export function commit23(){
 if(!dirty)return
 try{
   localStorage.setItem(dispatch23,JSON.stringify(heard))
   dirty=false
 }catch{}
}
// Independent of the save slot. Only record the moment the player
// actually enters, never an engine warm-up frame or an unopened scene.
export function experience23(on){
 armed=on
 if(!on)encounter=null
}
export function approach23(s,step=null,chapter=null,current=step){
 if(!armed)return
 const addr=chapter23(s)
 if(!addr)return
 const [k,n]=addr,key=k+'-'+n
 const e=push(k,n)
 if(!e)return
 const a=heard[k]
 if(step&&Number.isInteger(s.frontRun?.step)){
    const pos=chapter?.steps?.indexOf(step)??s.frontRun.step
    const original=fronts16[k].chapters[n].steps.indexOf(step)
    if(pos>=0&&original>=0){
       add(e.notes,original)
       if(step.variant24&&current!==step)(e.versions24??={})[original]=current.story
    }
    if(s.frontRun.choice)a.choice=s.frontRun.choice
 }
 if(k==='sihang'&&(s.check===9||s.check===20||n>4)&&s.choice)a.choice=s.choice
 if(key!==encounter){encounter=key;commit23()}
}
export function remember23(s,line){
 if(!armed||!line)return
 const addr=chapter23(s)
 if(!addr)return
 const [k,n]=addr
 const role=line.role22||['zhou','man'][line.actor]
 if(!role)return
 const book=line.role22?frontsVoice22[role]:voiceBank[role]
 if(!book?.[line.index])return
 const e=push(k,n)
 if(!e)return
 add(e.voices,role+'|'+line.index)
}
export function finished23(k,choice){
 if(!armed||!routes18.includes(k))return
 const n=listOf(k).length-1,e=push(k,n)
 if(!e)return
 const book=heard[k]
 book.finished=true;book.choice=choice||book.choice||0
 if(frontsVoice22[k]?.end)add(e.voices,k+'|end')
 commit23()
}
export function book23({active,show,sound,state}){
 const page=id('roll23'),nav=id('steps23'),read=id('read23'),body=id('body23')
 const list=id('tape23'),button=id('play23'),back=id('return23')
 const portrait=id('panorama23'),caption=id('title23'),date=id('date23')
 const route=id('route23'),progress=id('progress23'),counter=id('count23')
 let lastScreen,choice='sihang',index=0,serial=0,activeItem=-1
 let blocks=[],rows=[]
 const stop=()=>{
   sound.hush()
   ++serial;activeItem=-1
   for(const row of rows)row.removeAttribute('data-playing')
   button.textContent='从头听';button.setAttribute('aria-pressed','false')
 }
 const hear=(i,all=false)=>{
   const x=blocks[i]
   if(!sound.audible23){stop();counter.textContent='声音已关闭　·　请在设置中开启';return}
   if(!x||active()!=='roll23'){stop();return}
   stop()
   const mark=serial
   activeItem=i
   button.textContent='停下';button.setAttribute('aria-pressed','true')
   rows[i].dataset.playing='true'
   rows[i].scrollIntoView({block:'nearest',behavior:'instant'})
   sound.speak(x.role,x.key,0,0,{zone:'letter',narrator:x.role===choice,shout:x.clip.shout,archive23:true,finish23(){
     if(serial!==mark||active()!=='roll23')return
     if(all&&i+1<blocks.length)setTimeout(()=>{
       if(serial===mark&&active()==='roll23')hear(i+1,true)
     },x.clip.shout?147:323)
     else stop()
   }})
 }
 function line(tag,klass,parent,value){
   const o=document.createElement(tag)
   if(klass)o.className=klass
   if(value)o.textContent=value
   parent.appendChild(o)
   return o
 }
 function select(n,focus=false){
   stop()
   const a=heard[choice],tab=listOf(choice)
   index=(n+tab.length)%tab.length
   portrait.style.backgroundImage="linear-gradient(90deg,#0b0e12c9,#0b0e120b),url('"+still27(choice,index)+"')"
   const e=match(choice)?a.parts[index]:null
   const row=tab[index],rec=records18[choice],tiles=Array.from(nav.children)
   for(const [j,b] of tiles.entries()){
     b.setAttribute('aria-pressed',String(j===index));b.tabIndex=index===j?0:-1
   }
   if(focus)tiles[index].focus({preventScroll:true})
   tiles[index].scrollIntoView({block:'nearest',behavior:'instant'})
   const visible=e||!index
   const year=(choice==='sihang'?1937:fronts16[choice].year)+(row[0].startsWith('01.')&&['changsha','huai'].includes(choice)?1:0)
   date.textContent=year+' 年　'+row[0]+'　／　'+rec[2]
   caption.textContent=visible?row[1]:'尚未抵达'
   progress.textContent=num(index+1)+' / '+num(tab.length)
   body.replaceChildren();list.replaceChildren();blocks=[];rows=[]
   if(!visible){
      line('p','',body,'沿战役推进到这一节，再来看接下来的事。')
      line('small','when23',body,'本节尚无记录')
   }else{
      const diary=dossier23[choice],first=diary?.[index]
      line('p','scene23',body,first||row[2])
      const saved=e?.notes||[]
      if(choice!=='sihang'&&e){
        const source=fronts16[choice].chapters[index].steps
        const sep=line('details','events23',body)
        line('summary','',sep,'路上的事　·　'+saved.length)
        for(const item of saved)if(source[item])line('p','',sep,e.versions24?.[item]||source[item].story)
      }
      if(choice==='sihang'&&index>=4&&a?.choice){
        line('p','letter23',body,a.choice===1?'娘，入冬了，记得把窗缝糊严实。':'娘，弟弟的学费，在我枕下的铁盒里。')
      }
      const seen=[...(e?.voices||[])]
      if(index===0&&frontsVoice22[choice]?.memo)seen.unshift(choice+'|memo')
      for(const id of new Set(seen)){
        if(typeof id!=='string')continue
        const [role,key]=id.split('|')
        if(role!==choice&&(choice!=='sihang'||!['zhou','man'].includes(role)))continue
        const clip=(role===choice?frontsVoice22[role]:voiceBank[role])?.[key]
        if(!clip?.text)continue
        blocks.push({role,key,clip,who:role==='zhou'?'老周':role==='man'?'阿满':rec[2]})
      }
      for(const [i,x] of blocks.entries()){
        const b=line('button','tapeRow23',list)
        line('small','actor23',b,x.who)
        line('span','line23',b,x.clip.text)
        line('span','symbol23',b,'▷')
        b.title='重听这一句';b.onclick=()=>activeItem===i?stop():hear(i,false)
        rows.push(b)
      }
      if(e&&a?.finished&&index===tab.length-1){
        const coda=choice==='sihang'?
          (a.choice===2?'阿满又在信尾画了只小方盒。他说，他弟弟认得这个记号。':'纸折了两遍，阿满拿左手抹了抹那道缝。那扇漏风的窗，像是已经糊严了。'):
          fronts16[choice].end
        line('p','coda23',body,coda)
      }
   }
   if(!rows.length)line('p','noSpeech23',list,'这里会留下你亲耳听过的话。')
   counter.textContent=blocks.length?'本节录音　'+num(blocks.length):'本节录音'
   button.disabled=!blocks.length
   read.scrollTop=0;body.scrollTop=0;list.scrollTop=0
 }
 function open(k){
   if(!routes18.includes(k))k='sihang'
   choice=k
   const rec=records18[k],a=heard[k]
   route.textContent=rec[1]+'　·　'+rec[3]
   const tab=listOf(k)
   nav.replaceChildren()
   for(const [i,n] of tab.entries()){
      const b=line('button','',nav)
      const reached=match(k)&&a.parts[i]
      line('span','',b,num(i+1))
      line('b','',b,reached||!i?n[1]:'未抵达')
      line('time','',b,n[0])
      b.onclick=()=>select(i,true)
   }
   const where=chapter23(state()||{})
   select(where?.[0]===k&&lastScreen==='pause'?where[1]:match(k)&&Number.isInteger(a.last)?a.last:0)
 }
 function display(k){
   if(active()==='roll23')return
   commit23()
   lastScreen=active();show('roll23')
   open(k)
 }
 function turn(dir){
   const past=routes18.indexOf(choice)
   open(routes18[(past+routes18.length+dir)%routes18.length])
 }
 const leave=()=>{stop();show(lastScreen||'home')}
 id('open23').onclick=()=>display(chapter23(state()||{})?.[0]||'sihang')
 id('recall23').onclick=()=>display(id('chronicle16').querySelector('[aria-pressed=true]')?.dataset.focus23||'sihang')
 id('readEnd23').onclick=()=>display(state()?.stage||'sihang')
 id('readHome23').onclick=()=>display('sihang')
 back.onclick=leave
 id('prev23').onclick=()=>turn(-1)
 id('next23').onclick=()=>turn(1)
 button.onclick=()=>activeItem>=0?stop():hear(0,true)
 document.addEventListener('keydown',e=>{
   if(page.hidden)return
   if(e.code==='Escape')leave()
   else if(e.code==='ArrowUp')select(index-1,true)
   else if(e.code==='ArrowDown')select(index+1,true)
   else if(e.code==='ArrowLeft')turn(-1)
   else if(e.code==='ArrowRight')turn(1)
   else if(e.code==='Space'&&!e.repeat)button.click()
   else return
   e.preventDefault();e.stopPropagation()
 },true)
 return {display,stop}
}
