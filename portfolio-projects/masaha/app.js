'use strict';
(() => {
  try { window.MasahaStudio.apply(document,window.MASAHA_STUDIO); }
  catch {
    window.MasahaStudio.apply(document,{name:'استوديو العرض',website:'',email:''});
    const message=document.getElementById('studio-config-error');
    message.hidden=false;
    message.textContent='تعذّر تجهيز بيانات الاستوديو. راجع studio-config.js؛ قنوات التواصل مخفية ولم تُرسل بيانات.';
  }
  const menuButton = document.querySelector('.menu-toggle');
  const navigation = document.getElementById('main-nav');
  function closeMenu() {
    navigation.classList.remove('is-open');
    menuButton.setAttribute('aria-expanded', 'false');
  }
  menuButton.addEventListener('click', () => {
    const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
    navigation.classList.toggle('is-open', !isOpen);
    menuButton.setAttribute('aria-expanded', String(!isOpen));
  });
  navigation.addEventListener('click', event => {
    if (event.target.closest('a')) closeMenu();
  });
  document.addEventListener('keydown', event => {
    window.MasahaUI.handleMenuEscape(event,{
      menuIsOpen:menuButton.getAttribute('aria-expanded')==='true',
      modalIsOpen:Boolean(document.querySelector('dialog[open]')),
      closeMenu,
      focusMenuButton:()=>menuButton.focus()
    });
  });
  window.matchMedia('(min-width: 801px)').addEventListener('change', event => {
    if (event.matches) closeMenu();
  });

  const filters = [...document.querySelectorAll('[data-filter]')];
  const cards = [...document.querySelectorAll('.project-card')];
  const status = document.getElementById('filter-status');
  filters.forEach(button => button.addEventListener('click', () => {
    const filter = button.dataset.filter;
    filters.forEach(item => {
      const selected = item === button;
      item.classList.toggle('active', selected);
      item.setAttribute('aria-pressed', String(selected));
    });
    let count = 0;
    cards.forEach(card => {
      const show = filter === 'all' || card.dataset.category === filter;
      card.hidden = !show;
      if (show) count += 1;
    });
    status.textContent = `عدد التصورات المعروضة: ${count}`;
  }));

  const dialog = document.getElementById('project-dialog');
  const dialogImage = document.getElementById('dialog-image');
  const dialogTitle = document.getElementById('dialog-title');
  const dialogDescription = document.getElementById('dialog-description');
  let openedBy = null;
  document.querySelectorAll('.project-open').forEach(button => button.addEventListener('click', () => {
    openedBy = button;
    dialogImage.src = button.dataset.image;
    dialogImage.alt = button.dataset.description;
    dialogTitle.textContent = button.dataset.title;
    dialogDescription.textContent = button.dataset.description;
    dialog.showModal();
  }));
  document.getElementById('close-dialog').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => {
    if (openedBy && !openedBy.closest('[hidden]')) openedBy.focus();
  });

  const form = document.getElementById('quote-form');
  const result = document.getElementById('form-result');
  const preview = document.getElementById('quote-preview');
  const copyStatus = document.getElementById('copy-status');
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    try{preview.textContent=window.MasahaBrief.build(Object.fromEntries(data));document.getElementById('quote-error').hidden=true;}
    catch(error){const message=document.getElementById('quote-error');message.textContent=error.message;message.hidden=false;message.focus();result.hidden=true;return;}
    result.hidden = false;
    copyStatus.textContent = '';
    document.getElementById('result-title').focus({preventScroll:true});
    result.scrollIntoView({behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block:'nearest'});
  });
  document.getElementById('location').addEventListener('input', event => event.target.setCustomValidity(''));
  function invalidateResult(){
    document.getElementById('quote-error').hidden=true;
    if (!result.hidden) {
      result.hidden = true;
      copyStatus.textContent = '';
    }
  }
  form.addEventListener('input',invalidateResult);form.addEventListener('change',invalidateResult);
  document.getElementById('download-brief').addEventListener('click',()=>{
    if(result.hidden)return;
    const url=URL.createObjectURL(new Blob(['\ufeff'+preview.textContent],{type:'text/plain;charset=utf-8'}));
    const a=document.createElement('a');a.href=url;a.download='masaha-demo-brief.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
    copyStatus.textContent='اتجهّز ملف الملخص للتنزيل. لم يُرسل لأي جهة.';
  });
  document.getElementById('copy-brief').addEventListener('click', async () => {
    try {
      if (!navigator.clipboard?.writeText) throw new Error('clipboard-unavailable');
      await navigator.clipboard.writeText(preview.textContent);
      copyStatus.textContent = 'اتنسخ الملخص. شاركه بنفسك في المكان المناسب؛ لم يتم إرساله تلقائيًا.';
    } catch {
      selectPreview();
      copyStatus.textContent = 'النسخ التلقائي غير متاح. النص محدد؛ استخدم أمر النسخ في جهازك.';
    }
  });
  function selectPreview() {
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(preview);
    selection.removeAllRanges();
    selection.addRange(range);
  }
  document.getElementById('select-brief').addEventListener('click', () => {
    selectPreview();
    copyStatus.textContent = 'النص محدد وجاهز للنسخ اليدوي.';
  });
  // Keep the form from submitting a GET request when JavaScript is unavailable.
  form.querySelector('[type="submit"]').disabled = false;
})();
