(function (root) {
  'use strict';
  const statuses = ['new', 'contacted', 'followup', 'closed'];
  const seeds = [
    {name:'شركة المدار — مثال',email:'madar@example.com',interest:'ربط استفسارات الموقع',source:'الموقع',status:'new'},
    {name:'ستوديو نقطة — مثال',email:'noqta@example.com',interest:'صفحة هبوط',source:'إعلان تجريبي',status:'contacted'},
    {name:'شركة أفق — مثال',email:'ofok@example.com',interest:'أتمتة تقرير أسبوعي',source:'إحالة تجريبية',status:'followup'},
    {name:'فريق مساحة — مثال',email:'masaha@example.com',interest:'تنظيم بيانات العملاء',source:'الموقع',status:'new'},
    {name:'متجر ورق — مثال',email:'waraq@example.com',interest:'ربط نموذج طلب',source:'إعلان تجريبي',status:'closed'},
    {name:'شركة ركن — مثال',email:'rokn@example.com',interest:'تطوير لوحة متابعة',source:'إحالة تجريبية',status:'new'},
    {name:'المدار مكرر',email:' MADAR@EXAMPLE.COM ',interest:'طلب آخر',source:'الموقع'},
    {name:'سجل يحتاج تصحيح',email:'not-an-email',interest:'طلب غير مكتمل',source:'الموقع'}
  ];
  function empty() { return {version:1, leads:[], issues:[]}; }
  function normalized(value) { return String(value ?? '').trim().toLowerCase(); }
  function validDate(value){if(value==='')return true;if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;const d=new Date(value+'T00:00:00Z');return Number.isFinite(d.valueOf())&&d.toISOString().slice(0,10)===value;}
  function ingest(state, rows) {
    const next = structuredClone(state), summary = {accepted:0,duplicate:0,invalid:0};
    const seen = new Set(next.leads.map(x => x.email));
    rows.forEach((row, index) => {
      const email = normalized(row.email), name = String(row.name ?? '').trim();
      const date=String(row.follow_up_date??'').trim(),note=String(row.note??'').trim();
      const interest=String(row.interest??'').trim(),source=String(row.source??'استيراد CSV').trim(),status=normalized(row.status??'')||'new';
      if(name.length>160||email.length>250||interest.length>300||source.length>80||note.length>2000)throw new Error('السجل '+(index+2)+' يتجاوز حدود الحقول؛ لم تتم إضافة الملف.');
      if(!validDate(date))throw new Error('تاريخ المتابعة غير صالح في السجل '+(index+2)+'؛ صحّح الملف أولًا.');
      if(!statuses.includes(status))throw new Error('الحالة غير مدعومة في السجل '+(index+2)+'.');
      const record = {name,email,interest,source,follow_up_date:date,note};
      const reason = !name||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? 'invalid' : seen.has(email) ? 'duplicate' : null;
      if (reason) {
        next.issues.push({...record,reason,row:index+2,id:crypto.randomUUID()}); summary[reason]++; return;
      }
      seen.add(email); next.leads.push({...record,id:crypto.randomUUID(),status}); summary.accepted++;
    });
    return {state:next,summary};
  }
  function initial() { return ingest(empty(),seeds).state; }
  function setStatus(state,id,status) {
    if (!statuses.includes(status)) throw new Error('Invalid status');
    if (!state.leads.some(x=>x.id===id)) throw new Error('Unknown lead');
    return {...state,leads:state.leads.map(x=>x.id===id?{...x,status}:x)};
  }
  function filter(state,query='',status='all',source='all') {
    const term=normalized(query);
    return state.leads.filter(x=>(status==='all'||x.status===status)&&(source==='all'||x.source===source)&&normalized([x.name,x.email,x.interest,x.source].join(' ')).includes(term));
  }
  function parseCSV(text) {
    text=String(text).replace(/^\uFEFF/,'');
    const records=[];let cells=[],value='',quoted=false,afterQuote=false;
    for(let i=0;i<text.length;i++){
      const c=text[i];
      if(quoted){if(c==='"'){if(text[i+1]==='"'){value+='"';i++;}else{quoted=false;afterQuote=true;}}else value+=c;continue;}
      if(afterQuote && ![',','\n','\r'].includes(c)) throw new Error('حرف غير متوقع بعد علامة اقتباس.');
      if(c==='"'){if(value)throw new Error('علامة اقتباس في موضع غير صحيح.');quoted=true;}
      else if(c===','){cells.push(value);value='';afterQuote=false;}
      else if(c==='\n'||c==='\r'){if(c==='\r'&&text[i+1]==='\n')i++;cells.push(value);if(cells.length>1||afterQuote||cells.some(x=>x!==''))records.push(cells);cells=[];value='';afterQuote=false;}
      else value+=c;
    }
    if(quoted)throw new Error('فيه علامة اقتباس غير مقفولة في الملف.');
    cells.push(value);if(cells.length>1||afterQuote||cells.some(x=>x!==''))records.push(cells);
    if(!records.length)throw new Error('الملف فارغ.');
    const headers=records.shift().map(normalized);
    if(!['name','email','interest'].every(x=>headers.includes(x)))throw new Error('الأعمدة المطلوبة: name,email,interest. والأعمدة الاختيارية: source,status.');
    if(new Set(headers).size!==headers.length)throw new Error('أسماء الأعمدة مكررة.');
    if(records.length>2000)throw new Error('حد التجربة 2000 صف لكل استيراد.');
    return records.map((row,i)=>{if(row.length!==headers.length)throw new Error(`عدد أعمدة غير صحيح في السجل ${i+1}.`);return Object.fromEntries(headers.map((key,j)=>[key,row[j]]));});
  }
  function csvCell(value) { const str=String(value??'');return '"'+(/^[\s]*[=+\-@]/.test(str)?"'"+str:str).replaceAll('"','""')+'"'; }
  function exportCSV(rows) { const fields=['name','email','interest','source','status','follow_up_date','note'];return '\uFEFF'+[fields.join(','),...rows.map(x=>fields.map(k=>csvCell(x[k])).join(','))].join('\r\n'); }
  function restore(raw) {
    if(typeof raw!=='string'||raw.length>8*1024*1024)throw new Error('Invalid snapshot size');
    const value=JSON.parse(raw);
    if(value.version!==1||!Array.isArray(value.leads)||!Array.isArray(value.issues)||value.leads.length>10000||value.issues.length>20000)throw new Error('Invalid saved data');
    const ids=new Set(),emails=new Set();
    for(const x of [...value.leads,...value.issues]){
      if(!x||!['id','name','email','interest','source'].every(k=>typeof x[k]==='string')||!x.id||x.id.length>100||x.name.length>160||x.email.length>250||x.interest.length>300||x.source.length>80||ids.has(x.id))throw new Error('Invalid saved record');ids.add(x.id);
    }
    for(const x of value.leads){if(!statuses.includes(x.status)||normalized(x.email)!==x.email||!x.name.trim()||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x.email)||emails.has(x.email))throw new Error('Invalid saved lead');emails.add(x.email);}
    if(value.issues.some(x=>!['invalid','duplicate'].includes(x.reason)||!Number.isInteger(x.row)||x.row<1))throw new Error('Invalid issue');
    for(const x of [...value.leads,...value.issues])if((x.follow_up_date!==undefined&&!validDate(x.follow_up_date))||(x.note!==undefined&&(typeof x.note!=='string'||x.note.length>2000)))throw new Error('Invalid follow-up metadata');
    const clean=x=>({id:x.id,name:x.name,email:x.email,interest:x.interest,source:x.source,follow_up_date:x.follow_up_date??'',note:x.note??''});
    return {version:1,leads:value.leads.map(x=>({...clean(x),status:x.status})),issues:value.issues.map(x=>({...clean(x),reason:x.reason,row:x.row}))};
  }
  function makeBackup(state) {return JSON.stringify({app:'masar',formatVersion:1,createdAt:new Date().toISOString(),state:restore(JSON.stringify(state))},null,2);}
  function readBackup(raw) {
    if(typeof raw!=='string'||raw.length>8*1024*1024)throw new Error('Invalid backup size');
    const backup=JSON.parse(raw);
    if(!backup||backup.app!=='masar'||backup.formatVersion!==1)throw new Error('Unsupported backup');
    return restore(JSON.stringify(backup.state));
  }
  function createStore(storage,key) {
    let current=empty(),baseline=null,mode='ready';
    try{baseline=storage.getItem(key);try{current=baseline===null?initial():restore(baseline);}catch{mode='corrupt';}}
    catch{mode='unavailable';current=initial();}
    function write(next,replacing=false){
      const clean=restore(JSON.stringify(next));
      if(mode==='conflict')throw new Error('storage conflict');
      if(mode==='corrupt'&&!replacing)throw new Error('storage blocked');
      if(mode==='unavailable'){current=clean;return {persisted:false};}
      let latest;
      try{latest=storage.getItem(key);}catch{mode='unavailable';current=clean;return {persisted:false};}
      if(latest!==baseline){mode='conflict';throw new Error('storage conflict');}
      const raw=JSON.stringify(clean);
      try{storage.setItem(key,raw);}catch{if(mode==='corrupt')throw new Error('storage blocked');current=clean;return {persisted:false};}
      baseline=raw;current=clean;mode='ready';return {persisted:true};
    }
    return {get state(){return structuredClone(current);},get mode(){return mode;},get original(){return baseline;},commit:next=>write(next),replace:next=>write(next,true)};
  }
  function resolveIssue(state,id,changes){
    const issue=state.issues.find(x=>x.id===id);
    if(!issue)throw new Error('السجل غير موجود في قائمة المراجعة.');
    const candidate={...issue,...changes},email=normalized(candidate.email);
    if(state.leads.some(x=>x.email===email))throw new Error('البريد موجود بالفعل؛ لا ندمج السجلين تلقائيًا. راجع الأصل أو استخدم بريدًا مستقلًا صحيحًا.');
    const result=ingest(empty(),[candidate]);
    if(result.summary.accepted!==1)throw new Error('راجع الاسم وصيغة البريد وحدود الحقول.');
    const lead={...result.state.leads[0],id:issue.id,status:'new'};
    return restore(JSON.stringify({...state,leads:[...state.leads,lead],issues:state.issues.filter(x=>x.id!==id)}));
  }
  function exportIssuesCSV(rows){const fields=['name','email','interest','source','reason','row','follow_up_date','note'];return '\uFEFF'+[fields.join(','),...rows.map(x=>fields.map(k=>csvCell(x[k])).join(','))].join('\r\n');}
  function setFollowUp(state,id,date,note){
    if(!validDate(date))throw new Error('تاريخ المتابعة غير صالح.');
    if(typeof note!=='string'||note.length>2000)throw new Error('الملاحظة بحد أقصى 2000 حرف.');
    if(!state.leads.some(x=>x.id===id))throw new Error('السجل غير موجود.');
    return {...state,leads:state.leads.map(x=>x.id===id?{...x,follow_up_date:date,note:note.trim()}:x)};
  }
  function dueLeads(state,today){if(!today||!validDate(today))throw new Error('Invalid reference date');return state.leads.filter(x=>x.status!=='closed'&&x.follow_up_date&&x.follow_up_date<=today);}
  function stageImport(state,text){
    if(typeof text!=='string'||new TextEncoder().encode(text).length>1024*1024)throw new Error('حجم البيانات أكبر من 1 ميجابايت.');
    const rows=parseCSV(text);if(!rows.length)throw new Error('الملف عناوين فقط، بدون سجلات.');
    const baseline=JSON.stringify(state),result=ingest(state,rows);
    if(result.state.leads.length>10000||result.state.issues.length>20000)throw new Error('الاستيراد يتجاوز حدود التجربة؛ لم تتغير البيانات.');
    restore(JSON.stringify(result.state));
    const known=['name','email','interest','source','status','follow_up_date','note'];
    const ignoredColumns=Object.keys(rows[0]).filter(x=>!known.includes(x));
    const accepted=result.state.leads.slice(state.leads.length).map(x=>({...x,outcome:'accepted'}));
    const issues=result.state.issues.slice(state.issues.length).map(x=>({...x,outcome:x.reason}));
    return {baseline,state:result.state,summary:result.summary,totalRows:rows.length,ignoredColumns,preview:[...accepted,...issues].slice(0,10)};
  }
  function confirmImport(state,plan){
    if(!plan||JSON.stringify(state)!==plan.baseline)throw new Error('البيانات اتغيرت بعد المعاينة؛ افحص الملف من جديد قبل التأكيد.');
    return restore(JSON.stringify(plan.state));
  }
  function sourceCounts(state){const counts=new Map();state.leads.forEach(x=>counts.set(x.source,(counts.get(x.source)||0)+1));return [...counts];}
  const api={statuses,empty,ingest,initial,setStatus,filter,parseCSV,exportCSV,restore,makeBackup,readBackup,createStore,resolveIssue,exportIssuesCSV,setFollowUp,dueLeads,stageImport,confirmImport,sourceCounts};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.LeadFlow=api;
})(globalThis);
