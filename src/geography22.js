// These neighbourhoods are original playable stand-ins for places in
// the accounts. Each keeps a distinct ground plan and skyline.
export const sites22={
 riverbank24:['衡陽 · 湘江西岸',19440623,'hengyang','landing',9],
 hill24:['衡陽 · 張家山下',19440628,'hengyang','hill',10],
 infirmary24:['衡陽 · 城中救護院',19440704,'hengyang','infirmary',11],
 field24:['衡陽 · 接濟場',19440720,'hengyang','supply',12],
 white22:['長沙 · 白沙街',19411229,'changsha','wells',0],
 wall22:['長沙 · 天心閣舊城牆',19420101,'changsha','wall',1],
 clinic22:['長沙 · 臨時救護所',19420103,'changsha','school',2],
 yard22:['塔山 · 村口',19481009,'liaoshen','yard',3],
 railway22:['塔山 · 鐵路旁',19481010,'liaoshen','rail',4],
 coast22:['塔山 · 海邊',19481013,'liaoshen','coast',5],
 west22:['天津 · 西郊',19490113,'pingjin','mill',6],
 hai22:['天津 · 海河岸邊',19490115,'pingjin','bridge',7],
 handover22:['北平 · 城外接收點',19490128,'pingjin','peace',8]
}
export const names22=Object.fromEntries(Object.entries(sites22).map(([k,q])=>[k,q[0]]))
export const scenes22=Object.keys(sites22)
export const setting22=k=>sites22[k]?.[2]
export const afterBattle22=k=>k==='handover22'

