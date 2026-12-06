(function(root){
  'use strict';
  function handleMenuEscape(event,context){
    if(event.key!=='Escape'||event.defaultPrevented||!context.menuIsOpen||context.modalIsOpen)return false;
    event.preventDefault();
    context.closeMenu();
    context.focusMenuButton();
    return true;
  }
  const api={handleMenuEscape};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.MasahaUI=api;
})(globalThis);
