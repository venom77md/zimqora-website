const {test}=require('node:test');
const assert=require('node:assert/strict');
const S=require('./studio-config.js');
test('contact configuration builds safe links and plain labels from one place',()=>{
  const result=S.resolve({name:' Example Studio ',website:'https://example.com/services',email:' hello@example.com '});
  assert.deepEqual(result,{name:'Example Studio',website:'https://example.com/services',email:'hello@example.com',emailHref:'mailto:hello@example.com'});
});
test('unsafe URL protocols, embedded credentials and header injection are rejected',()=>{
  for(const website of ['javascript:alert(1)','http://example.com','https://user:password@example.com']) assert.throws(()=>S.resolve({name:'X',website,email:''}),/HTTPS|credentials/);
  for(const email of ['bad','a@example.com\nBcc:other@example.com']) assert.throws(()=>S.resolve({name:'X',website:'',email}),/email/);
});
test('blank contact channels are supported for a reusable demo',()=>{
  assert.deepEqual(S.resolve({name:'Demo Studio',website:'',email:''}),{name:'Demo Studio',website:'',email:'',emailHref:''});
});
function element(){return {textContent:'old',hidden:false,attributes:{},setAttribute(k,v){this.attributes[k]=v;}};}
test('applying configuration updates all repeated CTAs and the email label together',()=>{
  const links=[element(),element(),element()],names=[element(),element()],emails=[element()];
  const doc={querySelectorAll:selector=>({'[data-studio-link]':links,'[data-studio-name]':names,'[data-studio-email]':emails}[selector])};
  S.apply(doc,{name:'New Studio',website:'https://example.com/',email:'hello@example.com'});
  assert.ok(links.every(e=>e.attributes.href==='https://example.com/'&&!e.hidden));
  assert.ok(names.every(e=>e.textContent==='New Studio'));
  assert.equal(emails[0].attributes.href,'mailto:hello@example.com');assert.equal(emails[0].textContent,'hello@example.com');
  S.apply(doc,{name:'Demo',website:'',email:''});assert.ok(links.every(e=>e.hidden));assert.ok(emails[0].hidden);
});
