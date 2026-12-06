'use strict';
const C=window.LeadFlow, KEY='zimqora-masar-demo-v1';
const $=id=>document.getElementById(id);
const names={new:'جديد',contacted:'تم التواصل',followup:'متابعة لاحقة',closed:'مغلق'};
const nextSteps={new:'مراجعة الاستفسار ←',contacted:'تسجيل نتيجة المحادثة',followup:'تحديد موعد للمتابعة',closed:'مراجعة النتيجة يدويًا'};
const store=C.createStore({getItem:key=>localStorage.getItem(key),setItem:(key,value)=>localStorage.setItem(key,value)},KEY);
let state=store.state, view='leads',timer,storageOk=store.mode==='ready',externalChanged=false,pendingBackup=null,pendingIssueId=null,pendingFollowId=null,pendingImport=null,importReadSequence=0;
function say(message){$('toast').textContent=message;$('toast').hidden=false;clearTimeout(timer);timer=setTimeout(()=>$('toast').hidden=true,5500);}
function writeNext(next,replacing=false){
  if(externalChanged){say('البيانات اتغيرت في تبويب تاني. نزّل نسخة جلستك وحدّث الصفحة قبل التعديل.');return false;}
  try{const result=replacing?store.replace(next):store.commit(next);state=store.state;storageOk=result.persisted;render();return true;}
  catch{render();say(['corrupt','conflict'].includes(store.mode)?'التعديل لم يُطبّق. الحفظ تالف أو اتغير في تبويب آخر؛ راجع التنبيه وخيارات الاستعادة.':'التعديل لم يُطبّق. البيانات غير صالحة أو تجاوزت حدود التجربة؛ لم تُستبدل القائمة.');return false;}
}
function node(tag,text,className){const element=document.createElement(tag);if(text!==undefined)element.textContent=text;if(className)element.className=className;return element;}
function localToday(){const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');}
function currentRows(){const base=$('dueOnly').checked?{...state,leads:C.dueLeads(state,localToday())}:state;return C.filter(base,$('searchInput').value,$('statusFilter').value,$('sourceFilter').value);}
function stat(label,count,description,icon,featured=false){const card=node('div',undefined,'stat'+(featured?' featured':''));const top=node('div',label,'stat-label');top.append(node('span',icon,'stat-icon'));card.append(top,node('div',count,'stat-number'),node('div',description,'stat-description'));const line=node('span',undefined,'tiny-line');[8,13,10,19,15,24,20].forEach(height=>{const bar=node('i');bar.style.height=height+'px';line.append(bar);});line.setAttribute('aria-hidden','true');card.append(line);return card;}
function render(){
  const locked=externalChanged||['corrupt','conflict'].includes(store.mode);
  $('storageWarning').hidden=storageOk&&!locked;
  $('storageMessage').textContent=store.mode==='corrupt'?'تعذّر قراءة الحفظ السابق. التعديل متوقف لحماية الأصل؛ نزّل الملف المحفوظ، أو استعد نسخة سليمة، أو استبدله بالعينة بعد التأكيد.':locked?'ظهر تغيير في تبويب آخر. احتفظ بنسخة جلستك ثم حدّث الصفحة قبل التعديل.':'التغييرات في هذه الجلسة فقط؛ الحفظ في المتصفح غير متاح. نزّل نسخة كاملة قبل إغلاق الصفحة.';
  ['addBtn','importBtn','pasteBtn'].forEach(id=>$(id).disabled=locked);
  $('resetBtn').disabled=externalChanged||store.mode==='conflict';$('backupBtn').disabled=store.mode==='corrupt';$('rawBackupBtn').disabled=store.original===null;
  const total=state.leads.length+state.issues.length;
  $('stats').replaceChildren(stat('إجمالي السجلات',total,'كل مدخلات هذه التجربة','▦'),stat('جاهزة للمتابعة',state.leads.length,'سجلات سليمة بدون تكرار','✓',true),stat('بانتظار أول تواصل',state.leads.filter(x=>x.status==='new').length,'حالة مسجلة يدويًا','◷'),stat('تحتاج مراجعة',state.issues.length,'أخطاء بيانات أو بريد مكرر','◈'));
  $('navCount').textContent=state.leads.length;$('issueCount').textContent=state.issues.length;$('listCount').textContent=state.leads.length;
  const selected=$('sourceFilter').value;
  $('sourceFilter').replaceChildren(new Option('كل المصادر','all'),...Array.from(new Set(state.leads.map(x=>x.source))).sort().map(x=>new Option(x,x)));
  $('sourceFilter').value=[...$('sourceFilter').options].some(x=>x.value===selected)?selected:'all';
  const rows=currentRows();$('leadRows').replaceChildren();
  rows.forEach(lead=>{
    const tr=node('tr'),personCell=node('td'),person=node('div',undefined,'person'),label=node('div');
    label.append(node('strong',lead.name),node('small',lead.email));person.append(node('span',lead.name.charAt(0),'person-icon'),label);personCell.append(person);
    const sourceCell=node('td');sourceCell.append(node('span',lead.source,'source-tag'));
    const statusCell=node('td'),select=node('select',undefined,'status-select status-'+lead.status);select.setAttribute('aria-label','حالة '+lead.name);
    C.statuses.forEach(status=>select.append(new Option(names[status],status)));select.value=lead.status;
    select.disabled=locked;select.addEventListener('change',()=>{const status=select.value;if(writeNext(C.setStatus(state,lead.id,status)))say('تم تغيير الحالة إلى «'+names[status]+'». لم تُرسل أي رسالة.');});
    const nextCell=node('td',undefined,'next-step');nextCell.append(node('span',lead.follow_up_date?'المتابعة: '+lead.follow_up_date:nextSteps[lead.status]));if(lead.note)nextCell.append(node('small',lead.note,'follow-note'));const follow=node('button','تاريخ وملاحظة','text-button');follow.disabled=locked;follow.setAttribute('aria-label','متابعة '+lead.name);follow.addEventListener('click',()=>{pendingFollowId=lead.id;$('followDate').value=lead.follow_up_date||'';$('followNote').value=lead.note||'';$('followError').hidden=true;$('followDialog').showModal();});nextCell.append(follow);
    statusCell.append(select);tr.append(personCell,node('td',lead.interest),sourceCell,statusCell,nextCell);$('leadRows').append(tr);
  });
  $('emptyState').hidden=rows.length!==0;$('resultsCount').textContent=rows.length+' نتيجة';$('tableSummary').textContent='عرض '+rows.length+' من '+state.leads.length+' استفسارات';$('saveState').textContent=locked?'التعديل متوقف لحماية الحفظ':storageOk?'الحفظ محلي في هذا المتصفح':'جلسة غير محفوظة · نزّل نسخة كاملة';
  $('exportIssuesBtn').disabled=state.issues.length===0;
  $('issueRows').replaceChildren();state.issues.forEach(issue=>{const tr=node('tr');const email=node('td',issue.email);email.dir='ltr';const reason=node('td');reason.append(node('span',issue.reason==='duplicate'?'بريد مكرر':'بيانات غير صالحة','pill amber'));tr.append(node('td',issue.name||'بدون اسم'),email,reason,node('td',issue.reason==='duplicate'?'راجع السجلين؛ لا دمج تلقائي':'صحّح الاسم أو صيغة البريد'));const action=node('td'),button=node('button','مراجعة وتصحيح','secondary');button.disabled=locked;button.setAttribute('aria-label','تصحيح '+(issue.name||'السجل'));button.addEventListener('click',()=>{pendingIssueId=issue.id;['name','email','interest','source'].forEach(key=>$('repairForm').elements.namedItem(key).value=issue[key]);$('repairError').hidden=true;$('repairDialog').showModal();});action.append(button);tr.append(action);$('issueRows').append(tr);});$('noIssues').hidden=state.issues.length!==0;
  chart('sourceChart',C.sourceCounts(state));chart('statusChart',C.statuses.map(status=>[names[status],state.leads.filter(x=>x.status===status).length]));
}
function chart(target,entries){$(target).replaceChildren();if(!state.leads.length){$(target).append(node('p','أضف استفسارًا لعرض التقرير.','muted'));return;}entries.forEach(([label,count])=>{const row=node('div',undefined,'chart-row'),caption=node('div',undefined,'chart-label');caption.append(node('span',label),node('span',count));const track=node('div',undefined,'bar-track'),fill=node('div',undefined,'bar-fill');fill.style.width=(count/state.leads.length*100)+'%';track.append(fill);row.append(caption,track);$(target).append(row);});}
function showView(value){view=value;document.querySelectorAll('[data-view]').forEach(button=>{button.classList.toggle('active',button.dataset.view===value);if(button.dataset.view===value)button.setAttribute('aria-current','page');else button.removeAttribute('aria-current');});['leads','issues','report'].forEach(x=>$(x+'View').hidden=x!==value);const titles={leads:['الاستفسارات','كل استفسار، وخطوته الجاية.','نظّم الطلبات، تابع الحالات، وخلّي التفاصيل الصغيرة قدامك.'],issues:['مراجعة البيانات','التفاصيل اللي محتاجة نظرة.','التكرار والأخطاء محفوظين هنا، علشان تراجعهم بوضوح.'],report:['التقرير','صورة أوضح لحركة الطلبات.','راجع المصادر وحالات المتابعة من بيانات التجربة الحالية.']};$('breadcrumb').textContent=titles[value][0];$('pageTitle').textContent=titles[value][1];$('pageDescription').textContent=titles[value][2];}
document.querySelectorAll('[data-view]').forEach(button=>button.addEventListener('click',()=>showView(button.dataset.view)));
['searchInput','statusFilter','sourceFilter'].forEach(id=>$(id).addEventListener(id==='searchInput'?'input':'change',render));
$('dueOnly').addEventListener('change',render);
$('addBtn').addEventListener('click',()=>{$('leadForm').reset();$('formError').hidden=true;$('leadDialog').showModal();});
['closeDialog','cancelDialog'].forEach(id=>$(id).addEventListener('click',()=>$('leadDialog').close()));
$('leadForm').addEventListener('submit',event=>{event.preventDefault();const row=Object.fromEntries(new FormData(event.target));const result=C.ingest(state,[row]);if(!writeNext(result.state))return;
  if(result.summary.accepted){$('leadDialog').close();$('dueOnly').checked=false;$('searchInput').value='';$('statusFilter').value='all';$('sourceFilter').value='all';render();showView('leads');say('اتضاف الاستفسار للقائمة. خطوته الجاية: المراجعة.');}
  else{$('formError').textContent=result.summary.duplicate?'البريد موجود بالفعل. اتسجلت المحاولة في «مراجعة البيانات»، ولم يُضف طلب مكرر.':'راجع الاسم وصيغة البريد. اتسجلت المحاولة في «مراجعة البيانات».';$('formError').hidden=false;}
});
$('importBtn').addEventListener('click',()=>{importReadSequence++;$('fileInput').click();});
function importText(text){
  pendingImport=C.stageImport(state,text);
  const s=pendingImport.summary;$('importSummary').textContent=`${pendingImport.totalRows} سجلًا: ${s.accepted} مقبول، ${s.duplicate} مكرر، ${s.invalid} غير صالح. لم يُحفظ شيء بعد.`;
  $('ignoredColumns').hidden=!pendingImport.ignoredColumns.length;$('ignoredColumns').textContent='أعمدة لن تُنقل: '+pendingImport.ignoredColumns.join('، ')+'. احتفظ بالملف الأصلي أو عدّل الأعمدة قبل الاستيراد.';
  $('importPreviewRows').replaceChildren();const labels={accepted:'مقبول',duplicate:'مكرر',invalid:'غير صالح'};
  pendingImport.preview.forEach(x=>{const tr=node('tr');tr.append(node('td',x.name||'بدون اسم'),node('td',x.email),node('td',labels[x.outcome]));$('importPreviewRows').append(tr);});
  $('importConfirmError').hidden=true;$('confirmImport').disabled=false;
  if($('pasteDialog').open)$('pasteDialog').close();$('importDialog').showModal();
}
$('fileInput').addEventListener('change',async event=>{const sequence=++importReadSequence,file=event.target.files[0];if(!file)return;try{if(file.size>1024*1024)throw new Error('حجم الملف أكبر من 1 ميجابايت؛ استخدم عينة أصغر.');const text=await file.text();if(sequence!==importReadSequence)return;importText(text);}catch(error){if(sequence===importReadSequence)say('لم يتم الاستيراد: '+error.message);}finally{if(sequence===importReadSequence)event.target.value='';}});
$('pasteBtn').addEventListener('click',()=>{importReadSequence++;$('csvText').value='';$('pasteError').hidden=true;$('pasteDialog').showModal();});
$('closePaste').addEventListener('click',()=>$('pasteDialog').close());
$('samplePaste').addEventListener('click',()=>{$('csvText').value='name,email,interest,source\nشركة تجربة إضافية,extra@example.com,تنظيم الاستفسارات,الموقع\nبريد مكرر,MADAR@example.com,طلب آخر,الموقع\nبيانات غير صالحة,wrong-email,طلب ناقص,الموقع';});
$('pasteForm').addEventListener('submit',event=>{event.preventDefault();try{importText($('csvText').value);}catch(error){$('pasteError').textContent=error.message;$('pasteError').hidden=false;}});
function download(content,type,filename){const url=URL.createObjectURL(new Blob([content],{type}));const a=node('a');a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
$('exportBtn').addEventListener('click',()=>{const rows=currentRows();if(!rows.length){say('مفيش سجلات مطابقة للتصدير.');return;}download(C.exportCSV(rows),'text/csv;charset=utf-8','masar-follow-up.csv');say('تم تجهيز CSV لـ'+rows.length+' استفسارات حسب الفلاتر الحالية.');});
$('tourBtn').addEventListener('click',()=>$('tourDialog').showModal());$('closeTour').addEventListener('click',()=>$('tourDialog').close());
$('resetBtn').addEventListener('click',()=>$('resetDialog').showModal());$('cancelReset').addEventListener('click',()=>$('resetDialog').close());
$('confirmReset').addEventListener('click',()=>{if(!writeNext(C.initial(),true))return;$('dueOnly').checked=false;$('searchInput').value='';$('statusFilter').value='all';$('sourceFilter').value='all';render();showView('leads');$('resetDialog').close();say('رجعنا للعينة الأصلية.');});
$('backupBtn').addEventListener('click',()=>{download(C.makeBackup(state),'application/json;charset=utf-8','masar-backup.json');say('نسخة كاملة: كل الاستفسارات والحالات وسجلات المراجعة، بدون تأثير الفلاتر.');});
$('rawBackupBtn').addEventListener('click',()=>{if(store.original!==null)download(store.original,'application/json;charset=utf-8','masar-original-storage.json');});
function invalidateBackup(){pendingBackup=null;$('confirmBackup').disabled=true;$('replaceConsent').checked=false;$('backupPreview').textContent='لم يتم فحص نسخة بعد.';$('backupError').hidden=true;}
$('restoreBtn').addEventListener('click',()=>{$('backupText').value='';invalidateBackup();$('backupDialog').showModal();});
$('closeBackup').addEventListener('click',()=>$('backupDialog').close());$('backupText').addEventListener('input',invalidateBackup);
$('checkBackup').addEventListener('click',()=>{invalidateBackup();try{pendingBackup=C.readBackup($('backupText').value);$('backupPreview').textContent=`نسخة سليمة البنية: ${pendingBackup.leads.length} استفسار، ${pendingBackup.issues.length} سجل مراجعة. لن يتم دمجها مع البيانات الحالية.`;}catch{$('backupError').textContent='النسخة غير صالحة أو غير مدعومة؛ لم تتغير البيانات. الصق محتوى masar-backup.json كاملًا.';$('backupError').hidden=false;}});
$('replaceConsent').addEventListener('change',()=>{$('confirmBackup').disabled=!pendingBackup||!$('replaceConsent').checked;});
$('confirmBackup').addEventListener('click',()=>{if(!pendingBackup||!$('replaceConsent').checked)return;if(!writeNext(pendingBackup,true))return;$('dueOnly').checked=false;$('searchInput').value='';$('statusFilter').value='all';$('sourceFilter').value='all';render();showView('leads');$('backupDialog').close();say(storageOk?'تم استرجاع النسخة وحفظها في المتصفح.':'تم استرجاع النسخة للجلسة فقط؛ الحفظ غير متاح.');});
window.addEventListener('storage',event=>{if(event.key!==KEY&&event.key!==null)return;externalChanged=true;render();say('التجربة اتغيرت في تبويب تاني. حدّث الصفحة قبل التعديل لتجنب الكتابة فوقه.');});
$('closeRepair').addEventListener('click',()=>$('repairDialog').close());
$('repairForm').addEventListener('submit',event=>{event.preventDefault();try{const next=C.resolveIssue(state,pendingIssueId,Object.fromEntries(new FormData(event.target)));if(!writeNext(next))return;$('repairDialog').close();say('اتصحّح السجل واتنقل للقائمة بحالة جديد؛ لم تُرسل رسائل ولم يحدث دمج.');}catch(error){$('repairError').textContent=error.message;$('repairError').hidden=false;}});
$('exportIssuesBtn').addEventListener('click',()=>{if(state.issues.length)download(C.exportIssuesCSV(state.issues),'text/csv;charset=utf-8','masar-review.csv');});
$('closeFollow').addEventListener('click',()=>$('followDialog').close());
$('cancelImport').addEventListener('click',()=>$('importDialog').close());
$('importDialog').addEventListener('close',()=>{pendingImport=null;});
$('confirmImport').addEventListener('click',()=>{if(!pendingImport)return;try{const s=pendingImport.summary;if(!writeNext(C.confirmImport(state,pendingImport))){$('importConfirmError').textContent='لم يتم الحفظ؛ راجع حالة التخزين، وحدّث الصفحة ثم افحص الملف من جديد.';$('importConfirmError').hidden=false;$('confirmImport').disabled=true;return;}$('dueOnly').checked=false;$('searchInput').value='';$('statusFilter').value='all';$('sourceFilter').value='all';render();showView(s.accepted?'leads':'issues');$('importDialog').close();say(`تم الاستيراد: ${s.accepted} مقبول، ${s.duplicate} مكرر، ${s.invalid} غير صالح.${storageOk?"":" للجلسة فقط؛ الحفظ غير متاح. نزّل نسخة كاملة."}`);}catch(error){$('importConfirmError').textContent=error.message;$('importConfirmError').hidden=false;$('confirmImport').disabled=true;}});
$('followForm').addEventListener('submit',event=>{event.preventDefault();try{if(!writeNext(C.setFollowUp(state,pendingFollowId,$('followDate').value,$('followNote').value)))return;$('followDialog').close();say('اتحددت المتابعة داخل القائمة؛ لا إشعار أو رسالة تلقائية.');}catch(error){$('followError').textContent=error.message;$('followError').hidden=false;}});
render();showView('leads');
