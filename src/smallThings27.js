// Fictional favors, one per land district. Locations refer to physical
// furniture. An accepted favor survives a chapter change in the same save.
const find=(title,where,ask,labels,answer)=>({title,where,ask,mode:'find',labels:labels.split('|'),answer})
const lash=(title,where,ask,what,answer)=>({title,where,ask,mode:'lash',what,answer})
const tray=(title,where,ask,what,answer)=>({title,where,ask,mode:'tray',what,answer})
const trace=(title,where,ask,what,ink,answer)=>({title,where,ask,mode:'trace',what,ink,answer})
export const errands27={
  jiangqiao:trace('尺子那一面','workbench tool20 desk','工棚里有把木尺，背面的印子叫霜盖住了。替我拿铅笔蹭一蹭。','木尺','小冬　七岁立冬','老白把尺子往门框上一靠。今天又高了这么些啊。'),
  bridge:find('谁家的雨布','braid rolls cloth20 peg desk','同济那边来人问雨布。认准蓝线补过的右角，别拿到左角那领。','蓝线 · 右角|蓝线 · 左角|白线 · 右角','盛师傅从下摆里摸出一枚铜扣，拿衣袖擦了又擦。扣子也给人家。'),
  fields:lash('别散了架','winnow paddy chest workbench','东头借的门板，走了两步就散架。再替我勒紧两道，明儿还得还。','门板上的麻绳','方掌柜在绳头穿了两根稻草。谁家借的，就用谁家田里的草认。'),
  luodian:find('一钱也记','herbs27 dispensary balance','替我把药铺那张欠条找来。抬头是陆，纸角有个米粒大的圆洞。','陆 · 圆孔|陆 · 方孔|陈 · 圆孔','我递过欠条。他在背后添了一行小字，写的是已清。'),
  canal:tray('渡口的灯油','counter22 desk shelf chest','灯芯还没烧完，油先没了。那碗油可别跑洒了。','一碗灯油','河对岸很快也亮了一盏。那边的人还在等夜船。'),
  ruins:trace('旧书局的纸','books books20 shelf desk','招牌掉下来的时候，压花了封底。你看看，还能拓出几个字来吗？','旧书封底','罗店分号　借阅','方掌柜把那页夹在空账簿里。等书局开了门，再替你还回去。'),
  kiln17:trace('泥里一笔','workbench tool20 chest desk','有块砖坯，底下歪歪扭扭刻了个字。窑灰太厚，你替我印一印。','窑砖底印','长庚　初学','陶师傅抹了把鼻子。那时候他太矮，非得站上凳子才够得着案板。'),
  taierzhuang:tray('借来的碗','teahearth teaset kettle basin','前头来借碗，凑来凑去只剩这几只。抱稳了，少一只就得两个人等。','三只细瓷碗','最下头那只缺了口。他把碗转了半圈，让豁口背着喝水的人。'),
  lane17:find('第二把钥匙','desk books shelf chest','老街坊把钥匙寄在这儿了。她那把穿红绳，柄上缺个角。','红绳 · 缺角|红绳 · 圆柄|蓝绳 · 缺角','老太太还没来。陶师傅把钥匙系在自己腰上，走一步就响一声。'),
  lock17:lash('卸下的车轮','platform portage workbench chest','有辆车拆了轮，轮子还要过河。给轮辋和辐条分开捆好。','车轮与辐条','运货的老把式按了按绳结，头一次肯腾出两只手，捧着碗喝水。'),
  whRail18:find('工牌上的孔','lathe workbench tool20','一只工牌落在机修间。第九组，穿两个孔，学徒说他认得。','九组 · 双孔|九组 · 单孔|六组 · 双孔','工牌交回去，老师傅没往兜里放。他把它钉在了自己的工具箱上。'),
  whBank18:lash('别让它晃','manifest platform portage casks','我跟师父说过，手轮没拆。你听，隔着箱板还能听见它响。拿这截布把缝塞实，再扎两道。','机件箱','我俩一齐推了推。箱里静了，只听见轮船在催。'),
  whRoad18:tray('反扣的茶缸','teahearth basin kettle desk','那只缸子里可不是水，都是小螺丝。少一颗，到了上游就装不上了。','一缸小螺丝','廖师傅数到末了一颗才笑。他用棉线穿好螺丝，套在了手腕上。'),
  wuhan18:trace('顺水一程','telegraph desk chest','捡到一张被水泡过的船票。正面的字化了，底下还有一道铅印。','船票背面','宜昌　同去二人','他把票晾在掌心。他把同行的小徒弟叫过来。你认得路，票就交给你。'),
  railVillage18:trace('一块小石板','lesson books books20 desk','走时谁把小石板忘了？背后像是刻过名字，帮我找找。','石板背面','春生　乙班','孩子们下次上课时，先生便能把石板交回原主。粉笔头也还在。'),
  rail18:find('候车室','roster desk books shelf','有人托带一只蓝布提袋，提手上系着白布条，里面全是书。','蓝袋 · 白条|青袋 · 白条|蓝袋 · 红条','杨师傅把袋子放在售票口。正面写着失物，背面写着课本。'),
  railCut18:lash('一双单手套','workbench chest supply','两双手套都磨穿了左手。把还能用的两只分开扎好，给换班的人留着。','手套包','杨师傅从怀里掏出一只左手的。你看，咱俩还真凑出了一双。'),
  railFort18:tray('搪瓷缸沿','desk basin teahearth chest','值夜的人好久没下来。给他送口热乎的，路边石子多，慢些。','一缸热水','他把手往缸壁一贴。等了半天，却只喝了一口，剩下的递给下一个人。'),
  white22:tray('井水不白挑','kettle basin teahearth desk','白沙井边的人托我带一碗水，说要给刚从城南抬来的那位。','一碗井水','水送到了。那人问，井边那棵树还在不在。'),
  wall22:trace('借条上的折痕','books shelf desk chest','有张借灯的条子在墙脚泡了一夜，借灯人压的笔印倒还在。','借灯条','城南学舍　夜班','梅老师把灯罩擦了一圈。原来那几道黑印，是自己学生写的名字。'),
  clinic22:find('床号','roster wardlinen dispensary lesson','课桌先并成床。找一块写着乙班、背面有两道横杠的牌子。','乙班 · 二杠|乙班 · 一杠|甲班 · 二杠','梅老师把它挂在铺头。原先坐这里的两个学生，挪到窗下去做功课。'),
  riverbank24:find('布包之外','portage platform books desk','布包边掉了一张小票。上头写的是衡阳，右下角打了个三角眼。','衡阳 · 三角|衡阳 · 圆孔|衡山 · 三角','邓姐把票折进了登记簿。人到了，纸也到了，她在空格里轻轻画了一撇。'),
  hill24:lash('鞋底的线','paddy workbench shelf chest','担架班磨坏了两双鞋。把鞋底用麻线打成两捆，别把左右脚分开。','草鞋','他换好鞋，在地上踩了两脚。另一双，他照旧塞回了担架底下。'),
  infirmary24:tray('留半碗','wardlinen basin teahearth dispensary','把廊下那碗粥端过来。上面蒙的布别揭，钱先生怕落灰。','蒙着布的粥碗','他把布掀到一半便停下了。小魏回来没有？留他半碗。'),
  field24:trace('伞布包号','roster supply books desk','伞布撕开的时候，墨迹都带走了。底下那张单子，试试看能不能拓出来。','包号单','棉布　南院收','邓姐把包号写回布头。小魏一手拎起一个包，裤脚还在往下滴泥水。'),
  yard22:find('夹在信里的线','telegraph desk shelf books','一只信封里夹了半截蓝线，封口裁斜了。麻烦你替我找来。','蓝线 · 斜口|蓝线 · 直口|白线 · 斜口','线有多长，袖口就放多宽。宋师傅把它比在自己的手腕上。'),
  railway22:lash('空线轴','platform telegraph workbench chest','线轴都见了底。两只一捆，省得回程滚下一路。','线轴','收线的人用膝头试了试绳结，把空线轴当成小凳，终于坐了一会儿。'),
  coast22:trace('晒网人','workbench books desk shelf','海风把网牌上的字磨掉了。木头背面有刀痕，照着描一遍吧。','网牌','第三张　兄弟合用','宋师傅在旁边添了两个小字，已收。等兄弟俩回来，再一块儿把网支上。'),
  huai18:find('被角的布条','roster peg shelf supply','棉被借来时缝了条记号。三个蓝点，底下一个红圈，找着了好还给人家。','三点 · 红圈|三点 · 黑圈|两点 · 红圈','朱嫂把被角翻过来，在原来的记号旁又绣了一颗小星。'),
  huaiField18:lash('把手上的棉布','barrow cart17 paddy supply','车把冷得粘手。把这两块旧袄面包上去，左边多绕一圈。','车把棉布','推车人把手插进袖筒笑了一下。回程再看，两只车把都叫他磨亮了。'),
  huaiVillage18:tray('一勺新米','paddy rice20 teahearth bales20','这一碗米混了半把碎石子。端回来，趁着天还亮，我拣得快。','一碗新米','朱嫂把碎米也拈回碗里。锅底那一把，正够给伤员熬一碗粥。'),
  west22:trace('车间木牌','lathe workbench tool20 desk','这台机器的木牌只剩下钉眼。下面那行字，墨虽脱了，手刻的还在。','机台铭牌','夜班　老冯带徒','冯师傅接过拓纸，低头看了好一会儿。好，徒弟也算交了班。'),
  hai22:find('慢一刻','books counter22 desk chest','船家的表慢一刻。找那张写着申初、边上盖着圆戳的收条。','申初 · 圆戳|申正 · 圆戳|申初 · 方戳','他把表拨准了，却没改收条。那一刻钟，是等人的工夫。'),
  handover22:find('一人一半','roster books lesson desk','领书的人带了半张纸。存根是丙字十七号，豁口在下边。','丙十七 · 下缺|丙十七 · 上缺|乙十七 · 下缺','两张纸合在一起，边沿严丝合缝。老先生抱着书，先把门房的凳子摆正了。'),
  north17:trace('桨背','casks workbench chest desk','一支桨背面有道旧刻痕。别人都说是船号，老陈说是个小名。','木桨的旧刻痕','满仓　头回下水','郑师傅把桨还给我。这回我认得了，是爹的字。'),
  dujiang:lash('岸上那件衣裳','portage peg chest shelf','岸边收来几件湿衣裳。拧过一遍了，再把衣袖跟船牌扎到一块。','湿衣和船牌','郑师傅拿船牌挨个比过，挑出一件往我肩上一搭。你自己的，也别丢了。'),
  inland17:tray('趁茶还温','teahearth kettle basin desk','茶舍里还有半壶水。送回来吧，等船的老人嗓子都喊哑了。','半壶茶','他没再喊船。听见水里一阵桨响，他站起来，慢慢把茶壶还给了我。')
}
