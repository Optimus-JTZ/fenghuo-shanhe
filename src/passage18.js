import {still27} from './plates27.js'
// The men in these vignettes are fictional. The passage of time is
// explicit: an object can recur without implying that a soldier travelled
// between distant fronts or that different armies were the same unit.
import {frontsVoice22} from './ensemble24.js'
export const routes18=['jiangqiao','bridge','luodian','sihang','taierzhuang','wuhan','rail','changsha','hengyang','liaoshen','huai','pingjin','dujiang']
export const records18={
  jiangqiao:['1931.11','嫩江　·　江桥','陈奉山','铁轨尽头','九一八事变后，战火逼近嫩江。桥北的巡线工把手套摘下来，递给守桥的陈奉山。','手套里藏了半截粉笔。我在枕木上画一道白杠，告诉后头的人，走到这儿就该下路基了。'],
  bridge:['1937.08','上海　·　八字桥','周应安','桥头的口信','将近六年过去。七七事变后，战火很快烧到上海。八月十三日，虬江两岸传来枪声。','从虹口出来我没带纸，班长就在我手背上写了个西字。一路上汗往下淌，我一回也没敢擦。'],
  luodian:['1937.08','上海　·　罗店','陆有根','药铺的钥匙','虹口交火十天后，日军在上海北部沿江登陆。赶往罗店的队伍里，陆有根紧跟着送信的小马。路怎么走，得看他背上那卷油布地图。','药铺掌柜把钥匙塞给我，说门后还有个孩子。我跑出半条街，才想起忘了问他孩子叫什么。'],
  sihang:['1937.10','上海　·　苏州河北岸','沈砚','三个名字','十月下旬，大场失守，守军主力西撤。苏州河北岸，留在四行仓库掩护的官兵开始点名。','老周叫我在仓单背面记下三个人的名字。写到第三个，他伸出一根指头，偏偏挡住了最后那一格。'],
  taierzhuang:['1938.03','鲁南　·　台儿庄','宋长庚','城门里的灯','上海、南京相继失守。来年春天，徐州会战的战火蔓延到运河沿岸。台儿庄北门外，砖窑停了火。','窑里出砖，爹总让我压个宋字。打仗的时候我才知道，砖碎成两半，字也还认得出来。'],
  wuhan:['1938.06','长江　·　武汉','冯铁生','第九只木箱','徐州会战后，日军沿长江等方向进攻武汉。江防阵地在等消息，汉口的工厂也忙着把机器装船。','我在厂里学了三年，头一回见师傅拆自己的机床。一颗螺丝掉进砖缝，他趴在地上找了很久。'],
  rail:['1940.08','华北　·　正太铁路','孟二喜','记不住的站名','武汉会战结束后，抗战进入相持阶段。一九四〇年夏末，八路军在华北展开百团大战。','范师傅翻出一把废车票，说你背得出站名，怎么一个也写不来。我摊开手，他就拿铅笔在我掌心写。'],
  changsha:['1941.12','长沙　·　白沙街','易秋生','檐下的铃','孟二喜学写名字的那间教室，曾借给救护队安置伤员。一年多以后，日军渡过湘北的新墙河。长沙城南，另一间教室也腾空了。','白沙井旁，何师傅把一只铜铃交给我。他说你跑得快，我抬着人跑不快，到每个拐角都应我一声。'],
  hengyang:['1944.06','衡阳　·　湘江西岸','易秋生','没有响的铃','两年多后，长沙失守。日军继续南下，第十军在衡阳守城。湘江西岸，一个小伙子背着两只空篓，捎来何师傅托他带的东西。','两年前，长沙。那只铜铃，我和何师傅约好，打完仗就送回学堂。'],
  liaoshen:['1948.10','辽西　·　塔山','石永安','听筒里有海','衡阳失守一年后，日本宣布投降。次年全面内战爆发。一九四八年九月，辽沈战役打响。十月，东北野战军一部在塔山阻击向锦州增援的国民党军。','我背着线轴找山。到村口，一个补网的老头指着脚底下说，你站的这块地，叫塔山。'],
  huai:['1948.11','徐州周边　·　淮海','程小川','一副车把','十一月二日，辽沈战役结束。四天后，淮海战役打响。徐州周边，粮食和棉衣跟着前线的队伍一程程往前赶。','送粮的车子推到村口，老人把一截红布系在车把上。他说，回来的时候别空着，哪怕多捎一个伤员。'],
  pingjin:['1949.01','天津　·　北平','魏来喜','存根','淮海战役还在进行时，平津战役已于十一月二十九日打响。到了一九四九年一月，天津西郊，随队的文书背起一只装满存根的书包。','父亲教我做账，两个一模一样的数，前头的一个字不一样，那就不是一回事。后来我才知道，他说的也可以是人名。'],
  dujiang:['1949.04','长江　·　北岸','何满仓','船还要回去','一月三十一日，北平和平解放。到了四月，装着木板的支前车队已赶到江边。船工们把过江用的木船一条条排开。','陈伯问我，满仓，你爹教过你在黑水里认岸吗。我想说教过，张了张嘴，还是把马灯攥紧了。']
}
export function passage18({show,play,read,saveKey,sound}){
  const $=id=>document.getElementById(id)
  function open(id,from){
    const rec=records18[id]
    if(!rec)return
    const [date,where,actor,title,events,line]=rec
    const current=routes18.indexOf(id)
    $('place18').textContent=date+'　 /　 '+where
    $('part18').textContent='第 '+String(current+1).padStart(2,'0')+' 幕　 /　 '+String(routes18.length).padStart(2,'0')
    $('voice18').textContent=actor
    $('memo18').textContent='“'+(frontsVoice22[id]?.memo?.text||line)+'”'
    $('note18').textContent=events
    $('head18').textContent=title
    $('picture18').style.backgroundImage="url('"+still27(id,read(saveKey(id),null)?.campaign16?.chapter||0)+"')"
    $('picture18').style.backgroundPosition=id==='dujiang'?'center 53%':'center'
    const saved=read(id==='sihang'?'checkpoint':saveKey(id),null)
    $('enter18').textContent=(saved?'继续　':'进入　')+where.split('　').at(-1)
    $('enter18').onclick=()=>play(id)
    $('back18').onclick=()=>show(from||'home')
    show('passage18')
    if(frontsVoice22[id])sound?.speak(id,'memo',0,0,{zone:'letter',narrator:true})
  }
  function next(id){
    const after=routes18[routes18.indexOf(id)+1]
    const b=$(id==='sihang'?'depart18':'next17')
    b.hidden=!after
    if(!after)return
    b.textContent='下一幕　'+records18[after][1].split('　').at(-1)
    b.onclick=()=>open(after,id==='sihang'?'end':'frontDone')
  }
  return {open,next}
}
