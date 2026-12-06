(function (root) {
  'use strict';
  const defaults = Object.freeze({name:'Zimqora',website:'https://www.facebook.com/zimqora/',email:'zimqora.contact@gmail.com'});
  function resolve(config) {
    const name=String(config.name||'').trim(),email=String(config.email||'').trim();
    let website=String(config.website||'').trim();
    if(!name||name.length>100)throw new Error('Invalid studio name');
    if(email&&(email.length>200||! /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)))throw new Error('Invalid contact email');
    if(website){
      let url;try{url=new URL(website);}catch{throw new Error('Contact website must use HTTPS');}
      if(url.protocol!=='https:')throw new Error('Contact website must use HTTPS');
      if(url.username||url.password)throw new Error('Contact website must not contain credentials');
      website=url.href;
    }
    return {name,website,email,emailHref:email?'mailto:'+email:''};
  }
  function apply(document,config){
    const value=resolve(config);
    document.querySelectorAll('[data-studio-name]').forEach(element=>element.textContent=value.name);
    document.querySelectorAll('[data-studio-link]').forEach(element=>{element.hidden=!value.website;element.setAttribute('href',value.website||'#studio-contact');});
    document.querySelectorAll('[data-studio-email]').forEach(element=>{element.hidden=!value.email;element.textContent=value.email;element.setAttribute('href',value.emailHref||'#studio-contact');});
    return value;
  }
  const api = {resolve,apply};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else { root.MasahaStudio = api; root.MASAHA_STUDIO = defaults; }
})(globalThis);
