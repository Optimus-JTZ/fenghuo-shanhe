export function huaiArc29(spec,api){
 const chapters=spec.chapters
 for(const c of chapters)c.steps.forEach((q,i)=>{q.source29=i;q.voice29=i})
 const act=(kind,fixture,label,task,story)=>({...api.op('B',kind,task,story),fixture,scene29:true,service29:true,label,voice29:null})
 const first=chapters[0].steps
 first.splice(1,0,act('tie29','wheelBench29','车木作坊 · 上箍台','到车木作坊，把撕开的红布系上两根车把',
   '师傅一手按住我系的结，一手捋平纸角。你看，松的时候要扯得开，紧的时候，一路颠都不能掉。'))
 first[2].story='外头人等得急，师傅还要我闭上眼再摸一遍。左手摸着纸，右手空着。'
 const ink=chapters[2].steps
 ink.splice(2,0,act('roster29','transfer29','西屋 · 转送簿','进西屋，对照转送条找到朱家沟的伤员',
   '小战士贴着我，伸着脖子看。姓朱的找着三个。别急，我问他，你那位朱大哥，家在哪个村？'))
 ink[3].story='朱家沟。人送到后面的医院去了。我念到这儿，有人轻轻敲了两下窗棂。'
 const grain=chapters[3].steps
 grain.splice(1,0,act('weigh29','scales29','过秤处 · 台秤','到过秤处配齐三车口粮，照顾车架上修过的两根旧辐条',
   '领粮的说总数对就行。罗师傅踢了踢第三辆的轮子。它要是散在半路上，那一车谁背？'))
 const repair=chapters[4].steps
 repair[0].story='一头车把杵进了湿土。罗师傅让我找块木楔先把车架垫起来，免得压了手。'
 repair.splice(4,0,act('rimFind29','looseRim29','田间 · 西侧路肩','去田边找滚落的木轮，按住 E 抬起来',
   '枪声一停，沟边的草还晃个不停。轮子转了半个圈，终于躺下了。'),
   act('rimSet29','repairCart29','西路 · 断车','把木轮带回去，蹲下对准轴头，再把它推到底',
   '师傅托住车把。木楔顶不住多久。他把轴头擦得锃亮，提醒我先把小铁销收好。'))
 repair[7].story='我碰了碰新打进去的铁销。师傅冲我一点头，让我先把箱子给警戒班送去。'
 const close=chapters[8].steps
 close.splice(1,0,act('cloth29','blankets29','拆洗房 · 缝纫机','进拆洗房，按缺角和补线找出朱大哥的被卷',
   '有两卷上头都缝着朱字。我想起小战士拿着的那条绑腿，边上有一溜歪针脚，他拿来补过被角。'))
 const last=chapters[10].steps
 last.splice(7,0,act('return29','wheelBench29','车木作坊 · 右把','回到作坊，从右把解下最后一张转送条',
   '布结已经冻得发硬。师傅把我的两只手攥到一块儿，朝指尖哈了几口气。还是我头一天打的那个结。'))
 last[8].story='师傅把右把上的红布绕到我手腕上。说，往后要认得回来的人。门口有人问，谁去过长江边？'
 spec.end='那半截红布，我一直没解。来年在长江边上，船工递给我一块跳板。绳结下面也露着半寸红。江面上有人隔着雾喊，船靠过来，先把伤员接回去。'
}
