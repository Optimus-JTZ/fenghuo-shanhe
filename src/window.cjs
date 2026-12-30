const {ipcRenderer}=require('electron')
window.addEventListener('DOMContentLoaded',()=>{
  document.getElementById('full').addEventListener('click',()=>ipcRenderer.send('toggle-fullscreen'))
})
