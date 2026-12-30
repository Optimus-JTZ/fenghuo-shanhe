// Keep addresses of the previously voiced beats, soldier identities
// and old checkpoints. An inserted scene does not take a neighbouring line.
export function nenStory29(spec,api){
 const [day,night]=spec.chapters
 const base=spec.chapters.map(c=>c.steps)
 for(const list of base)list.forEach((q,i)=>{q.source29=i;q.voice29=i})
 const task=(kind,label,story,instruction)=>({...api.op('B',kind,instruction,story),scene29:true,label,voice29:null})
 const [a,b]=base
 const stub=task('stub29','候车室 · 售票格','老白从警戒单底下摸出来半张寄存票。另一半在候车室里，认准了豁口再拼。','进候车室，按撕口拼出寄存票')
 const search=task('van29','西线 · 棚车','票上写着西线一四七。巡线工郑有田把棉手套寄放在车上，天这么冷，他拿什么捂手？','到西侧一四七号棚车，找出巡线工的棉手套')
 a[3].story='手套里裹着一截断线。西哨那边正有一卷，外头的布都冻硬了。'
 a[4].story='老白把线头缠在钮扣上，空出手来接我的东西。我问他，郑有田是几号？'
 a[5].story='老白比了两回手指，十七。我记在掌心，才敢腾出手去摇电话。'
 day.steps=[...a.slice(0,3),stub,search,...a.slice(3)]
 const bowl=task('bowl29','养路饭堂 · 窗下','灶上还有点火，碗口却凉透了。道班发的碗，底下都落着号。','进养路饭堂，翻看没收走的粗瓷碗')
 bowl.voice29=0
 b[0].voice29=null
 b[0].story='十七号。老白把灯往低处压了压。行李房那头，是不是有人拿东西敲钢轨？'
 b[0].task='避开探照灯，摸到行李房外的背风处'
 b[0].label='行李房 · 南门';b[0].x=-29.116;b[0].z=-.136
 b[1].task='绕进行李房，给郑有田包扎左腿'
 b[1].story='一颗攥出汗的道钉。刚才他就是拿这个敲的。把手套穿上，我扶你。'
 b[1].label='行李房 · 门内';b[1].x=-30.167;b[1].z=-2.54;b[1].sheltered29='freight29'
 b[2].story='我们从行李房出来，顺着货车背后的路往北绕。他走一步，就问我鞋跟踩着地没有。'
 b[4].story='雪地里那两串脚印，深的是我的，浅的是有田的。剩下的人踩着深的走。'
 const chalk=task('chalk29','桥北值房 · 黑板','白天留下的那半截粉笔，已经被我攥暖了。最后一个名字，我想亲手补上。','回桥北值房，在黑板上补齐归班人的工号')
 b[5].story='老白把手套里那张警戒单递给接班人。我把粉笔放回他手里，短得只够再写一个人名。'
 night.steps=[bowl,...b.slice(0,5),chalk,b[5]]
 spec.story='九一八事变后，战火逼近嫩江。早班车一直没到，巡线工也没回来。守桥警戒班的陈奉山手里有半截粉笔，兜里还有半张寄存票。'
 spec.end='老白往炉膛里加了块煤。有田摘了右手的手套，左手那只还戴着，捧着早上那只碗。我们三个人，就着这一点火，喝完了剩下的热水。'
}
export function restore29(stage,saved,spec){
 if(!['jiangqiao','rail','huai'].includes(stage)||!(saved?.edition>0&&saved.edition<29))return saved
 const steps=spec.chapters[saved.chapter]?.steps
 const n=steps?.findIndex(q=>q.source29===saved.step)
 if(n==null||n<0)return saved
 const out={...saved,edition:29,step:n}
 // Preserve the old casualty position for a carry already in progress.
 if(stage==='jiangqiao'&&steps[n].kind==='carry'&&!out.man)out.man=[-8,-14]
 return out
}
