import {answers25} from './lines25.js'
import {frontsVoice22 as older} from './lines22.js'
import {hengyangVoice24 as hengyang} from './lines24.js'
export const frontsVoice22={...older,hengyang}
for(const [key,bank] of Object.entries(answers25)){
 const records=frontsVoice22[key]={...frontsVoice22[key],...bank}
 Object.defineProperty(records,'onsite25',{value:true})
}
