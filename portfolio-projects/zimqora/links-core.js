(function(root){
  'use strict';
  function safeURL(value){
    if(typeof value!=='string')return null;
    const text=value.trim();
    if(!text||/[\u0000-\u0020\u007f\\]/.test(text))return null;
    const relative=/^(?:\.\/|\.\.\/|\/(?!\/))/.test(text);
    if(!relative&&!/^https?:\/\//i.test(text))return null;
    try{
      const url=new URL(text,'https://local.invalid/');
      if(url.username||url.password)return null;
      if(relative)return url.origin==='https://local.invalid'?text:null;
      if(url.protocol==='https:')return text;
      if(url.protocol==='http:'&&['localhost','127.0.0.1','[::1]'].includes(url.hostname))return text;
    }catch{}
    return null;
  }
  function resolve(config){
    config=config&&typeof config==='object'?config:{};
    const demos=config.demos&&typeof config.demos==='object'?config.demos:{};
    return {masar:safeURL(demos.masar),masaha:safeURL(demos.masaha),catalogue:safeURL(config.catalogueUrl)};
  }
  const api={resolve};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.StudioLinks=api;
})(globalThis);
