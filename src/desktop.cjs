const {app,BrowserWindow,Menu,protocol,net,session,ipcMain}=require('electron')
const path=require('node:path'),fs=require('node:fs')
const {pathToFileURL}=require('node:url')
const verify=process.argv.includes('--verify-game')
const base=path.dirname(process.execPath)
const diag=path.join(base,'验证')
if(verify){
  app.commandLine.appendSwitch('force-device-scale-factor','1')
  fs.mkdirSync(diag,{recursive:true})
  app.setPath('userData',path.join(diag,'test-profile'))
}
app.setAppUserModelId('Fenghuo.Sihang1937')
protocol.registerSchemesAsPrivileged([{scheme:'sihang',privileges:{standard:true,secure:true,supportFetchAPI:true}}])
let win
const log=v=>{if(verify)fs.appendFileSync(path.join(diag,'report.txt'),String(v)+'\n')}
if(!app.requestSingleInstanceLock())app.quit()
app.on('second-instance',()=>{if(win){if(win.isMinimized())win.restore();win.focus()}})
app.on('window-all-closed',()=>app.quit())
app.whenReady().then(async()=>{
  Menu.setApplicationMenu(null)
  protocol.handle('sihang',req=>{
    const url=new URL(req.url)
    const f=url.pathname.slice(1)
    if(url.host!=='play'||!(/^(index\.html|game\.js|assets\/[a-zA-Z0-9_]+\.(mp3|png|jpg|mesh|ttf))$/.test(f)))return new Response('',{status:404})
    return net.fetch(pathToFileURL(path.join(__dirname,f)).href)
  })
  session.defaultSession.setPermissionRequestHandler((web,permission,allow)=>allow(permission==='pointerLock'||permission==='fullscreen'))
  win=new BrowserWindow({width:verify?1920:1440,height:verify?1080:900,useContentSize:verify,minWidth:960,minHeight:576,title:'烽火山河 · 1931—1949',
    show:false,backgroundColor:'#090e10',fullscreen:!verify,autoHideMenuBar:true,
    webPreferences:{preload:path.join(__dirname,'window.cjs'),contextIsolation:true,nodeIntegration:false,sandbox:true,devTools:false,offscreen:verify,backgroundThrottling:!verify,autoplayPolicy:'no-user-gesture-required'}})
  const web=win.webContents
  ipcMain.on('toggle-fullscreen',e=>{if(e.sender===web)win.setFullScreen(!win.isFullScreen())})
  web.setWindowOpenHandler(()=>({action:'deny'}))
  web.on('will-navigate',e=>e.preventDefault())
  web.on('before-input-event',(e,i)=>{
    if(i.type==='keyDown'&&i.key==='F11'&&!i.isAutoRepeat){e.preventDefault();win.setFullScreen(!win.isFullScreen())}
  })
  web.on('console-message',(e,level,msg)=>{if(verify&&typeof msg==='string')log(msg.slice(0,900))})
  if(verify){web.setAudioMuted(true);web.setFrameRate(60)}
  win.on('ready-to-show',()=>{if(!verify)win.show()})
  await win.loadURL('sihang://play/index.html')
  if(verify){
    const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
    const check=code=>web.executeJavaScript(code,true)
    const afterTicks=ms=>check('new Promise(ok=>{let t=0,before;function frame(now){if(before!=null)t+=Math.min(66.7,Math.max(1,now-before));before=now;if(t>='+Number(ms)+')ok(true);else requestAnimationFrame(frame)}requestAnimationFrame(frame)})')
    const shot=async name=>fs.writeFileSync(path.join(diag,name+'.jpg'),(await web.capturePage()).toJPEG(93))
    log(JSON.stringify(app.getGPUFeatureStatus()))
    for(let i=0;i<1500;i++){
      const err=await check('document.getElementById("err").textContent')
      if(err)throw Error(err)
      if(await check('!document.getElementById("start").disabled'))break
      if(i===1499)throw Error('Title timeout')
      await wait(200)
    }
    if(await check('!!window.qa'))throw Error('Development controls leaked')
    await shot('title')
    await check('document.getElementById("journey18").click()')
    await wait(710);await shot('journey')
    await check('document.getElementById("back18").click()')
    await wait(390)
    log(await check('document.getElementById("start").textContent'))
    log(await check('(()=>{const gl=document.getElementById("world").getContext("webgl2");const ext=gl.getExtension("WEBGL_debug_renderer_info");return ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):"WebGL2"})()'))
    async function readyView(){
      await wait(280)
      for(let n=0;n<1450;n++){
        const err=await check('document.getElementById("err").textContent')
        if(err)throw Error(err)
        if(await check('document.getElementById("arriving27").hidden && !document.getElementById("hud").hidden && parseFloat(getComputedStyle(document.getElementById("fade")).opacity)<.06 && document.getElementById("main").hidden'))break
        if(n===1449)throw Error('Preparing area timeout')
        await wait(150)
      }
      await check('new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok(true))))')
      await wait(1050)
      log(await check('document.getElementById("err").textContent||document.getElementById("stage").textContent'))
    }
    await check('document.getElementById("start").click()')
    await readyView();await shot('arrive')
    const chapter=async slot=>{
      await check('dispatchEvent(new KeyboardEvent("keydown",{code:"Escape"}))')
      await wait(190)
      await check("document.querySelector('#pause [data-go=home]').click()")
      await check("document.getElementById('chapterOpen').click()")
      await wait(290)
      await check("document.querySelector('#episodeList [data-slot=\\\""+slot+"\\\"]').click()")
      await wait(400)
      if(slot===10)await shot('chapters')
      await check("document.getElementById('beginChapter').click()")
      await readyView()
      log(await check('document.getElementById("objective").textContent'))
    }
    await check('dispatchEvent(new KeyboardEvent("keydown",{code:"Escape"}))')
    await wait(310)
    await check("document.querySelector('#pause [data-go=home]').click()")
    await check('document.getElementById("selectFront").click()')
    await wait(560);await shot('fronts')
    for(const name of ['bridge','jiangqiao','dujiang','taierzhuang','wuhan','rail','huai','changsha','liaoshen','pingjin','hengyang','luodian']){
      const key=({bridge:'shanghai',jiangqiao:'northeast',dujiang:'yangtze',taierzhuang:'xuzhou',luodian:'shanghai'})[name]||name
      await check('document.getElementById("theatre-'+key+'").click()')
      if(key==='shanghai')await check('document.getElementById("front-'+name+'").click()')
      const count=await check('document.querySelectorAll("#legs16 button").length')
      log(name+' chapters '+count)
      if(['dujiang','taierzhuang','wuhan','rail','huai','changsha','liaoshen','pingjin','hengyang'].includes(name)){
        if(count!==(name==='hengyang'?12:['huai','dujiang','changsha','liaoshen','pingjin'].includes(name)?11:10))throw Error('Wrong chapter count '+name)
        await wait(310);await shot(name+'Menu')
      }
      await wait(180)
      if(name==='luodian'){
        await check('document.getElementById("leg16-3").click()')
        await wait(420);await shot('luoMenu')
      }
      await check('document.getElementById("play-'+name+'").click()')
      await readyView();await shot(name)
      const lighting=await check("JSON.parse(document.querySelector('canvas[data-irradiance]')?.dataset.irradiance||'null')")
      if(!lighting||lighting.source!=='districtLight33'||lighting.points<1||lighting.rays!==216||lighting.passes!==4)throw Error('Lighting book unavailable for '+name)
      log('Interior light '+JSON.stringify(lighting))
      log(name+' '+await check('document.getElementById("objective").textContent'))
      await check('dispatchEvent(new KeyboardEvent("keydown",{code:"Escape"}))')
      await wait(290)
      await check("document.querySelector('#pause [data-go=home]').click()")
      if(name!=='luodian')await check('document.getElementById("selectFront").click()')
    }
    await check("document.getElementById('collapse16').click()")
    await readyView();await shot('whole')
    await check('dispatchEvent(new KeyboardEvent("keydown",{code:"KeyE"}))')
    await check('dispatchEvent(new KeyboardEvent("keyup",{code:"KeyE"}))')
    let advancing=false,done=false
    for(let i=0;i<2700;i++){
      const amount=await check('new Promise(ok=>requestAnimationFrame(()=>ok(document.getElementById("progress").textContent)))')
      const value=parseFloat(amount.trim())
      if(value>=8&&!advancing){advancing=true;await shot('fracture');log('Fracture '+amount)}
      if(value===100){done=true;break}
    }
    log('Collapse '+await check('document.getElementById("progress").textContent'))
    if(!done)throw Error('No completed structural test')
    await shot('collapsed')
    await check('dispatchEvent(new KeyboardEvent("keydown",{code:"KeyN"}))')
    await check('dispatchEvent(new KeyboardEvent("keyup",{code:"KeyN"}))')
    await afterTicks(120)
    const clear=await check("document.getElementById('progress').textContent")
    if(clear.trim())throw Error('Uncleared bay display '+clear)
    await shot('reset')
    await check('dispatchEvent(new KeyboardEvent("keydown",{code:"Escape"}))')
    await wait(210)
    await check("document.querySelector('#pause [data-go=home]').click()")
    await check("document.getElementById('sortie').click()")
    await readyView();await shot('gate')
    await check('dispatchEvent(new KeyboardEvent("keydown",{code:"KeyW"}))')
    let outside=false
    for(let i=0;i<510;i++){
      if(await check("new Promise(ok=>requestAnimationFrame(()=>ok(document.getElementById('objective').textContent.includes('压住街口'))))")){
        outside=true;break
      }
    }
    await check('dispatchEvent(new KeyboardEvent("keyup",{code:"KeyW"}))')
    log('Outside '+await check("document.getElementById('objective').textContent"))
    await shot('street')
    if(!outside)throw Error('Street exit verification failed')
    await chapter(10);await shot('roof')
    await check('dispatchEvent(new KeyboardEvent("keydown",{code:"Tab"}))')
    await wait(400);await shot('landing')
    log('Guide '+await check('document.getElementById("orders11").innerText.slice(0,171)'))
    await check('dispatchEvent(new KeyboardEvent("keyup",{code:"Tab"}))')
    await chapter(16);await shot('departure')
    await chapter(0);await shot('story')
    await check('dispatchEvent(new KeyboardEvent("keydown",{code:"Enter"}))')
    await check('dispatchEvent(new KeyboardEvent("keyup",{code:"Enter"}))')
    await check('dispatchEvent(new KeyboardEvent("keydown",{code:"F3"}))')
    await wait(2850)
    log(await check('document.getElementById("objective").textContent'))
    log(await check('document.getElementById("err").textContent'))
    await shot('scene')
    log(await check('document.getElementById("stats").textContent'))
    await check('dispatchEvent(new KeyboardEvent("keydown",{code:"KeyW"}))')
    await afterTicks(890)
    await check('dispatchEvent(new KeyboardEvent("keyup",{code:"KeyW"}))')
    await afterTicks(99)
    await shot('moved')
    log(await check('document.getElementById("stats").textContent'))
    const key=(code,down)=>check('dispatchEvent(new KeyboardEvent("key'+(down?'down':'up')+'",{code:"'+code+'"}))')
    const tap=async(k,ms)=>{await key(k,true);if(ms)await afterTicks(ms);await key(k,false)}
    await tap('KeyD',217)
    if(!await check("document.getElementById('interact').textContent.includes('领取步枪弹')"))throw Error('Ammunition not reachable')
    await tap('KeyE',65)
    await tap('KeyW',1310)
    await afterTicks(540)
    const count=await check("Number(document.getElementById('clip').textContent)")
    if(count!==5)throw Error('Expected loaded rifle, got '+count)
    log(await check('document.getElementById("objective").textContent'))
    log(await check('document.getElementById("stats").textContent'))
    await shot('performance')
    await tap('F3',40)
    await tap('KeyQ',50)
    await afterTicks(591)
    await shot('sight')
    await tap('Space',65)
    await afterTicks(175);await shot('jump')
    const jumped=await check("Number(document.getElementById('clip').textContent)")
    log('After jump '+jumped)
    if(jumped!==count)throw Error('Ammunition consumption during jump')
    await afterTicks(530)
    await check("document.getElementById('world').dispatchEvent(new MouseEvent('mousedown',{button:0,bubbles:true}))")
    await wait(58)
    await check("dispatchEvent(new MouseEvent('mouseup',{button:0}))")
    await afterTicks(312);await shot('bolt')
    const fired=await check("Number(document.getElementById('clip').textContent)")
    if(fired!==count-1)throw Error('Expected one rifle shot, result '+fired)
    await afterTicks(1310)
    await tap('KeyQ',50)
    await tap('KeyG',65)
    await afterTicks(2040)
    await shot('defense')
    log(await check('[document.getElementById("clip").textContent,document.getElementById("gren").textContent,document.getElementById("err").textContent].join(" / ")'))
    log("PASS native controls")
    app.quit()
  }
}).catch(e=>{log(e.stack);app.exit(1)})
