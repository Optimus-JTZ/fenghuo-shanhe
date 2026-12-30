import {fronts16} from './chapters16.js'
// Atlas, interlude, loading view and the listener's notebook point to the
// same captured scene. This file is deliberately independent of save data.
export function still27(key,index=0){
  if(key==='sihang')return 'assets/plate16_sihang.jpg'
  const list=fronts16[key]?.chapters
  if(!list?.length)return 'assets/plate16_sihang.jpg'
  const i=Number.isInteger(+index)&&list[+index]?+index:0
  return 'assets/plate16_ch_'+key+'_'+String(i+1).padStart(2,'0')+(['bridge','liaoshen','pingjin'].includes(key)?'_33':['wuhan','hengyang'].includes(key)||key==='rail'&&[2,5,6,7,9].includes(i)?'_32':['luodian','changsha'].includes(key)||key==='rail'&&[0,4,8].includes(i)?'_31':['taierzhuang','dujiang'].includes(key)?'_30':['jiangqiao','rail','huai'].includes(key)?'_29':'')+'.jpg'
}
