/* No requests or deployment discovery: links come only from explicit public config. */
(function(){
  'use strict';
  function render(){
    const urls=window.StudioLinks.resolve(window.ZIMQORA_SITE_CONFIG);
    const ar=document.documentElement.lang==='ar';
    document.querySelectorAll('[data-demo-link]').forEach(link=>{
      const url=urls[link.dataset.demoLink];
      if(url){
        link.setAttribute('href',url);link.removeAttribute('aria-disabled');link.removeAttribute('tabindex');link.removeAttribute('title');
        link.textContent=link.dataset[ar?'ar':'en'];
      }else{
        link.removeAttribute('href');link.setAttribute('aria-disabled','true');link.setAttribute('tabindex','-1');
        link.textContent=ar?'المعاينة غير متاحة حاليًا':'Preview not configured yet';
        link.setAttribute('title',ar?'المشروع موصوف هنا، لكن رابط عرضه لم يُضبط بعد.':'This project is described here; its preview URL has not been configured.');
      }
    });
  }
  document.addEventListener('languagechange',render);
  render();
})();
