(function(root){
  function build(data){
    const property=String(data.property||''),service=String(data.service||''),area=Number(data.area),location=String(data.location||'').trim(),name=String(data.name||'').trim();
    if(!['شقة','فيلا','مكتب أو محل','مساحة أخرى'].includes(property))throw new Error('اختار نوع الوحدة من القائمة.');
    if(!['تصميم داخلي','تشطيب متكامل','تجديد جزئي'].includes(service))throw new Error('اختار الخدمة المطلوبة.');
    if(!Number.isFinite(area)||area<1||area>100000)throw new Error('المساحة المطلوبة رقم من 1 إلى 100000.');
    if(!location||location.length>200)throw new Error('اكتب المنطقة بحد أقصى 200 حرف.');
    if(name.length>100)throw new Error('الاسم بحد أقصى 100 حرف.');
    return ['طلب عرض سعر تجريبي — موقع مساحة','',...(name?[`الاسم: ${name}`]:[]),`نوع الوحدة: ${property}`,`المساحة التقريبية: ${area} متر مربع`,`المنطقة: ${location}`,`الخدمة المطلوبة: ${service}`,'','هذه معاينة تجريبية فقط، وليست طلبًا مرسلًا أو اتفاقًا على تكلفة أو موعد.'].join('\n');
  }
  const api={build};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.MasahaBrief=api;
})(globalThis);
