(()=>{
  let activeLayer=null;
  const esc=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  function close(){if(!activeLayer)return;activeLayer.remove();activeLayer=null;document.removeEventListener('keydown',onKeydown)}
  function onKeydown(event){if(event.key==='Escape')close()}
  window.Swal={fire(options={}){close();const title=esc(options.title||''),text=esc(options.text||''),confirm=esc(options.confirmButtonText||'OK');const layer=document.createElement('div');layer.className='swal2-container';layer.innerHTML='<section class="swal2-popup" role="alertdialog" aria-modal="true" aria-labelledby="swal2-title" aria-describedby="swal2-message"><h2 id="swal2-title" class="swal2-title">'+title+'</h2><p id="swal2-message" class="swal2-html-container">'+text+'</p><button type="button" class="swal2-confirm">'+confirm+'</button></section>';document.body.append(layer);activeLayer=layer;document.addEventListener('keydown',onKeydown);const button=layer.querySelector('.swal2-confirm');button.addEventListener('click',()=>{close();options.didClose?.();options._resolve?.({isConfirmed:true})});button.focus();return new Promise(resolve=>{options._resolve=resolve})},close};
})();
