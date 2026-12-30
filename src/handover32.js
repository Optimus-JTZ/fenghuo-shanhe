import {Vector3} from '../vendor/three.module.js'
import {safeStop22,stationRoute27,findStop22} from './stations22.js'
const duty={
 whRail18:[
  ['到货场接收','freight32','到司磅房接收转运清单'],
  ['给候车的人','waiting32','到旅客救济处给候车的人分发救急物资'],
  ['带上九只','porter32','到装卸工班拿走九只木箱的货票'],
  ['把货票','freight32','把货票交给司磅员'],
  ['接通调车','shunt32','从调车值班室接通电话'],
  ['核对装上','freight32','回司磅房，核对装上车的箱号'],
  ['向货场管理员','porter32','到装卸工班报出旧工号'],
  ['将水交给站房','waiting32','把水送到旅客救济处'],
  ['把仓底','trainFood32','在职工食堂分发最后一批物资'],
  ['带着货单','freight32','在磅房领走货单，赶往码头']
 ],
 whBank18:[
  ['向船务','tally32','到上水船务栈房报到'],
  ['拿取码头','ropeway32','到江岸缆房取线盘'],
  ['确认上水','yardphone32','到码头值班室确认开船次序'],
  ['给上游','yardphone32','从码头值班室打给上游的接收站'],
  ['领取前往','tally32','到栈房领取鄂东的调令'],
  ['把撤离命令','yardphone32','从值班室传出撤离命令'],
  ['接过各班','tally32','到船务栈房，取各班登船名册'],
  ['安排最后一批','boatcare32','在接护处安排最后一批伤员上船'],
  ['带走值班','yardphone32','回值班室，带走灯和最后一张单子']
 ],
 whRoad18:[
  ['备好补线','pliers32','从巡线工棚取出备用线轴'],
  ['把线轴递给','west32','把线轴交给西头的巡线员'],
  ['恢复路东','roadcare32','到路东救护站恢复通话'],
  ['交回巡线','pliers32','把巡线记录放回工具架'],
  ['按伤情把人','cots32','到担架转送处给伤员安排班车'],
  ['带上转往','west32','到西头领去江边的路条'],
  ['替下一处','cots32','在转送处给车队编路单'],
  ['从救护处','roadcare32','从路东救护站取敷料'],
  ['转接前方','west32','去西头转接前方的路况报告'],
  ['收下写有','pliers32','回工棚收下写着汉口地址的纸条']
 ],
 wuhan18:[
  ['向江防','embank32','到堤后江防联络所报到'],
  ['接通山上','lines32','在堤脚线房接通山上、堤下两处哨位'],
  ['搬起堤脚','lineStore32','到器材处搬运沙袋'],
  ['帮军医','rescue32','在包扎所协助军医安排转运'],
  ['清点归队','embank32','回联络所，核对归队名单和器材'],
  ['把最后几路','lines32','到线房把来电转往后方'],
  ['核对撤离','embank32','在联络所核对撤离路线']
 ],
 riverbank24:[
  ['去东头领','tickets','进船票交割处取回单'],
  ['把回单送到','pilot','把渡船回单送到泊船签收处'],
  ['向过来的两个','pilot','到靠泊处向两位挑夫问路'],
  ['给山下哨','tickets','在船票交割处打电话给山下哨'],
  ['到回程车队','pilot','到靠泊处找回程车队里送铃的人']
 ],
 infirmary24:[
  ['展开旧课表','ward','在后院挂号处按旧课表安排床位'],
  ['领一包药棉','dressing','进敷料室领取后廊的药棉'],
  ['分开要洗','dressing','在敷料室分开要送和要洗的东西'],
  ['把满桶水','broth','把满桶水提进粥房'],
  ['把画好的','ward','把空床图带回挂号处，折成四折'],
  ['捆紧还能','dressing','把敷料室里的两包药棉捆好'],
  ['按各院','ward','在挂号处按各院的签条分发余下物资'],
  ['向接济场','ward','从挂号处给接济场报缺'],
  ['取出托给','dressing','到后院敷料室取出捎给山下的绷带'],
  ['联系山下','ward','从挂号处打听小魏的去向'],
  ['收起空架子','ward','从床号牌旁收起名字条'],
  ['把最后一个','ward','在后院登记册上补齐最后一个名字']
 ],
 hill24:[
  ['取山下最后','signal','到线务所领最后一卷电话线'],
  ['把坎下','signal','把坎下还有人的消息送到线务所'],
  ['把鞋交回','sole','到补鞋铺还鞋，跟车去救护院'],
  ['把后送次序','signal','从线务所通知山下各处后送次序']
 ],
 field24:[
  ['按签条','tally','在收件房按签条核对包号'],
  ['收好救护院','chute','去收伞间整理救护院的空篓'],
  ['把签子送到','tally','把签子交到收件房'],
  ['查清最后','tally','在收件簿上查清最后一包的去向']
 ],
 railCut18:[
  ['听清伤员','west','到西沟歇脚处记下伤员的去向'],
  ['向接防班','bridge','到桥头道班交代老范的去向'],
  ['报上西沟','west','在西沟歇脚处报上转送的伤员'],
  ['把东口','east','到东沟话房把消息传进村'],
  ['收齐两个','bridge','到桥头道班收齐回执'],
  ['沿用小何','east','在东沟话房沿用小何的接线'],
  ['从转移的','west','到西沟歇脚处找转移的村民收信'],
  ['和救护组','west','在西沟和救护组核对归队名单']
 ],
 railFort18:[
  ['把先头班','road','在路班值房传出先头班的信号'],
  ['接通进山','road','回到值房，接通进山各队的电话'],
  ['扛起送往','smith','到补轮铺搬出公路补给箱'],
  ['把守路','road','回路班值房报平安']
 ]
}
const protectedPoints={
 148:['shelterL','在后巷歇脚处替船工包扎'],
 149:['ridgeR','进半山草料间包扎线路兵'],
 150:['shelterR','在后送歇脚棚包扎弹药手'],
 151:['shelterL','在西廊护墙后包扎勤务兵'],
 152:['wallL','在背坡护墙后包扎机枪副手'],
 153:['wallL','在西埠护墙后替挑夫裹好膝盖']
}
const close32=[
 ['核对装上车','manifest32'],['带走值班室','receipt32'],
 ['把鞋交回','shoes32'],['把画好的空床图','beds32'],['查清最后一包','tags32']
]
export function spot32(site,key){return site?.heng32?.[key]||site?.han32?.[key]||site?.fort32?.[key]}
export function stop32(site,pos,original){
 const jobs=duty[site?.place]
 if(!jobs||original.room30||original.ink29||original.stops22||original.pickup28||original.scene29||original.variant24)return original
 const casualty=original.kind==='aid'&&protectedPoints[original.man24]
 const record=casualty?['',...casualty]:jobs.find(row=>original.task.startsWith(row[0]))
 if(!record)return original
 const [,key,task]=record,point=spot32(site,key)
 if(!point)return original
 const {standing,p,q,label}=point,from=new Vector3(pos.x,0,pos.z)
 const desk=original.kind==='use'&&close32.find(([name])=>original.task.startsWith(name))
 if(desk)return {...original,label:p.label,task,kind:desk[1],study32:true,scene29:true,fixture:key,
    x:standing.x,z:standing.z,slot32:key,place32:site.place}
 const eligible=d=>d&&!d.q.broken&&!d.q.queued&&!d.q.air&&safeStop22(site.area,d.standing.x,d.standing.z,.379)&&stationRoute27(site,from,d.standing)
 if(eligible(point)){
   return {...original,label:label||p?.label,task,x:standing.x,z:standing.z,room30:p?key:undefined,lot30:p?.index,
    place32:site.place,shelter32:casualty?key:null,slot32:key}
 }
 if(casualty){
   // Cover that has already been shot away cannot support a new casualty.
   // Permit a transfer to a roofed refuge on either side of the lane.
   for(const [k,a]of Object.entries(site.heng32)){
     if(!a.casualty32||!a.p||!eligible(a))continue
     return {...original,label:a.label||a.p.label,task:'到备用掩护处包扎伤员',x:a.standing.x,z:a.standing.z,
       room30:k,lot30:a.p.index,place32:site.place,shelter32:k,slot32:k}
   }
 }
 const room=p||site.plots.find(r=>r.heng32&&r.doors.length>0&&r.x*standing.x>0)
 if(!room)return original
 let dest
 try{dest=findStop22(site,room.index,from)}
 catch(err){if(err.message.includes('通道与门廊均堵塞'))return original;throw err}
 return {...original,move30:key,x:dest.point.x,z:dest.point.z,label:room.label+' · '+dest.side,
   task:casualty?'在临时避护处包扎伤员':'临时交接　'+original.task,shelter32:casualty?'alternate':null,slot32:key}
}

// Carrying resumes at the last saved position. A legacy pocket that was
// enclosed by a new wall can use the current protected receiving point.
export function carryOrigin32(site,pos,prior,saved){
 if(!prior?.man24||!protectedPoints[prior.man24])return saved||[prior.x,prior.z]
 if(saved&&safeStop22(site.area,saved[0],saved[1],.294))return saved
 const hit=stop32(site,pos,prior)
 return [hit.x,hit.z]
}
