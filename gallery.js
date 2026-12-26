(() => {
  const dialog=document.getElementById('gallery-dialog');
  if(!dialog) return;
  const image=document.getElementById('gallery-dialog-image'), title=document.getElementById('gallery-dialog-title'), caption=document.getElementById('gallery-dialog-caption'), close=document.getElementById('close-gallery');
  let openedFrom=null;
  document.querySelectorAll('.gallery-card').forEach(card=>card.addEventListener('click',()=>{
    openedFrom=card;
    image.src=card.dataset.image;
    image.alt=card.dataset.alt;
    title.textContent=card.dataset.title;
    caption.textContent=card.dataset.caption;
    if(dialog.showModal)dialog.showModal();else dialog.setAttribute('open','');
    close.focus();
  }));
  function closeDialog(){if(dialog.close)dialog.close();else dialog.removeAttribute('open');}
  close.addEventListener('click',closeDialog);
  dialog.addEventListener('click',e=>{if(e.target===dialog)closeDialog();});
  dialog.addEventListener('close',()=>{if(openedFrom)openedFrom.focus();image.removeAttribute('src');});
})();
