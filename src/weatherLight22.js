// Cloud attenuation, near-horizon scatter, warm tint, active sky mode,
// sun and hemisphere intensities, fog colour, density and ground bounce.
// These entries only control lighting; meshes and internal size are invariant.
const winter=[.48,.455,.25,1,3.49,2.069,0xb4adb1,.0161,0x999594]
const rain=[.949,.647,.134,1,1.506,2.412,0x88939b,.0249,0x999694]
const autumn=[.32,.43,.755,1,3.522,1.967,0xa79783,.0153,0xac9071]
export const weatherLight22={
  riverbank24:[.512,.693,.362,1,3.116,2.062,0xa2a6a2,.0155,0x9b8e74],
  hill24:[.335,.588,.764,1,3.78,1.956,0xae9987,.0153,0xb08c65],
  infirmary24:[.473,.568,.64,1,3.496,2.103,0xada296,.0177,0xa1805e],
  field24:[.263,.579,.566,1,3.88,2.267,0xa3a49a,.0133,0xb19a71],
  white22:rain,wall22:[.91,.77,.243,1,1.771,2.326,0x9c9d99,.0228,0x968b81],
  clinic22:[.851,.452,.162,1,2.037,2.287,0x938d8a,.0198,0xa69483],
  yard22:autumn,railway22:[.26,.478,.81,1,3.85,1.882,0xa09284,.0178,0xab8b6c],
  coast22:[.405,.334,.197,1,3.16,2.134,0x8ca6ac,.0176,0x8d8c81],
  west22:winter,hai22:[.55,.498,.299,1,3.501,2.118,0xb2a8a2,.0177,0x9b968e],
  handover22:[.239,.33,.248,2,4.103,2.186,0xa7b0ba,.0142,0xada6a0],
  jiangqiao:[.639,.51,.127,1,2.97,2.214,0x9ca1a1,.0167,0xb1aa9d],
  fields:[.49,.585,.371,1,3.027,2.231,0xabb0a4,.0191,0x98a17e],
  canal:[.461,.624,.522,1,3.256,2.07,0xa59f91,.019,0x957e65],
  luodian:[.238,.63,.57,1,3.79,1.966,0xa59381,.019,0xa0826d],
  ruins:[.619,.776,.713,1,2.727,1.873,0x968775,.0241,0xad8966],
  bridge:[.428,.524,.41,1,3.328,2.014,0xa1998a,.0179,0x9d8f7b],
  taierzhuang:[.284,.473,.649,1,4.02,1.904,0x978979,.0168,0xb78a68],
  kiln17:[.227,.442,.783,1,3.966,1.927,0xa78c74,.0162,0xb4906c],
  lock17:[.392,.532,.448,1,3.489,2.133,0x9a9485,.0164,0x9b8d78],
  lane17:[.489,.471,.611,1,3.203,1.972,0x9d887b,.0187,0xa88b76],
  north17:[.481,.683,.344,1,3.663,2.114,0x95a3a5,.0153,0x928d7c],
  dujiang:[.388,.516,.488,1,3.619,2.126,0xa5a499,.0151,0x998d72],
  inland17:[.351,.417,.447,1,3.738,2.179,0xa59f91,.0141,0xab9074],
  wuhan18:[.437,.734,.467,1,3.337,2.115,0x9b9789,.0186,0xa38873],
  whRail18:[.243,.598,.563,1,4.142,1.924,0xa29484,.0163,0x9e8064],
  whRoad18:[.548,.48,.487,1,3.121,2.17,0xa1a191,.0153,0xa19379],
  whBank18:[.661,.627,.386,1,2.864,2.277,0x99a1a1,.0182,0x9d897a],
  rail18:autumn,railCut18:[.191,.446,.665,1,4.133,1.952,0xaea090,.0144,0xb8956a],
  railVillage18:[.297,.466,.573,1,3.712,1.966,0x9e9787,.0161,0xb19572],
  railFort18:[.372,.571,.577,1,3.58,2.131,0xa38874,.0176,0xae8c6e],
  huai18:winter,huaiField18:[.669,.57,.141,1,2.78,2.232,0xadb3b5,.0186,0xb6aca2],
  huaiVillage18:[.529,.511,.423,1,3.252,2.105,0xaba09c,.0173,0xb3a399]
}
export function applySun22(id,night,sun,hemi,fog){
 const a=weatherLight22[id]
 if(!a)return
 const rain=id==='white22'||id==='clinic22'||id==='wall22'
 sun.intensity=night?(rain?1.17:1.493):a[4]
 hemi.intensity=night?(rain?1.316:1.195):a[5]
 const cold=a[2]<.33
 hemi.groundColor.set(night?cold?0x646979:0x7f6959:a[8])
 hemi.color.set(night?0x9bc6eb:rain?0xcbd5dc:cold?0xb5d1e9:0xbddaf4)
 sun.color.set(night?0x9cc8ee:rain?0xffedcd:cold?0xffdbac:0xffd39a)
 fog.color.set(night?rain?0x364955:cold?0x34465d:0x394656:a[6])
 fog.density=a[7]*(night?1.328:1.)
}

