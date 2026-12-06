let language='en';
try{language=localStorage.getItem('zimqora-language')==='ar'?'ar':'en'}catch{}
function setLanguage(value){language=value;document.documentElement.lang=value;document.documentElement.dir=value==='ar'?'rtl':'ltr';document.querySelectorAll('[data-en][data-ar]').forEach(el=>el.innerHTML=el.dataset[value]);const button=document.getElementById('language');button.textContent=value==='en'?'العربية':'English';button.setAttribute('aria-label',value==='en'?'Switch to Arabic':'التبديل للإنجليزية');document.querySelector('nav').setAttribute('aria-label',value==='en'?'Main navigation':'القائمة الرئيسية');document.getElementById('form-status').textContent='';try{localStorage.setItem('zimqora-language',value)}catch{}document.dispatchEvent(new Event('languagechange'))}
document.getElementById('language').addEventListener('click',()=>setLanguage(language==='en'?'ar':'en'));setLanguage(language);
const briefForm=document.getElementById('brief');
const emailBrief=document.getElementById('email-brief');
briefForm.querySelector('button[type="submit"]').disabled=false;
function briefText(){
  return window.StudioBrief.build(Object.fromEntries(new FormData(briefForm)),language);
}
function updateEmailDraft(){
  try{emailBrief.href=window.StudioBrief.mailto(briefText(),language);}catch{emailBrief.href='mailto:Zimqora.contact@gmail.com';}
}
function blankIdeaMessage(){return language==='ar'?'اكتب فكرة فعلية، وليس مسافات فقط.':'Describe your idea; spaces alone are not enough.';}
function validateBrief(){
  const idea=briefForm.elements.namedItem('idea');idea.setCustomValidity(idea.value.trim()?'':blankIdeaMessage());
  if(!briefForm.reportValidity())return false;
  try{briefText();return true;}catch(error){document.getElementById('form-status').textContent=language==='ar'?error.message:'Check your project details and the email format.';return false;}
}
briefForm.addEventListener('input',()=>{briefForm.elements.namedItem('idea').setCustomValidity('');document.getElementById('form-status').textContent='';updateEmailDraft();});
document.addEventListener('languagechange',()=>{
  const idea=briefForm.elements.namedItem('idea');
  // Native validation can stop the next submit event before validateBrief runs.
  // Keep an existing custom error in the current language without invalidating a fresh form.
  if(idea.validity.customError)idea.setCustomValidity(idea.value.trim()?'':blankIdeaMessage());
  updateEmailDraft();
});
emailBrief.addEventListener('focus',updateEmailDraft);
emailBrief.addEventListener('click',event=>{
  if(!validateBrief()){event.preventDefault();return}
  updateEmailDraft();
  document.getElementById('form-status').textContent=language==='ar'?'راجع الرسالة في تطبيق البريد واضغط إرسال بنفسك. لو التطبيق مش متجهّز، انسخ عنوان الإيميل وحمّل الملخص.':'Review and send the draft in your email app. If no app is configured, copy the email address and download your brief.';
});
updateEmailDraft();
briefForm.addEventListener('submit',event=>{
  event.preventDefault();if(!validateBrief())return;
  const url=URL.createObjectURL(new Blob(['\ufeff'+briefText()],{type:'text/plain;charset=utf-8'}));
  const link=document.createElement('a');link.href=url;link.download='ZIMQORA-project-brief.txt';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  document.getElementById('form-status').textContent=language==='ar'?'تم تجهيز نسخة للتحميل. لإرسالها، استخدم إيميل الشركة.':'Your copy is ready to download. To send it, use the company email.';
});
document.getElementById('copy-brief').addEventListener('click',async()=>{if(!validateBrief())return;try{await navigator.clipboard.writeText(briefText());document.getElementById('form-status').textContent=language==='ar'?'اتنسخ الملخص؛ لم يتم إرساله.':'Brief copied; nothing was sent.';}catch{document.getElementById('form-status').textContent=language==='ar'?'النسخ غير متاح؛ استخدم تنزيل نسخة.':'Copy is unavailable; download a copy instead.';}});
document.getElementById('offer-interest').addEventListener('click',()=>{const idea=briefForm.elements.namedItem('idea');const text=language==='ar'?'أحتاج تنظيم ملف استفسارات CSV واحد، مع فصل الأخطاء والتكرارات وتجهيز قائمة متابعة.':'I need one lead CSV cleaned, with duplicates and invalid records separated and a follow-up list prepared.';if(!idea.value.trim()){idea.value=text;idea.dispatchEvent(new Event('input',{bubbles:true}));}document.getElementById('contact').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});idea.focus({preventScroll:true});});
