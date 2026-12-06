(function(root){
  function build(data,lang='en'){
    const idea=String(data.idea||'').trim(),name=String(data.name||'').trim(),email=String(data.email||'').trim();
    if(!idea||idea.length>5000)throw new Error('الفكرة مطلوبة بحد أقصى 5000 حرف.');
    if(name.length>120)throw new Error('الاسم أطول من الحد المسموح.');
    if(email&&(email.length>200||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)))throw new Error('راجع صيغة البريد الإلكتروني.');
    const ar=lang==='ar';
    return `${ar?'ZIMQORA — ملخص المشروع':'ZIMQORA — Project brief'}\n\n${ar?'الاسم':'Name'}: ${name||'—'}\n${ar?'البريد الإلكتروني':'Email'}: ${email||'—'}\n\n${ar?'فكرة المشروع':'Project idea'}:\n${idea}\n\n${ar?'تم التجهيز محليًا. لم يتم إرسال الملخص.':'Prepared locally. This brief has not been sent.'}\n`;
  }
  function mailto(text,lang){return 'mailto:Zimqora.contact@gmail.com?subject='+encodeURIComponent(lang==='ar'?'طلب مشروع جديد — ZIMQORA':'New project enquiry — ZIMQORA')+'&body='+encodeURIComponent(text);}
  const api={build,mailto};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.StudioBrief=api;
})(globalThis);
